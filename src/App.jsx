import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import ModeSelector from './components/ModeSelector';
import TypingArea from './components/TypingArea';
import ResultsScreen from './components/ResultsScreen';
import KeyboardHeatmap from './components/KeyboardHeatmap';
import StatsHistory from './components/StatsHistory';
import Footer from './components/Footer';
import { useTypingTest } from './hooks/useTypingTest';
import { usePersonalBest } from './hooks/usePersonalBest';
import { useTestHistory } from './hooks/useTestHistory';
import { useSoundFeedback } from './hooks/useSoundFeedback';
import { readStored, writeStored, readStoredChoice, clampDuration } from './lib/storage';
import { shouldHandleTypingEvent, soundForKey } from './lib/keyboard';
import { shouldSaveResult } from './lib/history';

function TypingApp() {
  const [duration, setDuration] = useState(() =>
    clampDuration(readStored('ts-duration', 30)));
  const [customDuration, setCustomDuration] = useState(45);
  const [textMode, setTextMode] = useState(() =>
    readStoredChoice('ts-textMode', ['words', 'quotes', 'code'], 'words'));
  const [difficulty, setDifficulty] = useState(() =>
    readStoredChoice('ts-difficulty', ['easy', 'medium', 'hard'], 'medium'));
  const [results, setResults] = useState(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const {
    state,
    words,
    currentWordIndex,
    typed,
    wordResults,
    timeLeft,
    wpm,
    accuracy,
    capsLockOn,
    wpmHistory,
    handleKeyDown,
    initTest,
    getResults,
    STATES,
  } = useTypingTest(duration, difficulty, textMode);

  const { checkAndSave, getBest } = usePersonalBest();
  const { history, addResult, clearHistory, getStats } = useTestHistory();
  const [showStats, setShowStats] = useState(false);
  const savedResultRef = useRef(false);
  const { soundEnabled, setSoundEnabled, playKeyPress, playError, playComplete } = useSoundFeedback();

  // Save duration preference
  useEffect(() => {
    writeStored('ts-duration', duration);
  }, [duration]);

  useEffect(() => {
    writeStored('ts-textMode', textMode);
  }, [textMode]);

  useEffect(() => {
    writeStored('ts-difficulty', difficulty);
  }, [difficulty]);

  // Detect finish
  useEffect(() => {
    if (state === STATES.FINISHED && !savedResultRef.current) {
      savedResultRef.current = true;
      const r = getResults();
      setResults(r);
      if (shouldSaveResult(r)) {
        addResult(r);
        const newBest = checkAndSave(duration, r.wpm, r.accuracy, textMode, difficulty);
        setIsNewBest(newBest);
        playComplete();
      }
    }
    if (state !== STATES.FINISHED) savedResultRef.current = false;
    // getResults/checkAndSave read refs and current settings at finish time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, STATES.FINISHED]);

  const handleRestart = useCallback(() => {
    setResults(null);
    setIsNewBest(false);
    initTest();
  }, [initTest]);

  // Global keydown
  useEffect(() => {
    const handler = (e) => {
      if (!shouldHandleTypingEvent(e)) return;
      if (showStats) {
        if (e.key === 'Escape') setShowStats(false);
        return;
      }
      if (state === STATES.FINISHED && e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        handleRestart();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && state !== STATES.FINISHED) {
        const sound = soundForKey(e.key, typed, words[currentWordIndex]);
        if (sound === 'key') playKeyPress();
        else if (sound === 'error') playError();
      }
      handleKeyDown(e);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleKeyDown, state, showStats, words, currentWordIndex, typed, playKeyPress, playError, handleRestart, STATES.FINISHED]);

  const handleSetDuration = useCallback((d) => {
    setDuration(clampDuration(d));
    setResults(null);
    setIsNewBest(false);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingBottom: '4rem',
    }}>
      <Header onShowStats={() => setShowStats(true)} hasHistory={history.length > 0} disabled={state === STATES.RUNNING} />
      <ModeSelector
        duration={duration}
        setDuration={handleSetDuration}
        customDuration={customDuration}
        setCustomDuration={setCustomDuration}
        textMode={textMode}
        setTextMode={setTextMode}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        disabled={state === STATES.RUNNING}
      />

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '100%',
        marginTop: '2rem',
      }}>
        <AnimatePresence mode="wait">
          {state !== STATES.FINISHED ? (
            <TypingArea
              key="typing"
              words={words}
              currentWordIndex={currentWordIndex}
              typed={typed}
              wordResults={wordResults}
              state={state}
              timeLeft={timeLeft}
              wpm={wpm}
              accuracy={accuracy}
              capsLockOn={capsLockOn}
              wpmHistory={wpmHistory}
              STATES={STATES}
            />
          ) : results && (
            <div key="results">
              <ResultsScreen
                results={results}
                isNewBest={isNewBest}
                personalBest={getBest(duration, textMode, difficulty)}
                onRestart={handleRestart}
              />
              <KeyboardHeatmap missedKeys={results.missedKeys} />
            </div>
          )}
        </AnimatePresence>
      </div>

      <Footer soundEnabled={soundEnabled} onToggleSound={() => setSoundEnabled((v) => !v)} />
      <AnimatePresence>
        {showStats && (
          <StatsHistory
            history={history}
            stats={getStats()}
            onClear={clearHistory}
            onClose={() => setShowStats(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TypingApp />
    </ThemeProvider>
  );
}
