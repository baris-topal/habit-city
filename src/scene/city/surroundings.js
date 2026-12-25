/** Invented streets around landmarks without a real map. */
import * as THREE from 'three';
import { Batch, roofM, treeB } from './batch.js';
import { box, cyl, grp, hemi, mat, mesh } from './kit.js';
import { asphT, facade, matT, paveT, pm } from './materials.js';
import { addMover, crowd, loopPts, makeVeh } from './movers.js';

export function genericMovers(st, R) {
  const a0 = RA - RW / 2 - SW / 2,
    a1 = RA + RW / 2 + SW / 2,
    b0 = RB - RW / 2 - SW / 2,
    b1 = RB + RW / 2 + SW / 2;
  crowd(
    st,
    [
      [
        [-90, a0],
        [90, a0],
      ],
      [
        [-90, a1],
        [90, a1],
      ],
      [
        [b0, -90],
        [b0, 90],
      ],
      [
        [b1, -90],
        [b1, 90],
      ],
      loopPts(-13.2, -13.2, 13.2, 13.2),
    ],
    46,
    R,
  );
  const cs = ['#c94f3d', '#3d6fa8', '#efede6', '#2f3a45', '#e0b33a', '#6a8f5a'];
  for (let i = 0; i < 10; i++) {
    const d = i % 2 ? 1 : -1,
      o = makeVeh(i === 3 ? 'bus' : 'car', cs[i % cs.length]);
    if (i < 6)
      addMover(
        st,
        o,
        [
          [-110, RA + (d * RW) / 4],
          [110, RA + (d * RW) / 4],
        ],
        d * (7 + R() * 3),
        R(),
      );
    else
      addMover(
        st,
        o,
        [
          [RB - (d * RW) / 4, -110],
          [RB - (d * RW) / 4, 110],
        ],
        d * (7 + R() * 3),
        R(),
      );
  }
}
export const rnd32 = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function bld3(x, z, w, d, h, c, roof, rc, glass) {
  const f = facade(c, Math.max(w, d), h, glass),
    top = mat(roof === 'flat' ? '#b9b6ad' : c);
  const g = grp(pm(box(w, h, d), [f, f, top, top, f, f], x, h / 2, z));
  if (roof === 'hip') {
    const r = pm(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4), roofM(rc), x, h + 0.7, z);
    r.rotation.y = Math.PI / 4;
    r.scale.set(w + 0.5, 1.4, d + 0.5);
    g.add(r);
  } else if (roof === 'mansard') {
    g.add(pm(box(w - 0.4, 1.3, d - 0.4), roofM(rc), x, h + 0.65, z));
  } else {
    g.add(mesh(box(w, 0.3, d), '#d8d5cc', x, h + 0.15, z));
    if (w > 3)
      g.add(
        mesh(box(1, 0.7, 0.8), '#9a9d9f', x - w / 4, h + 0.6, z + d / 5),
        mesh(box(0.6, 0.5, 0.6), '#b0b3b5', x + w / 5, h + 0.5, z - d / 5),
      );
  }
  return g;
}
const minaret = (x, z, h, c) =>
  grp(
    mesh(cyl(0.22, 0.3, h, 10), c, x, h / 2, z),
    mesh(cyl(0.48, 0.48, 0.18, 10), c, x, h * 0.75, z),
    mesh(new THREE.ConeGeometry(0.32, 1.6, 10), '#7f8a93', x, h + 0.8, z),
  );
const mosque = (x, z, s) =>
  grp(
    bld3(x, z, 6 * s, 6 * s, 2.6 * s, '#e6e1d4', 'flat'),
    mesh(cyl(2.3 * s, 2.3 * s, 0.8 * s, 24), '#e6e1d4', x, 3 * s, z),
    mesh(hemi(2.4 * s), '#8e98a3', x, 3.4 * s, z),
    ...[
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].map(([a, b]) => mesh(hemi(0.9 * s), '#8e98a3', x + 2 * a * s, 2.9 * s, z + 2 * b * s)),
    ...[
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].map(([a, b]) => minaret(x + 3.6 * a * s, z + 3.6 * b * s, 9 * s, '#ece8dd')),
  );
export const broad = (x, z, s, R) => {
  const bt = new Batch();
  treeB(bt, x, z, s, R, 'broad');
  return bt.build();
};
const conifer = (x, z, s) => {
  const bt = new Batch();
  treeB(bt, x, z, s, Math.random, 'conifer');
  return bt.build();
};
const cypress = (x, z, h) => {
  const bt = new Batch();
  treeB(bt, x, z, h / 3.6, Math.random, 'cypress');
  return bt.build();
};
const umbrella = (x, z) => {
  const t = mesh(new THREE.IcosahedronGeometry(1.6, 1), '#5f8a43', x, 3.2, z);
  t.scale.set(1.3, 0.42, 1.3);
  return grp(mesh(cyl(0.12, 0.17, 3.2, 6), '#6b4f36', x, 1.6, z), t);
};
const palm = (x, z) => {
  const g = grp(mesh(cyl(0.1, 0.17, 3.6, 6), '#8c7356', x, 1.8, z));
  for (let i = 0; i < 7; i++) {
    const l = mesh(box(1.9, 0.06, 0.45), '#5f9a45', x, 3.6, z);
    l.rotation.y = (i / 7) * Math.PI * 2;
    l.rotateZ(-0.4);
    l.translateX(0.85);
    g.add(l);
  }
  return g;
};
const rock = (x, z, s) => {
  const r = mesh(new THREE.DodecahedronGeometry(s, 0), '#a7a7a2', x, s * 0.4, z);
  r.scale.y = 0.6;
  return r;
};
const bigdome = (x, z, r, c, dc) =>
  grp(
    bld3(x, z, r * 3, r * 2.4, r * 1.2, c, 'flat'),
    mesh(cyl(r * 0.85, r * 0.85, r * 0.9, 24), c, x, r * 1.65, z),
    mesh(hemi(r), dc, x, r * 2.1, z),
    mesh(cyl(0.25, 0.25, r * 0.6, 8), c, x, r * 3.3, z),
  );
const RA = 16,
  RB = 19,
  RW = 7,
  SW = 1.5;
const onRoad = (x, z, m) => Math.abs(z - RA) < RW / 2 + SW + m || Math.abs(x - RB) < RW / 2 + SW + m;
export function context(cname) {
  const g = new THREE.Group(),
    R = rnd32(cname.length * 977 + cname.charCodeAt(0)),
    pick = (a) => a[Math.floor(R() * a.length)];
  const free = (x, z, m) => !onRoad(x, z, m) && !(Math.abs(x) < 14 + m && Math.abs(z) < 14 + m);
  const spots = [];
  for (let i = 0; i < 600 && spots.length < 46; i++) {
    const a = R() * Math.PI * 2,
      r = 17 + R() * 40,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (!free(x, z, 2.5)) continue;
    if (spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 6)) continue;
    spots.push([x, z, r]);
  }
  const warm = ['#e8dcc3', '#e2cfae', '#d9c3a0', '#efe6d4', '#d8c8b0', '#c9b79a'];
  spots.forEach(([x, z, r]) => {
    const w = 3 + R() * 2.6,
      d = 3 + R() * 2.6;
    let o;
    if (cname === 'Istanbul' || cname === 'Turkey')
      o = bld3(
        x,
        z,
        w,
        d,
        2.8 + Math.floor(R() * 3) * 2.8 * (r > 30 ? 1.4 : 1),
        pick(warm.concat(['#c9d2d6', '#e9c9b5'])),
        'hip',
        '#b5523b',
      );
    else if (cname === 'Pisa')
      o = bld3(
        x,
        z,
        w,
        d,
        2.8 + Math.floor(R() * 2) * 2.8,
        pick(['#e9c98f', '#e3b77f', '#efd9ad', '#d99f72']),
        'hip',
        '#b5523b',
      );
    else if (cname === 'Paris')
      o = bld3(
        x,
        z,
        w + 1,
        d + 1,
        5.6 + Math.floor(R() * 2) * 2.8,
        pick(['#ece4d2', '#e6dcc6', '#f0e9d9']),
        'mansard',
        '#6d7886',
        '#3f4c5a',
      );
    else if (cname === 'Rome')
      o = bld3(
        x,
        z,
        w,
        d,
        2.8 + Math.floor(R() * 3) * 2.8,
        pick(['#d9a35f', '#e0b26f', '#cf8f57', '#e8c48e', '#c97b4f']),
        R() < 0.6 ? 'hip' : 'flat',
        '#b5523b',
      );
    else if (cname === 'Agra')
      o = bld3(x, z, w, d, 2.8 + Math.floor(R() * 2) * 2.8, pick(['#e7cfa6', '#dcb98a', '#efdcbc', '#d9a77a']), 'flat');
    else if (cname === 'Dubai')
      o = bld3(
        x,
        z,
        w,
        d,
        r < 30 ? 2.8 + R() * 5 : 9 + R() * (r > 42 ? 34 : 18),
        pick(['#c7d3dc', '#b7c6d2', '#d9e0e5', '#a9bac8']),
        'flat',
        null,
        '#5a7a95',
      );
    else
      o = bld3(
        x,
        z,
        w,
        d,
        2.8 + Math.floor(R() * 3) * 2.8,
        pick(warm.concat(['#c9d2d6', '#e9c9b5', '#d6cbb8'])),
        R() < 0.6 ? 'hip' : 'flat',
        pick(['#b5523b', '#8f6a55', '#6d7886']),
      );
    g.add(o);
  });
  const trees = [];
  for (let i = 0; i < 900 && trees.length < 170; i++) {
    const a = R() * Math.PI * 2,
      r = 15 + R() * 55,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (!free(x, z, 0.5)) continue;
    if (spots.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 3.8)) continue;
    if (trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.2)) continue;
    trees.push([x, z]);
  }
  trees.forEach(([x, z]) => {
    const q = R();
    let o;
    if (cname === 'Istanbul' || cname === 'Turkey' || cname === 'Pisa')
      o =
        q < 0.3
          ? cypress(x, z, 3 + R() * 2.5)
          : q < 0.75
            ? broad(x, z, 0.8 + R() * 0.5, R)
            : conifer(x, z, 0.8 + R() * 0.4);
    else if (cname === 'Rome')
      o = q < 0.45 ? umbrella(x, z) : q < 0.7 ? cypress(x, z, 3 + R() * 2) : broad(x, z, 0.8 + R() * 0.5, R);
    else if (cname === 'Agra' || cname === 'Dubai') o = q < 0.6 ? palm(x, z) : broad(x, z, 0.7 + R() * 0.4, R);
    else if (cname === 'Forest') o = q < 0.3 ? broad(x, z, 0.8 + R() * 0.5, R) : conifer(x, z, 0.9 + R() * 0.6);
    else o = q < 0.75 ? broad(x, z, 0.8 + R() * 0.5, R) : conifer(x, z, 0.8 + R() * 0.4);
    g.add(o);
  });
  for (let i = 0; i < 14; i++) {
    const x = (R() - 0.5) * 90,
      z = (R() - 0.5) * 90;
    if (free(x, z, 1)) g.add(rock(x, z, 0.4 + R() * 0.6));
  }
  if (cname === 'Istanbul') {
    g.add(mosque(-24, -26, 1.3));
    g.add(mosque(30, -24, 1));
  }
  if (cname === 'Pisa') g.add(bigdome(-24, -24, 2.6, '#efe9da', '#b5523b'));
  if (cname === 'Paris') g.add(bigdome(26, -30, 2.6, '#f0ebdd', '#ece6d8'));
  if (cname === 'Rome') g.add(bigdome(-28, -28, 3.6, '#e3d8bf', '#8e98a3'));
  if (cname === 'Agra') g.add(bigdome(-26, -24, 2, '#d9b48a', '#e7dcc6'));
  return g;
}
export function roads() {
  const g = new THREE.Group(),
    L = 240;
  const flat = (w, d, m, x, z, y = 0.04) => {
    const o = pm(box(w, 0.08, d), m, x, y, z);
    o.castShadow = false;
    return o;
  };
  g.add(
    flat(L, RW, matT('asA', { map: asphT('A', [60, 2]) }), 0, RA),
    flat(RW, L, matT('asB', { map: asphT('B', [2, 60]) }), RB, 0, 0.045),
  );
  const pv = matT('pvA', { map: paveT('A', [L / 1.5, 1]) }),
    pvB = matT('pvB', { map: paveT('B', [1, L / 1.5]) }),
    curb = mat('#bdbab2');
  const sideA = (x0, x1, z) => {
    const w = x1 - x0;
    g.add(
      pm(box(w, 0.22, SW), pv, (x0 + x1) / 2, 0.11, z),
      pm(box(w, 0.24, 0.15), curb, (x0 + x1) / 2, 0.12, z + (z > RA ? -SW / 2 : SW / 2)),
    );
  };
  const sideB = (z0, z1, x) => {
    const d = z1 - z0;
    g.add(
      pm(box(SW, 0.22, d), pvB, x, 0.11, (z0 + z1) / 2),
      pm(box(0.15, 0.24, d), curb, x + (x > RB ? -SW / 2 : SW / 2), 0.12, (z0 + z1) / 2),
    );
  };
  const a0 = RA - RW / 2 - SW / 2,
    a1 = RA + RW / 2 + SW / 2,
    b0 = RB - RW / 2 - SW / 2,
    b1 = RB + RW / 2 + SW / 2;
  [a0, a1].forEach((z) => {
    sideA(-L / 2, RB - RW / 2, z);
    sideA(RB + RW / 2, L / 2, z);
  });
  [b0, b1].forEach((x) => {
    sideB(-L / 2, RA - RW / 2, x);
    sideB(RA + RW / 2, L / 2, x);
  });
  [
    [b0, a0],
    [b1, a0],
    [b0, a1],
    [b1, a1],
  ].forEach(([x, z]) => g.add(pm(box(SW, 0.22, SW), mat('#cfcdc6'), x, 0.11, z)));
  const W = mat('#f4f2ea'),
    Y = mat('#e2b43c'),
    K = mat('#2f3134');
  const mk = (w, d, m, x, z) => {
    const o = pm(box(w, 0.02, d), m, x, 0.095, z);
    o.castShadow = false;
    return o;
  };
  for (let x = -L / 2; x < L / 2; x += 1) {
    if (Math.abs(x - RB) < RW / 2 + 3) continue;
    g.add(mk(1, 0.1, Y, x + 0.5, RA - 0.12), mk(1, 0.1, Y, x + 0.5, RA + 0.12));
  }
  for (let x = -L / 2; x < L / 2; x += 5) {
    if (Math.abs(x - RB) < RW / 2 + 3) continue;
    g.add(mk(2.2, 0.12, W, x, RA - RW / 4), mk(2.2, 0.12, W, x, RA + RW / 4));
  }
  for (let z = -L / 2; z < L / 2; z += 5) {
    if (Math.abs(z - RA) < RW / 2 + 3) continue;
    g.add(mk(0.12, 2.2, W, RB, z));
  }
  for (let i = 0; i < 7; i++) {
    g.add(mk(0.55, 2.4, W, RB - RW / 2 + 0.6 + i * 1, RA - RW / 2 - 1.6));
    g.add(mk(2.4, 0.55, W, RB - RW / 2 - 1.6, RA - RW / 2 + 0.6 + i * 1));
  }
  for (let i = 0; i < 10; i++)
    (g.add(mk(0.7, 0.5, i % 2 ? K : Y, -8, RA - RW / 2 + 0.4 + i * 0.7)),
      g.add(mk(0.5, 0.7, i % 2 ? K : Y, RB - RW / 2 + 0.4 + i * 0.7, -6)));
  const lamp = (x, z, dx, dz) => {
    const p = grp(
      mesh(cyl(0.07, 0.1, 5, 8), '#7c8187', x, 2.5, z),
      mesh(box(0.1, 0.1, 1.3), '#7c8187', x + dx * 0.6, 5, z + dz * 0.6),
      mesh(box(0.5, 0.15, 0.35), '#5e6368', x + dx * 1.2, 4.95, z + dz * 1.2),
    );
    if (dx) {
      p.children[1].rotation.y = Math.PI / 2;
    }
    return p;
  };
  for (let x = -60; x < 70; x += 14) {
    if (Math.abs(x - RB) < 8) continue;
    g.add(lamp(x, a0 - 0.3, 0, 1), lamp(x + 7, a1 + 0.3, 0, -1));
  }
  for (let z = -60; z < 70; z += 14) {
    if (Math.abs(z - RA) < 8) continue;
    g.add(lamp(b0 - 0.3, z, 1, 0), lamp(b1 + 0.3, z + 7, -1, 0));
  }
  return g;
}
