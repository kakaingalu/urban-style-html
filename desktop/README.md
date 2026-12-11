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
