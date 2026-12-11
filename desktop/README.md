# Urban Style POS (Windows desktop)

## Set the two URLs first
Edit `config.json`:
- `apiUrl`: the Render API address, e.g. https://boutique-pos-api.onrender.com
- `appUrl`: the address where the POS web app is hosted

## Run it while testing (Windows)
    npm install
    npm start

## Build the Windows installer
    npm run dist
The installer is written to the `dist` folder.

## What the loading screen does
1. Opens immediately with "Connecting to the server…".
2. Checks the API's `/health` endpoint every 3 seconds.
3. After 20 seconds, says the server is waking up.
4. When the server answers, opens the POS.
5. After 90 seconds without an answer, shows "Try again" and "Close".

Timings can be changed in `config.json`.

## Notes
- The installer is not code-signed, so Windows SmartScreen may warn on first install ("More info" > "Run anyway").
- The POS web app is loaded as a normal website, so the API's CORS settings already allow it. No CORS change is needed for the desktop app.

## Updates
The installed app checks this repo's GitHub Releases on launch and every 4 hours. A new version downloads in the background and installs the next time the app is closed, so it never interrupts a sale.

To ship an update:
1. Bump `version` in `desktop/package.json` (for example, 1.0.1 to 1.0.2).
2. Commit and push to `main`.
3. GitHub Actions builds the installer and publishes it as a release tagged `vX.Y.Z`.

If the version is not bumped, the workflow skips the release. This is intentional, so the same version is never published twice.

Updates only cover the desktop shell. The POS itself loads from the web, so changes to the HTML site reach the app on its next launch without a new release.
