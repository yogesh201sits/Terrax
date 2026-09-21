import type { TerraxError } from "./types";

function normalize(value: string | null): string {
  if (!value) return "";

  return value
    .toLowerCase()
    .trim()
    .replace(/\b[0-9a-f]{8,}\b/g, "<id>")
    .replace(/\b\d+\b/g, "<number>")
    .replace(/\s+/g, " ");
}

function extractErrorMessage(message: string | null): string {
  if (!message) return "";

  const tracebackMarkers = [
    "traceback (most recent call last):",
    "\ntraceback (most recent call last):",
    "\n\ntraceback (most recent call last):",
  ];

  const lowerMessage = message.toLowerCase();

  let cutIndex = -1;

  for (const marker of tracebackMarkers) {
    const index = lowerMessage.indexOf(marker);

    if (index !== -1) {
      cutIndex = index;
      break;
    }
  }

  if (cutIndex !== -1) {
    return message.slice(0, cutIndex);
  }

  return message;
}

export function createErrorFingerprint(
  error: TerraxError,
): string {
  const message = extractErrorMessage(error.message);

  const parts = [
    normalize(error.type),
    normalize(message),
    normalize(error.spanName),
  ];

  return parts.join("|");
}