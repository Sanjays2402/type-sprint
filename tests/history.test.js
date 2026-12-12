import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHistory, makeHistoryEntry, computeHistoryStats, MAX_HISTORY } from '../src/lib/history.js';

test('sanitize drops junk and repairs partial entries', () => {
  const clean = sanitizeHistory([
    { wpm: 60, accuracy: 150 },
    { wpm: 'fast' },
    null,
    'nope',
    { wpm: 40, accuracy: 90, duration: 0 },
  ]);
  assert.equal(clean.length, 2);
  assert.equal(clean[0].accuracy, 100);
  assert.equal(clean[1].duration, 30);
  assert.deepEqual(sanitizeHistory('junk'), []);
  assert.deepEqual(sanitizeHistory(null), []);
});

test('history is capped', () => {
  const many = Array.from({ length: 250 }, () => ({ wpm: 50 }));
  assert.equal(sanitizeHistory(many).length, MAX_HISTORY);
});

test('entry ids do not collide in the same millisecond', () => {
  const a = makeHistoryEntry({ wpm: 50 }, 1234);
  const b = makeHistoryEntry({ wpm: 50 }, 1234);
  assert.notEqual(a.id, b.id);
});

test('stats never produce NaN', () => {
  assert.equal(computeHistoryStats([]), null);
  const stats = computeHistoryStats([{ wpm: 60, accuracy: 90 }, { wpm: 'x' }, { wpm: 40, accuracy: 80 }]);
  assert.deepEqual(stats, { totalTests: 2, avgWpm: 50, maxWpm: 60, avgAccuracy: 85, recentTrend: [60, 40] });
});
