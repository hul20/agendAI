// lib/recipients.ts — localStorage-based past recipient memory

const STORAGE_KEY = "agendai_recipients";
const MAX_RECIPIENTS = 50;

export function getRecipients(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

export function addRecipients(emails: string[]): void {
  if (typeof window === "undefined") return;
  const existing = getRecipients();
  const normalized = emails.map((e) => e.trim().toLowerCase()).filter(Boolean);
  const merged = Array.from(new Set([...existing, ...normalized]));
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(merged.slice(0, MAX_RECIPIENTS))
  );
}

export function removeRecipient(email: string): void {
  if (typeof window === "undefined") return;
  const existing = getRecipients();
  const updated = existing.filter((e) => e !== email.toLowerCase().trim());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
