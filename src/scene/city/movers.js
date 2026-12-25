/** Vehicles, boats and pedestrians that follow paths. */
import * as THREE from 'three';
import { gC } from './kit.js';
import { SEASON, SZ } from './materials.js';
import { animWalk, makeHuman } from './people.js';

export function makePerson(c, R) {
  const w = SEASON === 'winter',
    a = SEASON === 'autumn',
    su = SEASON === 'summer';
  return makeHuman({
    R,
    top: c,
    pants: ['#3a3f4a', '#5b5146', '#2f3a45', '#6b6f73', '#7a6a55'][Math.floor(R() * 5)],
    coat: w || a,
    short: su,
    hat: w ? (R() < 0.6 ? 'beanie' : 'hair') : su && R() < 0.3 ? 'cap' : 'hair',
    hatc: ['#8b3a48', '#3d5a80', '#e9e4d8', '#4a4d45'][Math.floor(R() * 4)],
    h: 0.64,
  });
}
const VM = {};
const vmat = (c, o) =>
  VM[c + (o ? JSON.stringify(o) : '')] ||
  (VM[c + (o ? JSON.stringify(o) : '')] = new THREE.MeshStandardMaterial(
    Object.assign({ color: c, roughness: 0.55, metalness: 0.1 }, o || {}),
  ));
export const vm = (geo, c, o) => {
  const m = new THREE.Mesh(geo, vmat(c, o));
  m.userData.look = o;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
// side-profile extrusion: pts in (length z, height y), extruded across width w (x)
const prof = (pts, w, bev) => {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(s, {
    depth: w - (bev || 0) * 2,
    bevelEnabled: !!bev,
    bevelThickness: bev || 0,
    bevelSize: bev || 0,
    bevelSegments: 2,
    curveSegments: 6,
  });
  g.translate(0, 0, -(w - (bev || 0) * 2) / 2);
  g.rotateY(-Math.PI / 2);
  return g;
};
// top-view hull extrusion: outline in (x,z), extruded upward
export const hull = (pts, h, y) => {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(Math.PI / 2);
  g.translate(0, y + h, 0);
  return g;
};
export const hullPts = (L, W, k) => {
  const p = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const z = -L / 2 + t * L;
    const bow = z > L * 0.18 ? Math.sqrt(Math.max(0, 1 - ((z - L * 0.18) / (L * 0.32)) ** 2)) : 1;
    const stern = z < -L * 0.4 ? Math.sqrt(Math.max(0, 1 - ((-z - L * 0.4) / (L * 0.1)) ** 2)) * 0.35 + 0.65 : 1;
    p.push([(W / 2) * bow * stern * k, z]);
  }
  return p.concat(
    p
      .slice()
      .reverse()
      .map(([x, z]) => [-x, z]),
  );
};
const VT = {};
const PAINT = '#010203'; // stands for the vehicle's own colour in the templates
/** Vehicles of one kind share their shapes, whatever their colour. */
export function makeVeh(kind, c) {
  const g = (VT[kind] ||= buildVeh(kind, PAINT)).clone();
  g.traverse((o) => {
    if (o.isMesh && o.material === vmat(PAINT, o.userData.look)) o.material = vmat(c, o.userData.look);
  });
  return g;
}
function buildVeh(kind, c) {
  const g = new THREE.Group();
  const wheel = (x, z, r = 0.27) => {
    const w = vm(gC(`wheel ${r}`, () => new THREE.CylinderGeometry(r, r, 0.2, 16)), '#1e1f22', { roughness: 0.9 });
    w.rotation.z = Math.PI / 2;
    w.position.set(x, r, z);
    g.add(w);
    const hb = vm(gC(`hub ${r}`, () => new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.21, 12)), '#b9bcc0', {
      metalness: 0.6,
      roughness: 0.3,
    });
    hb.rotation.z = Math.PI / 2;
    hb.position.set(x, r, z);
    g.add(hb);
  };
  if (kind === 'ferry') {
    g.add(vm(hull(hullPts(9.4, 3.2, 1), 0.55, -0.55), '#22324a', { roughness: 0.7 }));
    g.add(vm(hull(hullPts(9.4, 3.2, 1), 0.6, 0), '#f4f2ec', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(9.4, 3.2, 1.02), 0.08, 0.0), '#c94f3d', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(7.2, 2.6, 1), 0.75, 0.6), '#f4f2ec', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(7.22, 2.62, 1), 0.28, 0.85), '#2d3b4a', { roughness: 0.2, metalness: 0.3 }));
    g.add(vm(hull(hullPts(5.2, 2.2, 1), 0.6, 1.35), '#f4f2ec', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(5.22, 2.22, 1), 0.22, 1.53), '#2d3b4a', { roughness: 0.2, metalness: 0.3 }));
    g.add(vm(hull(hullPts(5.6, 2.5, 1), 0.08, 1.95), '#e2ded4'));
    const wh = vm(new THREE.BoxGeometry(1.5, 0.55, 1), '#f4f2ec');
    wh.position.set(0, 2.3, 1.6);
    g.add(wh);
    const wg = vm(new THREE.BoxGeometry(1.52, 0.2, 1.02), '#2d3b4a', { roughness: 0.2 });
    wg.position.set(0, 2.4, 1.6);
    g.add(wg);
    const fu = vm(new THREE.CylinderGeometry(0.32, 0.36, 1.1, 16), '#efe9d8');
    fu.position.set(0, 2.5, -0.6);
    g.add(fu);
    const ft = vm(new THREE.CylinderGeometry(0.33, 0.33, 0.28, 16), '#1f2226');
    ft.position.set(0, 3.1, -0.6);
    g.add(ft);
    const ms = vm(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 8), '#d8d4ca');
    ms.position.set(0, 3, 1.9);
    g.add(ms);
    [-1, 1].forEach((sd) => {
      const lb = vm(new THREE.CylinderGeometry(0.16, 0.16, 1, 10), '#e8742e');
      lb.rotation.x = Math.PI / 2;
      lb.position.set(sd * 1.18, 2.05, -1.8);
      g.add(lb);
    });
    return g;
  }
  if (kind === 'tug') {
    g.add(vm(hull(hullPts(5, 2.2, 1), 0.8, -0.5), '#c8102e', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(5, 2.2, 1), 0.3, 0.3), '#1f2226'));
    const cb = vm(new THREE.BoxGeometry(1.6, 1.3, 2), '#f4f2ec');
    cb.position.set(0, 1.25, 0.3);
    g.add(cb);
    const cw = vm(new THREE.BoxGeometry(1.62, 0.35, 2.02), '#2d3b4a', { roughness: 0.2 });
    cw.position.set(0, 1.6, 0.3);
    g.add(cw);
    const sk = vm(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 12), '#1f2226');
    sk.position.set(0, 2.3, -0.6);
    g.add(sk);
    return g;
  }
  if (kind === 'fish') {
    g.add(vm(hull(hullPts(4.2, 1.6, 1), 0.6, -0.4), '#2f5d8a', { roughness: 0.6 }));
    g.add(vm(hull(hullPts(4.2, 1.6, 1), 0.15, 0.2), '#f4f2ec'));
    const cb = vm(new THREE.BoxGeometry(1, 0.9, 1.1), '#f4f2ec');
    cb.position.set(0, 0.8, -0.6);
    g.add(cb);
    const ms = vm(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 6), '#6b5a48');
    ms.position.set(0, 1.6, 0.6);
    g.add(ms);
    const bm = vm(new THREE.CylinderGeometry(0.03, 0.03, 2, 6), '#6b5a48');
    bm.rotation.x = 1.1;
    bm.position.set(0, 1.4, 1.3);
    g.add(bm);
    return g;
  }
  if (kind === 'boat') {
    g.add(vm(hull(hullPts(3.6, 1.3, 1), 0.35, -0.25), c, { roughness: 0.6 }));
    g.add(vm(hull(hullPts(3.6, 1.3, 1), 0.12, 0.1), '#f4f2ec'));
    const cb = vm(new THREE.BoxGeometry(0.8, 0.45, 0.9), '#f4f2ec');
    cb.position.set(0, 0.45, -0.3);
    g.add(cb);
    const cw = vm(new THREE.BoxGeometry(0.82, 0.15, 0.92), '#2d3b4a', { roughness: 0.2 });
    cw.position.set(0, 0.55, -0.3);
    g.add(cw);
    return g;
  }
  if (kind === 'bus') {
    const L = 5.4,
      W = 1.3;
    g.add(
      vm(
        prof(
          [
            [-L / 2, 0.3],
            [L / 2, 0.3],
            [L / 2, 1.65],
            [L / 2 - 0.25, 1.85],
            [-L / 2 + 0.15, 1.85],
            [-L / 2, 1.7],
          ],
          W,
          0.06,
        ),
        c,
      ),
    );
    const gl = vm(
      prof(
        [
          [-L / 2 + 0.2, 1],
          [L / 2 - 0.05, 1],
          [L / 2 - 0.05, 1.6],
          [L / 2 - 0.3, 1.72],
          [-L / 2 + 0.2, 1.72],
        ],
        W + 0.03,
      ),
      '#25303b',
      { roughness: 0.15, metalness: 0.3 },
    );
    g.add(gl);
    const rf = vm(new THREE.BoxGeometry(W * 0.9, 0.08, L * 0.85), '#e9e6df');
    rf.position.y = 1.9;
    g.add(rf);
    [
      [0.6, 1.8],
      [-0.6, 1.8],
      [0.6, -1.7],
      [-0.6, -1.7],
    ].forEach(([x, z]) => wheel(x, z, 0.36));
    return g;
  }
  const L = 2.1,
    W = 0.92,
    body = prof(
      [
        [-L / 2, 0.22],
        [L / 2, 0.22],
        [L / 2, 0.55],
        [L / 2 - 0.12, 0.62],
        [0.45, 0.66],
        [0.18, 0.98],
        [-0.55, 0.98],
        [-0.82, 0.66],
        [-L / 2, 0.62],
      ],
      W,
      0.07,
    );
  g.add(vm(body, c));
  g.add(
    vm(
      prof(
        [
          [0.38, 0.67],
          [0.17, 0.93],
          [-0.52, 0.93],
          [-0.75, 0.67],
        ],
        W + 0.02,
      ),
      '#1f2933',
      { roughness: 0.1, metalness: 0.4 },
    ),
  );
  const bump = vm(new THREE.BoxGeometry(W * 0.98, 0.12, 0.08), '#2a2c30');
  bump.position.set(0, 0.3, L / 2 + 0.02);
  g.add(bump);
  const bb = bump.clone();
  bb.position.z = -L / 2 - 0.02;
  g.add(bb);
  [
    [0.2, L / 2 + 0.03, '#fff6d8'],
    [-0.2, L / 2 + 0.03, '#fff6d8'],
  ].forEach(([x, z, cl]) => {
    const hl = vm(new THREE.BoxGeometry(0.18, 0.08, 0.02), cl, { emissive: cl, emissiveIntensity: 0.3 });
    hl.position.set(x, 0.5, z);
    g.add(hl);
  });
  if (kind === 'taxi') {
    const s = vm(new THREE.BoxGeometry(0.36, 0.13, 0.18), '#2f3a45');
    s.position.set(0, 1.05, -0.15);
    g.add(s);
  }
  [
    [0.42, 0.66],
    [-0.42, 0.66],
    [0.42, -0.62],
    [-0.42, -0.62],
  ].forEach(([x, z]) => wheel(x, z));
  return g;
}
export function addMover(st, o, pts, v, s0, walk) {
  let L = 0;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    cum.push(L);
  }
  const m = { o, pts, cum, L, s: (s0 || 0) * L, v, walk, ph: Math.random() * 6 };
  st.movers.push(m);
  moveTo(m, 0);
  return m;
}
export function moveTo(m, dt) {
  m.s = (m.s + m.v * dt) % m.L;
  if (m.s < 0) m.s += m.L;
  let i = 1;
  while (i < m.cum.length - 1 && m.cum[i] < m.s) i++;
  const a = m.pts[i - 1],
    b = m.pts[i],
    t = (m.s - m.cum[i - 1]) / (m.cum[i] - m.cum[i - 1] || 1);
  m.o.position.set(a[0] + (b[0] - a[0]) * t, a[2] || 0, a[1] + (b[1] - a[1]) * t);
  m.o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + (m.v < 0 ? Math.PI : 0);
  if (m.walk) {
    m.ph += dt * 6.5 * Math.abs(m.v);
    animWalk(m.o, m.ph);
  }
}
export const loopPts = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
  [x0, z0],
];
export function crowd(st, paths, n, R) {
  const S = SZ();
  for (let i = 0; i < n; i++) {
    const p = paths[Math.floor(R() * paths.length)];
    const o = makePerson(S.coat[Math.floor(R() * S.coat.length)], R);
    addMover(st, o, p, (R() < 0.5 ? -1 : 1) * (0.9 + R() * 0.6), R(), true);
  }
}
