// The test listens for keystrokes on the whole window, so it has to know
// when a keystroke was meant for something else. Typing a custom duration
// used to also type those digits into the test and start the timer.
export function isEditableTarget(target) {
  if (!target) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.closest?.('input, textarea, select, [contenteditable]'));
}

export function shouldHandleTypingEvent(event) {
  if (!event || event.isComposing || event.keyCode === 229) return false;
  return !isEditableTarget(event.target);
}

// A leading space is not typing. It used to start the timer on an empty
// test, so the clock ran while nothing had been typed.
export function startsTest(key) {
  return typeof key === 'string' && key.length === 1 && key !== ' ';
}

// Which feedback sound a keystroke earns. Space used to always play the
// happy click, even when it submitted a wrong word or no word at all, so
// the audio told a different story from the score.
export function soundForKey(key, typed, word) {
  if (!word || typeof key !== 'string' || key.length !== 1) return null;
  if (key === ' ') {
    if (!typed) return null;
    return typed === word ? 'key' : 'error';
  }
  return key === word[(typed || '').length] ? 'key' : 'error';
}
