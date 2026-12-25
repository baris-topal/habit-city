import { useEffect, useMemo, useRef, useState } from 'react';
import {
  COUNTRIES, country, isBuilt, isLandmarkOpen, jobsDone, JOBS_PER_LANDMARK, landmark, landmarksUntilUnlock, playableCountry,
  type GameState, type LonLat, type Ring,
} from '../game';
import { LandmarkPicture, LandmarkShape } from './art/LandmarkArt';
import { reducedMotion, useWindowSize } from './hooks';

interface Props {
  state: GameState;
  countryId: string;
  onBack(): void;
  /** The map starts zooming in on a landmark; `onOpen` follows when it is done. */
  onLeave(landmarkId: string): void;
  onOpen(landmarkId: string): void;
}

/** Countries with more landmarks than this get one pin per city and a row of cards. */
const MAX_DRAWN_ON_MAP = 3;

export function CountryScreen({ state, countryId, onBack, onLeave, onOpen }: Props) {
  const { name, landmarks } = playableCountry(countryId)!;
  const map = useRef<SVGSVGElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const hasCards = landmarks.length > MAX_DRAWN_ON_MAP;

  useEffect(() => {
    const row = cards.current;
    const current = row?.querySelector<HTMLElement>('.current');
    if (row && current) row.scrollLeft = current.offsetLeft - 14;
  }, []);

  // Flat map: longitudes shrink with latitude, `unit` is the size of one screen pixel.
  const size = useWindowSize();
  const view = useMemo(() => {
    const points: LonLat[] = [...country(countryId).mainland, ...landmarks.map((id) => [landmark(id).lon, landmark(id).lat] as const)];
    const range = (axis: 0 | 1) => {
      const values = points.map((point) => point[axis]);
      return [Math.min(...values), Math.max(...values)] as const;
    };
    const [west, east] = range(0);
    const [south, north] = range(1);
    const shrink = Math.cos((((south + north) / 2) * Math.PI) / 180);
    const aspect = size.width / size.height;
    let width = (east - west) * shrink * (hasCards ? 1.6 : 1.3) + 2;
    let height = (north - south) * 1.3 + 2;
    if (width / height > aspect) height = width / aspect;
    else width = height * aspect;
    const left = ((west + east) / 2) * shrink - width / 2;
    const top = -(south + north) / 2 + height * 0.02 - height / 2;
    return { left, top, width, height, shrink, unit: width / size.width };
  }, [countryId, landmarks, hasCards, size]);
  const { left, top, width, height, shrink, unit } = view;

  const land = useMemo(() => {
    const path = (ring: Ring) => `M${ring.map(([lon, lat]) => `${(lon * shrink).toFixed(3)} ${(-lat).toFixed(3)}`).join('L')}Z`;
    const outline = (rings: readonly Ring[]) => rings.map(path).join('');
    return {
      world: COUNTRIES.map((item) => outline(item.polygons)),
      here: outline(country(countryId).polygons),
    };
  }, [countryId, shrink]);

  const grid = [];
  for (let lon = -180; lon <= 180; lon += 5) grid.push(`M${lon * shrink} ${top}v${height}`);
  for (let lat = -80; lat <= 80; lat += 5) grid.push(`M${left} ${-lat}h${width}`);

  function open(id: string, at?: LonLat) {
    if (leaving) return;
    if (!at || reducedMotion) return onOpen(id);
    setLeaving(true);
    onLeave(id);
    map.current!.style.transformOrigin = `${((at[0] * shrink - left) / width) * 100}% ${((-at[1] - top) / height) * 100}%`;
    map.current!
      .animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], { duration: 450, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' })
      .finished.then(() => onOpen(id), () => {});
  }

  const pin = (id: string, label: string, locked: boolean, at: LonLat, content: React.ReactNode) => (
    <g
      key={id}
      className="pin"
      role="button"
      tabIndex={0}
      aria-label={label}
      opacity={locked ? 0.45 : 1}
      transform={`translate(${at[0] * shrink} ${-at[1]}) scale(${unit})`}
      onClick={() => open(id, at)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        open(id, at);
      }}
    >
      {content}
    </g>
  );

  const places = [...new Set(landmarks.map((id) => landmark(id).place))];
  const pins = hasCards
    ? places.map((place) => {
        const ids = landmarks.filter((id) => landmark(id).place === place);
        const openIds = ids.filter((id) => isLandmarkOpen(state, id));
        const target = openIds.find((id) => !isBuilt(state, id)) ?? openIds[0] ?? ids[0]!;
        const built = ids.filter((id) => isBuilt(state, id)).length;
        const { lon, lat } = landmark(ids[0]!);
        // Edirne sits next to Istanbul, so its label goes to the left.
        const beside = place === 'Edirne';
        const label = { x: beside ? -10 : 0, textAnchor: beside ? 'end' : 'middle' } as const;
        return pin(target, `${place}, ${ids.length} landmarks`, openIds.length === 0, [lon, lat], (
          <>
            {ids.includes(state.current) && <circle className="pulse" r="11" fill="none" stroke="#8b3a48" strokeWidth="2.5" />}
            <circle r="6.5" fill={built === ids.length ? '#2f7a3a' : '#8b3a48'} stroke="#fff" strokeWidth="2.2" />
            <text className="map-label" {...label} y={beside ? 0 : -13} fontSize="16">{place}</text>
            <text className="map-note" {...label} y={beside ? 15 : 22} fontSize="12">
              {openIds.length === 0 ? 'Locked' : ids.length > 1 ? `${built} / ${ids.length} built` : ''}
            </text>
            <circle r="26" fill="transparent" />
          </>
        ));
      })
    : landmarks.map((id) => {
        const { name: title, place, lon, lat } = landmark(id);
        const done = isBuilt(state, id);
        const locked = !isLandmarkOpen(state, id);
        const color = done ? '#2f7a3a' : '#8b3a48';
        return pin(id, `${place}, ${title}${locked ? ', locked' : ''}`, locked, [lon, lat], (
          <>
            <ellipse rx="22" ry="7" fill="#00000022" />
            <g transform="scale(.42) translate(-200 -220)">
              <LandmarkShape id={id} jobs={jobsDone(state, id)} ghost={0.35} />
            </g>
            {id === state.current && !done && <circle className="pulse" r="10" fill="none" stroke="#8b3a48" strokeWidth="2.5" />}
            <circle r="5" fill={color} stroke="#fff" strokeWidth="2" />
            <text className="map-label" textAnchor="middle" y="26" fontSize="17">{place}</text>
            <text className="map-note" textAnchor="middle" y="42" fontSize="12.5" style={{ fill: color }}>
              {title} · {done ? 'Built' : `${jobsDone(state, id)} / ${JOBS_PER_LANDMARK}`}
            </text>
            <circle cy="-20" r="44" fill="transparent" />
          </>
        ));
      });

  return (
    <div className="screen country">
      <svg ref={map} className="map" viewBox={`${left} ${top} ${width} ${height}`} role="group" aria-label={`Map of ${name}`}>
        <path d={grid.join('')} stroke="#b5d5de" strokeWidth={unit} fill="none" />
        <g fill="#cfe0b4" stroke="#f4f7ee" strokeWidth={unit * 1.6} strokeLinejoin="round">
          {land.world.map((d, i) => <path key={i} d={d} />)}
        </g>
        <path d={land.here} fill="#86b964" stroke="#3f6e3a" strokeWidth={unit * 2.5} strokeLinejoin="round" />
        {pins}
      </svg>
      <div className="country-title">
        <button className="round" onClick={onBack} aria-label="Back to the globe">←</button>
        <b>{name}</b>
      </div>
      {hasCards && (
        <div className="cards" ref={cards}>
          {landmarks.map((id) => {
            const done = isBuilt(state, id);
            const jobs = jobsDone(state, id);
            const locked = !isLandmarkOpen(state, id);
            const status = locked ? 'locked' : done ? 'built' : id === state.current ? 'current' : '';
            return (
              <button key={id} className={`card ${status}`} onClick={() => open(id)}>
                <LandmarkPicture id={id} jobs={jobs} ghost={locked ? 0.18 : 0.3} />
                <b>{landmark(id).name}</b>
                <small>{landmark(id).place} · {locked ? 'Locked' : done ? 'Built' : `${jobs} / ${JOBS_PER_LANDMARK}`}</small>
                {locked ? (
                  <>
                    <small>Finish {landmarksUntilUnlock(state, id)} more to unlock</small>
                    <small className="accent">Tap to preview</small>
                  </>
                ) : (
                  <progress value={jobs} max={JOBS_PER_LANDMARK} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
