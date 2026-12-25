/** Snow, leaves and petals. */
import * as THREE from 'three';
import { LOW } from './device.js';
import { SZ } from './materials.js';

export function addWeather(st) {
  const t = SZ().fx;
  if (!t) return;
  const n = ((t === 'snow' ? 2200 : 500) * (LOW ? 0.4 : 1)) | 0,
    pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 130;
    pos[i * 3 + 1] = Math.random() * 55;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 130;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = t === 'snow' ? '#ffffff' : t === 'leaf' ? '#d9822b' : '#f7c9d6';
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: c,
      size: t === 'snow' ? 0.28 : 0.42,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  st.world.add(pts);
  st.weather = { pts, pos, n, sp: t === 'snow' ? 3 : 1.6, drift: t === 'snow' ? 0.6 : 1.8 };
}
export function stepWeather(st, dt) {
  const w = st.weather;
  if (!w) return;
  const p = w.pos,
    T = performance.now() / 1000;
  for (let i = 0; i < w.n; i++) {
    p[i * 3 + 1] -= w.sp * dt * (0.6 + (i % 7) / 10);
    p[i * 3] += Math.sin(T + i) * w.drift * dt;
    if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 55;
  }
  w.pts.geometry.attributes.position.needsUpdate = true;
}
