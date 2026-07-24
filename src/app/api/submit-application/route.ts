import { NextResponse } from "next/server";
import { withApplicationUniqueId } from "../../lib/application-unique-id";

const MEMBER_APPLICATION_SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEB_APP_URL;
const PARTNER_APPLICATION_SCRIPT_URL = process.env.PARTNER_APPLICATION_SCRIPT_URL;

function isAppsScriptWebAppUrl(value: string | undefined): value is string {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.host === "script.google.com" && /^\/macros\/s\/.+\/(exec|dev)$/.test(url.pathname);
  } catch {
    return false;
  }
}

function getMemberSubmissionUrl() {
  if (isAppsScriptWebAppUrl(MEMBER_APPLICATION_SCRIPT_URL)) return MEMBER_APPLICATION_SCRIPT_URL;
  if (isAppsScriptWebAppUrl(PARTNER_APPLICATION_SCRIPT_URL)) return PARTNER_APPLICATION_SCRIPT_URL;
  return undefined;
}

type AppsScriptResponse = {
  ok?: boolean;
  error?: string;
};

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const submissionUrl = getMemberSubmissionUrl();

  if (!submissionUrl) {
    return NextResponse.json(
      { ok: false, error: "Google Sheets endpoint is not configured." },
      { status: 500 },
    );
  }

  try {
    const body: unknown = await request.json();
    const payload = isJsonObject(body) ? withApplicationUniqueId(body, "member") : body;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    let response: Response;

    try {
      response = await fetch(submissionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
        redirect: "follow",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const text = await response.text();
    let result: AppsScriptResponse = {};

    try {
      result = text ? JSON.parse(text) as AppsScriptResponse : {};
    } catch {
      result = { ok: false, error: text || "Google Apps Script returned an unreadable response." };
    }

    if (!response.ok || result.ok === false) {
      return NextResponse.json(
        { ok: false, error: result.error || `Google Apps Script failed with status ${response.status}.` },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unable to submit application." },
      { status: 500 },
    );
  }
}
