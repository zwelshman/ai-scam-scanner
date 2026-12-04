# UK Scam Watch

## Run on Replit
- Use Node.js 22 and the **Start application** workflow (`npm run dev`).
- Vite serves the frontend on `0.0.0.0:5000` and proxies `/api` to the Express server on port 3001.
- No database or login is required.
- Without `SHEET_CSV_URL`, the app intentionally displays its included sample alerts and a sample-data notice.

## Optional live feed
Publish a Google Sheet tab as CSV using the columns described in `README.md`, add its URL as `SHEET_CSV_URL` in Replit Secrets, and restart the workflow. Never commit real environment values. Live sheet responses are cached for five minutes.

## Verification and production
- `npm test` runs the parser and feed-service tests.
- `npm run build` builds the frontend and checks TypeScript.
- `npm start` serves the production build and API together on `PORT` (default 5000).
- Vitest was upgraded to a current release because the imported version's dependency chain was blocked by the package security policy. Its Node.js requirement is why this project uses Node.js 22.

Keep the imported React, Vite, and Express structure; no database or workspace migration is needed to run it.
