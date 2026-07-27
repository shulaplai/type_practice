/**
 * Normalize Jyutping string for comparison:
 * - lowercase
 * - trim whitespace
 * - collapse multiple spaces
 * - remove ALL punctuation (only keep letters, digits, spaces)
 */
export function normalizeJyutping(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[；;]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s]/g, '');  // strip all non-word, non-space characters
}
