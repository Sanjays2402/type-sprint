import { useState, useEffect, useCallback, useRef } from 'react';
import { readStoredJSON, writeStoredJSON } from '../lib/storage';
import { bestKey, sanitizeBests, lookupBest, isNewBest } from '../lib/bests';

const STORAGE_KEY = 'ts-personal-bests';

export function usePersonalBest() {
  const [bests, setBests] = useState(() =>
    sanitizeBests(readStoredJSON(STORAGE_KEY, {})));
  const bestsRef = useRef(bests);

  useEffect(() => {
    bestsRef.current = bests;
    writeStoredJSON(STORAGE_KEY, bests);
  }, [bests]);

  const checkAndSave = useCallback((duration, wpm, accuracy, textMode, difficulty) => {
    if (!isNewBest(bestsRef.current, duration, textMode, difficulty, wpm, accuracy)) return false;
    const key = bestKey(duration, textMode, difficulty);
    setBests((prev) => ({
      ...prev,
      [key]: { wpm, accuracy, date: new Date().toISOString() },
    }));
    return true;
  }, []);

  const getBest = useCallback((duration, textMode, difficulty) =>
    lookupBest(bests, duration, textMode, difficulty), [bests]);

  return { bests, checkAndSave, getBest };
}
