import { NextRequest, NextResponse } from "next/server";
import { updateAgenda } from "@/lib/airtable";
import { validateRequiredFields, isWithinMaxLength } from "@/lib/validation";

/**
 * PATCH /api/update-agenda
 * Saves manual edits to the agenda markdown in Airtable.
 * Used by the auto-save debounce in the editor.
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    // ─── Input Validation ───
    const validationError = validateRequiredFields(body, [
      "recordId",
      "agenda",
    ]);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { recordId, agenda } = body;

    if (typeof recordId !== "string" || typeof agenda !== "string") {
      return NextResponse.json(
        { error: "Invalid field types." },
        { status: 400 }
      );
    }

    if (!isWithinMaxLength(agenda, 15000)) {
      return NextResponse.json(
        { error: "Agenda content exceeds maximum length." },
        { status: 400 }
      );
    }

    await updateAgenda(recordId, agenda);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API /update-agenda] Error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
