/** Real surroundings of the other landmarks in Türkiye: OpenStreetMap footprints and SRTM terrain. */
import * as THREE from 'three';
import REALMAP from '../data/real-maps.json';
import { Batch, geoBox, geoCyl, geoHemi, treeB } from './batch.js';
import { LOW } from './device.js';
import { cityFromFootprints, sMat } from './galata.js';
import { box, mat, mesh } from './kit.js';
import { SEASON, SZ, matT, waterT } from './materials.js';
import { addMover, crowd, makeVeh } from './movers.js';
import { OTT, ferryM, lmModel, ppath, tY } from './scenery.js';

/** The mapped area each landmark stands in. */
export const RMV = {
  'Hagia Sophia': 'sultan',
  'Blue Mosque': 'sultan',
  'Topkapi Palace': 'sultan',
  'Maiden Tower': 'kiz',
  'Dolmabahce Palace': 'dolma',
  Anitkabir: 'anit',
  'Library of Celsus': 'efes',
  'Selimiye Mosque': 'edirne',
  'Sumela Monastery': 'sumela',
};
const RMA = {};
const rmPts = (t) => {
  const v = t.split(',').map(Number),
    o = [];
  let x = 0,
    z = 0;
  for (let i = 0; i + 1 < v.length; i += 2) {
    if (i) {
      x += v[i];
      z += v[i + 1];
    } else {
      x = v[0];
      z = v[1];
    }
    o.push([x / 5, z / 5]);
  }
  return o;
};
const rmPolys = (t) => (t ? t.split(';').map((p) => p.split('|').map(rmPts)) : []);
const rmLines = (t) => (t ? t.split(';').filter(Boolean).map(rmPts) : []);
function rmArea(k) {
  if (RMA[k]) return RMA[k];
  const D = REALMAP[k],
    A = {
      k,
      s: D.s,
      half: D.half,
      T: D.half * 2 * D.margin,
      views: D.views,
      inland: !!D.inland,
      ci: D.ci || 5,
      base: D.base || 0,
    };
  A.b = D.b
    .split(';')
    .filter(Boolean)
    .map((q) => {
      const i = q.indexOf(','),
        f = +q.slice(0, i);
      return { kind: Math.floor(f / 1000), fl: (f % 1000) / 10, p: rmPts(q.slice(i + 1)) };
    });
  A.water = rmPolys(D.water);
  A.pool = rmPolys(D.pool);
  A.green = rmPolys(D.green);
  A.paved = rmPolys(D.paved);
  A.park = rmPolys(D.park);
  A.road = D.road
    .split(';')
    .filter(Boolean)
    .map((q) => {
      const i = q.indexOf(','),
        c = +q.slice(0, i);
      return { c: c >> 1, br: c & 1, p: rmPts(q.slice(i + 1)) };
    });
  A.wall = rmLines(D.wall);
  A.tree = D.tree ? rmPts(D.tree) : [];
  A.car = rmLines(D.car);
  A.ped = rmLines(D.ped);
  A.tram = rmLines(D.tram);
  A.lane = rmLines(D.lane);
  const dm = D.dem,
    n = dm.n,
    H = dm.h.split(',').map((v) => v / 2),
    sz = dm.size,
    stp = dm.step,
    s = D.s;
  A.hM = (x, z) => {
    let gx = (x * s + sz / 2) / stp,
      gz = (z * s + sz / 2) / stp;
    gx = Math.min(Math.max(gx, 0), n - 1.001);
    gz = Math.min(Math.max(gz, 0), n - 1.001);
    const i = gx | 0,
      j = gz | 0,
      fx = gx - i,
      fz = gz - j,
      a = j * n + i;
    return H[a] * (1 - fx) * (1 - fz) + H[a + 1] * fx * (1 - fz) + H[a + n] * (1 - fx) * fz + H[a + n + 1] * fx * fz;
  };
  // water test: even-odd over every ring of every water polygon, bbox first
  const WB = A.water.map((p) => {
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    p.forEach((r) =>
      r.forEach(([x, z]) => {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      }),
    );
    return [x0, z0, x1, z1];
  });
  A.inW = (x, z) => {
    const h = A.half;
    if (Math.abs(x) > h || Math.abs(z) > h) return A.hM(x, z) < 0.8;
    for (let k = 0; k < A.water.length; k++) {
      const b = WB[k];
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      let c = false;
      A.water[k].forEach((r) => {
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const a = r[i],
            q = r[j];
          if (a[1] > z !== q[1] > z && x < ((q[0] - a[0]) * (z - a[1])) / (q[1] - a[1]) + a[0]) c = !c;
        }
      });
      if (c) return true;
    }
    return false;
  };
  return (RMA[k] = A);
}
/* the ground as one draped canvas: land, parks, squares, roads, tram, contour lines every 5 m */
const RMLAND = { sumela: ['#b9c49b', '#e9ede9'], efes: ['#e6d9bb', '#eef0ee'], anit: ['#e6dcc6', '#eef0ee'] };
const rmLand = (A) => (RMLAND[A.k] || ['#e9dfcc', '#eef0ee'])[SEASON === 'winter' ? 1 : 0];
function rmCanvas(A) {
  const C = LOW ? 1024 : 2048,
    T = A.T,
    k = C / T,
    cv = document.createElement('canvas');
  cv.width = cv.height = C;
  const x = cv.getContext('2d'),
    Wn = SEASON === 'winter',
    S = SZ();
  const X = (v) => (v + T / 2) * k,
    path = (poly) => {
      x.beginPath();
      poly.forEach((r) => {
        r.forEach(([a, b], i) => (i ? x.lineTo(X(a), X(b)) : x.moveTo(X(a), X(b))));
        x.closePath();
      });
    };
  x.fillStyle = rmLand(A);
  x.fillRect(0, 0, C, C);
  const fillL = (L, c) => {
    x.fillStyle = c;
    L.forEach((p) => {
      path(p);
      x.fill('evenodd');
    });
  };
  fillL(A.green, Wn ? '#e3e9e6' : S.grass[0]);
  fillL(A.park, Wn ? '#dfe2e4' : '#cdc9c2');
  fillL(A.paved, Wn ? '#e6e9ea' : '#e4d8c2');
  const mpu = A.s,
    wd = [14, 11, 9, 6.5, 4.2, 6, 2.4, 3],
    RC = Wn
      ? ['#d9dce0', '#d9dce0', '#dfe2e5', '#e4e6e9', '#e8eaec', '#eceeee', '#f0f1f1']
      : ['#9f9aab', '#a7a2b2', '#ada8b7', '#b3aebd', '#bcb7c4', '#d8ccb2', '#d4c6ab'];
  const line = (p) => {
    x.beginPath();
    p.forEach(([a, b], i) => (i ? x.lineTo(X(a), X(b)) : x.moveTo(X(a), X(b))));
  };
  x.lineCap = x.lineJoin = 'round';
  const R = A.road.slice().sort((a, b) => b.c - a.c);
  R.forEach((r) => {
    if (r.c >= 5 || r.c === 7) return;
    line(r.p);
    x.strokeStyle = Wn ? '#c9cdd2' : '#8d879a';
    x.lineWidth = (wd[r.c] / mpu + 0.5) * k;
    x.stroke();
  });
  R.forEach((r) => {
    if (r.c === 7) return;
    line(r.p);
    x.strokeStyle = RC[r.c];
    x.lineWidth = Math.max(1, (wd[r.c] / mpu) * k);
    x.stroke();
  });
  x.setLineDash([((3 * k) / mpu) * 2, ((4 * k) / mpu) * 2]);
  x.strokeStyle = Wn ? '#ffffff' : '#f6f4ee';
  x.lineWidth = Math.max(1, ((0.25 * k) / mpu) * 2);
  R.forEach((r) => {
    if (r.c <= 1) {
      line(r.p);
      x.stroke();
    }
  });
  x.setLineDash([]);
  A.road.forEach((r) => {
    if (r.c !== 7) return;
    line(r.p);
    x.strokeStyle = '#8d8a86';
    x.lineWidth = Math.max(1, (3 / mpu) * k);
    x.stroke();
    line(r.p);
    x.strokeStyle = '#5f5a55';
    x.lineWidth = Math.max(1, ((0.5 * k) / mpu) * 2);
    x.stroke();
  });
  fillL(A.pool, Wn ? '#9fbcbe' : '#7cc3b6');
  // contour lines from the terrain: marching squares on a fine grid
  const g = Math.max(6, Math.round((T * mpu) / (LOW ? 260 : 420))) / mpu,
    n = Math.ceil(T / g) + 1,
    V = new Float32Array(n * n),
    Wm = new Uint8Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const px = -T / 2 + i * g,
        pz = -T / 2 + j * g;
      V[j * n + i] = A.hM(px, pz);
      Wm[j * n + i] = !A.inland && A.hM(px, pz) < 1.2 ? 1 : 0;
    }
  const draw = (lev, c, w) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    for (let j = 0; j < n - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i;
        if (Wm[a] && Wm[a + 1] && Wm[a + n] && Wm[a + n + 1]) continue;
        const v0 = V[a],
          v1 = V[a + 1],
          v2 = V[a + n + 1],
          v3 = V[a + n],
          c0 = v0 >= lev,
          c1 = v1 >= lev,
          c2 = v2 >= lev,
          c3 = v3 >= lev,
          m = (c0 ? 8 : 0) | (c1 ? 4 : 0) | (c2 ? 2 : 0) | (c3 ? 1 : 0);
        if (m === 0 || m === 15) continue;
        const x0 = -T / 2 + i * g,
          z0 = -T / 2 + j * g,
          ip = (p, q) => (lev - p) / (q - p || 1e-6);
        const e = [
          [x0 + g * ip(v0, v1), z0],
          [x0 + g, z0 + g * ip(v1, v2)],
          [x0 + g * ip(v3, v2), z0 + g],
          [x0, z0 + g * ip(v0, v3)],
        ];
        const seg = {
          1: [[2, 3]],
          2: [[1, 2]],
          3: [[1, 3]],
          4: [[0, 1]],
          5: [
            [0, 3],
            [1, 2],
          ],
          6: [[0, 2]],
          7: [[0, 3]],
          8: [[0, 3]],
          9: [[0, 2]],
          10: [
            [0, 1],
            [2, 3],
          ],
          11: [[0, 1]],
          12: [[1, 3]],
          13: [[1, 2]],
          14: [[2, 3]],
        }[m];
        seg.forEach(([p, q]) => {
          x.moveTo(X(e[p][0]), X(e[p][1]));
          x.lineTo(X(e[q][0]), X(e[q][1]));
        });
      }
    x.stroke();
  };
  let mx = 0,
    mn = 1e9;
  for (let i = 0; i < V.length; i++) {
    mx = Math.max(mx, V[i]);
    mn = Math.min(mn, V[i]);
  }
  const ci = A.ci,
    cb = ci * 5;
  for (let lev = Math.max(ci, Math.ceil(mn / ci) * ci); lev < mx; lev += ci)
    draw(
      lev,
      lev % cb
        ? Wn
          ? 'rgba(100,112,124,' + (ci > 5 ? 0.22 : 0.42) + ')'
          : 'rgba(140,100,60,' + (ci > 5 ? 0.28 : 0.45) + ')'
        : Wn
          ? 'rgba(80,92,104,' + (ci > 5 ? 0.4 : 0.7) + ')'
          : 'rgba(120,80,45,' + (ci > 5 ? 0.5 : 0.75) + ')',
      lev % cb ? Math.max(1.2, k * 0.16) : Math.max(2, k * (ci > 5 ? 0.22 : 0.3)),
    );
  fillL(A.water, Wn ? '#8fb3b5' : '#7cc3b6');
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = LOW ? 2 : 8;
  return t;
}
/* the area drawn last */
let current = null;
/* the static part of an area (terrain, buildings, trees, walls, quays), in area units, heights in metres/s above sea */
function rmStatic(A, R) {
  const key = A.k + SEASON;
  if (current?.key === key) return current.g;
  // The ground picture is large, so phones cannot keep one for every area and season.
  current?.ground.map.dispose();
  current?.ground.dispose();
  const g = new THREE.Group(),
    s = A.s,
    T = A.T,
    Y = (x, z) => Math.max(A.hM(x, z), 1.2) / s,
    sea = 0;
  // terrain mesh
  const seg = Math.round(T / (LOW && !A.inland ? 4.2 : 2.8)),
    geo = new THREE.PlaneGeometry(T, T, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position,
    N1 = seg + 1,
    w = new Uint8Array(N1 * N1);
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i),
      pz = p.getZ(i);
    w[i] = A.inW(px, pz) ? 1 : 0;
  }
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i),
      pz = p.getZ(i);
    if (!w[i]) {
      p.setY(i, Y(px, pz));
      continue;
    }
    const r = Math.floor(i / N1),
      c = i % N1;
    let shore = false;
    for (let dr = -1; dr <= 1 && !shore; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr,
          cc = c + dc;
        if (rr >= 0 && rr < N1 && cc >= 0 && cc < N1 && !w[rr * N1 + cc]) {
          shore = true;
          break;
        }
      }
    p.setY(i, sea - (shore ? 0.25 : 1.6));
  }
  geo.computeVertexNormals();
  const tm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rmCanvas(A), roughness: 1 }));
  tm.receiveShadow = true;
  tm.raycast = () => {};
  g.add(tm);
  // quay walls along the shore inside the area
  {
    const v = [],
      h = A.half - 0.5;
    A.water.forEach((P) =>
      P.forEach((r) => {
        for (let i = 0; i < r.length; i++) {
          const a = r[i],
            b = r[(i + 1) % r.length];
          if ((Math.abs(a[0]) > h && Math.abs(b[0]) > h) || (Math.abs(a[1]) > h && Math.abs(b[1]) > h)) continue;
          const ya = Y(a[0], a[1]) + 0.02,
            yb = Y(b[0], b[1]) + 0.02,
            lo = sea - 1.2;
          v.push(a[0], lo, a[1], b[0], lo, b[1], b[0], yb, b[1], a[0], lo, a[1], b[0], yb, b[1], a[0], ya, a[1]);
        }
      }),
    );
    const qg = new THREE.BufferGeometry();
    qg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    qg.computeVertexNormals();
    const q = new THREE.Mesh(qg, sMat('#a8a196', { side: THREE.DoubleSide }));
    q.receiveShadow = true;
    g.add(q);
  }
  // buildings: ordinary, places of worship (with a dome), palace wings
  const hf = (b) => {
    let m = 1e9;
    for (let i = 1; i < b.length; i += 2) m = Math.min(m, Y(b[i], b[i + 1]));
    return m - 0.3;
  };
  const lim = LOW ? 150 : 1e9,
    keep = (b) => {
      if (!LOW) return true;
      const c = b.p[0];
      if (!c) return false;
      return Object.values(A.views).some((v) => Math.hypot(c[0] - v.o[0], c[1] - v.o[1]) < lim);
    };
  const flat = (b) => [b.fl].concat(...b.p);
  const pal =
    SEASON === 'winter'
      ? OTT
      : [
          '#e9b8a0',
          '#f0c98a',
          '#e8d6b0',
          '#d98b6f',
          '#f2e2c4',
          '#c9d3c0',
          '#e7a38c',
          '#f3d9a8',
          '#e2c4b0',
          '#d7b98f',
          '#c9b8a6',
        ];
  const L0 = A.b.filter((b) => b.kind === 0 && keep(b)).map(flat),
    L1 = A.b.filter((b) => b.kind === 1).map(flat),
    L2 = A.b.filter((b) => b.kind === 2).map(flat);
  if (L0.length) g.add(cityFromFootprints(L0, pal, R, ['#d98a62', '#d98a62', '#cf7a58', '#c4704e', '#d6d0c4'], hf));
  if (L1.length) g.add(cityFromFootprints(L1, ['#e3ddd0', '#ebe6da'], R, ['#c9c4b8'], hf));
  if (L2.length) g.add(cityFromFootprints(L2, ['#f1eee6'], R, ['#d8d2c4'], hf));
  const L4 = A.b.filter((b) => b.kind === 4).map(flat);
  if (L4.length) g.add(cityFromFootprints(L4, ['#d6c9ad', '#cfc2a4', '#dcd0b4'], R, ['#c4b796', '#cbbf9f'], hf));
  const bt = new Batch();
  A.b.forEach((b) => {
    if (b.kind !== 3) return;
    const P = b.p,
      y0 = hf([0].concat(...P)) + 0.2,
      hh = b.fl * 0.75 + 0.3,
      th = Math.max(0.25, 0.7 / s);
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        q = P[(i + 1) % P.length],
        L = Math.hypot(q[0] - a[0], q[1] - a[1]);
      if (L < 0.15) continue;
      const n = Math.max(1, Math.round(L / (6 / s)));
      for (let j = 0; j < n; j++) {
        if (R() < 0.22) continue;
        const t0 = j / n,
          t1 = (j + 1) / n,
          mx = a[0] + ((q[0] - a[0]) * (t0 + t1)) / 2,
          mz = a[1] + ((q[1] - a[1]) * (t0 + t1)) / 2;
        bt.add(
          'b',
          geoBox(),
          'rn',
          mat(SEASON === 'winter' ? '#e4dfd4' : '#dcd2bd'),
          mx,
          y0,
          mz,
          th,
          hh * (0.35 + R() * 0.65),
          L / n + 0.06,
          Math.atan2(q[0] - a[0], q[1] - a[1]),
        );
      }
    }
  });
  A.b.forEach((b) => {
    if (b.kind !== 1) return;
    let cx = 0,
      cz = 0,
      ar = 0;
    const P = b.p;
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        q = P[(i + 1) % P.length];
      ar += a[0] * q[1] - q[0] * a[1];
      cx += a[0];
      cz += a[1];
    }
    cx /= P.length;
    cz /= P.length;
    ar = Math.abs(ar / 2);
    const r = Math.min(6, Math.sqrt(ar) * 0.34),
      y = hf([0].concat(...P)) + b.fl * 1.15 + 0.4;
    if (r < 0.6) return;
    bt.add('e', geoHemi(), 'dm', mat('#7f8b95'), cx, y, cz, r, r * 0.9, r);
    bt.add('y', geoCyl(), 'dmd', mat('#e3ddd0'), cx, y - 0.2, cz, r * 1.02, 0.5, r * 1.02);
  });
  // city walls (Topkapı Sur-ı Sultani etc.)
  A.wall.forEach((l) => {
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1],
        b = l[i],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.2) continue;
      const y0 = Math.min(Y(...a), Y(...b)) - 0.5,
        hh = (7 / s) * 1.6 + Math.abs(Y(...a) - Y(...b));
      bt.add(
        'b',
        geoBox(),
        'wl',
        mat('#cfc4ad'),
        (a[0] + b[0]) / 2,
        y0,
        (a[1] + b[1]) / 2,
        (2.2 / s) * 1.6,
        hh + 0.5,
        L + 0.15,
        Math.atan2(b[0] - a[0], b[1] - a[1]),
      );
    }
  });
  // trees
  const tr = LOW ? A.tree.filter((_, i) => i % 3 === 0) : A.tree;
  tr.forEach(([tx, tz], i) => {
    const sc = (0.75 + R() * 0.35) * Math.min(1.25, Math.max(0.7, 3.4 / s));
    treeB(tY(bt, Y(tx, tz)), tx, tz, sc, R, i % 7 === 3 ? 'cypress' : 'broad');
  });
  g.add(bt.build());
  current = { key, g, ground: tm.material };
  return g;
}
/* inland areas: a coarse ring of ground past the mapped square, following the edge heights outwards */
function rmSkirt(A) {
  const T = A.T,
    n = 48,
    geo = new THREE.PlaneGeometry(T * 4, T * 4, n, n);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position,
    s = A.s,
    e = T / 2 - 1e-3;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, Math.abs(x) < e && Math.abs(z) < e ? -60 / s : Math.max(A.hM(x, z), 1.2) / s - 0.12);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: rmLand(A), roughness: 1 }));
  m.receiveShadow = true;
  m.raycast = () => {};
  return m;
}
/** Builds the static part of a landmark's area ahead of time. */
export const prepareReal = (R, landmarkId) => void rmStatic(rmArea(RMV[landmarkId]), R);
/* per landmark: place the area so the model sits at the origin, rotated to its real orientation */
export function realEnv(st, R, landmarkId) {
  const A = rmArea(RMV[landmarkId]),
    v = A.views[landmarkId],
    s = A.s,
    h0 = v.h0 || 0,
    phi = v.phi,
    c = Math.cos(phi),
    sn = Math.sin(phi);
  st.ground.visible = false;
  const Y = (x, z) => Math.max(A.hM(x, z), 1.2) / s;
  const wrap = new THREE.Group(),
    gA = new THREE.Group();
  wrap.add(gA);
  gA.rotation.y = phi;
  const ox = v.o[0] * c + v.o[1] * sn,
    oz = -v.o[0] * sn + v.o[1] * c;
  gA.position.set(-ox, -h0 / s, -oz);
  gA.add(rmStatic(A, R));
  // sea: one large animated plane at sea level
  if (A.inland) gA.add(rmSkirt(A));
  else {
    const m = matT('wat' + SEASON, { map: waterT(), roughness: 0.35 }),
      sp = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), m);
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = -0.05;
    sp.receiveShadow = true;
    sp.raycast = () => {};
    gA.add(sp);
    st.waters.push(m.map);
  }
  // the sister landmarks in their real places
  Object.entries(RMV).forEach(([nm, area]) => {
    if (area !== A.k || nm === landmarkId) return;
    const w = A.views[nm];
    const o = lmModel(nm, w.o[0], w.o[1], -w.phi, (w.h0 || 0) / s);
    gA.add(o);
  });
  // movers on the real streets, in world coordinates
  const toW = (x, z, y) => {
    const dx = x,
      dz = z;
    return [dx * c + dz * sn - ox, dx * -sn + dz * c - oz, y - h0 / s];
  };
  const dens = (l, st_ = 2.5) => {
    const o = [];
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1],
        b = l[i],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.ceil(L / st_));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    o.push(l[l.length - 1]);
    return o;
  };
  const onLand = (l) => dens(l).map(([x, z]) => toW(x, z, Y(x, z) + 0.03));
  const cs = ['#c94f3d', '#3d6fa8', '#efede6', '#2f3a45', '#f2c230', '#6a8f5a'],
    vs = Math.min(1, Math.max(0.7, 3.6 / s));
  A.car.forEach((l, i) => {
    const P = onLand(l),
      k = l.length > 2 && i < 4 ? 2 : 1;
    for (let j = 0; j < k; j++) {
      const o = makeVeh(
        i % 5 === 4 ? 'bus' : i % 3 === 1 ? 'taxi' : 'car',
        i % 3 === 1 ? '#f2c230' : cs[(i + j) % cs.length],
      );
      o.scale.setScalar(vs);
      addMover(st, o, ppath(P), (5 + R() * 3) * vs, R());
    }
  });
  A.tram.forEach((l) => {
    const t = new THREE.Group();
    t.add(
      mesh(box(2.4, 2.6, 15), '#f1eee6', 0, 1.6, 0),
      mesh(box(2.42, 0.5, 15), '#c8102e', 0, 1.1, 0),
      mesh(box(2.44, 0.8, 14), '#2d3b4a', 0, 2.2, 0),
    );
    t.scale.setScalar(vs);
    addMover(st, t, ppath(onLand(l)), 4, R());
  });
  if (A.ped.length) crowd(st, A.ped.map(onLand), LOW ? 26 : 48, R);
  A.lane
    .filter(
      (l) => !dens(l).some(([x, z]) => Object.values(A.views).some((w) => Math.hypot(x - w.o[0], z - w.o[1]) < 22)),
    )
    .forEach((l, i) => {
      const o =
        i % 3 === 0
          ? ferryM()
          : makeVeh(['boat', 'tug', 'fish'][i % 3], ['#e9e4d8', '#c94f3d', '#3d6fa8', '#f2c230'][i % 4]);
      if (i % 3) o.scale.setScalar(1.6);
      o.scale.multiplyScalar(Math.min(1, 3.4 / s) * 1.15);
      addMover(st, o, ppath(l.map(([x, z]) => toW(x, z, 0.02))), (i % 3 ? 2.5 : 5) + R() * 1.5, R());
    });
  wrap.userData.real = A.k;
  return wrap;
}
