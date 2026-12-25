import * as THREE from 'three';
import type { LonLat, Season } from '../game';
import { LOW } from './city/device';
import { createSite, type JobInfo, type SiteView } from './city/site';
import { playback } from './city/tween';
import { createGlobe, type GlobeView } from './globe';

export interface SceneEvents {
  onGlobeTap(point: LonLat): void;
  onSiteTap(onBuilding: boolean): void;
  /** The camera moved close to a finished job, or back. */
  onZoom(zoomed: boolean): void;
  onJobStart(job: JobInfo): void;
}

export interface SceneHandle {
  showGlobe(view: GlobeView): void;
  focusCountry(center: LonLat): void;
  showSite(view: SiteView): void;
  /**
   * Builds the slow parts of sites ahead of time, in small steps, while another screen is open.
   * The first landmark is the most likely one and gets its surroundings too. Replaces an earlier request.
   */
  prepareSites(landmarkIds: string[], season: Season, delay?: number): void;
  /** Replaces the crews waiting by the fence, by helmet colour. */
  setIdleCrews(colors: string[]): void;
  /** Animates one job of the site on show. A speed below 1 is a time-lapse with a still camera. */
  playJob(index: number, speed: number): Promise<void>;
  /** While true, jobs jump to their end. */
  setSkip(skip: boolean): void;
  zoomOut(): void;
  openNotebook(): void;
  closeNotebook(): void;
  /** Stops drawing while another screen covers the scene. */
  pause(): void;
  dispose(): void;
}

type Stage = Pick<ReturnType<typeof createSite>, 'smooth' | 'setActive' | 'resize' | 'render' | 'dispose'>;

/** Draws the globe and the building sites into `host`. Throws if WebGL is unavailable. */
export function createScene(host: HTMLElement, events: SceneEvents): SceneHandle {
  // The colours were picked without colour management; keep them as authored.
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ antialias: !LOW, powerPreference: LOW ? 'low-power' : 'default' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, LOW ? 1.5 : 2));
  // Asking for shader errors makes the browser wait for every program one by one.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.touchAction = 'none';
  host.appendChild(renderer.domElement);

  const globe = createGlobe(renderer, events.onGlobeTap);
  const site = createSite(renderer, { onTap: events.onSiteTap, onZoom: events.onZoom });
  let stage: Stage | null = null;
  let last = 0;
  let warm = false;
  let preparing: ReturnType<typeof setTimeout> | undefined;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height);
    globe.resize(width, height);
    site.resize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const frame = (now: number) => {
    if (!stage || (!stage.smooth && now - last < 30)) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stage.render(dt);
  };
  const setStage = (next: Stage | null) => {
    if (next === stage) return;
    stage?.setActive(false);
    stage = next;
    stage?.setActive(true);
    renderer.setAnimationLoop(stage && frame);
  };
  /** Draws at once, so the previous picture never shows behind the new screen. */
  const present = (next: Stage) => {
    setStage(next);
    next.render(0);
  };

  return {
    showGlobe(view) {
      globe.show(view);
      if (stage !== globe) present(globe);
      if (!warm) setTimeout(() => void site.warmUp(), 300);
      warm = true;
    },
    focusCountry: globe.focus,
    showSite(view) {
      clearTimeout(preparing);
      site.show(view);
      present(site);
    },
    prepareSites(landmarkIds, season, delay = 50) {
      clearTimeout(preparing);
      const steps = landmarkIds.map((id) => () => site.prepareModel(id));
      const [first] = landmarkIds;
      if (first) steps.splice(1, 0, () => site.prepare(first, season));
      const next = () => {
        steps.shift()?.();
        if (steps.length) preparing = setTimeout(next, 50);
      };
      preparing = setTimeout(next, delay);
    },
    setIdleCrews: site.setIdleCrews,
    playJob: (index, speed) => site.play(index, speed, events.onJobStart),
    setSkip(skip) {
      playback.skip = skip;
    },
    zoomOut: site.zoomOut,
    openNotebook: site.openNotebook,
    closeNotebook: site.closeNotebook,
    pause: () => setStage(null),
    dispose() {
      clearTimeout(preparing);
      setStage(null);
      observer.disconnect();
      globe.dispose();
      site.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
