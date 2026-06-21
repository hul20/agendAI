import { marked } from "marked";

/**
 * Convert markdown to sanitized HTML for email bodies.
 * Security: Strips potentially dangerous HTML tags and attributes.
 */
export function markdownToHtml(markdown: string): string {
  const rawHtml = marked(markdown, { async: false }) as string;
  return sanitizeHtml(rawHtml);
}

/**
 * Basic HTML sanitizer — strips script tags, event handlers, and dangerous elements.
 * This is a server-side sanitizer for email content generation.
 */
function sanitizeHtml(html: string): string {
  return (
    html
      // Remove script tags and their content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      // Remove event handlers (onclick, onerror, etc.)
      .replace(/\s*on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, "")
      // Remove javascript: protocol links
      .replace(/href\s*=\s*["']?\s*javascript\s*:/gi, 'href="')
      // Remove data: protocol links (can contain scripts)
      .replace(/href\s*=\s*["']?\s*data\s*:/gi, 'href="')
      // Remove iframe, object, embed, form tags
      .replace(/<\/?(?:iframe|object|embed|form)\b[^>]*>/gi, "")
      // Remove style tags (can contain expressions)
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
  );
}
