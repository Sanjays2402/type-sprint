import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readStored, writeStored, removeStored, readStoredJSON,
  writeStoredJSON, readStoredChoice, clampDuration,
} from '../src/lib/storage.js';

const fake = (init = {}) => {
  const map = new Map(Object.entries(init));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
    map,
  };
};
const throwing = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('quota'); },
  removeItem() { throw new Error('blocked'); },
};

test('reads and writes round trip', () => {
  const store = fake();
  assert.equal(writeStored('k', 42, store), true);
  assert.equal(readStored('k', null, store), '42');
  assert.equal(removeStored('k', store), true);
  assert.equal(readStored('k', 'fallback', store), 'fallback');
});

test('a throwing store degrades to defaults, never throws', () => {
  assert.equal(readStored('k', 'd', throwing), 'd');
  assert.equal(writeStored('k', 'v', throwing), false);
  assert.equal(removeStored('k', throwing), false);
  assert.deepEqual(readStoredJSON('k', [], throwing), []);
});

test('corrupt JSON falls back', () => {
  const store = fake({ bad: '{not json', nul: 'null' });
  assert.deepEqual(readStoredJSON('bad', [1], store), [1]);
  assert.deepEqual(readStoredJSON('nul', [1], store), [1]);
  writeStoredJSON('ok', { a: 1 }, store);
  assert.deepEqual(readStoredJSON('ok', null, store), { a: 1 });
});

test('stored choices are validated against the allowed set', () => {
  const store = fake({ mode: 'banana', theme: 'nord' });
  assert.equal(readStoredChoice('mode', ['words', 'code'], 'words', store), 'words');
  assert.equal(readStoredChoice('theme', ['dark', 'nord'], 'dark', store), 'nord');
});

test('durations are clamped to the supported range', () => {
  assert.equal(clampDuration('45'), 45);
  assert.equal(clampDuration(1), 5);
  assert.equal(clampDuration(9999), 300);
  assert.equal(clampDuration('abc'), 30);
  assert.equal(clampDuration(NaN, 15), 15);
});

test('custom duration input edge cases', () => {
  assert.equal(clampDuration(''), 30);
  assert.equal(clampDuration('0'), 5);
  assert.equal(clampDuration('301'), 300);
  assert.equal(clampDuration(' 45 '), 45);
});
