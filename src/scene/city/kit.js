/** Modelling kit: small mesh helpers, stone and metal textures, and a builder that merges parts per colour. */
import * as THREE from 'three';
import { LOW } from './device.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MC = {};
export const mat = (c) =>
  MC[c] ||
  (MC[c] = TEXM[c]
    ? realMat(c)
    : new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, flatShading: true }));
const matD = (c) =>
  MC['d' + c] ||
  (MC['d' + c] = new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.92,
    flatShading: true,
    side: THREE.DoubleSide,
  }));
export const mesh = (geo, c, x = 0, y = 0, z = 0, ds) => {
  const m = new THREE.Mesh(geo, ds ? matD(c) : mat(c));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
/** Frees GPU buffers. Geometry that is cached and shared uploads itself again when reused. */
export const free = (root) =>
  root.traverse((object) => {
    object.geometry?.dispose();
    if (object.isInstancedMesh) object.dispose();
  });
/** Takes an object that was drawn out of the scene for good. */
export const discard = (object) => {
  object.removeFromParent();
  free(object);
};
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, s = 24, open) => new THREE.CylinderGeometry(rt, rb, h, s, 1, !!open);
export const grp = (...a) => {
  const g = new THREE.Group();
  a.forEach((x) => x && g.add(x));
  return g;
};
export const hemi = (r) => new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
export const beam = (a, b, r1, r2, c, s = 4) => {
  const A = V(...a),
    B = V(...b),
    d = B.clone().sub(A),
    L = d.length();
  const m = mesh(cyl(r2, r1, L, s), c);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
export const ring = (n, r, y, make, g, off = 0) => {
  for (let i = 0; i < n; i++) {
    const a = ((i + off) / n) * Math.PI * 2,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      m = make(i);
    m.position.set(x, y, z);
    m.lookAt(x * 2, y, z * 2);
    g.add(m);
  }
  return g;
};
export const lathe = (pts, c, y) => {
  const m = mesh(
    new THREE.LatheGeometry(
      pts.map(([x, yy]) => new THREE.Vector2(x, yy)),
      28,
    ),
    c,
    0,
    y,
    0,
  );
  return m;
};
const TEXM = {
  '#b9ae9b': ['stone', [4, 2], 0.95, 0],
  '#5f6872': ['lead', [10, 1], 0.6, 0.25],
  '#e9e4d8': ['marble', [2, 2], 0.45, 0],
  '#f1eee6': ['marble', [2, 2], 0.4, 0],
  '#cdb58c': ['trav', [10, 2], 0.95, 0],
  '#6b5a48': ['iron', [1, 5], 0.55, 0.35],
  '#9fb3c6': ['glass', [2, 6], 0.3, 0.1],
  '#a5533a': ['brick', [3, 4], 0.9, 0],
};
function texCanvas(k) {
  const W = 256,
    c = document.createElement('canvas');
  c.width = c.height = W;
  const x = c.getContext('2d'),
    rnd = Math.random,
    noise = (n, a) => {
      for (let i = 0; i < n; i++) {
        x.fillStyle = `rgba(${rnd() < 0.5 ? 0 : 255},${rnd() < 0.5 ? 0 : 255},${rnd() < 0.5 ? 0 : 255},${a * rnd()})`;
        x.fillRect(rnd() * W, rnd() * W, 1 + rnd() * 2, 1 + rnd() * 2);
      }
    },
    rows = (h, base, var_, mortar, mw) => {
      x.fillStyle = mortar;
      x.fillRect(0, 0, W, W);
      for (let y = 0; y < W; y += h) {
        let xx = -((y / h) % 2) * h * 0.9;
        while (xx < W) {
          const w = h * (1.4 + rnd() * 1.2),
            l = var_ * (rnd() - 0.5);
          x.fillStyle = base(l);
          x.fillRect(xx + mw / 2, y + mw / 2, w - mw, h - mw);
          xx += w;
        }
      }
    };
  const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
  if (k === 'stone') {
    rows(32, (l) => hsl(38, 14, 72 + l), 14, '#968c7b', 3);
    noise(3000, 0.08);
  } else if (k === 'trav') {
    rows(28, (l) => hsl(40, 35, 70 + l), 10, '#b59f78', 2);
    for (let i = 0; i < 500; i++) {
      x.fillStyle = 'rgba(90,70,40,.3)';
      x.beginPath();
      x.ellipse(rnd() * W, rnd() * W, 1 + rnd() * 2, 0.6 + rnd(), 0, 0, 7);
      x.fill();
    }
    noise(2000, 0.06);
  } else if (k === 'brick') {
    rows(14, (l) => hsl(14, 48, 42 + l), 10, '#d8cbb2', 2);
    noise(2000, 0.08);
  } else if (k === 'marble') {
    x.fillStyle = '#f2efe7';
    x.fillRect(0, 0, W, W);
    for (let i = 0; i < 9; i++) {
      x.strokeStyle = `rgba(120,115,105,${0.06 + rnd() * 0.12})`;
      x.lineWidth = 0.6 + rnd() * 1.6;
      x.beginPath();
      let px = rnd() * W,
        py = 0;
      x.moveTo(px, py);
      while (py < W) {
        px += (rnd() - 0.5) * 40;
        py += 20 + rnd() * 30;
        x.lineTo(px, py);
      }
      x.stroke();
    }
    noise(1500, 0.04);
  } else if (k === 'lead') {
    x.fillStyle = '#646d77';
    x.fillRect(0, 0, W, W);
    for (let i = 0; i < W; i += 26) {
      x.fillStyle = 'rgba(255,255,255,.12)';
      x.fillRect(i, 0, 2, W);
      x.fillStyle = 'rgba(0,0,0,.15)';
      x.fillRect(i + 2, 0, 1, W);
    }
    for (let i = 0; i < 40; i++) {
      x.fillStyle = 'rgba(255,255,255,.05)';
      x.fillRect(rnd() * W, rnd() * W, 1, 30 + rnd() * 60);
    }
  } else if (k === 'iron') {
    x.fillStyle = '#6d5b48';
    x.fillRect(0, 0, W, W);
    x.strokeStyle = '#4a3d30';
    x.lineWidth = 5;
    for (let i = -W; i < 2 * W; i += 42) {
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i + W, W);
      x.stroke();
      x.beginPath();
      x.moveTo(i, W);
      x.lineTo(i + W, 0);
      x.stroke();
    }
    x.fillStyle = '#5a4a3a';
    for (let y = 0; y < W; y += 64) x.fillRect(0, y, W, 6);
    noise(2000, 0.06);
  } else if (k === 'glass') {
    for (let y = 0; y < W; y += 22)
      for (let xx = 0; xx < W; xx += 32) {
        const l = 68 + rnd() * 14;
        x.fillStyle = hsl(205, 28, l);
        x.fillRect(xx, y, 32, 22);
        x.fillStyle = 'rgba(255,255,255,.18)';
        x.fillRect(xx, y, 32, 5);
      }
    x.fillStyle = '#dfe6ec';
    for (let y = 0; y < W; y += 22) x.fillRect(0, y, W, 2);
    for (let xx = 0; xx < W; xx += 32) x.fillRect(xx, 0, 2, W);
  }
  return c;
}
const TXC = {};
function realMat(c) {
  const [k, rep, ro, me] = TEXM[c];
  const t = new THREE.CanvasTexture(TXC[k] || (TXC[k] = texCanvas(k)));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: ro, metalness: me, color: '#ffffff' });
  m.userData.real = true;
  return m;
}
const DQ = LOW ? 0.5 : 1;
export const sg = (n) => Math.max(4, Math.round(n * DQ));
const GC = {};
export const gC = (k, f) => GC[k] || (GC[k] = f());
const archShape = (w, h, pt) => {
  const s = new THREE.Shape(),
    r = w / 2,
    hs = Math.max(0, h - (pt ? r * 1.25 : r));
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, hs);
  if (pt) {
    s.quadraticCurveTo(r, hs + r * 0.85, 0, hs + r * 1.25);
    s.quadraticCurveTo(-r, hs + r * 0.85, -r, hs);
  } else s.absarc(0, hs, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
};
const archG = (w, h, d, pt) =>
  gC(`a${w}|${h}|${d}|${pt ? 1 : 0}`, () => {
    const g = new THREE.ExtrudeGeometry(archShape(w, h, pt), {
      depth: d,
      bevelEnabled: false,
      curveSegments: LOW ? 3 : 6,
    });
    g.translate(0, 0, -d / 2);
    return g;
  });
const prismG = (pts, d, key) =>
  gC('p' + key, () => {
    const s = new THREE.Shape();
    pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  });
export const U = {
  box: () => gC('ub', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (rt, s, open) => gC(`uc${rt}|${s}|${open ? 1 : 0}`, () => new THREE.CylinderGeometry(rt, 1, 1, s, 1, !!open)),
  dome: (s) => gC('ud' + s, () => new THREE.SphereGeometry(1, s, Math.max(3, s >> 2), 0, Math.PI * 2, 0, Math.PI / 2)),
  half: (s) => gC('uh' + s, () => new THREE.SphereGeometry(1, s, Math.max(3, s >> 2), 0, Math.PI, 0, Math.PI / 2)),
  sph: (s) => gC('us' + s, () => new THREE.SphereGeometry(1, s, Math.max(3, s >> 1))),
  rib: (t, s) => gC(`ur${t}|${s}`, () => new THREE.TorusGeometry(1, t, 3, s, Math.PI / 2)),
  arcb: (t, s, a) => gC(`ua${t}|${s}|${a}`, () => new THREE.TorusGeometry(1, t, 4, s, a)),
};
function mergeG(list) {
  let nv = 0,
    ni = 0;
  list.forEach((g) => {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  });
  const pos = new Float32Array(nv * 3),
    nor = new Float32Array(nv * 3),
    uv = new Float32Array(nv * 2),
    idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let ov = 0,
    oi = 0;
  list.forEach((g) => {
    const p = g.attributes.position,
      n = g.attributes.normal,
      u = g.attributes.uv;
    pos.set(p.array, ov * 3);
    if (n) nor.set(n.array, ov * 3);
    if (u) uv.set(u.array, ov * 2);
    if (g.index) {
      const a = g.index.array;
      for (let i = 0; i < a.length; i++) idx[oi + i] = a[i] + ov;
      oi += a.length;
    } else {
      for (let i = 0; i < p.count; i++) idx[oi + i] = ov + i;
      oi += p.count;
    }
    ov += p.count;
    g.dispose();
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  G.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  G.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  G.setIndex(new THREE.BufferAttribute(idx, 1));
  G.computeBoundingSphere();
  return G;
}
export function Kit(k) {
  const parts = [{}];
  let cur = parts[0];
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    P = new THREE.Vector3(),
    S = new THREE.Vector3();
  const K = {
    k,
    sep() {
      cur = {};
      parts.push(cur);
      return K;
    },
    put(geo, c, x = 0, y = 0, z = 0, o = {}) {
      E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ');
      Q.setFromEuler(E);
      P.set(x * k, y * k, z * k);
      S.set((o.sx || 1) * k, (o.sy || 1) * k, (o.sz || 1) * k);
      M.compose(P, Q, S);
      const g = geo.clone();
      g.applyMatrix4(M);
      if (o.flip) {
        const ix = g.index.array;
        for (let i = 0; i < ix.length; i += 3) {
          const t = ix[i];
          ix[i] = ix[i + 1];
          ix[i + 1] = t;
        }
      }
      const key = c + (o.ink ? '|i' : '') + (o.ds ? '|d' : '');
      (cur[key] || (cur[key] = [])).push(g);
      return K;
    },
    // box with its base at y
    box(w, h, d, c, x, y, z, o = {}) {
      return K.put(U.box(), c, x, y + h / 2, z, { ...o, sx: w, sy: h, sz: d });
    },
    cyl(rt, rb, h, c, x, y, z, s = 16, o = {}) {
      return K.put(U.cyl(+(rt / rb).toFixed(3), sg(s), o.open), c, x, y + h / 2, z, { ...o, sx: rb, sy: h, sz: rb });
    },
    cone(r, h, c, x, y, z, s = 16, o = {}) {
      return K.put(U.cyl(0, sg(s)), c, x, y + h / 2, z, { ...o, sx: r, sy: h, sz: r });
    },
    dome(r, c, x, y, z, ky = 1, s = 24, o = {}) {
      return K.put(U.dome(sg(s)), c, x, y, z, { ...o, sx: r, sy: r * ky, sz: r });
    },
    half(r, c, x, y, z, ry = 0, ky = 1, s = 20, o = {}) {
      return K.put(U.half(sg(s)), c, x, y, z, { ...o, ry, sx: r, sy: r * ky, sz: r });
    },
    sph(r, c, x, y, z, s = 10) {
      return K.put(U.sph(sg(s)), c, x, y, z, { sx: r, sy: r, sz: r });
    },
    ribs(r, n, c, x, y, z, ky = 1, t = 0.3, a0 = 0, span = Math.PI * 2) {
      const m = Math.max(4, Math.round(n * DQ));
      for (let i = 0; i < m; i++) {
        const a = a0 + ((i + 0.5) / m) * span;
        K.put(U.rib(+(t / r).toFixed(4), sg(10)), c, x, y, z, {
          ry: a,
          sx: r * 1.004,
          sy: r * ky * 1.004,
          sz: r * 1.004,
        });
      }
      return K;
    },
    // arched window: w wide, h tall, base at y; ry turns it to face out (0 = faces +z)
    win(w, h, c, x, y, z, ry = 0, pt, d = 0.5) {
      return K.put(archG(w, h, d, pt), c, x, y, z, { ry });
    },
    prism(pts, d, c, x, y, z, ry = 0, key) {
      return K.put(prismG(pts, d, key || JSON.stringify(pts) + d), c, x, y, z, { ry });
    },
    // radial layout helper
    around(n, r, f, a0 = 0, span = Math.PI * 2) {
      for (let i = 0; i < n; i++) {
        const a = a0 + ((i + 0.5) / n) * span;
        f(Math.sin(a) * r, Math.cos(a) * r, a, i);
      }
      return K;
    },
    fin() {
      const P = parts.map((o) =>
        Object.entries(o).map(([key, l]) => {
          const [c, ...f] = key.split('|');
          return { c, ink: f.includes('i'), ds: f.includes('d'), G: mergeG(l) };
        }),
      );
      return () => {
        const mk = (L) => {
          const g = new THREE.Group();
          L.forEach(({ c, ink, ds, G }) => {
            const m = new THREE.Mesh(G, ds ? matD(c) : mat(c));
            m.castShadow = true;
            m.receiveShadow = true;
            if (!ink) m.userData.ink = 1;
            g.add(m);
          });
          return g;
        };
        if (P.length === 1) return mk(P[0]);
        const g = new THREE.Group();
        P.forEach((L) => g.add(mk(L)));
        return g;
      };
    },
  };
  return K;
}
// a part whose geometry is built once and shared by every copy
export const LP = (f) => {
  let make = null;
  return () => (make || (make = f().fin()))();
};
export const GOLD = '#c9a23a';
// gilded finial (alem): rod, bulbs and crescent; y = base
export function alem(K, x, y, z, s = 1) {
  K.cyl(0.12 * s, 0.14 * s, 2.2 * s, GOLD, x, y, z, 6);
  K.sph(0.38 * s, GOLD, x, y + 1.1 * s, z, 8);
  K.sph(0.28 * s, GOLD, x, y + 1.9 * s, z, 8);
  K.put(U.arcb(0.16, sg(10), Math.PI * 1.45), GOLD, x, y + 2.95 * s, z, {
    rz: -1.225 * Math.PI,
    sx: 0.7 * s,
    sy: 0.7 * s,
    sz: 0.7 * s,
  });
  return K;
}
// Ottoman minaret: pedestal, faceted shaft, şerefe balconies on corbels, upper shaft and lead cone
export function minaretO(K, x, z, h, r, n, c, o = {}) {
  const cap = o.cap || '#5f6872',
    trim = o.trim || '#ece7dc',
    c2 = o.c2 || c,
    y0 = o.y0 || 0,
    f = o.facets || 12;
  const ped = h * 0.13;
  K.box(r * 3, ped, r * 3, c2, x, y0, z, { ink: 1 });
  K.cyl(r * 1.25, r * 1.5, ped * 0.35, c2, x, y0 + ped, z, 8);
  const sh0 = y0 + ped * 1.35,
    cone = h * 0.17,
    top = y0 + h - cone,
    shTop = top - h * 0.07;
  const sy = [];
  for (let i = 0; i < n; i++) sy.push(sh0 + (shTop - sh0) * (n === 1 ? 0.86 : 0.6 + (0.3 * i) / (n - 1)));
  K.cyl(r * 0.9, r, shTop - sh0, c, x, sh0, z, f);
  sy.forEach((y) => {
    K.cyl(r * 1.6, r * 0.95, 1.4, trim, x, y - 1.4, z, f);
    K.cyl(r * 1.75, r * 1.75, 0.35, trim, x, y, z, f);
    K.cyl(r * 1.7, r * 1.7, 1, trim, x, y + 0.35, z, f, { open: 1, ds: 1 });
    K.cyl(r * 1.75, r * 1.75, 0.18, trim, x, y + 1.3, z, f);
  });
  K.cyl(r * 0.78, r * 0.82, top - shTop, c, x, shTop, z, f);
  K.cyl(r * 0.98, r * 0.98, 0.4, trim, x, top - 0.4, z, f);
  K.cone(r * 0.98, cone, cap, x, top, z, f);
  alem(K, x, top + cone - 0.2, z, r * 0.55);
  return K;
}
