import test from 'node:test';
import assert from 'node:assert/strict';
import { xForTime, maxSampleTime } from '../src/lib/graph.js';

test('samples are placed by elapsed time, gaps included', () => {
  assert.equal(xForTime(0, 30, 40, 400), 40);
  assert.equal(xForTime(15, 30, 40, 400), 240);
  assert.equal(xForTime(30, 30, 40, 400), 440);
  assert.equal(xForTime(45, 30, 40, 400), 440);
  assert.equal(xForTime('junk', 30, 40, 400), 40);
  assert.equal(xForTime(10, 0, 40, 400), 40);
});

test('max sample time ignores junk points', () => {
  assert.equal(maxSampleTime([{ time: 3 }, { time: 29 }, null, {}]), 29);
  assert.equal(maxSampleTime([]), 0);
});
