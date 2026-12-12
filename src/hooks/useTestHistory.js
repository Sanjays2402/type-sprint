import { useState, useCallback, useEffect } from 'react';
import { readStoredJSON, writeStoredJSON, removeStored } from '../lib/storage';
import { sanitizeHistory, makeHistoryEntry, computeHistoryStats, MAX_HISTORY } from '../lib/history';

const STORAGE_KEY = 'ts-test-history';

export function useTestHistory() {
  const [history, setHistory] = useState(() =>
    sanitizeHistory(readStoredJSON(STORAGE_KEY, [])));

  useEffect(() => {
    writeStoredJSON(STORAGE_KEY, history);
  }, [history]);

  const addResult = useCallback((result) => {
    setHistory((prev) => [makeHistoryEntry(result), ...prev].slice(0, MAX_HISTORY));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    removeStored(STORAGE_KEY);
  }, []);

  const getStats = useCallback(() => computeHistoryStats(history), [history]);

  return { history, addResult, clearHistory, getStats };
}
