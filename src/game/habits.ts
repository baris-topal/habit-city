import { addDays, weekOf, type DayKey } from './days';
import type { GameState, Habit } from './state';

export const CREWS: readonly { name: string; color: string }[] = [
  { name: 'Masons', color: '#c9733f' },
  { name: 'Crane crew', color: '#e0b33a' },
  { name: 'Carpenters', color: '#8a5a3a' },
  { name: 'Steel fixers', color: '#5a6b7a' },
  { name: 'Plumbers', color: '#3d6fa8' },
  { name: 'Electricians', color: '#b08a1e' },
  { name: 'Painters', color: '#6a8f5a' },
  { name: 'Roofers', color: '#a5533a' },
  { name: 'Glaziers', color: '#4f9fb0' },
  { name: 'Tilers', color: '#c94f7c' },
  { name: 'Surveyors', color: '#7a5fb0' },
  { name: 'Welders', color: '#d0553a' },
  { name: 'Landscapers', color: '#3f8a4f' },
  { name: 'Stonecutters', color: '#9c8f7a' },
  { name: 'Scaffolders', color: '#b07a2a' },
  { name: 'Concrete crew', color: '#7d7f82' },
];

export const crewOf = (habit: Habit) => CREWS[habit.crew % CREWS.length]!;

export const isTicked = (state: GameState, habitId: string, day: DayKey) => state.log[day]?.includes(habitId) ?? false;

/** Ticks among the given days. */
const ticksOn = (state: GameState, habitId: string, days: DayKey[]) =>
  days.filter((day) => isTicked(state, habitId, day)).length;

export const weekTicks = (state: GameState, habitId: string, day: DayKey) => ticksOn(state, habitId, weekOf(day));

export function addHabit(state: GameState, id: string, name: string): GameState {
  const used = new Set(state.habits.map((habit) => habit.crew));
  const free = CREWS.findIndex((_, i) => !used.has(i));
  const crew = free < 0 ? state.habits.length % CREWS.length : free;
  return { ...state, habits: [...state.habits, { id, name, crew, perWeek: 7 }] };
}

export const removeHabit = (state: GameState, id: string): GameState => ({
  ...state,
  habits: state.habits.filter((habit) => habit.id !== id),
});

export const setPerWeek = (state: GameState, id: string, perWeek: number): GameState => ({
  ...state,
  habits: state.habits.map((habit) => (habit.id === id ? { ...habit, perWeek } : habit)),
});

export type TickResult = 'future' | 'too-old' | 'earned' | 'already-paid' | 'unticked';

function withDay(lists: Record<DayKey, string[]>, day: DayKey, ids: string[]) {
  const { [day]: _, ...rest } = lists;
  return ids.length ? { ...rest, [day]: ids } : rest;
}

/**
 * Ticks or unticks a habit. Only today and yesterday can change, a habit earns
 * one job a day, and unticking returns that job unless it was already built.
 */
export function toggleHabit(
  state: GameState,
  habitId: string,
  day: DayKey,
  today: DayKey,
): { state: GameState; result: TickResult } {
  const yesterday = addDays(today, -1);
  if (day > today) return { state, result: 'future' };
  if (day < yesterday) return { state, result: 'too-old' };

  const ticks = state.log[day] ?? [];
  const recentlyPaid = Object.fromEntries(Object.entries(state.paid).filter(([key]) => key >= yesterday));
  const paidIds = recentlyPaid[day] ?? [];
  const wasPaid = paidIds.includes(habitId);

  if (!ticks.includes(habitId)) {
    const ticked = { ...state, log: withDay(state.log, day, [...ticks, habitId]), paid: recentlyPaid };
    if (wasPaid) return { state: ticked, result: 'already-paid' };
    return {
      state: { ...ticked, jobs: state.jobs + 1, paid: withDay(recentlyPaid, day, [...paidIds, habitId]) },
      result: 'earned',
    };
  }

  const without = (ids: string[]) => ids.filter((id) => id !== habitId);
  const unticked = { ...state, log: withDay(state.log, day, without(ticks)), paid: recentlyPaid };
  // When the job is already built it stays "paid", so ticking again earns nothing.
  if (!wasPaid || state.jobs === 0) return { state: unticked, result: 'unticked' };
  return {
    state: { ...unticked, jobs: state.jobs - 1, paid: withDay(recentlyPaid, day, without(paidIds)) },
    result: 'unticked',
  };
}

export interface Streak {
  count: number;
  unit: 'day' | 'week';
}

/** Daily habits survive one missed day; other habits count weeks that met the target. */
export function streakOf(state: GameState, habit: Habit, today: DayKey): Streak {
  let count = 0;
  if (habit.perWeek >= 7) {
    let day = isTicked(state, habit.id, today) ? today : addDays(today, -1);
    for (let missed = 0, i = 0; missed < 2 && i < 400; i++, day = addDays(day, -1)) {
      if (isTicked(state, habit.id, day)) {
        count++;
        missed = 0;
      } else missed++;
    }
    return { count, unit: 'day' };
  }
  if (weekTicks(state, habit.id, today) >= habit.perWeek) count++;
  for (let i = 1; i <= 104 && weekTicks(state, habit.id, addDays(today, -7 * i)) >= habit.perWeek; i++) count++;
  return { count, unit: 'week' };
}

/** A crew goes idle after 2 days without a tick on a daily habit, later for lower targets. */
export function isIdle(state: GameState, habit: Habit, today: DayKey): boolean {
  const limit = habit.perWeek >= 7 ? 2 : Math.ceil(7 / habit.perWeek) + 1;
  for (let i = 0; i < limit; i++) if (isTicked(state, habit.id, addDays(today, -i))) return false;
  return true;
}

export type Verdict = 'on-target' | 'on-track' | 'behind' | 'short';

export interface DiaryRow {
  habit: Habit;
  ticks: number;
  verdict: Verdict;
}

export interface WeekDiary {
  monday: DayKey;
  ticks: number;
  target: number;
  /** Ticks over the same number of days one week earlier. */
  previousTicks: number;
  daysCompared: number;
  rows: DiaryRow[];
  best: DiaryRow | null;
  /** The crew furthest below its target. */
  worst: DiaryRow | null;
}

/** `weeksAgo` is 0 for the current week. */
export function weekDiary(state: GameState, today: DayKey, weeksAgo: number): WeekDiary {
  const days = weekOf(addDays(today, -7 * weeksAgo));
  const current = weeksAgo === 0;
  const elapsed = current ? days.indexOf(today) + 1 : 7;
  const previousDays = days.slice(0, elapsed).map((day) => addDays(day, -7));

  const rows = state.habits.map((habit): DiaryRow => {
    const ticks = ticksOn(state, habit.id, days);
    const expected = Math.ceil((habit.perWeek * elapsed) / 7);
    const verdict =
      ticks >= habit.perWeek ? 'on-target' : !current ? 'short' : ticks >= expected ? 'on-track' : 'behind';
    return { habit, ticks, verdict };
  });
  const ratio = (row: DiaryRow) => row.ticks / row.habit.perWeek;
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  return {
    monday: days[0]!,
    ticks: sum(rows.map((row) => row.ticks)),
    target: sum(state.habits.map((habit) => habit.perWeek)),
    previousTicks: sum(state.habits.map((habit) => ticksOn(state, habit.id, previousDays))),
    daysCompared: elapsed,
    rows,
    best: [...rows].sort((a, b) => ratio(b) - ratio(a))[0] ?? null,
    worst: rows.filter((row) => ratio(row) < 1).sort((a, b) => ratio(a) - ratio(b))[0] ?? null,
  };
}
