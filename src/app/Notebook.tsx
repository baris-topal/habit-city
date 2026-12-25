import { useState } from 'react';
import {
  addDays, addHabit, crewOf, formatDay, formatWeekday, isIdle, isTicked, landmark, removeHabit, setPerWeek, streakOf,
  toggleHabit, weekDiary, weekTicks, type DayKey, type GameState, type Habit, type Verdict,
} from '../game';
import { plural } from './text';

interface Props {
  state: GameState;
  today: DayKey;
  saved: boolean;
  /** Jobs "Build now" would build; 0 hides the button. */
  buildable: number;
  zoomIn: boolean;
  onChange(state: GameState): void;
  onToast(message: string): void;
  onBuild(): void;
  onHelp(): void;
  onClose(): void;
}

export function Notebook(props: Props) {
  const { state, saved, buildable, zoomIn, onBuild, onHelp, onClose } = props;
  const [tab, setTab] = useState<'habits' | 'diary'>('habits');
  const [title, credit, fact] = landmark(state.current).history;

  return (
    <div className="overlay">
      <div className="shade" onClick={onClose} />
      <div className={`notebook ${zoomIn ? 'zoom-in' : ''}`} role="dialog" aria-modal="true" aria-label="Notebook">
        <div className="notebook-top">
          <button className={tab === 'habits' ? 'tab on' : 'tab'} onClick={() => setTab('habits')}>Habits</button>
          <button className={tab === 'diary' ? 'tab on' : 'tab'} onClick={() => setTab('diary')}>Site diary</button>
          <button className="help" onClick={onHelp} aria-label="How it works">?</button>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="history"><b>{title}</b> · {credit}<br /><span>{fact}</span></p>
        {tab === 'habits' ? <Habits {...props} /> : <Diary {...props} />}
        {buildable > 0 && <button className="stamp" onClick={onBuild}>Build now · {plural(buildable, 'job')}</button>}
        <p className="note centered" role="status">{saved ? 'Saved on this device.' : 'Could not save on this device.'}</p>
        <p className="note centered">
          Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>
        </p>
      </div>
    </div>
  );
}

const Dots = ({ filled, total }: { filled: number; total: number }) => (
  <span className="dots" role="img" aria-label={`${filled} of ${total} this week`}>
    {Array.from({ length: Math.max(filled, total) }, (_, i) => <i key={i} className={i < filled ? 'on' : ''} />)}
  </span>
);

const CrewDot = ({ habit }: { habit: Habit }) => <i className="crew-dot" style={{ background: crewOf(habit).color }} />;

function Habits({ state, today, onChange, onToast }: Props) {
  // null follows today, also past midnight.
  const [picked, setPicked] = useState<DayKey | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [name, setName] = useState('');
  const day = picked ?? today;
  const move = (days: number) => {
    const next = addDays(day, days);
    setPicked(next === today ? null : next);
  };

  function tick(habit: Habit) {
    const { state: next, result } = toggleHabit(state, habit.id, day, today);
    onChange(next);
    if (result === 'future') onToast("You can't tick a day that hasn't happened yet.");
    if (result === 'too-old') onToast('Only today and yesterday can be ticked. Older days stay as they were.');
    if (result === 'already-paid') onToast('Ticked again. This one already earned its site job.');
    if (result === 'earned') {
      onToast(`+1 site job ready (${next.jobs}). ${crewOf(habit).name} are on site. Tap Build now when you're ready.`);
    }
  }

  function add(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    onChange(addHabit(state, `h${Date.now()}`, name.trim()));
    setName('');
  }

  return (
    <section>
      <div className="notebook-nav">
        <button onClick={() => move(-1)} aria-label="Previous day">←</button>
        <b>{day === today ? 'Today' : `${formatWeekday(day)}, ${formatDay(day)}`}</b>
        <button onClick={() => move(1)} aria-label="Next day">→</button>
      </div>
      {state.habits.length === 0 && <p className="note">Add a habit to start building.</p>}
      <ul className="habits">
        {state.habits.map((habit) => {
          const on = isTicked(state, habit.id, day);
          const streak = streakOf(state, habit, today);
          return (
            <li key={habit.id} className={on ? 'on' : ''}>
              <button className="check" onClick={() => tick(habit)} aria-pressed={on} aria-label={habit.name}>{on && '✓'}</button>
              <div className="habit">
                <div className="habit-line">
                  <span className="habit-name">{habit.name}</span>
                  <button
                    className="target"
                    onClick={() => onChange(setPerWeek(state, habit.id, habit.perWeek === 1 ? 7 : habit.perWeek - 1))}
                    aria-label={`Target: ${habit.perWeek} days a week`}
                  >
                    {habit.perWeek}×/wk
                  </button>
                  <button
                    className="delete"
                    onClick={() => (deleting === habit.id ? onChange(removeHabit(state, habit.id)) : setDeleting(habit.id))}
                    onBlur={() => setDeleting(null)}
                    aria-label={deleting === habit.id ? `Really delete ${habit.name}` : `Delete ${habit.name}`}
                  >
                    {deleting === habit.id ? 'Delete?' : '×'}
                  </button>
                </div>
                <div className="habit-details">
                  <span>
                    <CrewDot habit={habit} /> {crewOf(habit).name}
                    {!on && isIdle(state, habit, today) && <> · <em>idle</em></>}
                  </span>
                  <Dots filled={weekTicks(state, habit.id, day)} total={habit.perWeek} />
                  {streak.count >= 3 && <small>{streak.count}-{streak.unit} streak</small>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <form onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="write a new habit…" aria-label="New habit" maxLength={60} enterKeyHint="done" />
        <button>Add</button>
      </form>
      <p className="note">Every habit is a crew on site. Each tick unlocks one job. Tap the circled target to change the days a week.</p>
    </section>
  );
}

const VERDICTS: Record<Verdict, { text: string; color: string }> = {
  'on-target': { text: 'On target', color: '#2f7a3a' },
  'on-track': { text: 'On track', color: '#2f7a3a' },
  behind: { text: 'Behind', color: '#b06a1e' },
  short: { text: 'Short by', color: '#8b3a48' },
};

function Diary({ state, today, onChange, onToast }: Props) {
  const [weeksAgo, setWeeksAgo] = useState(0);
  const { monday, ticks, target, previousTicks, daysCompared, rows, best, worst } = weekDiary(state, today, weeksAgo);
  const title = weeksAgo === 0 ? 'This week' : weeksAgo === 1 ? 'Last week' : `Week of ${formatDay(monday)}`;
  const change = ticks - previousTicks;

  function lowerTarget(habit: Habit) {
    onChange(setPerWeek(state, habit.id, habit.perWeek - 1));
    onToast(`${crewOf(habit).name}: target set to ${plural(habit.perWeek - 1, 'day')} a week.`);
  }

  return (
    <section>
      <div className="notebook-nav">
        <button onClick={() => setWeeksAgo(weeksAgo + 1)} aria-label="Previous week">←</button>
        <b>{title}</b>
        <button onClick={() => setWeeksAgo(weeksAgo - 1)} disabled={weeksAgo === 0} aria-label="Next week">→</button>
      </div>
      <div className="totals">
        <div><b>{ticks} / {target}</b>crew days on site</div>
        <div>
          <b>{change >= 0 && '+'}{change}</b>
          vs {daysCompared < 7 ? `the same ${plural(daysCompared, 'day')} last week` : 'the week before'} ({previousTicks})
        </div>
      </div>
      {rows.length === 0 && <p className="note">Add a habit to start your site diary.</p>}
      {rows.map(({ habit, ticks: count, verdict }) => (
        <div key={habit.id} className="diary-row">
          <CrewDot habit={habit} />
          <span className="diary-crew">{crewOf(habit).name}<small>{habit.name}</small></span>
          <Dots filled={count} total={habit.perWeek} />
          <span className="verdict" style={{ color: VERDICTS[verdict].color }}>
            {count}/{habit.perWeek}<br />{VERDICTS[verdict].text}{verdict === 'short' && ` ${habit.perWeek - count}`}
          </span>
        </div>
      ))}
      {best && (
        <div className="comment">
          {best.ticks === 0 ? (
            <>Site manager: no crew has turned up yet {weeksAgo === 0 ? 'this week' : 'that week'}. Tick a habit to get the site moving.</>
          ) : (
            <>
              Site manager: {crewOf(best.habit).name} turned up {best.ticks} of {plural(best.habit.perWeek, 'day')}
              {best.ticks >= best.habit.perWeek && ', right on target'}. Good work.
              {worst && worst !== best && (
                <> {crewOf(worst.habit).name} ({worst.habit.name}) only came {worst.ticks} of {plural(worst.habit.perWeek, 'day')}.</>
              )}
              {worst && worst !== best && worst.habit.perWeek > 1 && (
                <button onClick={() => lowerTarget(worst.habit)}>
                  Lower their target to {plural(worst.habit.perWeek - 1, 'day')} a week
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
