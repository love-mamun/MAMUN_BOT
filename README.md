# Al Mamun khan Bot (@hunterking42)

**Facebook Messenger Bot & Uptime Dashboard**

- **Owner:** Al Mamun khan
- **Facebook:** [@hunterking42](https://www.facebook.com/hunterking42)
- **Repository:** [https://github.com/love-mamun/MAMU](https://github.com/love-mamun/MAMU)
- **Email:** almamunking72@gmail.com

## Quick Start (Render Auto-Deploy)

1. Push this repository to GitHub (`node_modules` and `appstate.json` are excluded via `.gitignore`; Render installs dependencies automatically via `npm install`).
2. In Render, click **New -> Blueprint** (or **New Web Service**) and connect this repository — `render.yaml` enables `autoDeploy: true` on every push.
3. Add the environment variable **`FB3STATE`** in Render (paste your Facebook `appstate.json` array, base64 string, or raw cookie string `c_user=...; xs=...;`).
4. Set **`ADMINBOT`** in Render to your Facebook UID(s) (comma-separated or JSON array) since default admin UIDs are cleared for security. Optional variables: `NDH`, `BOTNAME`, `PREFIX`, `KEEP_ALIVE_INTERVAL_MINUTES` (defaults to `14`).
5. Built-in Render keep-alive automatically pings `/healthz` using `RENDER_EXTERNAL_URL` (or custom `KEEP_ALIVE_URL`) every 14 minutes to help prevent Render Free-tier sleep.

## Local Development

1. Run `npm install`.
2. Set `FB3STATE` in your environment (or place `appstate.json` locally).
3. Run `npm run dev` (starts Express dashboard on port `3000` and launches `Cyber.js`).