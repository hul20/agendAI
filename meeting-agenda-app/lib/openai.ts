import OpenAI from "openai";

// ─── Environment Validation ───
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn(
    "[OpenAI] Missing OPENAI_API_KEY. AI operations will fail at runtime."
  );
}

// ─── OpenAI Client ───
const client = new OpenAI({ apiKey: OPENAI_API_KEY });

// ─── Constants ───
const MODEL = "gpt-4o-mini" as const;
const MAX_TOKENS_GENERATE = 1500;
const MAX_TOKENS_REVISE = 1500;
const TEMPERATURE_GENERATE = 0.7;
const TEMPERATURE_REVISE = 0.6;

// ─── Types ───
export interface GenerateAgendaParams {
  senderName: string;
  meetingDate: string;
  meetingTime: string;
  meetingDuration: string;
  meetingDetails: string;
}

export interface ReviseAgendaParams {
  currentAgenda: string;
  revisionInstruction: string;
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>;
}

// ─── Prompt Templates ───

const SYSTEM_PROMPT_GENERATE = `You are an expert meeting facilitator and business communication specialist. 
Your task is to create professional, structured meeting agendas that follow best practices in meeting management.

Rules:
- Follow established corporate meeting agenda formats
- Allocate realistic time blocks based on topic complexity
- Always include: Opening, main agenda items, action items, closing
- Use clear markdown formatting with headers, bold text, and bullet points
- Be concise yet comprehensive
- Estimated total meeting time should feel realistic (45-90 mins for standard meetings)
- Each agenda item should have a clear objective, not just a topic label
- Do NOT include any executable code, scripts, or HTML tags in the output
- Output ONLY valid markdown content`;

const SYSTEM_PROMPT_REVISE = `You are an expert meeting agenda editor.
The user will give you an existing meeting agenda in markdown and an instruction to revise it.
Return ONLY the revised agenda in markdown — no preamble, no explanation, just the updated agenda.
Do NOT include any executable code, scripts, or HTML tags in the output.
Output ONLY valid markdown content.`;

// ─── API Functions ───

/**
 * Generate a meeting agenda from form data.
 * Security: Prompts are constructed server-side; user input is treated as data only.
 */
export async function generateAgenda(
  params: GenerateAgendaParams
): Promise<string> {
  // Input length validation to prevent prompt injection via excessively long inputs
  if (params.meetingDetails.length > 5000) {
    throw new Error("Meeting details exceed maximum length (5000 characters).");
  }
  if (params.senderName.length > 200) {
    throw new Error("Sender name exceeds maximum length (200 characters).");
  }

  const userPrompt = `Create a professional meeting agenda with the following details:

Organizer: ${params.senderName}
Date: ${params.meetingDate}
Time: ${params.meetingTime}
Duration: ${params.meetingDuration}
Meeting Details: ${params.meetingDetails}

Format the agenda in clean markdown. Include:
1. Meeting header (date, time, organizer, total duration)
2. Meeting objective (1-2 sentences)
3. Agenda items with time allocations that sum to exactly ${params.meetingDuration} and include bullet-point discussion notes
4. Action items section
5. Closing remarks`;

  try {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_GENERATE },
        { role: "user", content: userPrompt },
      ],
      temperature: TEMPERATURE_GENERATE,
      max_tokens: MAX_TOKENS_GENERATE,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI returned an empty response.");
    }

    return content;
  } catch (error) {
    if (error instanceof Error && error.message.includes("maximum length")) {
      throw error; // Re-throw validation errors as-is
    }
    console.error("[OpenAI] Agenda generation failed:", error);
    throw new Error(
      "Failed to generate agenda. Please check your API key and try again."
    );
  }
}

/**
 * Revise an existing agenda with a user instruction.
 * Maintains conversation history for contextual revisions.
 */
export async function reviseAgenda(
  params: ReviseAgendaParams
): Promise<string> {
  // Input validation
  if (params.revisionInstruction.length > 2000) {
    throw new Error(
      "Revision instruction exceeds maximum length (2000 characters)."
    );
  }
  if (params.currentAgenda.length > 10000) {
    throw new Error("Agenda content exceeds maximum length.");
  }
  // Limit conversation history depth to prevent token abuse
  const trimmedHistory = params.conversationHistory.slice(-10);

  const messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }> = [
    { role: "system", content: SYSTEM_PROMPT_REVISE },
    ...trimmedHistory,
    {
      role: "user",
      content: `Current agenda:\n\n${params.currentAgenda}\n\nRevision instruction: ${params.revisionInstruction}`,
    },
  ];

  try {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages,
      temperature: TEMPERATURE_REVISE,
      max_tokens: MAX_TOKENS_REVISE,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI returned an empty response.");
    }

    return content;
  } catch (error) {
    if (error instanceof Error && error.message.includes("maximum length")) {
      throw error;
    }
    console.error("[OpenAI] Agenda revision failed:", error);
    throw new Error("Failed to revise agenda. Please try again.");
  }
}
