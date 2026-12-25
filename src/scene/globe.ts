import * as THREE from 'three';
import { COUNTRIES, type Country, type LonLat } from '../game';
import { LOW } from './city/device';

export interface GlobeView {
  openCountries: string[];
  /** Countries the player may unlock now. */
  unlockableCountries: string[];
  current: LonLat;
  built: LonLat[];
}

const RADIUS = 10;

function canvas2d(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

function drawWorld(view: GlobeView): HTMLCanvasElement {
  const width = 2048;
  const height = 1024;
  const ctx = canvas2d(width, height);
  const sea = ctx.createLinearGradient(0, 0, 0, height);
  sea.addColorStop(0, '#86b9c9');
  sea.addColorStop(0.5, '#5c9cb5');
  sea.addColorStop(1, '#86b9c9');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, width, height);
  ctx.lineJoin = 'round';

  const trace = (country: Country, paint: () => void) => {
    for (const ring of country.polygons) {
      ctx.beginPath();
      for (const [lon, lat] of ring) ctx.lineTo(((lon + 180) / 360) * width, ((90 - lat) / 180) * height);
      ctx.closePath();
      paint();
    }
  };
  const fill = (country: Country, color: string) => {
    ctx.fillStyle = color;
    trace(country, () => ctx.fill());
  };
  const stroke = (color: string, lineWidth: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    for (const country of COUNTRIES) trace(country, () => ctx.stroke());
  };

  stroke('rgba(205,232,236,.55)', 14);
  for (const country of COUNTRIES) fill(country, '#c9c3b2');
  for (const country of COUNTRIES) {
    if (view.openCountries.includes(country.id)) fill(country, '#8fbf6a');
    else if (view.unlockableCountries.includes(country.id)) fill(country, '#c6dc9c');
  }

  const pixels = ctx.getImageData(0, 0, width, height).data;
  for (let i = 0; i < 2500; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const blue = pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 2]!;
    if (blue > 150) continue; // sea
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(70,120,55,.12)' : 'rgba(170,205,120,.14)';
    ctx.beginPath();
    ctx.arc(x, y, 2 + Math.random() * 4, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#f3f6f7';
  ctx.fillRect(0, 0, width, height * 0.055);
  ctx.fillRect(0, height * 0.935, width, height * 0.065);
  stroke('rgba(245,250,235,.75)', 1.6);
  return ctx.canvas;
}

function drawClouds(): HTMLCanvasElement {
  const width = 1024;
  const height = 512;
  const ctx = canvas2d(width, height);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * width;
    const y = height * (0.1 + Math.random() * 0.8);
    const r = 6 + Math.random() * 26;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.12})`;
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.ellipse(x + (Math.random() - 0.5) * r * 2.5, y + (Math.random() - 0.5) * r * 0.8, r, r * 0.55, 0, 0, 7);
      ctx.fill();
    }
  }
  return ctx.canvas;
}

function onSphere([lon, lat]: LonLat, radius: number): THREE.Vector3 {
  const phi = ((lon + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  return new THREE.Vector3(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

export function createGlobe(renderer: THREE.WebGLRenderer, onTap: (point: LonLat) => void) {
  const canvas = renderer.domElement;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#131a29');
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 2000);
  // PI: see SUN in city/site.js.
  scene.add(new THREE.AmbientLight('#ffffff', 0.5 * Math.PI));
  const sun = new THREE.DirectionalLight('#fff6e8', 0.95 * Math.PI);
  sun.position.set(-25, 14, 30);
  scene.add(sun);

  // `tilt` turns up and down, `spin` turns around the poles.
  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  tilt.add(spin);
  scene.add(tilt);

  const sphere = (radius: number, low: [number, number], high: [number, number]) =>
    new THREE.SphereGeometry(radius, ...(LOW ? low : high));
  const mapMaterial = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const earth = new THREE.Mesh(sphere(RADIUS, [56, 40], [96, 64]), mapMaterial);
  const clouds = new THREE.Mesh(
    sphere(10.22, [40, 28], [64, 48]),
    new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(drawClouds()), transparent: true, depthWrite: false }),
  );
  const pins = new THREE.Group();
  spin.add(earth, clouds, pins);
  scene.add(
    new THREE.Mesh(
      sphere(10.9, [40, 28], [64, 48]),
      new THREE.MeshBasicMaterial({ color: '#8fc4ff', transparent: true, opacity: 0.13, side: THREE.BackSide }),
    ),
  );
  const stars = Array.from({ length: LOW ? 600 : 1500 }, () =>
    new THREE.Vector3().randomDirection().multiplyScalar(400 + Math.random() * 200),
  );
  scene.add(
    new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(stars),
      new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: false }),
    ),
  );

  const pinGeometry = new THREE.SphereGeometry(0.15, 12, 8);
  const builtPin = new THREE.MeshBasicMaterial({ color: '#2f6e2f' });
  const currentPin = new THREE.MeshBasicMaterial({ color: '#8b3a48' });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.32, 24),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide }),
  );
  const addPin = (at: LonLat, material: THREE.Material) => {
    const pin = new THREE.Mesh(pinGeometry, material);
    pin.position.copy(onSphere(at, 10.1));
    pins.add(pin);
  };

  let distance = 21;
  let time = 0;
  let autoSpin = true;
  let active = false;
  let whole = true;
  let paintedFor = '';
  let goal: { spin: number; tilt: number } | null = null;
  let drag: { x: number; y: number; spin: number; tilt: number; time: number } | null = null;

  const face = ([lon, lat]: LonLat) => {
    const phi = ((lon + 180) / 360) * Math.PI * 2;
    const angle = Math.atan2(Math.cos(phi), Math.sin(phi));
    const turn = Math.PI * 2;
    return { spin: angle + Math.round((spin.rotation.y - angle) / turn) * turn, tilt: (lat * Math.PI) / 180 };
  };
  /** The distance that fits the whole globe. */
  const farDistance = () => {
    const vertical = (camera.fov * Math.PI) / 360;
    return 11.8 / Math.tan(Math.min(vertical, Math.atan(Math.tan(vertical) * camera.aspect)));
  };

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!active || !e.isPrimary) return;
      drag = { x: e.clientX, y: e.clientY, spin: spin.rotation.y, tilt: tilt.rotation.x, time: performance.now() };
      autoSpin = false;
      goal = null;
    },
    options,
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || !e.isPrimary) return;
      const speed = 0.006 * (distance / 34);
      spin.rotation.y = drag.spin + (e.clientX - drag.x) * speed;
      tilt.rotation.x = THREE.MathUtils.clamp(drag.tilt + (e.clientY - drag.y) * speed, -1.2, 1.2);
    },
    options,
  );
  window.addEventListener('pointercancel', () => (drag = null), options);
  window.addEventListener(
    'pointerup',
    (e) => {
      if (!e.isPrimary) return;
      const start = drag;
      drag = null;
      if (!start || e.target !== canvas || performance.now() - start.time > 500) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return;
      const bounds = canvas.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((e.clientY - bounds.top) / bounds.height) * 2,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(pointer, camera);
      const uv = raycaster.intersectObject(earth)[0]?.uv;
      if (uv) onTap([uv.x * 360 - 180, uv.y * 180 - 90]);
    },
    options,
  );

  return {
    show(view: GlobeView) {
      const countries = JSON.stringify([view.openCountries, view.unlockableCountries]);
      if (countries !== paintedFor) {
        paintedFor = countries;
        mapMaterial.map?.dispose();
        mapMaterial.map = new THREE.CanvasTexture(drawWorld(view));
        mapMaterial.map.anisotropy = LOW ? 2 : 8;
        mapMaterial.needsUpdate = true;
      }
      pins.clear();
      for (const at of view.built) addPin(at, builtPin);
      addPin(view.current, currentPin);
      ring.position.copy(onSphere(view.current, 10.02));
      ring.lookAt(ring.position.clone().multiplyScalar(2));
      pins.add(ring);
      if (whole && !goal && autoSpin) {
        const target = face([view.current[0], Math.min(45, view.current[1])]);
        spin.rotation.y = target.spin - 0.8;
        tilt.rotation.x = target.tilt;
        goal = { spin: target.spin, tilt: target.tilt * 0.8 };
      }
      whole = true;
    },
    /** Turns to a country and moves in. */
    focus(center: LonLat) {
      goal = face(center);
      autoSpin = false;
      whole = false;
    },
    get smooth() {
      return !LOW || drag !== null;
    },
    setActive(on: boolean) {
      active = on;
      drag = null;
    },
    resize(width: number, height: number) {
      camera.aspect = width / height;
      camera.fov = width < height ? 48 : 35;
      camera.updateProjectionMatrix();
    },
    render(dt: number) {
      const k = 1 - Math.exp(-dt * 2.6);
      if (goal) {
        spin.rotation.y += (goal.spin - spin.rotation.y) * k;
        tilt.rotation.x += (goal.tilt - tilt.rotation.x) * k;
      }
      const goalDistance = whole ? farDistance() : 15.5;
      distance += (goalDistance - distance) * k * (distance < goalDistance ? 0.6 : 1);
      camera.position.set(0, 0, distance);
      clouds.rotation.y += dt * 0.012;
      time += dt;
      const pulse = (time * 0.7) % 1;
      ring.scale.setScalar(1 + pulse * 1.6);
      ring.material.opacity = 1 - pulse;
      renderer.render(scene, camera);
    },
    dispose() {
      listeners.abort();
    },
  };
}
