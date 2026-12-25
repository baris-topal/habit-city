import type { DayKey } from './days';
import { isLandmark, JOBS_PER_LANDMARK, playableCountry } from './landmarks';

/** Bump when the saved shape changes, and migrate older saves in `parseSave`. */
export const SAVE_VERSION = 1;

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

export interface Habit {
  id: string;
  name: string;
  /** Index into CREWS. */
  crew: number;
  /** Target days a week, 1–7. */
  perWeek: number;
}

export interface GameState {
  version: typeof SAVE_VERSION;
  habits: Habit[];
  /** Habit ids ticked on each day. */
  log: Record<DayKey, string[]>;
  /** Habit ids that already earned their job on a day; only today and yesterday are kept. */
  paid: Record<DayKey, string[]>;
  /** Jobs earned and not yet built. */
  jobs: number;
  /** Jobs built on each landmark, 0–35. */
  progress: Record<string, number>;
  /** How many times each landmark was finished. */
  timesBuilt: Record<string, number>;
  /** The landmark being built. */
  current: string;
  /** Set together once the player has picked where to start. */
  homeCountry: string | null;
  firstLandmark: string | null;
  unlockedCountries: string[];
  onboarded: boolean;
  sound: boolean;
  /** null follows the calendar. */
  season: Season | null;
}

export function createInitialState(): GameState {
  return {
    version: SAVE_VERSION,
    habits: [],
    log: {},
    paid: {},
    jobs: 0,
    progress: {},
    timesBuilt: {},
    current: 'Istanbul',
    homeCountry: null,
    firstLandmark: null,
    unlockedCountries: [],
    onboarded: false,
    sound: true,
    season: null,
  };
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

const isHabit = (value: unknown): value is Habit =>
  isObject(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isCount(value.crew) &&
  isCount(value.perWeek) &&
  value.perWeek >= 1 &&
  value.perWeek <= 7;

const isDayLists = (value: unknown): value is Record<DayKey, string[]> =>
  isObject(value) &&
  Object.entries(value).every(
    ([day, ids]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(ids) && ids.every((id) => typeof id === 'string'),
  );

const isCounts = (value: unknown, max: number): value is Record<string, number> =>
  isObject(value) && Object.entries(value).every(([id, count]) => isLandmark(id) && isCount(count) && count <= max);

const isCountry = (value: unknown): value is string => typeof value === 'string' && playableCountry(value) !== undefined;

/** Reads a save. Returns null when it is damaged or comes from a newer version. */
export function parseSave(text: string): GameState | null {
  let save: unknown;
  try {
    save = JSON.parse(text);
  } catch {
    return null;
  }
  const valid =
    isObject(save) &&
    save.version === SAVE_VERSION &&
    Array.isArray(save.habits) &&
    save.habits.every(isHabit) &&
    isDayLists(save.log) &&
    isDayLists(save.paid) &&
    isCount(save.jobs) &&
    isCounts(save.progress, JOBS_PER_LANDMARK) &&
    isCounts(save.timesBuilt, Infinity) &&
    isLandmark(save.current) &&
    ((save.homeCountry === null && save.firstLandmark === null) ||
      (isCountry(save.homeCountry) && playableCountry(save.homeCountry)!.landmarks.includes(save.firstLandmark as string))) &&
    Array.isArray(save.unlockedCountries) &&
    save.unlockedCountries.every(isCountry) &&
    typeof save.onboarded === 'boolean' &&
    typeof save.sound === 'boolean' &&
    (save.season === null || SEASONS.includes(save.season as Season));
  return valid ? (save as unknown as GameState) : null;
}

export const serializeSave = (state: GameState) => JSON.stringify(state);

/** The chosen season, or the one the calendar gives in the northern hemisphere. */
export function seasonOn(state: GameState, today: DayKey): Season {
  const month = Number(today.slice(5, 7));
  return state.season ?? SEASONS[Math.floor(((month + 9) % 12) / 3)]!;
}
