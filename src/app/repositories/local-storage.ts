export function loadFromLocalStorage<T>(key: string, fallback: T): T {
  // Generic <T> lets this helper return the same type the caller expects.
  if (!hasLocalStorage()) {
    return clone(fallback);
  }

  const storedValue = globalThis.localStorage.getItem(key);

  if (!storedValue) {
    return clone(fallback);
  }

  try {
    return JSON.parse(storedValue) as T;
  } catch {
    // If saved JSON is broken, remove it and go back to seed data.
    globalThis.localStorage.removeItem(key);
    return clone(fallback);
  }
}

export function saveToLocalStorage<T>(key: string, value: T) {
  if (!hasLocalStorage()) {
    return;
  }

  try {
    const serializedValue = JSON.stringify(value);
    globalThis.localStorage.removeItem(key);
    globalThis.localStorage.setItem(key, serializedValue);
  } catch {
    // Browser storage is a small convenience cache. If it fills up, clear this
    // key and let the app reload fresh data from the API instead of crashing.
    globalThis.localStorage.removeItem(key);
  }
}

function hasLocalStorage() {
  // Tests or server rendering may not have browser localStorage.
  return typeof globalThis.localStorage !== 'undefined';
}

function clone<T>(value: T): T {
  // Clone fallback data so services can edit it without mutating seed arrays.
  return JSON.parse(JSON.stringify(value)) as T;
}
