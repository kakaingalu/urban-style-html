import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const SOURCE_URL = "https://b2db719b.urban-style-by-mila-html.pages.dev";
const RENDERER_DIR = path.resolve("desktop/renderer");

// Manifest from the successful static export for source commit
// 7098e8ae7c0315f52473e4c31f87270574acdfac. The desktop-only Help centre
// is intentionally excluded and preserved by this sync.
const STATIC_FILES = [
  "404.html",
  "404/index.html",
  "_next/static/bkmwOqHFOfEVRYCUQOTZ6/_buildManifest.js",
  "_next/static/bkmwOqHFOfEVRYCUQOTZ6/_ssgManifest.js",
  "_next/static/chunks/101-2c37b329f6243ab0.js",
  "_next/static/chunks/210-e2532c4ce64f6446.js",
  "_next/static/chunks/243-c405faf788195fd4.js",
  "_next/static/chunks/255-0e5ac6cd71b0e266.js",
  "_next/static/chunks/296-bf6972d52c1d6a82.js",
  "_next/static/chunks/311.2652e18905373601.js",
  "_next/static/chunks/404-bb07eab565c66384.js",
  "_next/static/chunks/44.83b06f9c29be3a0c.js",
  "_next/static/chunks/4bd1b696-c023c6e3521b1417.js",
  "_next/static/chunks/691-6212c3c4888aecbb.js",
  "_next/static/chunks/714-8f1bceb5b6285263.js",
  "_next/static/chunks/784-40b6b5bd277828ba.js",
  "_next/static/chunks/981-d2622a695e75f643.js",
  "_next/static/chunks/app/_not-found/page-4a134442eeb44e94.js",
  "_next/static/chunks/app/layout-7ce51519e2e3b068.js",
  "_next/static/chunks/app/page-6fc0e7ae32682bd2.js",
  "_next/static/chunks/app/pos/[section]/page-0de33ec872381317.js",
  "_next/static/chunks/app/pos/dashboard/page-50e863a4aa720370.js",
  "_next/static/chunks/app/pos/layout-8437adb566cb79a7.js",
  "_next/static/chunks/app/pos/page-1e6b9b2772133c9a.js",
  "_next/static/chunks/app/pos/products/page-b76a3f599419c73b.js",
  "_next/static/chunks/app/pos/settings/page-5287bb32bc8adc1b.js",
  "_next/static/chunks/app/pos/template-ee250ac56e2adea9.js",
  "_next/static/chunks/app/receipt/page-3cecf9aab172a15a.js",
  "_next/static/chunks/b536a0f1.ca93ca66ddf3651d.js",
  "_next/static/chunks/e49654ac.da7484017974cbe5.js",
  "_next/static/chunks/framework-28b60818f5cffd83.js",
  "_next/static/chunks/main-app-066a23ccca7f82af.js",
  "_next/static/chunks/main-d91ebdeb61984fcd.js",
  "_next/static/chunks/pages/_app-7d307437aca18ad4.js",
  "_next/static/chunks/pages/_error-cb2a52f75f2162e2.js",
  "_next/static/chunks/polyfills-42372ed130431b0a.js",
  "_next/static/chunks/webpack-424725ab95833398.js",
  "_next/static/css/8c6dc92daa9e5f1b.css",
  "_next/static/media/0b049a645f6abaed-s.p.woff2",
  "_next/static/media/150bd9642753fcb5-s.p.woff2",
  "_next/static/media/1bec96b1fc532b39-s.p.woff2",
  "_next/static/media/533e956dcf04c523-s.p.woff2",
  "_next/static/media/5a63fca0554e2af7-s.p.woff2",
  "_next/static/media/ad4af6ce52fde7a5-s.p.woff2",
  "_next/static/media/e3baf478024ddab1-s.p.woff2",
  "_next/static/media/faab3f8f77e50539-s.p.woff2",
  "apple-icon.png",
  "fonts/optimer-regular.typeface.json",
  "icon.svg",
  "images/hero-coat.jpg",
  "index.html",
  "index.txt",
  "pos/customers/index.html",
  "pos/customers/index.txt",
  "pos/dashboard/index.html",
  "pos/dashboard/index.txt",
  "pos/index.html",
  "pos/index.txt",
  "pos/inventory/index.html",
  "pos/inventory/index.txt",
  "pos/procurement/index.html",
  "pos/procurement/index.txt",
  "pos/products/index.html",
  "pos/products/index.txt",
  "pos/reports/index.html",
  "pos/reports/index.txt",
  "pos/sales/index.html",
  "pos/sales/index.txt",
  "pos/settings/index.html",
  "pos/settings/index.txt",
  "pos/staff/index.html",
  "pos/staff/index.txt",
  "receipt/index.html",
  "receipt/index.txt",
  "urban-by-mila-logo.svg",
];

function validatePayload(file, bytes, contentType) {
  if (bytes.length === 0) throw new Error(`Empty response for ${file}`);
  if (file.endsWith(".html")) {
    const head = bytes.subarray(0, 512).toString("utf8").toLowerCase();
    if (!head.includes("<!doctype html") && !head.includes("<html")) {
      throw new Error(`Unexpected HTML payload for ${file}`);
    }
  }
  if (file.endsWith(".js") || file.endsWith(".css")) {
    const head = bytes.subarray(0, 512).toString("utf8").toLowerCase();
    if (head.includes("<!doctype html") || head.includes("<html")) {
      throw new Error(`Server returned an HTML fallback instead of ${file}`);
    }
  }
  if (file.endsWith(".png") && !(bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)) {
    throw new Error(`Invalid PNG payload for ${file}`);
  }
  if (file.endsWith(".woff2") && bytes.subarray(0, 4).toString("ascii") !== "wOF2") {
    throw new Error(`Invalid WOFF2 payload for ${file}`);
  }
  if (contentType.includes("text/html") && !file.endsWith(".html")) {
    throw new Error(`Unexpected HTML content type for ${file}: ${contentType}`);
  }
}

const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "urban-style-renderer-"));
const stagedRoot = path.join(tempRoot, "renderer");
await fs.mkdir(stagedRoot, { recursive: true });

try {
  for (const file of STATIC_FILES) {
    const encodedPath = file.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(`${SOURCE_URL}/${encodedPath}`, { redirect: "follow" });
    if (!response.ok) throw new Error(`Could not fetch ${file}: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    validatePayload(file, bytes, response.headers.get("content-type") || "");
    const destination = path.join(stagedRoot, file);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, bytes);
  }

  // Only replace Next/static-export output after every source file has passed
  // validation. Keep desktop-only help pages and help-center.js untouched.
  for (const item of [
    "_next", "404", "pos", "receipt", "404.html", "index.html", "index.txt",
    "apple-icon.png", "icon.svg", "urban-by-mila-logo.svg",
  ]) {
    await fs.rm(path.join(RENDERER_DIR, item), { recursive: true, force: true });
  }

  async function copyDirectory(source, destination) {
    await fs.mkdir(destination, { recursive: true });
    for (const entry of await fs.readdir(source, { withFileTypes: true })) {
      const from = path.join(source, entry.name);
      const to = path.join(destination, entry.name);
      if (entry.isDirectory()) await copyDirectory(from, to);
      else await fs.copyFile(from, to);
    }
  }
  await copyDirectory(stagedRoot, RENDERER_DIR);

  console.log(`Synced and validated ${STATIC_FILES.length} export files from ${SOURCE_URL}`);
  console.log("Preserved desktop-only renderer/help and renderer/help-center.js.");
} finally {
  await fs.rm(tempRoot, { recursive: true, force: true });
}
