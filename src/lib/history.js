export const MAX_HISTORY = 100;

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

// Stored history may come from older builds or hand-edited storage. Drop
// anything that would turn the stats into NaN instead of trusting it.
export function sanitizeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((h) => h && typeof h === 'object' && Number.isFinite(Number(h.wpm)))
    .map((h, i) => ({
      id: h.id ?? `restored-${i}`,
      wpm: num(h.wpm),
      accuracy: Math.min(100, num(h.accuracy)),
      totalChars: num(h.totalChars),
      correctChars: num(h.correctChars),
      wrongChars: num(h.wrongChars),
      duration: num(h.duration, 30) || 30,
      difficulty: typeof h.difficulty === 'string' ? h.difficulty : 'medium',
      textMode: typeof h.textMode === 'string' ? h.textMode : 'words',
      timestamp: typeof h.timestamp === 'string' ? h.timestamp : new Date(0).toISOString(),
      wpmHistory: Array.isArray(h.wpmHistory)
        ? h.wpmHistory.filter((p) => Number.isFinite(Number(p?.wpm)))
        : [],
    }))
    .slice(0, MAX_HISTORY);
}

export function makeHistoryEntry(result, now = Date.now()) {
  return {
    // Date.now alone collides when two tests finish in the same millisecond.
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    wpm: num(result?.wpm),
    accuracy: Math.min(100, num(result?.accuracy)),
    totalChars: num(result?.totalChars),
    correctChars: num(result?.correctChars),
    wrongChars: num(result?.wrongChars),
    duration: num(result?.duration, 30) || 30,
    difficulty: result?.difficulty || 'medium',
    textMode: result?.textMode || 'words',
    timestamp: result?.timestamp || new Date(now).toISOString(),
    wpmHistory: Array.isArray(result?.wpmHistory) ? result.wpmHistory : [],
  };
}

export function computeHistoryStats(history) {
  const clean = sanitizeHistory(history);
  if (clean.length === 0) return null;
  const avg = (xs) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
  return {
    totalTests: clean.length,
    avgWpm: avg(clean.map((h) => h.wpm)),
    maxWpm: Math.max(...clean.map((h) => h.wpm)),
    avgAccuracy: avg(clean.map((h) => h.accuracy)),
    recentTrend: clean.slice(0, 10).map((h) => h.wpm),
  };
}
