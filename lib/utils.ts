import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a timestamp into a human-readable string.
 * - Same day → "2:34 PM"
 * - Same year → "Feb 15, 2:34 PM"
 * - Different year → "Feb 15 2023, 2:34 PM"
 */
export function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();

  const timeStr = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) return timeStr;

  const month = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();

  if (date.getFullYear() === now.getFullYear()) {
    return `${month} ${day}, ${timeStr}`;
  }

  return `${month} ${day} ${date.getFullYear()}, ${timeStr}`;
}

/**
 * Truncate a string to n characters, appending "…" if truncated.
 */
export function truncate(str: string, n: number): string {
  if (str.length <= n) return str;
  return str.slice(0, n) + "…";
}

/**
 * Extract all URLs from a text string.
 */
export function extractUrls(text: string): string[] {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
  return text.match(urlRegex) ?? [];
}
