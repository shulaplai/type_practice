/**
 * Normalize Jyutping string for comparison:
 * - lowercase
 * - trim whitespace
 * - collapse multiple spaces
 * - keep only alphanumeric, space, and basic punctuation
 */
export function normalizeJyutping(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/；/g, ' ')
    .replace(/;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 ,.?!/-]/g, '');
}
