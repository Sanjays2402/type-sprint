import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHistory, makeHistoryEntry, computeHistoryStats, MAX_HISTORY, shouldSaveResult, historyToCsv } from '../src/lib/history.js';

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

test('sanitize repairs rows that disagree with themselves', () => {
  const [row] = sanitizeHistory([{
    id: 'x', wpm: 99999, accuracy: 90, totalChars: 100, correctChars: 140,
    wrongChars: 55, duration: 9999, difficulty: 'impossible', textMode: 'nope',
    timestamp: 'not a date',
    wpmHistory: [{ time: 2, wpm: 50 }, { time: 1, wpm: -3 }, { time: 2, wpm: 55 }, { wpm: 10 }],
  }]);
  assert.equal(row.wpm, 400);
  assert.equal(row.correctChars, 100);
  assert.equal(row.wrongChars, 0);
  assert.equal(row.duration, 300);
  assert.equal(row.difficulty, 'medium');
  assert.equal(row.textMode, 'words');
  assert.equal(row.timestamp, new Date(0).toISOString());
  assert.deepEqual(row.wpmHistory, [{ time: 2, wpm: 55 }]);
});

test('duplicate stored ids are made unique', () => {
  const rows = sanitizeHistory([{ id: 'same', wpm: 50 }, { id: 'same', wpm: 60 }]);
  assert.notEqual(rows[0].id, rows[1].id);
});

test('an empty test is not saved as a result', () => {
  assert.equal(shouldSaveResult({ totalChars: 0 }), false);
  assert.equal(shouldSaveResult({}), false);
  assert.equal(shouldSaveResult(null), false);
  assert.equal(shouldSaveResult({ totalChars: 12 }), true);
});

test('history exports as csv with one row per test', () => {
  const csv = historyToCsv([
    { wpm: 60, accuracy: 95, duration: 30, textMode: 'words', difficulty: 'hard', totalChars: 160, correctChars: 152, timestamp: '2026-12-01T00:00:00Z' },
    { wpm: 45, accuracy: 90, duration: 15, textMode: 'quotes', totalChars: 60, correctChars: 54, timestamp: '2026-12-02T00:00:00Z' },
    { wpm: 'junk' },
  ]);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[0], /^date,wpm,accuracy/);
  assert.equal(lines[1], '2026-12-01T00:00:00.000Z,60,95,30,words,hard,160,152,8');
  assert.equal(lines[2], '2026-12-02T00:00:00.000Z,45,90,15,quotes,,60,54,6');
  assert.equal(historyToCsv([]).trim().split('\n').length, 1);
});
