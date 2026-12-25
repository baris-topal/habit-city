/** Bump when the saved shape changes, and migrate older saves. */
export const SAVE_VERSION = 1;

export interface GameState {
  version: typeof SAVE_VERSION;
}

export function createInitialState(): GameState {
  return { version: SAVE_VERSION };
}
