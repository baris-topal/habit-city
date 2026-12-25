import { Preferences } from '@capacitor/preferences';
import { createInitialState, parseSave, serializeSave, type GameState } from '../game';

const KEY = 'save';

export interface Store {
  get(): GameState;
  set(state: GameState): void;
  subscribe(listener: () => void): () => void;
  /** False when the last save did not reach the device's storage. */
  isSaved(): boolean;
}

export async function openStore(): Promise<Store> {
  const { value } = await Preferences.get({ key: KEY });
  const saved = value === null ? null : parseSave(value);
  // Keep a save this version cannot read instead of overwriting it.
  if (value !== null && !saved) await Preferences.set({ key: `${KEY}-unreadable`, value });

  let state = saved ?? createInitialState();
  let isSaved = true;
  let writing = Promise.resolve();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  const write = async (next: GameState) => {
    let ok = true;
    try {
      await Preferences.set({ key: KEY, value: serializeSave(next) });
    } catch (error) {
      console.error('Saving failed', error);
      ok = false;
    }
    if (ok !== isSaved) {
      isSaved = ok;
      notify();
    }
  };

  return {
    get: () => state,
    set(next) {
      if (next === state) return;
      state = next;
      writing = writing.then(() => write(next));
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isSaved: () => isSaved,
  };
}
