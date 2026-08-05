import { normalizeJyutping } from './jyutping.js';

export const ERROR_BANK_KEY = 'jyutpingErrorBank';

function saveBank(bank) {
  try {
    localStorage.setItem(ERROR_BANK_KEY, JSON.stringify(bank));
  } catch {
    // storage unavailable (private mode / quota) — silently skip
  }
}

/**
 * Read the error bank from localStorage, sorted by most-missed first.
 * Corrupt / missing data degrades to an empty list.
 *
 * Entry shape: { char, jyutping, count, firstWrongAt, lastWrongAt, lastWrongInput }
 */
export function getErrorBank() {
  try {
    const raw = localStorage.getItem(ERROR_BANK_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((e) => e && typeof e.char === 'string' && e.jyutping)
      .sort((a, b) => b.count - a.count);
  } catch {
    return [];
  }
}

/**
 * Record a single wrongly-typed character, deduping by char.
 */
export function recordCharError(char, jyutping, wrongInput = '') {
  if (!char || !jyutping) return;
  const bank = getErrorBank();
  const now = Date.now();
  const idx = bank.findIndex((e) => e.char === char);
  if (idx >= 0) {
    bank[idx].count += 1;
    bank[idx].lastWrongAt = now;
    bank[idx].lastWrongInput = wrongInput;
  } else {
    bank.push({ char, jyutping, count: 1, firstWrongAt: now, lastWrongAt: now, lastWrongInput: wrongInput });
  }
  saveBank(bank);
}

/**
 * Record the wrongly-typed characters of a whole poem line (space-separated
 * syllables aligned 1:1 with the chars of `chinese`).
 *
 * When shapes align exactly, zip-compare. Otherwise fall back to a best-effort
 * bag match so misalignments don't crash or record false positives.
 */
export function recordLineErrors(chinese, correctJyutping, wrongInput) {
  const chars = [...chinese]; // code-point iteration (surrogate-safe)
  const correct = (correctJyutping || '').trim().split(/\s+/).filter(Boolean);
  const input = (wrongInput || '').trim().split(/\s+/).filter(Boolean);

  if (chars.length === correct.length && chars.length === input.length) {
    chars.forEach((ch, i) => {
      if (normalizeJyutping(input[i]) !== normalizeJyutping(correct[i])) {
        recordCharError(ch, correct[i], input[i]);
      }
    });
    return;
  }

  // Best-effort: a char is wrong if its correct syllable can't be matched in the input.
  const inputCounts = new Map();
  input.forEach((s) => {
    const n = normalizeJyutping(s);
    inputCounts.set(n, (inputCounts.get(n) || 0) + 1);
  });
  const consumed = new Map();
  chars.forEach((ch, i) => {
    const corSyl = correct[i];
    if (!corSyl) return; // data mismatch — skip
    const n = normalizeJyutping(corSyl);
    const remaining = (inputCounts.get(n) || 0) - (consumed.get(n) || 0);
    if (remaining <= 0) {
      recordCharError(ch, corSyl, input[Math.min(i, input.length - 1)] || '');
    } else {
      consumed.set(n, (consumed.get(n) || 0) + 1); // matched once — don't double-count dup chars
    }
  });
}

/** Remove a single char from the bank. */
export function removeError(char) {
  saveBank(getErrorBank().filter((e) => e.char !== char));
}

/** Clear the whole bank. */
export function clearAll() {
  saveBank([]);
}
