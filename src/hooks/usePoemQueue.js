import { useState, useCallback, useRef } from 'react';
import poems from '../data/poems.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import { recordLineErrors } from '../utils/errorBank.js';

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

export default function usePoemQueue() {
  // Shuffle once on mount
  const queueRef = useRef(shuffle(poems));

  const [poemIndex, setPoemIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState(null);           // null | 'correct' | 'incorrect'
  const [isQueueFinished, setIsQueueFinished] = useState(false);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [submittedInput, setSubmittedInput] = useState('');  // save what user typed for feedback

  const totalLines = queueRef.current.reduce((sum, p) => sum + p.lines.length, 0);
  const currentPoem = queueRef.current[poemIndex] || null;
  const currentLine = currentPoem?.lines[lineIndex] || null;

  // Calculate how many lines come before the current poem
  const linesBeforeCurrent = queueRef.current
    .slice(0, poemIndex)
    .reduce((sum, p) => sum + p.lines.length, 0);
  const globalLineNumber = linesBeforeCurrent + lineIndex + 1;

  const progress = {
    line: globalLineNumber,
    total: totalLines,
    poemIndex: poemIndex,
    totalPoems: queueRef.current.length,
    currentPoemLines: currentPoem?.lines.length || 0,
    currentLineInPoem: lineIndex + 1,
  };

  /**
   * Compare user input with correct Jyutping
   */
  const submitAnswer = useCallback(() => {
    if (!currentLine || result !== null) return;

    const normalizedInput = normalizeJyutping(userInput);
    const normalizedAnswer = normalizeJyutping(currentLine.jyutping);

    if (normalizedInput === normalizedAnswer) {
      setResult('correct');
      setScore((s) => ({ ...s, correct: s.correct + 1 }));
      setSubmittedInput(userInput);
    } else {
      setResult('incorrect');
      setScore((s) => ({ ...s, incorrect: s.incorrect + 1 }));
      setSubmittedInput(userInput);
      // Best-effort per-character diff so wrong chars land in the error bank
      recordLineErrors(currentLine.chinese, currentLine.jyutping, userInput);
    }
  }, [currentLine, userInput, result]);

  /**
   * Advance to next line. If we're on the last line of a poem,
   * move to the next poem. If no more poems, mark queue as finished.
   */
  const nextLine = useCallback(() => {
    if (!currentPoem) return;

    const nextLineIdx = lineIndex + 1;
    if (nextLineIdx < currentPoem.lines.length) {
      setLineIndex(nextLineIdx);
    } else {
      const nextPoemIdx = poemIndex + 1;
      if (nextPoemIdx < queueRef.current.length) {
        setPoemIndex(nextPoemIdx);
        setLineIndex(0);
      } else {
        setIsQueueFinished(true);
      }
    }
    setResult(null);
    setUserInput('');
    setSubmittedInput('');
  }, [lineIndex, poemIndex, currentPoem]);

  /**
   * Clear input and result (for retry in practice mode)
   */
  const retry = useCallback(() => {
    setResult(null);
    setUserInput('');
    setSubmittedInput('');
  }, []);

  /**
   * Reset everything and reshuffle
   */
  const resetQueue = useCallback(() => {
    queueRef.current = shuffle(poems);
    setPoemIndex(0);
    setLineIndex(0);
    setUserInput('');
    setResult(null);
    setIsQueueFinished(false);
    setScore({ correct: 0, incorrect: 0 });
    setSubmittedInput('');
  }, []);

  return {
    currentPoem,
    currentLine,
    lineIndex,
    userInput,
    setUserInput,
    result,
    submittedInput,
    submitAnswer,
    nextLine,
    retry,
    progress,
    isQueueFinished,
    score,
    resetQueue,
  };
}
