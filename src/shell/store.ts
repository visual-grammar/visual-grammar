/* The reader's display choices, kept on their device, and the one release
   whose notice they closed (#25). A browser may refuse storage (private
   windows, a file opened from disk in some browsers): the site then works
   without remembering. */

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
  /** The commit of the release whose notice the reader closed: 40 hex digits, or absent. */
  closed: 'vg-release-closed',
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
