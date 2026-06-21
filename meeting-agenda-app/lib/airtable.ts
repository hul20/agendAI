import Airtable from "airtable";

// ─── Environment Validation ───
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const AIRTABLE_TABLE_NAME = process.env.AIRTABLE_TABLE_NAME;

if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID || !AIRTABLE_TABLE_NAME) {
  console.warn(
    "[Airtable] Missing environment variables. Airtable operations will fail at runtime."
  );
}

// ─── Airtable Client ───
const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(
  AIRTABLE_BASE_ID!
);

const table = () => base(AIRTABLE_TABLE_NAME!);

// ─── Types ───
export interface MeetingFormData {
  senderName: string;
  meetingDate: string;
  meetingTime: string;
  meetingDuration: string;
  attendees: string;
  meetingDetails: string;
}

// ─── CRUD Operations ───

/**
 * Create a new meeting record in Airtable.
 * Returns the Airtable record ID.
 */
export async function createMeetingRecord(
  data: MeetingFormData
): Promise<string> {
  try {
    const record = await table().create({
      "Sender Name": data.senderName.trim(),
      "Meeting Date": data.meetingDate,
      "Meeting Time": data.meetingTime,
      "Meeting Duration": data.meetingDuration,
      Attendees: data.attendees.trim(),
      "Meeting Details": data.meetingDetails.trim(),
      Status: "pending",
    });
    return record.id;
  } catch (error) {
    console.error("[Airtable] Failed to create meeting record:", error);
    throw new Error("Failed to save meeting data. Please try again.");
  }
}

/**
 * Update the generated agenda and status for a record.
 */
export async function updateAgenda(
  recordId: string,
  agenda: string,
  status: "pending" | "generated" | "sent" = "generated"
): Promise<void> {
  try {
    await table().update(recordId, {
      "Generated Agenda": agenda,
      Status: status,
    });
  } catch (error) {
    console.error("[Airtable] Failed to update agenda:", error);
    throw new Error("Failed to save agenda. Please try again.");
  }
}

/**
 * Fetch a single record by ID.
 */
export async function getRecord(recordId: string) {
  try {
    const record = await table().find(recordId);
    return {
      id: record.id,
      senderName: record.get("Sender Name") as string,
      meetingDate: record.get("Meeting Date") as string,
      meetingTime: record.get("Meeting Time") as string,
      meetingDuration: record.get("Meeting Duration") as string,
      attendees: record.get("Attendees") as string,
      meetingDetails: record.get("Meeting Details") as string,
      generatedAgenda: record.get("Generated Agenda") as string,
      status: record.get("Status") as string,
      createdAt: record.get("Created At") as string,
    };
  } catch (error) {
    console.error("[Airtable] Failed to fetch record:", error);
    throw new Error("Meeting record not found.");
  }
}

/**
 * Fetch all records, sorted by creation date descending.
 */
export async function getAllRecords() {
  try {
    const records = await table()
      .select({ sort: [{ field: "Created At", direction: "desc" }] })
      .all();

    return records.map((record) => ({
      id: record.id,
      senderName: record.get("Sender Name") as string,
      meetingDate: record.get("Meeting Date") as string,
      attendees: record.get("Attendees") as string,
      meetingDetails: record.get("Meeting Details") as string,
      generatedAgenda: record.get("Generated Agenda") as string,
      status: record.get("Status") as string,
      createdAt: record.get("Created At") as string,
    }));
  } catch (error) {
    console.error("[Airtable] Failed to fetch records:", error);
    throw new Error("Failed to load meeting history.");
  }
}
