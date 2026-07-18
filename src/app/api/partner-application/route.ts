import ky, { NetworkError, TimeoutError } from "ky";
import { NextResponse } from "next/server";
import { withApplicationUniqueId } from "../../lib/application-unique-id";
import { partnerApplicationPayloadSchema } from "../../lib/partner-application";

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const endpoint = process.env.PARTNER_APPLICATION_SCRIPT_URL;
  if (!endpoint) {
    return NextResponse.json({ error: "PARTNER_APPLICATION_SCRIPT_URL is not configured", ok: false }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON payload", ok: false }, { status: 400 });
    }
    throw error;
  }

  const payload = isJsonObject(body) ? withApplicationUniqueId(body, "partner") : body;
  const parsed = partnerApplicationPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid partner application payload", ok: false }, { status: 400 });
  }

  try {
    await ky.post(endpoint, { json: parsed.data, throwHttpErrors: false, timeout: 120_000 });
  } catch (error) {
    if (error instanceof TimeoutError) {
      return NextResponse.json({ ok: true, warning: "Apps Script accepted the request but did not respond before the timeout" });
    }
    if (error instanceof NetworkError) {
      return NextResponse.json({ ok: true, warning: "Apps Script accepted the request but the network response failed" });
    }
    throw error;
  }

  return NextResponse.json({ ok: true });
}
