import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWords, getWordCount, normalizeCount, extendWords } from '../src/data/words.js';
import { getQuoteWords, programmingQuotes } from '../src/data/quotes.js';

test('code mode returns exactly the requested number of words', () => {
  assert.equal(generateWords(37, 'medium', 'code').length, 37);
  assert.equal(generateWords(500, 'medium', 'code').length, 500);
});

test('quote mode returns exactly the requested number of words', () => {
  assert.equal(getQuoteWords(41).length, 41);
  assert.equal(getQuoteWords(2000).length, 2000);
  assert.ok(getQuoteWords(20).every((w) => w.length > 0));
});

test('invalid counts fall back instead of producing an empty test', () => {
  for (const bad of [0, -5, NaN, 'nope', undefined]) {
    assert.equal(normalizeCount(bad), 50);
    assert.equal(generateWords(bad).length, 50);
    assert.equal(getQuoteWords(bad).length, 50);
  }
  assert.equal(normalizeCount(12.9), 12);
});

test('getWordCount handles invalid and oversized durations', () => {
  assert.equal(getWordCount(15), 40);
  assert.equal(getWordCount(30), 70);
  assert.equal(getWordCount(60), 120);
  assert.equal(getWordCount(NaN), 70);
  assert.equal(getWordCount(-10), 70);
  assert.equal(getWordCount(100000), getWordCount(300));
});

test('quote generation does not reorder the source list', () => {
  const before = [...programmingQuotes];
  getQuoteWords(100);
  assert.deepEqual(programmingQuotes, before);
});

test('generated words never repeat back to back', () => {
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const words = generateWords(400, difficulty);
    for (let i = 1; i < words.length; i++) assert.notEqual(words[i], words[i - 1]);
  }
});

test('a rigged rng still cannot force a repeat', () => {
  let calls = 0;
  const rng = () => (calls++ % 3 === 2 ? 0.5 : 0);
  const words = generateWords(20, 'easy', 'words', rng);
  for (let i = 1; i < words.length; i++) assert.notEqual(words[i], words[i - 1]);
});

import { easyWords, hardWords } from '../src/data/words.js';
test('difficulty selects its own corpus', () => {
  assert.ok(generateWords(100, 'easy').every((w) => easyWords.includes(w)));
  assert.ok(generateWords(100, 'hard').every((w) => hardWords.includes(w)));
  assert.ok(generateWords(100, 'nonsense').length === 100);
});

test('code mode serves code tokens, not plain words', () => {
  const words = generateWords(200, 'medium', 'code');
  assert.ok(words.some((w) => /[(){};=<>]/.test(w)));
});

test('extending keeps the test going without a seam repeat', () => {
  for (const mode of ['words', 'quotes', 'code']) {
    const start = mode === 'quotes' ? getQuoteWords(40) : generateWords(40, 'easy', mode);
    const extended = extendWords(start, 50, 'easy', mode);
    assert.equal(extended.length, 90);
    assert.deepEqual(extended.slice(0, 40), start);
    assert.notEqual(extended[40], extended[39]);
  }
  assert.equal(extendWords([], 10).length, 10);
  assert.equal(extendWords(null, 'junk').length, 50);
});
