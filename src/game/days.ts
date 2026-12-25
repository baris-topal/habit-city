/** A calendar day as YYYY-MM-DD. Keys sort in date order. */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

/** The player's local calendar day. */
export const dayKey = (date: Date): DayKey =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const toUtc = (day: DayKey) => new Date(`${day}T00:00:00Z`);

export function addDays(day: DayKey, amount: number): DayKey {
  const date = toUtc(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** 0 = Monday … 6 = Sunday. */
export const weekdayIndex = (day: DayKey) => (toUtc(day).getUTCDay() + 6) % 7;

/** The seven days, Monday first, of the week containing `day`. */
export function weekOf(day: DayKey): DayKey[] {
  const monday = addDays(day, -weekdayIndex(day));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const formatDay = (day: DayKey) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
export const formatWeekday = (day: DayKey) => WEEKDAYS[weekdayIndex(day)]!;
