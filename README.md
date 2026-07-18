# Island Innovators Applications

Combined Next.js app for both application flows.

## Routes

- `/` - application chooser.
- `/member` - member application flow, submitted through `/api/submit-application`.
- `/partner` - partner application flow, submitted through `/api/partner-application`.

## Environment

Copy `.env.example` to `.env.local` and set the Apps Script URL:

- `PARTNER_APPLICATION_SCRIPT_URL` for the combined member and partner Apps Script deployment.
- `NEXT_PUBLIC_GOOGLE_SHEETS_WEB_APP_URL` is optional for a separate member deployment; when omitted or invalid, member submissions use `PARTNER_APPLICATION_SCRIPT_URL`.

The bundled Apps Script routes member payloads to the `Member Application` sheet tab and partner payloads to the `Partner Application` sheet tab.

The original submit payloads and API interactions are preserved.

## Apps Script file

- `google-apps-script/application.gs` - combined member and partner Apps Script setup.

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
