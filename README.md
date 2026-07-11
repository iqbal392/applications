# Island Innovators Applications

Combined Next.js app for both application flows.

## Routes

- `/` - application chooser.
- `/member` - member application flow, submitted through `/api/submit-application`.
- `/partner` - partner application flow, submitted through `/api/partner-application`.

## Environment

Copy `.env.example` to `.env.local` and set both URLs:

- `PARTNER_APPLICATION_SCRIPT_URL` for partner submissions.
- `NEXT_PUBLIC_GOOGLE_SHEETS_WEB_APP_URL` for member submissions when you deploy the member-only Apps Script.

If `NEXT_PUBLIC_GOOGLE_SHEETS_WEB_APP_URL` is not a valid Apps Script Web App URL, member submissions use `PARTNER_APPLICATION_SCRIPT_URL`. The bundled partner Apps Script already routes member payloads to the `Member Application` sheet tab and partner payloads to the `Partner Application` sheet tab.

The original submit payloads and API interactions are preserved.

## Apps Script files

- `google-apps-script/member-application.gs` - original member Apps Script setup.
- `google-apps-script/partner-application.gs` - original partner Apps Script setup.

Keep using the deployed URLs that match each flow's environment variable.

## Run

```bash
npm install
npm run dev
```

Production check:

```bash
npm run build
npm run start
```
