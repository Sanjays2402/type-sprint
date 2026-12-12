// Pure scoring math, kept out of the hook so it can be tested directly.
// WPM uses the standard 5 characters = 1 word convention.
export function computeWpm(correctChars, elapsedSeconds) {
  const chars = Math.max(0, Number(correctChars) || 0);
  const seconds = Number(elapsedSeconds);
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.round(chars / 5 / (seconds / 60));
}

export function computeRawWpm(totalChars, elapsedSeconds) {
  return computeWpm(totalChars, elapsedSeconds);
}

// Live stats for the header. Accuracy must move on the very first
// keystroke; it used to stay pinned at 100 for the first three seconds
// because the hook only refreshed stats once elapsed passed 0.05 minutes.
export function liveStats(correctChars, totalChars, elapsedSeconds) {
  return {
    wpm: computeWpm(correctChars, elapsedSeconds),
    accuracy: computeAccuracy(correctChars, totalChars),
  };
}

export function computeAccuracy(correctChars, totalChars) {
  const total = Math.max(0, Number(totalChars) || 0);
  if (total === 0) return 100;
  const correct = Math.min(total, Math.max(0, Number(correctChars) || 0));
  return Math.round((correct / total) * 100);
}

// Consistency of the per-second WPM samples: 100 means perfectly steady.
// Based on the coefficient of variation, which is what monkeytype-style
// tools report. Needs at least two samples to mean anything.
export function computeConsistency(wpmHistory = []) {
  const points = (wpmHistory || []).filter((h) => h && Number.isFinite(Number(h.wpm)));
  // Samples carry the cumulative correct count, so consistency can be
  // judged on what was typed in each second. Judging the cumulative WPM
  // curve instead flatters everyone: it smooths itself out over time even
  // if the typist stopped for half the test. Older stored samples have no
  // count and fall back to the curve.
  let samples;
  if (points.length >= 2 && points.every((h) => Number.isFinite(Number(h.correctChars)) && Number.isFinite(Number(h.time)))) {
    samples = [];
    let prevTime = 0;
    let prevChars = 0;
    for (const h of points) {
      const dt = Number(h.time) - prevTime;
      if (dt > 0) {
        const chars = Math.max(0, Number(h.correctChars) - prevChars);
        samples.push(chars / 5 / (dt / 60));
      }
      prevTime = Number(h.time);
      prevChars = Number(h.correctChars);
    }
  } else {
    samples = points.map((h) => Number(h.wpm)).filter((w) => w >= 0);
  }
  if (samples.length < 2) return 100;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  if (mean === 0) return 100;
  const variance = samples.reduce((a, w) => a + (w - mean) ** 2, 0) / samples.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

export function summarizeWords(wordResults = [], currentTyped = '', currentWord = '') {
  const results = [...(wordResults || [])];
  // The word on screen when time runs out never gets its trailing space,
  // so it was missing from the tally even when typed in full. Count it
  // once every character of it has been typed, right or wrong. A partial
  // word is not a finished word either way.
  if (currentWord && currentTyped && currentTyped.length >= currentWord.length) {
    results.push({ correct: currentTyped === currentWord });
  }
  const correct = results.filter((r) => r?.correct).length;
  return { correctWords: correct, incorrectWords: results.length - correct };
}

// One sample per whole second. The timer ticks every 200ms, so without this
// the history held five points per second and the graph's x-axis lied.
export function appendWpmSample(history, elapsedSeconds, wpm, correctChars) {
  const time = Math.floor(Number(elapsedSeconds));
  if (!Number.isFinite(time) || time < 1) return history || [];
  const sample = { time, wpm: Math.max(0, Math.round(Number(wpm) || 0)) };
  if (Number.isFinite(Number(correctChars))) sample.correctChars = Math.max(0, Number(correctChars));
  const list = history || [];
  if (list.length && list[list.length - 1].time === time) {
    return [...list.slice(0, -1), sample];
  }
  return [...list, sample];
}

// Undo one scored keystroke (a character or the space that ended a word).
// Backspace used to remove the letter on screen but leave it in the totals,
// so fixing a mistake still counted against accuracy forever.
export function revertEntry(counts, missedKeys, entry) {
  if (!entry) return { counts, missedKeys };
  const next = {
    total: Math.max(0, counts.total - 1),
    correct: Math.max(0, counts.correct - (entry.correct ? 1 : 0)),
  };
  const missed = { ...missedKeys };
  if (!entry.correct && entry.missedKey && missed[entry.missedKey]) {
    missed[entry.missedKey] -= 1;
    if (missed[entry.missedKey] <= 0) delete missed[entry.missedKey];
  }
  return { counts: next, missedKeys: missed };
}

// Extra characters past the end of a word are errors, but they are not
// misses of the key that was pressed, and they cannot grow without bound:
// holding a key down used to bury the word under hundreds of extras.
export const MAX_EXTRA_CHARS = 10;

export function canTypeMore(typed, word) {
  if (!word) return false;
  return (typed || '').length < word.length + MAX_EXTRA_CHARS;
}

export function missedKeyFor(expectedChar) {
  return expectedChar ?? null;
}

// Browsers throttle timers in background tabs, so the interval that ends
// the test can fire long after time is up. Keystrokes in that gap used to
// count, then get divided by the nominal duration, inflating the score.
export function isTestExpired(startMs, nowMs, durationSeconds) {
  if (!Number.isFinite(startMs) || !Number.isFinite(nowMs)) return false;
  const duration = Number(durationSeconds);
  if (!Number.isFinite(duration) || duration <= 0) return false;
  return nowMs - startMs >= duration * 1000;
}

// How many scored entries a delete-word keystroke removes. At the start of
// a word it crosses into the previous word: the space that ended it plus
// every character typed in it. It used to remove only that space, leaving
// the previous word intact, which is not what delete-word means anywhere.
export function wordDeletionPlan(typed, previousTyped) {
  if (typed) return { entries: typed.length, crossesWord: false };
  if (previousTyped == null) return { entries: 0, crossesWord: false };
  return { entries: previousTyped.length + 1, crossesWord: true };
}
