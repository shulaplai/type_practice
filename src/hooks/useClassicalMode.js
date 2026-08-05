import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import classicalTexts from '../data/classicalTexts.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import { recordCharError } from '../utils/errorBank.js';

/**
 * Fisher-Yates shuffle
 */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Check if a character is punctuation that should be auto-skipped.
 * Handles both Chinese and English punctuation marks.
 */
function isPunctuation(ch) {
  if (!ch) return false;
  return /^[，。？！、；：「」『』""''.,!?;:\s]$/.test(ch);
}

/**
 * Hook for character-by-character classical text mode.
 * User types Jyutping one character at a time to "unlock" each character.
 */
export default function useClassicalMode() {
  const queueRef = useRef(shuffle(classicalTexts));

  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState(null);  // null | 'correct' | 'incorrect'
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });

  // Track which characters have been unlocked (indices)
  const [unlockedUpTo, setUnlockedUpTo] = useState(-1); // all indices <= this are unlocked

  const currentText = queueRef.current[textIndex] || null;
  const currentChar = currentText?.characters[charIndex] || null;

  // Total characters across all texts
  const totalChars = queueRef.current.reduce((sum, t) => sum + t.characters.length, 0);

  // How many chars before the current text
  const charsBeforeCurrent = queueRef.current
    .slice(0, textIndex)
    .reduce((sum, t) => sum + t.characters.length, 0);
  const globalCharNumber = charsBeforeCurrent + charIndex + 1;

  const isTextComplete = currentText ? unlockedUpTo >= currentText.characters.length - 1 : false;
  const isAllComplete = textIndex >= queueRef.current.length - 1 && isTextComplete;

  const progress = {
    current: globalCharNumber,
    total: totalChars,
    textIndex,
    totalTexts: queueRef.current.length,
    currentTextChars: currentText?.characters.length || 0,
    currentCharInText: charIndex + 1,
  };

  /**
   * Submit answer for the current character
   */
  const submitAnswer = useCallback(() => {
    if (result !== null) return;

    // Auto-skip punctuation — treat as instantly correct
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
   * Move to the next character
   */
  const nextChar = useCallback(() => {
    if (!currentText) return;

    // Find next non-punctuation character index
    let nextIdx = charIndex + 1;
    while (nextIdx < currentText.characters.length && isPunctuation(currentText.characters[nextIdx]?.char)) {
      // Auto-unlock punctuation as we skip over it
      setUnlockedUpTo(nextIdx);
      nextIdx++;
    }

    if (nextIdx < currentText.characters.length) {
      setCharIndex(nextIdx);
    } else {
      // Move to next text
      const nextTextIdx = textIndex + 1;
      if (nextTextIdx < queueRef.current.length) {
        setTextIndex(nextTextIdx);
        setCharIndex(0);
        setUnlockedUpTo(-1);
        // Check if first char of new text is punctuation
        const firstChars = queueRef.current[nextTextIdx]?.characters || [];
        let firstValidIdx = 0;
        while (firstValidIdx < firstChars.length && isPunctuation(firstChars[firstValidIdx]?.char)) {
          firstValidIdx++;
        }
        if (firstValidIdx > 0) setUnlockedUpTo(firstValidIdx - 1);
        if (firstValidIdx < firstChars.length) setCharIndex(firstValidIdx);
      }
      // isAllComplete will become true if no more texts
    }
    setResult(null);
    setUserInput('');
  }, [charIndex, textIndex, currentText]);

  /**
   * Auto-detect: submit instantly when input matches, or auto-skip punctuation
   */
  useEffect(() => {
    if (result === null && currentChar) {
      // Auto-skip punctuation immediately
      if (isPunctuation(currentChar.char)) {
        submitAnswer();
        return;
      }
      // Normal auto-detect on exact match
      if (userInput.trim() && currentChar.jyutping) {
        const normalizedInput = normalizeJyutping(userInput);
        const normalizedAnswer = normalizeJyutping(currentChar.jyutping);
        if (normalizedInput === normalizedAnswer) {
          submitAnswer();
        }
      }
    }
  }, [userInput, currentChar, result, submitAnswer]);

  /**
   * Retry current character after wrong answer
   */
  const retry = useCallback(() => {
    setResult(null);
    setUserInput('');
  }, []);

  /**
   * Reset everything
   */
  const resetQueue = useCallback(() => {
    queueRef.current = shuffle(classicalTexts);
    setTextIndex(0);
    setCharIndex(0);
    setUserInput('');
    setResult(null);
    setUnlockedUpTo(-1);
    setScore({ correct: 0, incorrect: 0 });
  }, []);

  return {
    currentText,
    currentChar,
    charIndex,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    submitAnswer,
    nextChar,
    retry,
    progress,
    isTextComplete,
    isAllComplete,
    score,
    resetQueue,
  };
}
