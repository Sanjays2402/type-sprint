export const MAX_HISTORY = 100;
// No human types anywhere near this; anything above it is corrupt storage
// and would poison every average and chart scale it touches.
export const MAX_PLAUSIBLE_WPM = 400;

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const TEXT_MODES = ['words', 'quotes', 'code'];

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

function cleanTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

function cleanSamples(value) {
  if (!Array.isArray(value)) return [];
  const byTime = new Map();
  for (const point of value) {
    const time = Math.floor(Number(point?.time));
    const wpm = Number(point?.wpm);
    if (!Number.isFinite(time) || time < 1 || !Number.isFinite(wpm) || wpm < 0) continue;
    const sample = { time, wpm: Math.min(MAX_PLAUSIBLE_WPM, Math.round(wpm)) };
    if (Number.isFinite(Number(point.correctChars))) {
      sample.correctChars = Math.max(0, Number(point.correctChars));
    }
    byTime.set(time, sample);
  }
  return [...byTime.values()].sort((a, b) => a.time - b.time).slice(0, 300);
}

function cleanEntry(h, fallbackId) {
  const totalChars = Math.round(num(h.totalChars));
  // Correct can never exceed total, and wrong is derived, not trusted:
  // stored rows disagreed with themselves and the dashboard showed both.
  const correctChars = Math.min(totalChars, Math.round(num(h.correctChars)));
  return {
    id: fallbackId,
    wpm: Math.min(MAX_PLAUSIBLE_WPM, Math.round(num(h.wpm))),
    accuracy: Math.min(100, num(h.accuracy)),
    totalChars,
    correctChars,
    wrongChars: totalChars - correctChars,
    duration: Math.min(300, Math.max(5, Math.round(num(h.duration, 30)) || 30)),
    difficulty: DIFFICULTIES.includes(h.difficulty) ? h.difficulty : 'medium',
    textMode: TEXT_MODES.includes(h.textMode) ? h.textMode : 'words',
    timestamp: cleanTimestamp(h.timestamp),
    wpmHistory: cleanSamples(h.wpmHistory),
  };
}

// Stored history may come from older builds or hand-edited storage. Drop
// anything that would turn the stats into NaN instead of trusting it.
export function sanitizeHistory(value) {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set();
  return value
    .filter((h) => h && typeof h === 'object' && Number.isFinite(Number(h.wpm)))
    .slice(0, MAX_HISTORY)
    .map((h, i) => {
      let id = typeof h.id === 'string' && h.id ? h.id : `restored-${i}`;
      // Duplicate ids break React keys in the recent tests table.
      if (seenIds.has(id)) id = `${id}-${i}`;
      seenIds.add(id);
      return cleanEntry(h, id);
    });
}

export function makeHistoryEntry(result, now = Date.now()) {
  // Date.now alone collides when two tests finish in the same millisecond.
  const id = `${now}-${Math.random().toString(36).slice(2, 8)}`;
  return cleanEntry({ ...result, timestamp: result?.timestamp || new Date(now).toISOString() }, id);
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

// Starting a test and deleting everything, then waiting out the clock,
// used to save a 0 wpm, 100 percent accuracy row that dragged every
// average down. An empty test is not a result.
export function shouldSaveResult(result) {
  return Number(result?.totalChars) > 0;
}

// History lives only in localStorage, so clearing site data erases it.
// A CSV export gives people a copy they can keep or chart elsewhere.
export function historyToCsv(history) {
  const rows = sanitizeHistory(history);
  const header = 'date,wpm,accuracy,duration_seconds,mode,difficulty,total_chars,correct_chars,wrong_chars';
  const escape = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
  const lines = rows.map((h) => [
    h.timestamp, h.wpm, h.accuracy, h.duration, h.textMode,
    h.textMode === 'words' ? h.difficulty : '', h.totalChars, h.correctChars, h.wrongChars,
  ].map(escape).join(','));
  return [header, ...lines].join('\n') + '\n';
}
