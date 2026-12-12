import test from 'node:test';
import assert from 'node:assert/strict';
import { computeWpm, computeRawWpm, computeAccuracy, computeConsistency, summarizeWords, liveStats, canTypeMore, missedKeyFor, MAX_EXTRA_CHARS, isTestExpired, wordDeletionPlan } from '../src/lib/scoring.js';

test('wpm uses five characters per word', () => {
  assert.equal(computeWpm(300, 60), 60);
  assert.equal(computeWpm(150, 30), 60);
  assert.equal(computeWpm(0, 30), 0);
  assert.equal(computeRawWpm(350, 60), 70);
});

test('wpm never divides by zero or goes negative', () => {
  assert.equal(computeWpm(100, 0), 0);
  assert.equal(computeWpm(100, -5), 0);
  assert.equal(computeWpm(-10, 60), 0);
  assert.equal(computeWpm(NaN, NaN), 0);
});

test('accuracy is clamped to 0-100', () => {
  assert.equal(computeAccuracy(90, 100), 90);
  assert.equal(computeAccuracy(0, 0), 100);
  assert.equal(computeAccuracy(120, 100), 100);
  assert.equal(computeAccuracy(-5, 100), 0);
});

test('consistency rewards a steady pace', () => {
  assert.equal(computeConsistency([{ wpm: 60 }, { wpm: 60 }, { wpm: 60 }]), 100);
  assert.ok(computeConsistency([{ wpm: 20 }, { wpm: 100 }]) < 50);
  assert.equal(computeConsistency([]), 100);
  assert.equal(computeConsistency([{ wpm: 'x' }, null]), 100);
});

test('word summary counts both outcomes', () => {
  assert.deepEqual(
    summarizeWords([{ correct: true }, { correct: false }, { correct: true }]),
    { correctWords: 2, incorrectWords: 1 },
  );
  assert.deepEqual(summarizeWords(), { correctWords: 0, incorrectWords: 0 });
});

import { appendWpmSample } from '../src/lib/scoring.js';
test('wpm history holds one sample per second', () => {
  let h = [];
  for (const t of [0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 2.1]) h = appendWpmSample(h, t, 50);
  assert.deepEqual(h.map((x) => x.time), [1, 2]);
  h = appendWpmSample(h, 2.9, 55);
  assert.equal(h[h.length - 1].wpm, 55);
  assert.deepEqual(appendWpmSample(null, NaN, 10), []);
});

import { revertEntry } from '../src/lib/scoring.js';
test('backspace undoes the score of the removed keystroke', () => {
  let r = revertEntry({ total: 5, correct: 4 }, { e: 2 }, { correct: false, missedKey: 'e' });
  assert.deepEqual(r.counts, { total: 4, correct: 4 });
  assert.deepEqual(r.missedKeys, { e: 1 });
  r = revertEntry(r.counts, r.missedKeys, { correct: true });
  assert.deepEqual(r.counts, { total: 3, correct: 3 });
  r = revertEntry({ total: 0, correct: 0 }, {}, { correct: false, missedKey: 'x' });
  assert.deepEqual(r.counts, { total: 0, correct: 0 });
});

test('live accuracy moves on the first keystroke', () => {
  assert.equal(liveStats(0, 1, 0.2).accuracy, 0);
  assert.equal(liveStats(1, 2, 0.5).accuracy, 50);
  assert.equal(liveStats(5, 5, 1).wpm, 60);
});

test('extra characters are capped and blame no key', () => {
  assert.equal(canTypeMore('cat', 'cat'), true);
  assert.equal(canTypeMore('cat' + 'x'.repeat(MAX_EXTRA_CHARS), 'cat'), false);
  assert.equal(canTypeMore('', ''), false);
  assert.equal(missedKeyFor('e'), 'e');
  assert.equal(missedKeyFor(undefined), null);
});

test('expiry is judged by the clock, not the throttled timer', () => {
  assert.equal(isTestExpired(1000, 1000 + 14999, 15), false);
  assert.equal(isTestExpired(1000, 1000 + 15000, 15), true);
  assert.equal(isTestExpired(1000, 1000 + 90000, 15), true);
  assert.equal(isTestExpired(null, 5000, 15), false);
  assert.equal(isTestExpired(1000, 5000, 0), false);
});

test('delete word crosses into the previous word at a word start', () => {
  assert.deepEqual(wordDeletionPlan('ca', 'dog'), { entries: 2, crossesWord: false });
  assert.deepEqual(wordDeletionPlan('', 'dog'), { entries: 4, crossesWord: true });
  assert.deepEqual(wordDeletionPlan('', ''), { entries: 1, crossesWord: true });
  assert.deepEqual(wordDeletionPlan('', null), { entries: 0, crossesWord: false });
});

test('the word on screen at timeout counts once fully typed', () => {
  const done = [{ correct: true }, { correct: false }];
  assert.deepEqual(summarizeWords(done, 'cat', 'cat'), { correctWords: 2, incorrectWords: 1 });
  assert.deepEqual(summarizeWords(done, 'cta', 'cat'), { correctWords: 1, incorrectWords: 2 });
  assert.deepEqual(summarizeWords(done, 'cats', 'cat'), { correctWords: 1, incorrectWords: 2 });
  assert.deepEqual(summarizeWords(done, 'ca', 'cat'), { correctWords: 1, incorrectWords: 1 });
  assert.deepEqual(summarizeWords(done, '', 'cat'), { correctWords: 1, incorrectWords: 1 });
});

test('consistency judges each second, not the smoothed average', () => {
  // Five correct chars a second, every second: perfectly steady.
  const steady = [1, 2, 3, 4].map((time) => ({ time, wpm: 60, correctChars: time * 5 }));
  assert.equal(computeConsistency(steady), 100);
  // Same cumulative endpoint, but all the typing happened up front.
  const frontLoaded = [
    { time: 1, wpm: 240, correctChars: 20 },
    { time: 2, wpm: 120, correctChars: 20 },
    { time: 3, wpm: 80, correctChars: 20 },
    { time: 4, wpm: 60, correctChars: 20 },
  ];
  assert.ok(computeConsistency(frontLoaded) < 50);
  const sample = appendWpmSample([], 1.2, 60, 5);
  assert.deepEqual(sample, [{ time: 1, wpm: 60, correctChars: 5 }]);
});
