import { useState, useCallback } from 'react';
import jyutpingDict from '../data/jyutpingDict.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import { recordCharError } from '../utils/errorBank.js';

/**
 * Check if a character is punctuation that should be auto-skipped.
 */
function isPunctuation(ch) {
  if (!ch) return false;
  return /^[，。？！、；：「」『』""''.,!?;:\s]$/.test(ch);
}

/**
 * Hook for custom user-pasted text mode.
 *
 * Phase state machine:
 *   'input'    → user pastes text
 *   'preview'  → review grid, click to edit Jyutping
 *   'practice' → character-by-character typing
 *   'complete' → score summary
 */
export default function useCustomMode() {
  const [phase, setPhase] = useState('input');
  const [characters, setCharacters] = useState([]);
  const [charIndex, setCharIndex] = useState(0);
  const [unlockedUpTo, setUnlockedUpTo] = useState(-1);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState(null);  // null | 'correct' | 'incorrect'
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });

  const currentChar = characters[charIndex] || null;

  const progress = {
    current: charIndex + 1,
    total: characters.length,
    unlocked: unlockedUpTo + 1,
  };

  const hasUnknownChars = characters.some(
    (ch) => !isPunctuation(ch.char) && !ch.jyutping
  );

  const isComplete = phase === 'practice' && unlockedUpTo >= characters.length - 1;

  /**
   * Convert raw pasted text into character array with Jyutping lookup.
   */
  const convertText = useCallback((rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const chars = trimmed.split('').map((ch) => {
      // Skip whitespace/newlines
      if (/^\s$/.test(ch)) {
        return { char: ch, jyutping: null };
      }
      // Punctuation gets null jyutping (auto-skipped)
      if (isPunctuation(ch)) {
        return { char: ch, jyutping: null };
      }
      // Look up in dictionary; undefined if not found
      const jp = jyutpingDict[ch];
      return { char: ch, jyutping: jp || '' };
    });

    setCharacters(chars);
    setPhase('preview');
  }, []);

  /**
   * Manually correct Jyutping for a character during preview.
   */
  const updateJyutping = useCallback((index, newJyutping) => {
    setCharacters((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], jyutping: newJyutping };
      return next;
    });
  }, []);

  /**
   * Enter practice phase. Validates all non-punctuation chars have Jyutping.
   * Returns true if successful, false if there are unknown chars.
   */
  const startPractice = useCallback(() => {
    if (hasUnknownChars) {
      return false;
    }
    // Find first non-punctuation character
    let firstIdx = 0;
    while (firstIdx < characters.length && isPunctuation(characters[firstIdx]?.char)) {
      firstIdx++;
    }
    setCharIndex(firstIdx < characters.length ? firstIdx : 0);
    setUnlockedUpTo(firstIdx - 1); // punctuation before first char is pre-unlocked
    setPhase('practice');
    return true;
  }, [characters, hasUnknownChars]);

  /**
   * Submit answer for the current character.
   */
  const submitAnswer = useCallback(() => {
    if (result !== null) return;

    // Auto-skip punctuation
    if (isPunctuation(currentChar?.char)) {
      setResult('correct');
      setScore((s) => ({ ...s, correct: s.correct + 1 }));
      setUnlockedUpTo(charIndex);
      setUserInput('');
      return;
    }

    if (!currentChar || !currentChar.jyutping) return;

    const normalizedInput = normalizeJyutping(userInput);
    const normalizedAnswer = normalizeJyutping(currentChar.jyutping);

    if (normalizedInput === normalizedAnswer) {
      setResult('correct');
      setScore((s) => ({ ...s, correct: s.correct + 1 }));
      setUnlockedUpTo(charIndex);
    } else {
      setResult('incorrect');
      setScore((s) => ({ ...s, incorrect: s.incorrect + 1 }));
      recordCharError(currentChar.char, currentChar.jyutping, userInput);
    }
  }, [currentChar, userInput, result, charIndex]);

  /**
   * Move to the next character, skipping punctuation.
   */
  const nextChar = useCallback(() => {
    let nextIdx = charIndex + 1;

    // Skip over punctuation
    while (nextIdx < characters.length && isPunctuation(characters[nextIdx]?.char)) {
      setUnlockedUpTo(nextIdx);
      nextIdx++;
    }

    if (nextIdx >= characters.length) {
      // All done — set to complete
      setUnlockedUpTo(characters.length - 1);
    }

    setCharIndex(nextIdx);
    setResult(null);
    setUserInput('');
  }, [charIndex, characters]);

  /**
   * Retry current character after wrong answer.
   */
  const retry = useCallback(() => {
    setResult(null);
    setUserInput('');
  }, []);

  /**
   * Reset everything back to input phase.
   */
  const resetAll = useCallback(() => {
    setPhase('input');
    setCharacters([]);
    setCharIndex(0);
    setUnlockedUpTo(-1);
    setUserInput('');
    setResult(null);
    setScore({ correct: 0, incorrect: 0 });
  }, []);

  return {
    phase,
    characters,
    charIndex,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    score,
    currentChar,
    progress,
    hasUnknownChars,
    isComplete,
    // Actions
    convertText,
    updateJyutping,
    startPractice,
    submitAnswer,
    nextChar,
    retry,
    resetAll,
  };
}
