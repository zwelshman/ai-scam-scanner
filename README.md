# Scam Watch AI (`ai-scam-scanner`)

A clean, plain-English UK scam-alert web app for everyday consumers and families. Powered by a single **Google Sheet**—no database, no login, and no admin panel required.

## Features
- **Plain-English UK Scam Feed:** Sorted newest-first, designed with a calm, high-contrast consumer-guide layout (Which? / GOV.UK style).
- **Instant Search & Channel Filters:** Filter by `AI / Deepfake`, `Text/SMS`, `Phone Call`, `WhatsApp`, `Email`, `Social Media`, or `Website`.
- **Share with Family:** One-click **WhatsApp** share and **Copy alert** buttons on every card.
- **UK Quick-Help Footer:** Always-visible UK reporting contacts (`159`, `7726`, `report@phishing.gov.uk`, Action Fraud / Police Scotland `101`).
- **5-Minute Server Cache + Graceful Fallback:** Express caches the published Google Sheet CSV for 5 minutes (avoiding CORS issues and keeping the raw Sheet URL in Replit Secrets). Falls back to cached data or built-in sample UK scams if the Sheet is not configured yet.

## Connect Your Google Sheet (2 Minutes)
1. Create a new Google Sheet and import `sample-scams-sheet.csv` (`File -> Import -> Upload`), or create these columns in Row 1:
   - `Title`
   - `Date` (`YYYY-MM-DD` or `DD/MM/YYYY`)
   - `Channel` (`Text/SMS`, `Phone Call`, `Email`, `WhatsApp`, `Social Media`, `AI / Deepfake`, `Website`)
   - `Short Summary` (1–2 plain-English sentences)
   - `Red Flags` (pipe-separated `|` list of warning signs)
   - `Source Name` (e.g. `Which?`, `NCSC`, `Action Fraud`)
   - `Source URL` (`https://...`)
2. In Google Sheets, click **File → Share → Publish to web**.
3. Choose your sheet tab and select **Comma-separated values (.csv)**, then click **Publish** and copy the link.
4. In Replit, open **Tools → Secrets** and add:
   - Key: `SHEET_CSV_URL`
   - Value: *(paste your published CSV link)*
5. Restart the app—every row in your Google Sheet is now live (and updates automatically within 5 minutes of new rows being added by your Antigravity automation).

## Local Development
```bash
npm install
npm run dev
```
- Frontend (Vite): `http://localhost:5000`
- Backend API (Express): `http://localhost:3001/api/scams`

## Production Build & Tests
```bash
npm test
npm run build
npm start
```
