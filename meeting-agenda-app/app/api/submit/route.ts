import { NextRequest, NextResponse } from "next/server";
import { createMeetingRecord, updateAgenda } from "@/lib/airtable";
import { generateAgenda } from "@/lib/openai";
import {
  validateRequiredFields,
  isValidDateString,
  isWithinMaxLength,
  sanitizeString,
} from "@/lib/validation";

/**
 * POST /api/submit
 * Saves the meeting form data to Airtable and generates an agenda via OpenAI.
 * Returns the record ID and generated agenda markdown.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ─── Input Validation ───
    const validationError = validateRequiredFields(body, [
      "senderName",
      "meetingDate",
      "meetingTime",
      "meetingDuration",
      "attendees",
      "meetingDetails",
    ]);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { senderName, meetingDate, meetingTime, meetingDuration, attendees, meetingDetails, createCalendarEvent } = body;

    // Type checks
    if (
      typeof senderName !== "string" ||
      typeof meetingDate !== "string" ||
      typeof meetingTime !== "string" ||
      typeof meetingDuration !== "string" ||
      typeof attendees !== "string" ||
      typeof meetingDetails !== "string"
    ) {
      return NextResponse.json(
        { error: "All fields must be strings" },
        { status: 400 }
      );
    }

    // Date validation
    if (!isValidDateString(meetingDate)) {
      return NextResponse.json(
        { error: "Invalid date format. Expected YYYY-MM-DD." },
        { status: 400 }
      );
    }

    // Length limits
    if (!isWithinMaxLength(senderName, 200)) {
      return NextResponse.json(
        { error: "Sender name is too long (max 200 characters)." },
        { status: 400 }
      );
    }
    if (!isWithinMaxLength(meetingDetails, 5000)) {
      return NextResponse.json(
        { error: "Meeting details are too long (max 5000 characters)." },
        { status: 400 }
      );
    }
    if (!isWithinMaxLength(attendees, 2000)) {
      return NextResponse.json(
        { error: "Attendees list is too long (max 2000 characters)." },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitized = {
      senderName: sanitizeString(senderName),
      meetingDate: sanitizeString(meetingDate),
      meetingTime: sanitizeString(meetingTime),
      meetingDuration: sanitizeString(meetingDuration),
      attendees: sanitizeString(attendees),
      meetingDetails: sanitizeString(meetingDetails),
    };

    // Boolean flag for calendar event creation (defaults to true)
    const shouldCreateCalendarEvent = createCalendarEvent !== false;

    // 1. Save to Airtable
    const recordId = await createMeetingRecord(sanitized);

    // 2. Generate agenda via OpenAI
    const agenda = await generateAgenda({
      senderName: sanitized.senderName,
      meetingDate: sanitized.meetingDate,
      meetingTime: sanitized.meetingTime,
      meetingDuration: sanitized.meetingDuration,
      meetingDetails: sanitized.meetingDetails,
    });

    // 3. Update Airtable record with generated agenda
    await updateAgenda(recordId, agenda, "generated");

    return NextResponse.json({ recordId, agenda, createCalendarEvent: shouldCreateCalendarEvent });
  } catch (error) {
    console.error("[API /submit] Error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
