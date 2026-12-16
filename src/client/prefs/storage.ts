/** Browser storage can throw (private mode, blocked cookies). These never do. */
type StorageKind = 'localStorage' | 'sessionStorage';

const store = (kind: StorageKind): Storage | null => {
  try {
    return window[kind];
  } catch {
    return null;
  }
};

export const readStorage = (kind: StorageKind, key: string): string | null => {
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

export const writeStorage = (kind: StorageKind, key: string, value: string): boolean => {
  try {
    store(kind)?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export const removeStorage = (kind: StorageKind, key: string): void => {
  try {
    store(kind)?.removeItem(key);
  } catch {
    // Nothing to clean up if storage is unavailable.
  }
};
