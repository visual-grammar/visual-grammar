/* The reader's display choices, kept on their device. A browser may refuse
   storage (private windows, a file opened from disk in some browsers): the
   site then works without remembering. */

export interface Store {
  get(key: string): string | null;
  /** `null` removes the key. */
  set(key: string, value: string | null): void;
}

export const KEYS = {
  theme: 'vg-theme',
  tone: 'vg-tone',
  left: 'vg-left',
  right: 'vg-right',
} as const;

export function createStore(storage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): Store {
  return {
    get(key) {
      try { return storage().getItem(key); } catch { return null; }
    },
    set(key, value) {
      try {
        if (value === null) storage().removeItem(key);
        else storage().setItem(key, value);
      } catch { /* not remembered */ }
    },
  };
}
