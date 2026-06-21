import { NextRequest, NextResponse } from "next/server";
import { updateAgenda } from "@/lib/airtable";
import { markdownToHtml } from "@/lib/markdown";
import { triggerEmailWebhook } from "@/lib/email";
import { validateRequiredFields, sanitizeString } from "@/lib/validation";

/**
 * POST /api/send
 * Converts agenda to HTML, triggers n8n webhook to send emails,
 * and updates the Airtable record status to "sent".
 *
 * startDateTime / endDateTime are computed client-side (browser timezone)
 * by SendModal and passed through here unchanged.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ─── Input Validation ───
    const validationError = validateRequiredFields(body, [
      "recordId",
      "agenda",
      "senderName",
      "meetingDate",
      "attendees",
    ]);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const {
      recordId,
      agenda,
      senderName,
      meetingDate,
      attendees,
      createCalendarEvent,
      startDateTime,  // e.g. "2026-06-23T09:00:00.000+08:00"
      endDateTime,    // e.g. "2026-06-23T09:45:00.000+08:00"
      subject,        // Pre-computed subject from client
    } = body;

    // Type checks
    if (
      typeof recordId !== "string" ||
      typeof agenda !== "string" ||
      typeof senderName !== "string" ||
      typeof meetingDate !== "string" ||
      typeof attendees !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid field types." },
        { status: 400 }
      );
    }

    // Convert markdown to sanitized HTML
    const agendaHtml = markdownToHtml(agenda);

    // Build email HTML body
    const emailHtml = `
      <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 680px; margin: 0 auto; color: #1a1a2e;">
        <p>Hello,</p>
        <p>You are invited to attend the following meeting. Please review the agenda below prior to the meeting.</p>
        <hr style="border: 1px solid #e5e7eb; margin: 24px 0;" />
        ${agendaHtml}
        <hr style="border: 1px solid #e5e7eb; margin: 24px 0;" />
        <p>Thank you,<br/><strong>${sanitizeString(senderName)}</strong></p>
      </div>
    `;

    // Trigger n8n webhook (startDateTime/endDateTime passed through as-is)
    await triggerEmailWebhook({
      to: sanitizeString(attendees),
      subject,
      html: emailHtml,
      createCalendarEvent: createCalendarEvent !== false,
      startDateTime: startDateTime ?? null,
      endDateTime: endDateTime ?? null,
      meetingDate,
    });

    // Mark as sent in Airtable
    await updateAgenda(recordId, agenda, "sent");

    return NextResponse.json({ success: true, subject });
  } catch (error) {
    console.error("[API /send] Error:", error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
