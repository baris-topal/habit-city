import {
  countryOf,
  JOBS_PER_LANDMARK,
  PLAYABLE_COUNTRIES,
  playableCountry,
  type PlayableCountry,
} from './landmarks';
import type { GameState } from './state';

export const jobsDone = (state: GameState, landmarkId: string) => state.progress[landmarkId] ?? 0;
export const isBuilt = (state: GameState, landmarkId: string) => jobsDone(state, landmarkId) >= JOBS_PER_LANDMARK;

/** Finished at least once. Clearing the site for a rebuild does not lock anything again. */
export const wasBuilt = (state: GameState, landmarkId: string) =>
  isBuilt(state, landmarkId) || (state.timesBuilt[landmarkId] ?? 0) > 0;

const homeCountryId = (state: GameState) => state.homeCountry ?? 'Turkey';

/** Unlock order; in the home country the landmark picked first moves to the front. */
export function unlockOrder(state: GameState, country: PlayableCountry): readonly string[] {
  const first = state.firstLandmark;
  if (country.id !== homeCountryId(state) || !first || !country.landmarks.includes(first)) return country.landmarks;
  return [first, ...country.landmarks.filter((id) => id !== first)];
}

export const isCountryDone = (state: GameState, country: PlayableCountry) =>
  country.landmarks.every((id) => wasBuilt(state, id));

export const isCountryOpen = (state: GameState, countryId: string) =>
  countryId === homeCountryId(state) || state.unlockedCountries.includes(countryId);

/** Every finished country earns the choice of one new country. */
export function countryPicksLeft(state: GameState): number {
  const open = PLAYABLE_COUNTRIES.filter((country) => isCountryOpen(state, country.id));
  const earned = open.filter((country) => isCountryDone(state, country)).length;
  const remaining = PLAYABLE_COUNTRIES.length - open.length;
  return Math.min(remaining, Math.max(0, earned - (open.length - 1)));
}

export const canUnlockCountry = (state: GameState, countryId: string) =>
  playableCountry(countryId) !== undefined && !isCountryOpen(state, countryId) && countryPicksLeft(state) > 0;

export const unlockCountry = (state: GameState, countryId: string): GameState =>
  canUnlockCountry(state, countryId)
    ? { ...state, unlockedCountries: [...state.unlockedCountries, countryId] }
    : state;

/** How many more landmarks in its country must be finished before this one opens. */
export function landmarksUntilUnlock(state: GameState, landmarkId: string): number {
  const order = unlockOrder(state, countryOf(landmarkId));
  const built = order.filter((id) => wasBuilt(state, id)).length;
  return Math.max(0, order.indexOf(landmarkId) - built);
}

export const isLandmarkOpen = (state: GameState, landmarkId: string) =>
  isCountryOpen(state, countryOf(landmarkId).id) &&
  (jobsDone(state, landmarkId) > 0 || wasBuilt(state, landmarkId) || landmarksUntilUnlock(state, landmarkId) === 0);

/** The landmark that opened when `finishedId` was completed, if any. Finishing a rebuild opens nothing. */
export function nextLandmark(state: GameState, finishedId: string): string | null {
  if ((state.timesBuilt[finishedId] ?? 0) > 1) return null;
  const order = unlockOrder(state, countryOf(finishedId));
  return order.find((id) => !wasBuilt(state, id) && jobsDone(state, id) === 0 && isLandmarkOpen(state, id)) ?? null;
}

export const chooseStart = (state: GameState, countryId: string, landmarkId: string): GameState =>
  playableCountry(countryId)?.landmarks.includes(landmarkId)
    ? { ...state, homeCountry: countryId, firstLandmark: landmarkId, current: landmarkId }
    : state;

/** Moves the crews to an open, unfinished landmark. */
export const moveTo = (state: GameState, landmarkId: string): GameState =>
  landmarkId !== state.current && isLandmarkOpen(state, landmarkId) && !isBuilt(state, landmarkId)
    ? { ...state, current: landmarkId }
    : state;

/** Ready jobs that still fit on the current landmark. */
export const buildableJobs = (state: GameState) =>
  isLandmarkOpen(state, state.current)
    ? Math.min(state.jobs, JOBS_PER_LANDMARK - jobsDone(state, state.current))
    : 0;

/** Spends up to `count` ready jobs on the current landmark. */
export function build(state: GameState, count: number): GameState {
  const spent = Math.min(count, buildableJobs(state));
  if (spent <= 0) return state;
  const id = state.current;
  const done = jobsDone(state, id) + spent;
  return {
    ...state,
    jobs: state.jobs - spent,
    progress: { ...state.progress, [id]: done },
    timesBuilt:
      done === JOBS_PER_LANDMARK ? { ...state.timesBuilt, [id]: (state.timesBuilt[id] ?? 0) + 1 } : state.timesBuilt,
  };
}

/** Clears the site. An unfinished building gives its jobs back; a finished one does not. */
export function rebuild(state: GameState, landmarkId: string): GameState {
  if (!isLandmarkOpen(state, landmarkId)) return state;
  const refund = isBuilt(state, landmarkId) ? 0 : jobsDone(state, landmarkId);
  return {
    ...state,
    jobs: state.jobs + refund,
    progress: { ...state.progress, [landmarkId]: 0 },
    current: landmarkId,
  };
}
