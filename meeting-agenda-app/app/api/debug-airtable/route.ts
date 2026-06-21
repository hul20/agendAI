import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = process.env.AIRTABLE_TABLE_NAME;

  // Show masked values so you can confirm which token is loaded
  const maskedKey = apiKey
    ? `${apiKey.slice(0, 10)}...${apiKey.slice(-6)}`
    : "MISSING";

  // Direct fetch to Airtable REST API (bypass the SDK) to isolate the issue
  let airtableResult: { ok: boolean; status?: number; body?: unknown } = { ok: false };
  if (apiKey && baseId && tableName) {
    try {
      const encodedTable = encodeURIComponent(tableName);
      const res = await fetch(
        `https://api.airtable.com/v0/${baseId}/${encodedTable}?maxRecords=1`,
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );
      const body = await res.json();
      airtableResult = { ok: res.ok, status: res.status, body };
    } catch (e) {
      airtableResult = { ok: false, body: String(e) };
    }
  }

  return NextResponse.json({
    env: {
      AIRTABLE_API_KEY: maskedKey,
      AIRTABLE_BASE_ID: baseId ?? "MISSING",
      AIRTABLE_TABLE_NAME: tableName ?? "MISSING",
    },
    airtableTest: airtableResult,
  });
}
