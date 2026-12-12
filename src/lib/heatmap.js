export const KEY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];
const ROW_KEYS = new Set(KEY_ROWS.flat());

// Misses are recorded against the expected character, which in quote and
// code modes is often uppercase, a digit, or punctuation. Those used to
// vanish because the heatmap only has lowercase letter keys.
export function splitMissedKeys(missedKeys = {}) {
  const onKeyboard = {};
  const other = [];
  for (const [key, count] of Object.entries(missedKeys || {})) {
    const n = Number(count);
    if (!Number.isFinite(n) || n <= 0) continue;
    const lower = key.toLowerCase();
    if (ROW_KEYS.has(lower)) {
      onKeyboard[lower] = (onKeyboard[lower] || 0) + n;
    } else {
      other.push({ key: key === ' ' ? 'space' : key, count: n });
    }
  }
  other.sort((a, b) => b.count - a.count);
  return { onKeyboard, other };
}
