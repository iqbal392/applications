import ky, { NetworkError, TimeoutError } from "ky";
import { NextResponse } from "next/server";
import { partnerApplicationPayloadSchema } from "../../lib/partner-application";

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

  const parsed = partnerApplicationPayloadSchema.safeParse(body);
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
