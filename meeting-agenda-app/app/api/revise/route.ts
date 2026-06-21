import { NextRequest, NextResponse } from "next/server";
import { reviseAgenda } from "@/lib/openai";
import { updateAgenda } from "@/lib/airtable";
import {
  validateRequiredFields,
  isWithinMaxLength,
  sanitizeString,
} from "@/lib/validation";

/**
 * POST /api/revise
 * Revises an existing agenda using OpenAI based on a user instruction.
 * Maintains conversation history for contextual revisions.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ─── Input Validation ───
    const validationError = validateRequiredFields(body, [
      "recordId",
      "currentAgenda",
      "instruction",
    ]);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { recordId, currentAgenda, instruction, history } = body;

    // Type checks
    if (
      typeof recordId !== "string" ||
      typeof currentAgenda !== "string" ||
      typeof instruction !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid field types." },
        { status: 400 }
      );
    }

    // Length limits
    if (!isWithinMaxLength(instruction, 2000)) {
      return NextResponse.json(
        {
          error: "Revision instruction is too long (max 2000 characters).",
        },
        { status: 400 }
      );
    }
    if (!isWithinMaxLength(currentAgenda, 10000)) {
      return NextResponse.json(
        { error: "Agenda content exceeds maximum length." },
        { status: 400 }
      );
    }

    // Validate history array (if provided)
    const conversationHistory = Array.isArray(history)
      ? history
          .filter(
            (
              entry: unknown
            ): entry is { role: "user" | "assistant"; content: string } =>
              typeof entry === "object" &&
              entry !== null &&
              "role" in entry &&
              "content" in entry &&
              (entry.role === "user" || entry.role === "assistant") &&
              typeof entry.content === "string"
          )
          .slice(-10) // Limit history depth
      : [];

    const revised = await reviseAgenda({
      currentAgenda: sanitizeString(currentAgenda),
      revisionInstruction: sanitizeString(instruction),
      conversationHistory,
    });

    await updateAgenda(recordId, revised, "generated");

    return NextResponse.json({ agenda: revised });
  } catch (error) {
    console.error("[API /revise] Error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
