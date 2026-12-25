import type { WebGLRenderer } from 'three';
import type { JobKind, Plan, Season } from '../../game';

export interface SiteView {
  landmarkId: string;
  plan: Plan;
  /** Jobs already built. */
  done: number;
  season: Season;
  /** Helmet colours of the crews waiting by the fence. */
  idleCrewColors: string[];
}

export interface JobInfo {
  kind: JobKind;
  job: number;
  /** The part is made of beams rather than masonry. */
  iron: boolean;
  /** Milliseconds. */
  duration: number;
}

export interface Site {
  show(site: SiteView): void;
  prepare(landmarkId: string, season: Season): void;
  prepareModel(landmarkId: string): void;
  setIdleCrews(colors: string[]): void;
  play(index: number, speed: number, onStart: (job: JobInfo) => void): Promise<void>;
  zoomOut(): void;
  openNotebook(): void;
  closeNotebook(): void;
  warmUp(): Promise<unknown>;
  readonly smooth: boolean;
  setActive(on: boolean): void;
  resize(width: number, height: number): void;
  render(dt: number): void;
  dispose(): void;
}

export function createSite(
  renderer: WebGLRenderer,
  events: { onTap(onBuilding: boolean): void; onZoom(zoomed: boolean): void },
): Site;
