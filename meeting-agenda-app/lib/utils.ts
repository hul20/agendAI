import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes with clsx for conditional class joining.
 * twMerge handles conflicts (e.g., "px-4 px-6" → "px-6").
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
