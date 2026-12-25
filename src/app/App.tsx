import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import {
  build, buildableJobs, canUnlockCountry, chooseStart, country, countryAt, countryOf, countryPicksLeft, crewOf, isBuilt,
  isCountryOpen, isIdle, isLandmarkOpen, jobsDone, JOBS_PER_LANDMARK, landmark, LANDMARKS, moveTo, nextLandmark, planOf,
  PLAYABLE_COUNTRIES, playableCountry, rebuild, seasonOn, unlockCountry, type GameState, type LonLat, type Season,
} from '../game';
import { createScene, type SceneEvents, type SceneHandle } from '../scene';
import { CountryScreen } from './CountryScreen';
import { Dialog, type DialogContent } from './Dialog';
import { reducedMotion, useToday } from './hooks';
import { ListIcon, SoundIcon } from './icons';
import { Intro } from './Intro';
import { Notebook } from './Notebook';
import { Onboarding, StartPicker } from './Onboarding';
import { SiteScreen } from './SiteScreen';
import { createSound, type Sound } from './sound';
import type { Store } from './store';
import { countryLockText, landmarkLockText, plural } from './text';

type Screen = { at: 'globe' } | { at: 'country'; id: string } | { at: 'site'; id: string };

const BUILD_SPEED = 1.8;
const TIME_LAPSE_SPEED = 0.32;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function App({ store }: { store: Store }) {
  const state = useSyncExternalStore(store.subscribe, store.get);
  const saved = useSyncExternalStore(store.subscribe, store.isSaved);
  const today = useToday();
  const season = seasonOn(state, today);

  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle | null>(null);
  const sound = useRef<Sound | null>(null);
  const [flat, setFlat] = useState(false);

  const [screen, setScreen] = useState<Screen>({ at: 'globe' });
  const [focused, setFocused] = useState<string | null>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState<'building' | 'time-lapse' | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const [introDone, setIntroDone] = useState(reducedMotion);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notebook, setNotebook] = useState<'closed' | 'opening' | 'open' | 'zoomed-open'>('closed');
  const [dialog, setDialog] = useState<DialogContent | null>(null);
  const [toast, setToast] = useState<{ text: string } | null>(null);
  const say = useCallback((text: string) => setToast({ text }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // ---- scene and sound ----

  const onGlobeTap = useEffectEvent((point: LonLat) => {
    const tapped = countryAt(point);
    if (tapped) pickCountry(tapped.id);
  });
  const onSiteTap = useEffectEvent((onBuilding: boolean) => {
    if (notebook !== 'closed') return;
    if (onBuilding) buildJobs(1);
    else if (!locked && !complete && !playing) say('Tap the building site to build.');
  });
  const onJobStart = useEffectEvent<SceneEvents['onJobStart']>((job) =>
    sound.current?.playJob(job.kind, job.job, job.iron, job.duration),
  );

  useEffect(() => {
    try {
      scene.current = createScene(host.current!, {
        onGlobeTap: (point) => onGlobeTap(point),
        onSiteTap: (onBuilding) => onSiteTap(onBuilding),
        onZoom: setZoomed,
        onJobStart: (job) => onJobStart(job),
      });
    } catch (error) {
      console.error('3D scene could not start', error);
      setFlat(true);
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    sound.current = createSound(store.get().sound);
    return () => {
      sound.current?.dispose();
      sound.current = null;
    };
  }, [store]);

  const tune = screen.at === 'globe' ? null : screen.at === 'country' ? screen.id : countryOf(screen.id).id;
  useEffect(() => sound.current?.playTune(tune), [tune]);

  useEffect(() => {
    if (screen.at === 'country') scene.current?.pause();
    if (screen.at !== 'globe') return;
    const ids = PLAYABLE_COUNTRIES.map(({ id }) => id);
    const position = (id: string): LonLat => [landmark(id).lon, landmark(id).lat];
    scene.current?.showGlobe({
      openCountries: ids.filter((id) => isCountryOpen(state, id)),
      unlockableCountries: ids.filter((id) => canUnlockCountry(state, id)),
      current: position(state.current),
      built: LANDMARKS.filter(({ id }) => isBuilt(state, id)).map(({ id }) => position(id)),
    });
  }, [screen, state]);

  // Let the globe turn to the country before opening it.
  useEffect(() => {
    if (!focused) return;
    const timer = setTimeout(() => {
      setFocused(null);
      setScreen({ at: 'country', id: focused });
    }, reducedMotion || flat ? 0 : 1300);
    return () => clearTimeout(timer);
  }, [focused, flat]);

  // ---- moving around ----

  function enterCountry(id: string) {
    scene.current?.focusCountry(country(id).center);
    setFocused(id);
  }

  function pickCountry(id: string) {
    const { name } = country(id);
    const playable = playableCountry(id);
    if (!playable) return say(`${name}: coming soon. Its landmarks aren't in the game yet.`);
    if (isCountryOpen(state, id)) return enterCountry(id);
    if (!canUnlockCountry(state, id)) return say(countryLockText(state, name));
    const names = playable.landmarks.map((item) => landmark(item).name).join(', ');
    setDialog({
      title: `Unlock ${name}?`,
      text: `You've earned a new country. ${name} brings ${plural(playable.landmarks.length, 'new landmark')}: ${names}. You can unlock one country for each country you finish.`,
      confirm: 'Unlock',
      onConfirm() {
        store.set(unlockCountry(store.get(), id));
        enterCountry(id);
      },
    });
  }

  // The map comes in first; then the sites the player can open are prepared, the current one before the others.
  const mapOf = screen.at === 'country' ? screen.id : null;
  const nextSites = mapOf === null ? '' : playableCountry(mapOf)!.landmarks
    .filter((id) => isLandmarkOpen(state, id))
    .sort((a, b) => Number(b === state.current) - Number(a === state.current))
    .join();
  useEffect(() => {
    if (nextSites) scene.current?.prepareSites(nextSites.split(','), season, 800);
  }, [nextSites, season]);

  const siteId = screen.at === 'site' ? screen.id : null;
  const locked = siteId !== null && !isLandmarkOpen(state, siteId);
  const complete = siteId !== null && isBuilt(state, siteId);

  // A new number for every visit to a site, so animations of an earlier visit know to stop.
  const visit = useRef(0);
  const animation = useRef<Promise<void>>(Promise.resolve());

  const idleCrewColors = (now: GameState) =>
    now.habits.filter((habit) => isIdle(now, habit, today)).slice(0, 8).map((habit) => crewOf(habit).color);

  // Ticking a habit sends its crew to work, and midnight can make others idle.
  const idleCrews = idleCrewColors(state).join();
  useEffect(() => {
    if (siteId) scene.current?.setIdleCrews(idleCrews ? idleCrews.split(',') : []);
  }, [siteId, idleCrews]);

  function drawSite(id: string, done: number) {
    const now = store.get();
    setShown(done);
    scene.current?.showSite({
      landmarkId: id,
      plan: planOf(id),
      done,
      season: seasonOn(now, today),
      idleCrewColors: idleCrewColors(now),
    });
  }

  async function openSite(id: string) {
    const current = ++visit.current;
    scene.current?.setSkip(true);
    await animation.current;
    if (current !== visit.current) return;
    store.set(moveTo(store.get(), id));
    const now = store.get();
    const open = isLandmarkOpen(now, id);
    setScreen({ at: 'site', id });
    drawSite(id, open ? jobsDone(now, id) : JOBS_PER_LANDMARK);
    if (!open) say(`Preview: look around freely. ${landmarkLockText(now, id)}`);
  }

  function leaveSite(next: Screen) {
    visit.current++;
    scene.current?.setSkip(true);
    sound.current?.stopJob();
    setNotebook('closed');
    setScreen(next);
  }

  function skip() {
    scene.current?.setSkip(true);
    sound.current?.stopJob();
  }

  // ---- building ----

  /** Animates the jobs from `from` up to the real progress. Resolves to false if the player left. */
  async function play(id: string, from: number, kind: 'building' | 'time-lapse'): Promise<boolean> {
    const current = visit.current;
    const here = () => current === visit.current;
    const target = isLandmarkOpen(store.get(), id) ? jobsDone(store.get(), id) : JOBS_PER_LANDMARK;
    const speed = kind === 'building' ? BUILD_SPEED : TIME_LAPSE_SPEED;
    const run = async () => {
      setPlaying(kind);
      scene.current?.setSkip(false);
      try {
        for (let index = from; index < target && here(); index++) {
          await (scene.current?.playJob(index, speed) ?? wait(300 * speed));
          if (here()) setShown(index + 1);
        }
      } finally {
        setPlaying(null);
      }
    };
    const running = run();
    animation.current = running.catch(() => {});
    await running;
    if (here() && target === JOBS_PER_LANDMARK) drawSite(id, target);
    return here();
  }

  async function buildJobs(count: number) {
    const before = store.get();
    const id = before.current;
    if (playing || locked || complete) return;
    if (before.jobs === 0) return say('No jobs ready: tick a habit to unlock the next site job.');
    const after = build(before, count);
    if (after === before) return;
    store.set(after);
    const stayed = await play(id, jobsDone(before, id), 'building');
    if (!stayed || !isBuilt(after, id)) return;

    const opened = nextLandmark(after, id);
    const newCountry = countryPicksLeft(after) > countryPicksLeft(before);
    say(
      `${landmark(id).name} is complete! A whole week of habits, well done.` +
        (opened ? ` New landmark unlocked: ${landmark(opened).name}.` : '') +
        (newCountry ? ' You earned a new country: pick one on the globe.' : ''),
    );
    const current = visit.current;
    await wait(3600);
    if (current === visit.current && !busy.current) leaveSite(newCountry ? { at: 'globe' } : { at: 'country', id: countryOf(id).id });
  }

  function askRebuild(id: string) {
    const { name } = landmark(id);
    const done = jobsDone(state, id);
    setDialog({
      title: `Rebuild ${name}?`,
      text: complete
        ? `The finished ${name} will be cleared and the site starts again from the survey stakes. It stays counted as built ${state.timesBuilt[id] ?? 1}× and each new tick unlocks the next job.`
        : `The ${plural(done, 'job')} done so far will be cleared and the site starts again from the survey stakes. ${done === 1 ? 'It comes back as a ready job' : 'They come back as ready jobs'}, so you can tap through the new build right away.`,
      confirm: 'Rebuild',
      onConfirm() {
        visit.current++;
        store.set(rebuild(store.get(), id));
        drawSite(id, 0);
        say(`${name}: new site ready. Tap the building to start.`);
      },
    });
  }

  function changeSeason(next: Season) {
    store.set({ ...state, season: next });
    // Lets the button light up first, because redrawing the site holds up the page.
    const current = visit.current;
    void wait(40).then(() => current === visit.current && drawSite(siteId!, shown));
  }

  // ---- notebook ----

  useEffect(() => {
    if (notebook !== 'opening') return;
    const timer = setTimeout(() => setNotebook('zoomed-open'), 1000);
    return () => clearTimeout(timer);
  }, [notebook]);

  function openNotebook() {
    if (!siteId || playing || flat || reducedMotion) return setNotebook('open');
    scene.current?.openNotebook();
    setNotebook('opening');
  }

  function closeNotebook() {
    setNotebook('closed');
    scene.current?.closeNotebook();
  }

  async function buildNow() {
    closeNotebook();
    if (siteId !== state.current) {
      await openSite(state.current);
      const current = visit.current;
      await wait(1200);
      if (current !== visit.current) return;
    }
    buildLatest(Infinity);
  }
  // Runs with the screen as it is after opening the site, not as it was at the tap.
  const latest = useRef(buildJobs);
  // Something the player opened or started, which moving to another screen would cut off.
  const busy = useRef(false);
  useEffect(() => {
    latest.current = buildJobs;
    busy.current = playing !== null || dialog !== null || notebook !== 'closed';
  });
  const buildLatest = (count: number) => void latest.current(count);

  function toggleSound() {
    const on = !state.sound;
    store.set({ ...state, sound: on });
    sound.current?.setOn(on);
    say(on ? 'Sound on' : 'Sound off');
  }

  const onboarding = introDone && (helpOpen || !state.onboarded);
  return (
    <>
      <div ref={host} className="scene" aria-hidden="true" />
      {screen.at === 'globe' && (
        <nav className={flat ? 'country-list' : 'country-list visually-hidden'} aria-label="Countries">
          {PLAYABLE_COUNTRIES.map(({ id, name }) => (
            <button key={id} onClick={() => pickCountry(id)}>{name}{!isCountryOpen(state, id) && ' (locked)'}</button>
          ))}
        </nav>
      )}
      {screen.at === 'country' && (
        <CountryScreen key={screen.id} state={state} countryId={screen.id} onBack={() => setScreen({ at: 'globe' })} onLeave={(id) => scene.current?.prepareSites([id], season)} onOpen={openSite} />
      )}
      {siteId && (
        <SiteScreen
          state={state}
          landmarkId={siteId}
          shown={shown}
          playing={playing}
          zoomed={zoomed}
          season={season}
          flat={flat}
          onBack={() => leaveSite({ at: 'country', id: countryOf(siteId).id })}
          onTapSite={() => buildJobs(1)}
          onSeason={changeSeason}
          onRebuild={() => askRebuild(siteId)}
          onTimeLapse={() => {
            drawSite(siteId, 0);
            void play(siteId, 0, 'time-lapse');
          }}
          onSkip={skip}
        />
      )}
      <div className={siteId ? 'corner-buttons on-site' : 'corner-buttons'}>
        <button onClick={toggleSound} aria-label={state.sound ? 'Turn sound off' : 'Turn sound on'}><SoundIcon on={state.sound} /></button>
        <button className="large" onClick={openNotebook} aria-label="Habits">
          <ListIcon />
          {state.jobs > 0 && <span className="badge">{state.jobs}</span>}
        </button>
      </div>
      {(notebook === 'open' || notebook === 'zoomed-open') && (
        <Notebook
          state={state}
          today={today}
          saved={saved}
          buildable={playing ? 0 : buildableJobs(state)}
          zoomIn={notebook === 'zoomed-open'}
          onChange={store.set}
          onToast={say}
          onBuild={buildNow}
          onHelp={() => setHelpOpen(true)}
          onClose={closeNotebook}
        />
      )}
      {!introDone && <Intro onDone={() => setIntroDone(true)} />}
      {onboarding && (
        <Onboarding
          onDone={() => {
            setHelpOpen(false);
            store.set({ ...store.get(), onboarded: true });
          }}
        />
      )}
      {introDone && !onboarding && !state.homeCountry && (
        <StartPicker
          onSelect={(id) => scene.current?.prepareSites([id], season)}
          onPick={(countryId, landmarkId) => {
            store.set(chooseStart(store.get(), countryId, landmarkId));
            void openSite(landmarkId);
          }}
        />
      )}
      {dialog && <Dialog {...dialog} onClose={() => setDialog(null)} />}
      <div className={toast ? 'toast on' : 'toast'} role="status">{toast?.text}</div>
    </>
  );
}
