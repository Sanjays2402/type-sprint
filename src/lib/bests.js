// A 60s quote test and a 15s hard-words test are not comparable, so bests
// are keyed by the full setup instead of duration alone. Old duration-only
// keys are still read as a fallback so existing bests are not lost.
export function bestKey(duration, textMode = 'words', difficulty = 'medium') {
  const mode = textMode || 'words';
  const diff = mode === 'words' ? (difficulty || 'medium') : 'na';
  return `${duration}s:${mode}:${diff}`;
}

export function sanitizeBests(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const clean = {};
  for (const [key, entry] of Object.entries(value)) {
    const wpm = Number(entry?.wpm);
    if (!Number.isFinite(wpm) || wpm <= 0) continue;
    // Only keys this app writes: a legacy duration, or duration:mode:diff.
    if (!/^\d+s(:(words|quotes|code):(easy|medium|hard|na))?$/.test(key)) continue;
    const date = new Date(entry.date);
    clean[key] = {
      wpm: Math.min(400, Math.round(wpm)),
      accuracy: Math.min(100, Math.max(0, Number(entry.accuracy) || 0)),
      date: Number.isNaN(date.getTime()) ? null : date.toISOString(),
    };
  }
  return clean;
}

export function lookupBest(bests, duration, textMode, difficulty) {
  return bests?.[bestKey(duration, textMode, difficulty)]
    || bests?.[`${duration}s`]
    || null;
}

export function isNewBest(bests, duration, textMode, difficulty, wpm, accuracy = 0) {
  if (!Number.isFinite(Number(wpm)) || Number(wpm) <= 0) return false;
  const current = lookupBest(bests, duration, textMode, difficulty);
  if (!current) return true;
  if (Number(wpm) !== current.wpm) return Number(wpm) > current.wpm;
  // Same speed typed more accurately is still a better test.
  return Number(accuracy) > (Number(current.accuracy) || 0);
}
