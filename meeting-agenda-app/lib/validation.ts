/**
 * Input validation utilities for API routes.
 * Centralizes validation logic to prevent duplication and ensure consistency.
 */

/**
 * Validate that required string fields are present and non-empty.
 * Returns an error message if validation fails, or null if valid.
 */
export function validateRequiredFields(
  body: Record<string, unknown>,
  fields: string[]
): string | null {
  for (const field of fields) {
    const value = body[field];
    if (value === undefined || value === null) {
      return `Missing required field: ${field}`;
    }
    if (typeof value === "string" && value.trim().length === 0) {
      return `Field "${field}" cannot be empty`;
    }
  }
  return null;
}

/**
 * Validate a date string is in YYYY-MM-DD format.
 */
export function isValidDateString(date: string): boolean {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) return false;

  const parsed = new Date(date);
  return !isNaN(parsed.getTime());
}

/**
 * Validate that a string does not exceed a maximum length.
 */
export function isWithinMaxLength(value: string, maxLength: number): boolean {
  return value.length <= maxLength;
}

/**
 * Sanitize a string by trimming whitespace and removing control characters.
 */
export function sanitizeString(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.trim().replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
}
