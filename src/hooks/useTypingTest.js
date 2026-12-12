import { useState, useCallback, useRef, useEffect } from 'react';
import { generateWords, getWordCount, extendWords } from '../data/words';
import { getQuoteWords } from '../data/quotes';
import { computeWpm, computeRawWpm, computeAccuracy, computeConsistency, summarizeWords, appendWpmSample, revertEntry, liveStats, canTypeMore, missedKeyFor, isTestExpired, wordDeletionPlan } from '../lib/scoring';
import { startsTest } from '../lib/keyboard';

const STATES = { IDLE: 'idle', RUNNING: 'running', FINISHED: 'finished' };

export function useTypingTest(duration = 30, difficulty = 'medium', textMode = 'words') {
  const [state, setState] = useState(STATES.IDLE);
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [wordResults, setWordResults] = useState([]);
  const [charResults, setCharResults] = useState([]);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [missedKeys, setMissedKeys] = useState({});
  const [wpmHistory, setWpmHistory] = useState([]);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const correctCharsRef = useRef(0);
  const totalCharsRef = useRef(0);
  const missedKeysRef = useRef({});
  const wpmHistoryRef = useRef([]);
  const charResultsRef = useRef([]);
  const wordResultsRef = useRef([]);

  const initTest = useCallback(() => {
    const count = getWordCount(duration);
    let newWords;
    if (textMode === 'quotes') {
      newWords = getQuoteWords(count);
    } else {
      newWords = generateWords(count, difficulty, textMode);
    }
    setWords(newWords);
    setCurrentWordIndex(0);
    setCurrentCharIndex(0);
    setTyped('');
    setWordResults([]);
    setCharResults([]);
    setTimeLeft(duration);
    setWpm(0);
    setAccuracy(100);
    setMissedKeys({});
    setWpmHistory([]);
    setState(STATES.IDLE);
    correctCharsRef.current = 0;
    totalCharsRef.current = 0;
    missedKeysRef.current = {};
    wpmHistoryRef.current = [];
    charResultsRef.current = [];
    wordResultsRef.current = [];
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startTimeRef.current = null;
  }, [duration, difficulty, textMode]);

  // Never leave an interval running after unmount.
  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    // Resetting the whole test when duration, difficulty or mode changes is
    // the point here; there is no external system to sync with instead.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    initTest();
  }, [initTest]);

  const startTimer = useCallback(() => {
    if (timerRef.current) return;
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(Math.ceil(remaining));

      const minutes = elapsed / 60;
      if (minutes > 0) {
        const currentWpm = computeWpm(correctCharsRef.current, elapsed);
        wpmHistoryRef.current = appendWpmSample(wpmHistoryRef.current, elapsed, currentWpm, correctCharsRef.current);
        setWpmHistory([...wpmHistoryRef.current]);
        setWpm(currentWpm);
      }

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setState(STATES.FINISHED);
        setMissedKeys({ ...missedKeysRef.current });
      }
    }, 200);
  }, [duration]);

  const handleKeyDown = useCallback((e) => {
    // Track caps lock
    if (e.getModifierState) {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }

    if (state === STATES.FINISHED) return;
    const deleteWord = (e.ctrlKey || e.metaKey || e.altKey) && e.key === 'Backspace';
    if ((e.ctrlKey || e.altKey || e.metaKey) && !deleteWord) return;
    if (e.key === ' ') e.preventDefault();
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      initTest();
      return;
    }
    if (state === STATES.RUNNING && isTestExpired(startTimeRef.current, Date.now(), duration)) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setTimeLeft(0);
      setState(STATES.FINISHED);
      setMissedKeys({ ...missedKeysRef.current });
      return;
    }
    if (e.key.length > 1 && e.key !== 'Backspace') return;

    if (state === STATES.IDLE && startsTest(e.key)) {
      setState(STATES.RUNNING);
      startTimer();
    }

    const currentWord = words[currentWordIndex];
    if (!currentWord) return;

    if (e.key === 'Backspace' || deleteWord) {
      const undo = (entry) => {
        const reverted = revertEntry(
          { total: totalCharsRef.current, correct: correctCharsRef.current },
          missedKeysRef.current,
          entry,
        );
        totalCharsRef.current = reverted.counts.total;
        correctCharsRef.current = reverted.counts.correct;
        missedKeysRef.current = reverted.missedKeys;
        setAccuracy(computeAccuracy(correctCharsRef.current, totalCharsRef.current));
      };
      if (deleteWord && typed.length === 0 && currentWordIndex > 0) {
        const previous = wordResultsRef.current[wordResultsRef.current.length - 1];
        const plan = wordDeletionPlan(typed, previous?.typed ?? '');
        for (let i = 0; i < plan.entries; i++) {
          undo(charResultsRef.current[charResultsRef.current.length - 1 - i]);
        }
        charResultsRef.current = charResultsRef.current.slice(0, -plan.entries);
        setCharResults(charResultsRef.current);
        wordResultsRef.current = wordResultsRef.current.slice(0, -1);
        setWordResults(wordResultsRef.current);
        setCurrentWordIndex(prev => prev - 1);
        setCurrentCharIndex(0);
        setTyped('');
      } else if (deleteWord && typed.length > 0) {
        for (let i = 0; i < typed.length; i++) {
          undo(charResultsRef.current[charResultsRef.current.length - 1 - i]);
        }
        charResultsRef.current = charResultsRef.current.slice(0, -typed.length);
        setCharResults(charResultsRef.current);
        setCurrentCharIndex(0);
        setTyped('');
      } else if (typed.length > 0) {
        undo(charResultsRef.current[charResultsRef.current.length - 1]);
        charResultsRef.current = charResultsRef.current.slice(0, -1);
        setCharResults(charResultsRef.current);
        setCurrentCharIndex(prev => prev - 1);
        setTyped(prev => prev.slice(0, -1));
      } else if (currentWordIndex > 0) {
        // Step back into the previous word, undoing the space that ended it.
        undo(charResultsRef.current[charResultsRef.current.length - 1]);
        charResultsRef.current = charResultsRef.current.slice(0, -1);
        setCharResults(charResultsRef.current);
        const previous = wordResultsRef.current[wordResultsRef.current.length - 1];
        wordResultsRef.current = wordResultsRef.current.slice(0, -1);
        setWordResults(wordResultsRef.current);
        setCurrentWordIndex(prev => prev - 1);
        setTyped(previous?.typed || '');
        setCurrentCharIndex(previous?.typed?.length || 0);
      }
      return;
    }

    if (e.key === ' ') {
      if (typed.length === 0) return;
      const isCorrect = typed === currentWord;
      wordResultsRef.current = [...wordResultsRef.current, { word: currentWord, typed, correct: isCorrect }];
      setWordResults(wordResultsRef.current);
      charResultsRef.current = [...charResultsRef.current, { char: ' ', expected: ' ', correct: isCorrect, space: true }];
      setCharResults(charResultsRef.current);
      if (currentWordIndex + 1 >= words.length - 15) {
        setWords((prev) => extendWords(prev, 50, difficulty, textMode));
      }
      setCurrentWordIndex(prev => prev + 1);
      setCurrentCharIndex(0);
      setTyped('');

      totalCharsRef.current += 1;
      if (isCorrect) correctCharsRef.current += 1;

      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const stats = liveStats(correctCharsRef.current, totalCharsRef.current, elapsed);
      setWpm(stats.wpm);
      setAccuracy(stats.accuracy);
      return;
    }

    if (!canTypeMore(typed, currentWord)) return;
    const charIndex = currentCharIndex;
    const expectedChar = currentWord[charIndex];
    const isCorrect = e.key === expectedChar;

    totalCharsRef.current += 1;
    if (isCorrect) {
      correctCharsRef.current += 1;
    } else if (missedKeyFor(expectedChar)) {
      const key = missedKeyFor(expectedChar);
      missedKeysRef.current[key] = (missedKeysRef.current[key] || 0) + 1;
    }

    charResultsRef.current = [...charResultsRef.current, {
      char: e.key, expected: expectedChar, correct: isCorrect,
      missedKey: isCorrect ? null : missedKeyFor(expectedChar),
    }];
    setCharResults(charResultsRef.current);
    setCurrentCharIndex(prev => prev + 1);
    setTyped(prev => prev + e.key);

    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    const stats = liveStats(correctCharsRef.current, totalCharsRef.current, elapsed);
    setWpm(stats.wpm);
    setAccuracy(stats.accuracy);
  }, [state, words, currentWordIndex, currentCharIndex, typed, initTest, startTimer, difficulty, textMode, duration]);

  const getResults = useCallback(() => {
    const elapsed = duration;
    const minutes = elapsed / 60;
    const finalWpm = minutes > 0 ? computeWpm(correctCharsRef.current, elapsed) : 0;
    const total = totalCharsRef.current;
    const correct = correctCharsRef.current;
    const finalAccuracy = total > 0 ? Math.round((correct / total) * 100) : 100;

    return {
      wpm: finalWpm,
      rawWpm: computeRawWpm(total, duration),
      consistency: computeConsistency(wpmHistoryRef.current),
      ...summarizeWords(wordResultsRef.current, typed, words[currentWordIndex]),
      accuracy: finalAccuracy,
      totalChars: total,
      correctChars: correct,
      wrongChars: total - correct,
      duration,
      difficulty,
      textMode,
      wordResults: wordResultsRef.current,
      missedKeys: missedKeysRef.current,
      wpmHistory: wpmHistoryRef.current,
      timestamp: new Date().toISOString(),
    };
  }, [duration, difficulty, textMode, typed, words, currentWordIndex]);

  return {
    state,
    words,
    currentWordIndex,
    currentCharIndex,
    typed,
    wordResults,
    charResults,
    timeLeft,
    wpm,
    accuracy,
    missedKeys,
    wpmHistory,
    capsLockOn,
    handleKeyDown,
    initTest,
    getResults,
    STATES,
  };
}
