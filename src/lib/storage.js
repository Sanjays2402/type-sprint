// localStorage can throw (private mode, blocked cookies, quota) and can hold
// stale values from older builds. Every read/write in the app goes through
// here so a bad value degrades to a default instead of crashing the page.
export function readStored(key, fallback = null, store = safeStore()) {
  try {
    const value = store?.getItem(key);
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeStored(key, value, store = safeStore()) {
  try {
    store?.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStored(key, store = safeStore()) {
  try {
    store?.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readStoredJSON(key, fallback, store = safeStore()) {
  const raw = readStored(key, null, store);
  if (raw == null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

export function writeStoredJSON(key, value, store = safeStore()) {
  try {
    return writeStored(key, JSON.stringify(value), store);
  } catch {
    return false;
  }
}

// Pick a stored value only if it is still one of the allowed options.
export function readStoredChoice(key, allowed, fallback, store = safeStore()) {
  const value = readStored(key, null, store);
  return allowed.includes(value) ? value : fallback;
}

export function clampDuration(value, fallback = 30) {
  if (value == null || (typeof value === 'string' && value.trim() === '')) return fallback;
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(300, Math.max(5, n));
}

function safeStore() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
