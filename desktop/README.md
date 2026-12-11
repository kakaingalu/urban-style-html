# Urban Style POS — Windows desktop

The desktop app is local-first: Electron serves the bundled POS interface from this computer and starts a local FastAPI process. The API connects to the same Neon PostgreSQL database and Cloudinary account used by the web POS. The desktop does not load its main interface from Cloudflare.

## Source layout

- `renderer/`: static Next.js export copied from the existing web POS, including its routes and assets.
- `src/`: Electron window, local static host, same-origin API bridge, startup screen and auto-updater.
- `backend-src/`: private `boutique-pos-api` Git submodule, pinned to a backend commit.
- `backend-entry.py`: PyInstaller entry point used to bundle FastAPI into the Windows installer.
- `build-icon.py`: creates a multi-size Windows `.ico` from the receipt branding's hanger emblem before launch and packaging.
- `renderer/help-center.js` and `renderer/help/index.html`: desktop-only Help button and searchable, offline user guide.
- `USER_GUIDE.md`: printable repository copy of the user guide.

## First run

1. Clone this repository and initialise the private backend submodule:
   `git submodule update --init --recursive`
2. Install Node.js 20+ and Python 3.11+ for development.
3. In `desktop/backend-src`, install backend dependencies with `python -m pip install -r requirements.txt pillow`.
4. Run `npm install --no-audit --no-fund`, then `npm start` from this directory.
5. On first launch, the app creates a private `.env` template under Electron's user-data folder and opens the setup screen. Use the button there to open the folder.
6. Edit `.env` with the Neon pooled `postgresql+psycopg://` URL and the three Cloudinary credentials. Do not use the SQLite example or a Render URL. Keep `AUTH_COOKIE_ENABLED=true`, `AUTH_COOKIE_SECURE=true`, and `AUTO_CREATE_TABLES=false`.

The local API tests the Neon connection with a read-only `SELECT 1` before opening the POS. It does not run migrations or change the shared schema. The configuration file is outside the installation directory and outside Git. It contains secrets and must not be shared. Cloudinary credentials are read only by FastAPI, never by renderer JavaScript.

## Run in development

From `desktop/`:
```bash
npm install --no-audit --no-fund
npm start
```

The private backend submodule must be initialised, and Python dependencies must already be installed. The desktop launches Uvicorn on a random loopback-only port and serves the static frontend from a separate loopback-only port.

## Build the Windows installer locally

From a Windows development environment with Python 3.11+:
```powershell
npm install --no-audit --no-fund
python -m pip install -r backend-src/requirements.txt pyinstaller pillow
npm run dist
```

The Windows icon is generated in six standard sizes from the existing gold hanger mark used in the receipt branding. The desktop window also loads a local Help button and searchable guide without modifying the hosted web POS. The backend is bundled with PyInstaller; the installed application does not require Python. The installer is created under `desktop/dist/`.

## GitHub Actions

The Windows build checks out the private backend submodule. Add a repository secret named `BACKEND_REPO_READ_TOKEN` with read-only Contents access to `kakaingalu/boutique-pos-api`. Feature-branch builds upload an installer as a workflow artifact and do not publish a release. Only a versioned build on `main` publishes a GitHub Release for Electron auto-updates.

## Shared data and limitations

The desktop and web clients use the same Neon database and Cloudinary account, so successful changes appear in both. The desktop's local API is not public and is not exposed to the internet. The web POS continues using its existing Cloudflare-to-Render API route. If Render is unavailable, the web fallback may be unavailable even while the desktop works. The desktop still needs internet access for Neon and Cloudinary; this is not offline transaction mode.

The `.env` file is stored under the current Windows user profile. It is not shipped in the installer or accessible to renderer JavaScript, but a person with local administrator access to the computer can still inspect local files. The installer is not code-signed yet, so Windows SmartScreen may show a first-run warning.


## User help

The desktop app injects a Help button into its local POS window and opens the bundled guide from `desktop/renderer/help/`. The guide covers sign-in, register, checkout and payment handling, receipts, products, sales, inventory, customers, procurement, staff, reports, settings and troubleshooting. Keep `desktop/USER_GUIDE.md` aligned with the in-app guide when workflows change.
