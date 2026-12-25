/** How a part looks between two jobs. */
import * as THREE from 'three';
import { box, grp, mesh } from './kit.js';
import { makeWorker } from './machines.js';

function scaledPart(g, f) {
  const bb = new THREE.Box3().setFromObject(g),
    by = bb.isEmpty() ? 0 : bb.min.y,
    pv = new THREE.Group();
  pv.position.y = by;
  g.position.y = -by;
  pv.add(g);
  pv.scale.y = Math.max(0.001, f);
  pv.userData.by = by;
  pv.userData.top = bb.max.y;
  return pv;
}
let frameM = null;
export function frameOf(g) {
  frameM = frameM || new THREE.LineBasicMaterial({ color: '#4a4d45' });
  const o = new THREE.Group();
  g.updateMatrixWorld(true);
  g.traverse((m) => {
    if (m.isMesh) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), frameM);
      l.applyMatrix4(m.matrixWorld);
      o.add(l);
    }
  });
  return o;
}
export function digState(g, s) {
  const bb = new THREE.Box3().setFromObject(g),
    x0 = bb.min.x - 0.6,
    x1 = bb.max.x + 0.6,
    z0 = bb.min.z - 0.6,
    z1 = bb.max.z + 0.6,
    w = x1 - x0,
    d = z1 - z0,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    o = new THREE.Group();
  [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ].forEach(([x, z]) =>
    o.add(mesh(box(0.12, 0.7, 0.12), '#c98a4a', x, 0.35, z), mesh(box(0.14, 0.12, 0.14), '#e07b2e', x, 0.72, z)),
  );
  [
    [cx, z0, w, 0.03],
    [cx, z1, w, 0.03],
    [x0, cz, 0.03, d],
    [x1, cz, 0.03, d],
  ].forEach(([x, z, a, b]) => o.add(mesh(box(a, 0.03, b), '#f1efe8', x, 0.5, z)));
  if (s >= 2) {
    const pit = mesh(box(w - 0.3, 0.06, d - 0.3), '#5e4632', cx, 0.11, cz);
    pit.receiveShadow = true;
    o.add(pit);
    o.add(
      mesh(box(w - 0.3, 0.25, 0.4), '#8a6a48', cx, 0.2, z0 - 0.2),
      mesh(box(0.4, 0.25, d - 0.3), '#8a6a48', x0 - 0.2, 0.2, cz),
    );
  }
  if (s >= 3) {
    for (let x = x0 + 0.6; x < x1 - 0.4; x += 0.8) o.add(mesh(box(0.06, 0.06, d - 1), '#8a4f34', x, 0.22, cz));
    for (let z = z0 + 0.6; z < z1 - 0.4; z += 0.8) o.add(mesh(box(w - 1, 0.06, 0.06), '#8a4f34', cx, 0.26, z));
  }
  o.userData.digbox = [x0, x1, z0, z1];
  return o;
}
export function partState(L, p, s) {
  const g = L.P[p.index]();
  if (s >= p.jobs) return g;
  if (p.kind === 'dig') return digState(g, s);
  if (p.kind === 'multi') {
    const n = Math.max(1, Math.ceil((g.children.length * s) / p.jobs));
    while (g.children.length > n) g.remove(g.children[g.children.length - 1]);
    return g;
  }
  if (p.kind === 'work') return scaledPart(g, s / p.jobs);
  if (s === 1) return frameOf(g);
  return grp(scaledPart(g, (s - 1) / (p.jobs - 1)), frameOf(L.P[p.index]()));
}
export function scaffoldFor(bb, y, ws) {
  const sc = new THREE.Group(),
    cx = (bb.min.x + bb.max.x) / 2,
    cz = (bb.min.z + bb.max.z) / 2;
  [
    [bb.max.x + 1, cz, -Math.PI / 2],
    [cx, bb.max.z + 1, Math.PI],
    [bb.min.x - 1, cz, Math.PI / 2],
  ].forEach(([x, z, ry]) => {
    if (y > 0.4) {
      [
        [-0.7, -0.7],
        [0.7, -0.7],
        [-0.7, 0.7],
        [0.7, 0.7],
      ].forEach(([a, b]) => sc.add(mesh(box(0.08, y, 0.08), '#a39c78', x + a, y / 2, z + b)));
      sc.add(mesh(box(1.7, 0.1, 1.7), '#6b705c', x, y - 0.05, z));
    }
    if (ws) {
      const w = makeWorker();
      w.position.set(x, y, z);
      w.rotation.y = ry;
      sc.add(w);
      ws.push(w);
    }
  });
  return sc;
}
