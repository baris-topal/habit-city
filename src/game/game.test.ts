import { describe, expect, it } from 'vitest';
import {
  addDays, addHabit, build, buildableJobs, canUnlockCountry, chooseStart, countryAt, countryPicksLeft, COUNTRIES,
  createInitialState, isBuilt, isIdle, isLandmarkOpen, LANDMARKS, moveTo, nextLandmark,
  parseSave, partProgress, planOf, PLAYABLE_COUNTRIES, rebuild, serializeSave, setPerWeek, streakOf, toggleHabit,
  unlockCountry, weekDiary, weekOf, type GameState,
} from './index';

const TODAY = '2026-12-25'; // a Friday
const withHabit = (perWeek = 7) => setPerWeek(addHabit(createInitialState(), 'h', 'Read'), 'h', perWeek);
const ticked = (state: GameState, daysAgo: number[]): GameState => ({
  ...state,
  log: Object.fromEntries(daysAgo.map((n) => [addDays(TODAY, -n), ['h']])),
});
const finish = (state: GameState, ids: readonly string[]): GameState => ({
  ...state,
  progress: { ...state.progress, ...Object.fromEntries(ids.map((id) => [id, 35])) },
});
const turkey = PLAYABLE_COUNTRIES[0]!;

describe('days', () => {
  it('starts weeks on Monday and crosses years', () => {
    expect(weekOf(TODAY)).toEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('ticking', () => {
  it('allows only today and yesterday', () => {
    const state = withHabit();
    expect(toggleHabit(state, 'h', addDays(TODAY, 1), TODAY).result).toBe('future');
    expect(toggleHabit(state, 'h', addDays(TODAY, -2), TODAY).result).toBe('too-old');
    expect(toggleHabit(state, 'h', addDays(TODAY, -1), TODAY).result).toBe('earned');
  });

  it('returns the job when unticked', () => {
    const once = toggleHabit(withHabit(), 'h', TODAY, TODAY).state;
    expect(once.jobs).toBe(1);
    const undone = toggleHabit(once, 'h', TODAY, TODAY).state;
    expect(undone).toMatchObject({ jobs: 0, log: {}, paid: {} });
    expect(toggleHabit(undone, 'h', TODAY, TODAY).state.jobs).toBe(1);
  });

  it('pays once a day, even after the job is built', () => {
    let state = build(toggleHabit(withHabit(), 'h', TODAY, TODAY).state, 1);
    state = toggleHabit(state, 'h', TODAY, TODAY).state;
    const again = toggleHabit(state, 'h', TODAY, TODAY);
    expect(again.result).toBe('already-paid');
    expect(again.state.jobs).toBe(0);
  });
});

describe('streaks and idle crews', () => {
  it('survives one missed day and breaks after two', () => {
    const state = withHabit();
    const habit = state.habits[0]!;
    expect(streakOf(ticked(state, [0, 1, 3, 4]), habit, TODAY).count).toBe(4);
    expect(streakOf(ticked(state, [0, 1, 4, 5]), habit, TODAY).count).toBe(2);
  });

  it('counts weeks for lower targets', () => {
    const state = withHabit(2);
    const log = ticked(state, [0, 5, 6, 12, 13]);
    expect(streakOf(log, state.habits[0]!, TODAY)).toEqual({ count: 2, unit: 'week' });
  });

  it('marks a daily crew idle after two days', () => {
    const state = withHabit();
    expect(isIdle(ticked(state, [1]), state.habits[0]!, TODAY)).toBe(false);
    expect(isIdle(ticked(state, [2]), state.habits[0]!, TODAY)).toBe(true);
  });
});

describe('diary', () => {
  it('compares the same number of days with last week', () => {
    const diary = weekDiary(ticked(withHabit(), [0, 1, 7, 8, 9, 5]), TODAY, 0);
    // 5 days ago is Sunday of last week, outside the compared Monday–Friday.
    expect(diary).toMatchObject({ ticks: 2, target: 7, previousTicks: 3, daysCompared: 5 });
    expect(diary.rows[0]!.verdict).toBe('behind');
  });
});

describe('building', () => {
  it('stops at 35 and keeps the spare jobs', () => {
    const state = build({ ...createInitialState(), jobs: 40 }, 100);
    expect(state).toMatchObject({ jobs: 5, progress: { Istanbul: 35 }, timesBuilt: { Istanbul: 1 } });
    expect(buildableJobs(state)).toBe(0);
    expect(nextLandmark(state, 'Istanbul')).toBe('Hagia Sophia');
  });

  it('refunds only unfinished buildings', () => {
    const start = { ...createInitialState(), jobs: 40 };
    expect(rebuild(build(start, 10), 'Istanbul').jobs).toBe(40);
    const again = rebuild(build(start, 35), 'Istanbul');
    expect(again).toMatchObject({ jobs: 5, progress: { Istanbul: 0 }, timesBuilt: { Istanbul: 1 } });
  });

  it('locks nothing again when a finished landmark is rebuilt', () => {
    const first = build({ ...createInitialState(), jobs: 100 }, 35);
    const cleared = rebuild(first, 'Istanbul');
    expect(isLandmarkOpen(cleared, 'Hagia Sophia')).toBe(true);
    expect(nextLandmark(build(cleared, 35), 'Istanbul')).toBeNull();

    const done = finish(first, turkey.landmarks);
    expect(countryPicksLeft(rebuild(done, 'Istanbul'))).toBe(1);
  });

  it('puts the chosen landmark first and locks the rest', () => {
    const state = chooseStart(createInitialState(), 'Turkey', 'Anitkabir');
    expect(isLandmarkOpen(state, 'Anitkabir')).toBe(true);
    expect(isLandmarkOpen(state, 'Istanbul')).toBe(false);
    expect(moveTo(state, 'Istanbul')).toBe(state);
    expect(isLandmarkOpen(finish(state, ['Anitkabir']), 'Istanbul')).toBe(true);
  });

  it('gives one new country per finished country', () => {
    const start = createInitialState();
    expect(canUnlockCountry(start, 'Italy')).toBe(false);
    const done = finish(start, turkey.landmarks);
    expect(countryPicksLeft(done)).toBe(1);
    const italy = unlockCountry(done, 'Italy');
    expect(countryPicksLeft(italy)).toBe(0);
    expect(unlockCountry(italy, 'France')).toBe(italy);
    expect(countryPicksLeft(finish(italy, ['Pisa', 'Rome']))).toBe(1);
    expect(canUnlockCountry(done, 'Germany')).toBe(false);
  });
});

describe('plan', () => {
  it.each(LANDMARKS.map(({ id }) => id))('splits %s into 35 jobs', (id) => {
    const plan = planOf(id);
    expect(plan.steps).toHaveLength(35);
    expect(partProgress(plan, 35)).toEqual(plan.parts.map((part) => part.jobs));
  });
});

describe('saves', () => {
  it('round-trips', () => {
    const state = build(toggleHabit(withHabit(3), 'h', TODAY, TODAY).state, 1);
    expect(parseSave(serializeSave(state))).toEqual(state);
    const started = chooseStart(state, 'Italy', 'Rome');
    expect(parseSave(serializeSave(started))).toEqual(started);
  });

  it('rejects damaged and newer saves', () => {
    const state = createInitialState();
    for (const bad of ['', '{', 'null', '[]', '{}']) expect(parseSave(bad)).toBeNull();
    for (const patch of [{ version: 2 }, { jobs: -1 }, { current: 'Atlantis' }, { progress: { Istanbul: 36 } }, { homeCountry: 'Italy' }]) {
      expect(parseSave(JSON.stringify({ ...state, ...patch }))).toBeNull();
    }
  });
});

describe('world', () => {
  it('has a shape for every playable country, holding its landmarks', () => {
    for (const { id, landmarks } of PLAYABLE_COUNTRIES) {
      expect(COUNTRIES.some((shape) => shape.id === id)).toBe(true);
      expect(landmarks.length).toBeGreaterThan(0);
    }
    expect(countryAt([32.84, 39.925])?.id).toBe('Turkey');
    expect(isBuilt(createInitialState(), 'Istanbul')).toBe(false);
  });
});
