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
  const samples = (wpmHistory || [])
    .map((h) => Number(h?.wpm))
    .filter((w) => Number.isFinite(w) && w >= 0);
  if (samples.length < 2) return 100;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  if (mean === 0) return 100;
  const variance = samples.reduce((a, w) => a + (w - mean) ** 2, 0) / samples.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

export function summarizeWords(wordResults = []) {
  const results = wordResults || [];
  const correct = results.filter((r) => r?.correct).length;
  return { correctWords: correct, incorrectWords: results.length - correct };
}
