/**
 * Email helper — triggers n8n webhook to send emails.
 * Security: Validates webhook URL exists, handles timeouts, and sanitizes inputs.
 */

const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const WEBHOOK_TIMEOUT_MS = 15000; // 15 second timeout

export interface SendEmailParams {
  to: string; // Comma-separated email addresses
  subject: string;
  html: string;
  createCalendarEvent?: boolean;
  startDateTime?: string | null; // ISO 8601 local datetime e.g. "2026-06-23T09:00:00"
  endDateTime?: string | null;   // ISO 8601 local datetime e.g. "2026-06-23T09:45:00"
  meetingDate?: string;          // YYYY-MM-DD for reference
}

/**
 * Trigger the n8n webhook to send an email.
 * Throws a user-friendly error on failure.
 */
export async function triggerEmailWebhook(
  params: SendEmailParams
): Promise<void> {
  if (!N8N_WEBHOOK_URL) {
    throw new Error(
      "Email service is not configured. Please set N8N_WEBHOOK_URL."
    );
  }

  // Validate email format (basic check)
  const emails = params.to.split(",").map((e) => e.trim());
  for (const email of emails) {
    if (!isValidEmail(email)) {
      throw new Error(`Invalid email address: ${email}`);
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: params.to,
        subject: params.subject,
        html: params.html,
        createCalendarEvent: params.createCalendarEvent ?? true,
        ...(params.startDateTime ? { startDateTime: params.startDateTime } : {}),
        ...(params.endDateTime   ? { endDateTime:   params.endDateTime   } : {}),
        ...(params.meetingDate   ? { meetingDate:   params.meetingDate   } : {}),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(
        `[Email] Webhook returned status ${response.status}:`,
        await response.text().catch(() => "No body")
      );
      throw new Error("Email service returned an error. Please try again.");
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error("Email service timed out. Please try again.");
      }
      if (error.message.includes("Email service")) {
        throw error;
      }
    }
    console.error("[Email] Webhook trigger failed:", error);
    throw new Error("Failed to send email. Please try again.");
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Basic email validation using a standard regex pattern.
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
