import { NextResponse } from "next/server";
import { getAllRecords } from "@/lib/airtable";

/**
 * GET /api/records
 * Fetch all meeting records for the history page.
 */
export async function GET() {
  try {
    const records = await getAllRecords();
    return NextResponse.json(records);
  } catch (error) {
    console.error("[API /records] Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to load records";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
