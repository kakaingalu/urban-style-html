import fs from "node:fs/promises";
import path from "node:path";

const SOURCE_EXPORT_DIR = path.resolve(process.env.SOURCE_EXPORT_DIR || "source-export");
const RENDERER_DIR = path.resolve("desktop/renderer");
const DESKTOP_ONLY = ["help-center.js", "help"];

async function exists(target) {
  try { await fs.access(target); return true; }
  catch { return false; }
}

async function collectFiles(directory, prefix = "") {
  const files = [];
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const relative = prefix ? path.posix.join(prefix, entry.name) : entry.name;
    const absolute = path.join(directory, ...relative.split("/"));

    if (entry.isSymbolicLink()) {
      throw new Error("Symbolic links are not allowed in the export: " + relative);
    }
    if (entry.isDirectory()) {
      files.push(...await collectFiles(directory, relative));
    } else if (entry.isFile()) {
      files.push(relative);
    } else {
      throw new Error("Unsupported export entry: " + relative);
    }
  }

  return files;
}

function validatePayload(file, bytes) {
  if (bytes.length === 0) throw new Error("Empty artifact file: " + file);

  const head = bytes.subarray(0, 512).toString("utf8").toLowerCase();

  if (file.endsWith(".html") && !head.includes("<!doctype html") && !head.includes("<html")) {
    throw new Error("Unexpected HTML payload: " + file);
  }
  if ((file.endsWith(".js") || file.endsWith(".css")) && (head.includes("<!doctype html") || head.includes("<html"))) {
    throw new Error("HTML fallback found where a static asset was expected: " + file);
  }
  if (file.endsWith(".png") && !(bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)) {
    throw new Error("Invalid PNG asset: " + file);
  }
  if (file.endsWith(".woff2") && bytes.subarray(0, 4).toString("ascii") !== "wOF2") {
    throw new Error("Invalid WOFF2 asset: " + file);
  }
}

const files = (await collectFiles(SOURCE_EXPORT_DIR)).sort();
const required = ["index.html", "404.html", "pos/sales/index.html"];
for (const file of required) {
  if (!files.includes(file)) throw new Error("The static export is missing required file: " + file);
}
if (!files.some((file) => file.startsWith("_next/static/"))) {
  throw new Error("The static export is missing its Next.js assets.");
}

const parent = path.dirname(RENDERER_DIR);
const stageDir = path.join(parent, ".renderer-stage-" + process.pid);
const backupDir = path.join(parent, ".renderer-backup-" + process.pid);

await fs.rm(stageDir, { recursive: true, force: true });
await fs.rm(backupDir, { recursive: true, force: true });
await fs.mkdir(stageDir, { recursive: true });

let movedOldRenderer = false;

try {
  // Validate and stage the complete export before touching the current renderer.
  for (const file of files) {
    const source = path.join(SOURCE_EXPORT_DIR, ...file.split("/"));
    const bytes = await fs.readFile(source);
    validatePayload(file, bytes);

    const destination = path.join(stageDir, ...file.split("/"));
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, bytes);
  }

  // The Help centre is desktop-only and must survive web renderer updates.
  for (const item of DESKTOP_ONLY) {
    const source = path.join(RENDERER_DIR, item);
    if (await exists(source)) {
      await fs.cp(source, path.join(stageDir, item), { recursive: true, force: true });
    }
  }

  if (await exists(RENDERER_DIR)) {
    await fs.rename(RENDERER_DIR, backupDir);
    movedOldRenderer = true;
  }

  try {
    await fs.rename(stageDir, RENDERER_DIR);
  } catch (error) {
    if (movedOldRenderer && !(await exists(RENDERER_DIR))) {
      await fs.rename(backupDir, RENDERER_DIR);
      movedOldRenderer = false;
    }
    throw error;
  }

  if (movedOldRenderer) {
    await fs.rm(backupDir, { recursive: true, force: true });
    movedOldRenderer = false;
  }

  console.log("Synced and validated " + files.length + " files from the latest successful main-branch web export.");
  console.log("Preserved desktop-only renderer/help-center.js and renderer/help/.");
} catch (error) {
  if (movedOldRenderer && !(await exists(RENDERER_DIR)) && await exists(backupDir)) {
    await fs.rename(backupDir, RENDERER_DIR);
    movedOldRenderer = false;
  }
  throw error;
} finally {
  await fs.rm(stageDir, { recursive: true, force: true });
  if (!movedOldRenderer) await fs.rm(backupDir, { recursive: true, force: true });
}