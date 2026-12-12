import test from 'node:test';
import assert from 'node:assert/strict';
import { isEditableTarget, shouldHandleTypingEvent, startsTest, soundForKey } from '../src/lib/keyboard.js';

test('form fields keep their own keystrokes', () => {
  assert.equal(isEditableTarget({ tagName: 'INPUT' }), true);
  assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableTarget({ tagName: 'SELECT' }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', closest: () => ({}) }), true);
  assert.equal(isEditableTarget({ tagName: 'BODY', closest: () => null }), false);
  assert.equal(isEditableTarget(null), false);
});

test('ime composition is not scored as typing', () => {
  assert.equal(shouldHandleTypingEvent({ isComposing: true, target: { tagName: 'BODY' } }), false);
  assert.equal(shouldHandleTypingEvent({ keyCode: 229, target: { tagName: 'BODY' } }), false);
  assert.equal(shouldHandleTypingEvent({ key: 'a', target: { tagName: 'BODY', closest: () => null } }), true);
  assert.equal(shouldHandleTypingEvent({ key: '5', target: { tagName: 'INPUT' } }), false);
});

test('a leading space does not start the timer', () => {
  assert.equal(startsTest(' '), false);
  assert.equal(startsTest('a'), true);
  assert.equal(startsTest('Backspace'), false);
  assert.equal(startsTest('Tab'), false);
});

test('sound feedback matches what the keystroke scored', () => {
  assert.equal(soundForKey('c', '', 'cat'), 'key');
  assert.equal(soundForKey('x', '', 'cat'), 'error');
  assert.equal(soundForKey('x', 'cat', 'cat'), 'error');
  assert.equal(soundForKey(' ', 'cat', 'cat'), 'key');
  assert.equal(soundForKey(' ', 'cta', 'cat'), 'error');
  assert.equal(soundForKey(' ', '', 'cat'), null);
  assert.equal(soundForKey('Backspace', 'ca', 'cat'), null);
});
