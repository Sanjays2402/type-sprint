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
  const clean = sanitizeBests({ a: { wpm: 50, accuracy: 120 }, b: { wpm: 'x' }, c: { wpm: 0 } });
  assert.deepEqual(Object.keys(clean), ['a']);
  assert.equal(clean.a.accuracy, 100);
});
