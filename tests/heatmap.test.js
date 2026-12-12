import test from 'node:test';
import assert from 'node:assert/strict';
import { splitMissedKeys } from '../src/lib/heatmap.js';

test('uppercase misses land on the lowercase key', () => {
  const { onKeyboard, other } = splitMissedKeys({ E: 3, e: 1, T: 2 });
  assert.deepEqual(onKeyboard, { e: 4, t: 2 });
  assert.deepEqual(other, []);
});

test('digits and punctuation are reported separately, worst first', () => {
  const { onKeyboard, other } = splitMissedKeys({ ';': 1, 5: 4, '(': 2, a: 1 });
  assert.deepEqual(onKeyboard, { a: 1 });
  assert.deepEqual(other, [
    { key: '5', count: 4 },
    { key: '(', count: 2 },
    { key: ';', count: 1 },
  ]);
});

test('junk counts are ignored', () => {
  assert.deepEqual(splitMissedKeys({ a: 0, b: 'x', c: -1 }), { onKeyboard: {}, other: [] });
  assert.deepEqual(splitMissedKeys(null), { onKeyboard: {}, other: [] });
});
