import type { TerraxError } from "./types";

function normalize(value: string | null): string {
  if (!value) {
    return "";
  }

  return value
    .toLowerCase()
    .trim()
    .replace(/\b[0-9a-f]{8,}\b/g, "<id>")
    .replace(/\b\d+\b/g, "<number>")
    .replace(/\s+/g, " ");
}

export function createErrorFingerprint(
  error: TerraxError,
): string {
  const parts = [
    normalize(error.type),
    normalize(error.message),
    normalize(error.spanName),
  ];

  return parts.join("|");
}