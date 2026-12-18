const INTEGER = /^-?\d+$/;

/** Parses a whole number typed by the user; returns null for blank or non-integer text. */
export function parseIntegerInput(raw: string): number | null {
  const text = raw.trim();
  if (!INTEGER.test(text)) return null;
  const value = Number(text);
  return Number.isSafeInteger(value) ? value : null;
}
