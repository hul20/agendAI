import { NextRequest, NextResponse } from "next/server";
import { getRecord } from "@/lib/airtable";

/**
 * GET /api/record/[id]
 * Fetch a single meeting record by Airtable ID.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Missing record ID" },
        { status: 400 }
      );
    }

    // Basic format validation for Airtable record IDs (starts with "rec")
    if (!id.startsWith("rec")) {
      return NextResponse.json(
        { error: "Invalid record ID format" },
        { status: 400 }
      );
    }

    const record = await getRecord(id);
    return NextResponse.json(record);
  } catch (error) {
    console.error("[API /record] Error:", error);
    const message =
      error instanceof Error ? error.message : "Record not found";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
