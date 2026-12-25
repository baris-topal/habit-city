import {
  isBuilt, isLandmarkOpen, jobsDone, JOBS_PER_LANDMARK, landmark, planOf, SEASONS, type GameState, type Season,
} from '../game';
import { LandmarkPicture } from './art/LandmarkArt';
import { PlayIcon, RebuildIcon, SEASON_ICONS } from './icons';
import { landmarkLockText, plural } from './text';

interface Props {
  state: GameState;
  landmarkId: string;
  /** Jobs visible in the scene; behind the real progress while an animation runs. */
  shown: number;
  playing: 'building' | 'time-lapse' | null;
  zoomed: boolean;
  season: Season;
  /** Without WebGL the landmark is drawn flat. */
  flat: boolean;
  onBack(): void;
  onTapSite(): void;
  onSeason(season: Season): void;
  onRebuild(): void;
  onTimeLapse(): void;
  onSkip(): void;
}

export function SiteScreen(props: Props) {
  const { state, landmarkId, shown, playing, zoomed, season, flat } = props;
  const { name, place } = landmark(landmarkId);
  const locked = !isLandmarkOpen(state, landmarkId);
  const complete = isBuilt(state, landmarkId);
  const done = jobsDone(state, landmarkId);
  const times = state.timesBuilt[landmarkId] ?? 0;
  const label = (index: number) => planOf(landmarkId).steps[index]!.label;

  const status = locked ? 'Preview only' : complete ? 'Landmark complete' : state.jobs ? `${plural(state.jobs, 'job')} ready` : 'No jobs ready';
  const note = locked ? landmarkLockText(state, landmarkId) : complete ? 'Built with your habits.' : shown ? `Done: ${label(shown - 1)}` : 'Site ready';

  return (
    <div className="screen site">
      {flat && (
        <button className="flat-site" onClick={props.onTapSite} aria-label="Building site">
          <LandmarkPicture id={landmarkId} jobs={locked ? JOBS_PER_LANDMARK : shown} />
        </button>
      )}
      <div className="panel site-top">
        <button className="round" onClick={props.onBack} aria-label="Back to the map">←</button>
        <div className="site-title">
          <h2>{name}</h2>
          <small>{place}{locked && ' · Preview · locked'}{times > 0 && ` · built ${times}×`}</small>
        </div>
        <div className="site-count">{locked ? done : shown} / {JOBS_PER_LANDMARK}<small>jobs</small></div>
      </div>
      {playing === 'time-lapse' && <div className="time-lapse">TIME-LAPSE ▸▸</div>}
      <div className="panel seasons" role="group" aria-label="Season">
        {SEASONS.map((item) => (
          <button key={item} className={item === season ? 'on' : ''} aria-label={item} aria-pressed={item === season} disabled={playing !== null} onClick={() => props.onSeason(item)}>
            {SEASON_ICONS[item]}
          </button>
        ))}
      </div>
      {!playing && !locked && !complete && (
        <button className={state.jobs ? 'tip ready' : 'tip'} onClick={props.onTapSite}>
          <b>Job {done + 1}/{JOBS_PER_LANDMARK} · {label(done)}</b>
          {state.jobs ? '✓ Tap the building to build' : 'Tick a habit to unlock'}
        </button>
      )}
      {zoomed && <div className="zoom-hint">Tap anywhere to zoom out</div>}
      <div className="panel site-bottom">
        <div className="site-status">
          <b>{status}</b>
          {!locked && !complete && <span>{done} / {JOBS_PER_LANDMARK} · about a week</span>}
        </div>
        <progress value={locked || complete ? JOBS_PER_LANDMARK : done} max={JOBS_PER_LANDMARK} aria-label="Jobs built" />
        <div className="site-actions">
          {!locked && <button onClick={props.onRebuild} disabled={playing !== null || shown === 0}><RebuildIcon />Rebuild</button>}
          {playing ? (
            <button className="dark" onClick={props.onSkip}>Skip</button>
          ) : (
            <button onClick={props.onTimeLapse} disabled={shown === 0}><PlayIcon />Time-lapse</button>
          )}
          <span className={locked ? 'lock-note' : ''}>{note}</span>
        </div>
      </div>
    </div>
  );
}
