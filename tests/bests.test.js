import test from 'node:test';
import assert from 'node:assert/strict';
import { bestKey, sanitizeBests, lookupBest, isNewBest } from '../src/lib/bests.js';

test('keys separate mode and difficulty', () => {
  assert.notEqual(bestKey(30, 'words', 'easy'), bestKey(30, 'words', 'hard'));
  assert.notEqual(bestKey(30, 'words'), bestKey(30, 'quotes'));
  assert.equal(bestKey(30, 'quotes', 'easy'), bestKey(30, 'quotes', 'hard'));
});

test('legacy duration-only bests are still found', () => {
  const bests = { '30s': { wpm: 70, accuracy: 95 } };
  assert.equal(lookupBest(bests, 30, 'words', 'medium').wpm, 70);
  assert.equal(isNewBest(bests, 30, 'words', 'medium', 71), true);
  assert.equal(isNewBest(bests, 30, 'words', 'medium', 70), false);
});

test('a zero wpm test is never a personal best', () => {
  assert.equal(isNewBest({}, 30, 'words', 'medium', 0), false);
  assert.equal(isNewBest({}, 30, 'words', 'medium', NaN), false);
});

test('sanitize drops corrupt entries', () => {
  assert.deepEqual(sanitizeBests(null), {});
  assert.deepEqual(sanitizeBests([1, 2]), {});
  const clean = sanitizeBests({ '30s': { wpm: 50, accuracy: 120 }, '60s': { wpm: 'x' }, '15s': { wpm: 0 } });
  assert.deepEqual(Object.keys(clean), ['30s']);
  assert.equal(clean['30s'].accuracy, 100);
});

test('a tied wpm with better accuracy is a new best', () => {
  const bests = { '30s:words:medium': { wpm: 70, accuracy: 90 } };
  assert.equal(isNewBest(bests, 30, 'words', 'medium', 70, 95), true);
  assert.equal(isNewBest(bests, 30, 'words', 'medium', 70, 90), false);
  assert.equal(isNewBest(bests, 30, 'words', 'medium', 69, 100), false);
});

test('sanitize caps absurd bests and drops foreign keys', () => {
  const clean = sanitizeBests({
    '30s:words:easy': { wpm: 9999, accuracy: 90, date: 'junk' },
    'evil-key': { wpm: 500, accuracy: 100 },
    '15s': { wpm: 61.6, accuracy: 88, date: '2026-01-01T00:00:00Z' },
  });
  assert.deepEqual(Object.keys(clean).sort(), ['15s', '30s:words:easy']);
  assert.equal(clean['30s:words:easy'].wpm, 400);
  assert.equal(clean['30s:words:easy'].date, null);
  assert.equal(clean['15s'].wpm, 62);
});
