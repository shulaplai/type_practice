import { useState, useCallback, useRef, useEffect } from 'react';
import { normalizeJyutping } from '../utils/jyutping.js';
import { getErrorBank, recordCharError } from '../utils/errorBank.js';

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
 * Hook for the 錯字簿 review session: build a shuffled queue from the
 * error bank and practice each char with the same progressive-unlock
 * mechanics as Classical mode.
 *
 * Phases: 'ready' (bank overview) | 'session' (review practice)
 */
export default function useReviewMode() {
  const queueRef = useRef([]);
  const [phase, setPhase] = useState('ready');
  const [bank, setBank] = useState(() => getErrorBank());
  const [index, setIndex] = useState(0);
  const [unlockedUpTo, setUnlockedUpTo] = useState(-1);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState(null); // null | 'correct' | 'incorrect'
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });

  const queue = queueRef.current;
  const currentChar = queue[index] || null;
  const isComplete =
    phase === 'session' && queue.length > 0 && unlockedUpTo >= queue.length - 1;

  const progress = {
    current: index + 1,
    total: queue.length,
    poemIndex: 0,
    totalPoems: 1,
    currentCharInText: index + 1,
    currentTextChars: queue.length,
  };

  /** Re-read the bank from localStorage (sorted by count desc). */
  const refreshBank = useCallback(() => {
    setBank(getErrorBank());
  }, []);

  /** Start a review session from a shuffled snapshot of the bank. */
  const startReview = useCallback(() => {
    queueRef.current = shuffle(
      getErrorBank().map(({ char, jyutping, count }) => ({ char, jyutping, count }))
    );
    setIndex(0);
    setUnlockedUpTo(-1);
    setUserInput('');
    setResult(null);
    setScore({ correct: 0, incorrect: 0 });
    setPhase('session');
  }, []);

  const submitAnswer = useCallback(() => {
    if (result !== null || !currentChar) return;

    const normalizedInput = normalizeJyutping(userInput);
    const normalizedAnswer = normalizeJyutping(currentChar.jyutping);

    if (normalizedInput === normalizedAnswer) {
      setResult('correct');
      setScore((s) => ({ ...s, correct: s.correct + 1 }));
      setUnlockedUpTo(index);
    } else {
      setResult('incorrect');
      setScore((s) => ({ ...s, incorrect: s.incorrect + 1 }));
      // Re-wrong during review bumps the bank count again
      recordCharError(currentChar.char, currentChar.jyutping, userInput);
    }
  }, [currentChar, userInput, result, index]);

  const nextChar = useCallback(() => {
    const next = index + 1;
    if (next < queue.length) {
      setIndex(next);
    } else {
      setUnlockedUpTo(queue.length - 1); // signal completion
    }
    setResult(null);
    setUserInput('');
  }, [index, queue]);

  // Auto-detect: submit instantly when input matches the correct Jyutping
  useEffect(() => {
    if (result === null && currentChar && userInput.trim()) {
      const normalizedInput = normalizeJyutping(userInput);
      const normalizedAnswer = normalizeJyutping(currentChar.jyutping);
      if (normalizedInput === normalizedAnswer) {
        submitAnswer();
      }
    }
  }, [userInput, currentChar, result, submitAnswer]);

  /** Retry current char after a wrong answer. */
  const retry = useCallback(() => {
    setResult(null);
    setUserInput('');
  }, []);

  /** Back to the bank overview, refreshing counts. */
  const exitReview = useCallback(() => {
    setPhase('ready');
    refreshBank();
  }, [refreshBank]);

  return {
    phase,
    bank,
    queue,
    currentChar,
    index,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    score,
    progress,
    isComplete,
    refreshBank,
    startReview,
    submitAnswer,
    nextChar,
    retry,
    exitReview,
  };
}
