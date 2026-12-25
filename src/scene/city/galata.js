/** Real surroundings of Galata Tower, from OpenStreetMap footprints. */
import * as THREE from 'three';
import GAL from '../data/galata.json';
import GALG from '../data/galata-ground.json';
import { Batch, OUTM, facM, geoBox, geoCyl, geoHip, roofM, treeB } from './batch.js';
import { mergeStatic } from './instances.js';
import { gC, grp, mat } from './kit.js';
import { MT, SEASON, SZ, asphT, cobT, ctex, facT, grassT, matT, paveT, pm, roofT, waterT } from './materials.js';
import { addMover, crowd, hull, hullPts, loopPts, makePerson, makeVeh, vm } from './movers.js';
import { rnd32 } from './surroundings.js';

function shapeMesh(list, m, y) {
  const g = new THREE.Group(),
    L = [];
  list.forEach((sh) => {
    const toV = (a) => {
      const v = [];
      for (let i = 0; i < a.length; i += 2) v.push(new THREE.Vector2(a[i], -a[i + 1]));
      return v;
    };
    const s = new THREE.Shape(toV(sh[0]));
    sh.slice(1).forEach((h) => s.holes.push(new THREE.Path(toV(h))));
    const geo = new THREE.ShapeGeometry(s);
    geo.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(geo, m);
    o.position.y = y;
    o.receiveShadow = true;
    g.add(o);
    sh.forEach((r) => {
      for (let i = 0; i < r.length; i += 2) {
        const j = (i + 2) % r.length;
        L.push(r[i], y + 0.03, r[i + 1], r[j], y + 0.03, r[j + 1]);
      }
    });
  });
  g.userData.lines = L;
  return g;
}
const repT = (t, r) => {
  const c = t.clone();
  c.needsUpdate = true;
  c.repeat.set(r, r);
  return c;
};
function groundReal(R) {
  const g = new THREE.Group(),
    Wn = SEASON === 'winter',
    G = GALG;
  const base = pm(
    new THREE.PlaneGeometry(GAL.size, GAL.size),
    matT('gbase' + SEASON, { map: repT(paveT('B' + SEASON, [1, 1]), 0.35), color: Wn ? '#f3f5f6' : '#e9dfcd' }),
    GAL.org[0] + GAL.size / 2,
    0.005,
    GAL.org[1] + GAL.size / 2,
  );
  base.rotation.x = -Math.PI / 2;
  base.castShadow = false;
  g.add(base);
  const mk = (list, m, y) => {
    const o = shapeMesh(list, m, y);
    g.add(o);
    return o.userData.lines;
  };
  mk(G.water, matT('gw' + SEASON, { map: repT(waterT(), 0.06), roughness: 0.35 }), 0.01);
  mk(G.park, matT('gp' + SEASON, { map: repT(grassT(), 0.08) }), 0.014);
  mk(G.ped, matT('gc' + SEASON, { map: repT(cobT(), 0.12) }), 0.016);
  const rl = mk(
    G.road,
    matT('gr' + SEASON, { map: repT(asphT('R', [1, 1]), 0.2), color: Wn ? '#e9ebee' : '#ffffff' }),
    0.02,
  );
  const ml = mk(
    G.major,
    matT('gm' + SEASON, { map: repT(asphT('M', [1, 1]), 0.2), color: Wn ? '#d9dce0' : '#c9c4d4' }),
    0.025,
  );
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(rl.concat(ml), 3));
  const curb = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#8d879a' }));
  curb.raycast = () => {};
  g.add(curb);
  const bt = new Batch(),
    wm = mat('#f6f4ee');
  G.dash.forEach(([x, z, a]) => bt.add('b', geoBox(), 'dash', wm, x, 0.035, z, 1.5, 0.02, 0.16, -a));
  G.lamps.forEach(([x, z]) => {
    if (Math.abs(x) < 9 && Math.abs(z) < 9) return;
    bt.add('y', geoCyl(), 'lp', mat('#5f646a'), x, 0, z, 0.06, 3.4, 0.06);
    bt.add('b', geoBox(), 'lh', mat('#f2ecd0'), x, 3.4, z, 0.32, 0.22, 0.32);
  });
  G.trees.forEach(([x, z, t]) =>
    treeB(bt, x, z, t === 2 ? 0.62 : 0.75 + R() * 0.35, R, t === 1 && R() < 0.35 ? 'cypress' : 'broad'),
  );
  [
    [-8.4, -8.4],
    [8.4, -8.4],
    [-8.4, 8.4],
    [8.4, 8.4],
  ].forEach(([x, z]) => {
    bt.add('b', geoBox(), 'pl', mat('#cfc4ad'), x, 0, z, 1.6, 0.6, 1.6);
    treeB(bt, x, z, 0.6, R, 'broad');
  });
  [
    [0, -8.6, 0],
    [0, 8.6, 0],
    [-8.6, 0, Math.PI / 2],
    [8.6, 0, Math.PI / 2],
  ].forEach(([x, z, a]) => {
    bt.add('b', geoBox(), 'bn', mat('#8a6a4a'), x, 0.35, z, 2, 0.12, 0.5, a);
    bt.add('b', geoBox(), 'bl', mat('#4a4d52'), x, 0, z, 0.12, 0.35, 0.4, a);
  });
  g.add(bt.build());
  return g;
}
const facW = (c) => {
  const k = 'FW' + c;
  if (MT[k]) return MT[k];
  const t = facT(c).clone();
  t.needsUpdate = true;
  t.repeat.set(1, 1);
  return (MT[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
};
const roofFlat = (c) => matT('RF' + c, { map: roofT(c), side: THREE.DoubleSide });
const shopM = () => {
  if (MT.shop) return MT.shop;
  const t = ctex('shop', 64, 64, (x, w, h) => {
    x.fillStyle = '#e8dcc8';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#2e3a44';
    x.fillRect(5, 22, 54, 40);
    x.fillStyle = 'rgba(255,255,255,.22)';
    x.fillRect(5, 22, 54, 8);
    x.fillStyle = '#e8dcc8';
    x.fillRect(30, 22, 4, 40);
    const aw = ['#b5523b', '#3d6f8f', '#4f7f5a', '#c9a23a'][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? aw : '#f4efe4';
      x.fillRect(2 + i * 7.5, 8, 7.5, 10);
    }
    x.fillStyle = 'rgba(0,0,0,.15)';
    x.fillRect(2, 18, 60, 2);
  });
  const c = t.clone();
  c.needsUpdate = true;
  c.repeat.set(1, 1);
  return (MT.shop = new THREE.MeshStandardMaterial({ map: c, roughness: 0.8, side: THREE.DoubleSide }));
};
export function cityFromFootprints(list, palette, R, roofs, hf) {
  const S = SZ(),
    groups = {},
    lines = [];
  const G = (k, m) => groups[k] || (groups[k] = { m, p: [], n: [], u: [] });
  list.forEach((b) => {
    const y0 = hf ? hf(b) : 0,
      ln0 = lines.length,
      gl = {};
    for (const k in groups) gl[k] = groups[k].p.length;
    (() => {
      const fl = b[0],
        h = fl * 1.15 + 0.4,
        pts = [];
      for (let i = 1; i < b.length; i += 2) pts.push([b[i], b[i + 1]]);
      if (pts.length < 3) return;
      const c = palette[Math.floor(R() * palette.length)],
        W = G('w' + c, facW(c));
      let cx = 0,
        cz = 0;
      pts.forEach((p) => {
        cx += p[0];
        cz += p[1];
      });
      cx /= pts.length;
      cz /= pts.length;
      let u = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          q = pts[(i + 1) % pts.length],
          dx = q[0] - a[0],
          dz = q[1] - a[1],
          L = Math.hypot(dx, dz);
        if (L < 0.05) continue;
        let nx = dz / L,
          nz = -dx / L;
        if (nx * ((a[0] + q[0]) / 2 - cx) + nz * ((a[1] + q[1]) / 2 - cz) < 0) {
          nx = -nx;
          nz = -nz;
        }
        const u0 = u / 2.4,
          u1 = (u + L) / 2.4,
          v1 = h / 1.15,
          gf = 1.5,
          SH = G('shop', shopM());
        u += L;
        {
          let V2 = [
            [a[0], 0, a[1], u0, 0],
            [q[0], 0, q[1], u1, 0],
            [q[0], gf, q[1], u1, 1],
            [a[0], 0, a[1], u0, 0],
            [q[0], gf, q[1], u1, 1],
            [a[0], gf, a[1], u0, 1],
          ];
          if (-dz * nx + dx * nz < 0) V2 = [V2[0], V2[2], V2[1], V2[3], V2[5], V2[4]];
          V2.forEach((v) => {
            SH.p.push(v[0], v[1] + 0, v[2]);
            SH.n.push(nx, 0, nz);
            SH.u.push(v[3], v[4]);
          });
        }
        let V = [
          [a[0], gf, a[1], u0, 0],
          [q[0], gf, q[1], u1, 0],
          [q[0], h, q[1], u1, v1 - 1.3],
          [a[0], gf, a[1], u0, 0],
          [q[0], h, q[1], u1, v1 - 1.3],
          [a[0], h, a[1], u0, v1 - 1.3],
        ];
        if (-dz * nx + dx * nz < 0) V = [V[0], V[2], V[1], V[3], V[5], V[4]];
        V.forEach((v) => {
          W.p.push(v[0], v[1], v[2]);
          W.n.push(nx, 0, nz);
          W.u.push(v[3], v[4]);
        });
        lines.push(a[0], h, a[1], q[0], h, q[1], a[0], 0, a[1], a[0], h, a[1]);
      }
      const rc = S.roof || roofs[Math.floor(R() * roofs.length)],
        RG = G('r' + rc, roofFlat(rc));
      let sg = 0,
        cv = true;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i],
          p1 = pts[(i + 1) % pts.length],
          p2 = pts[(i + 2) % pts.length],
          cr = (p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0]);
        if (Math.abs(cr) < 1e-4) continue;
        if (!sg) sg = Math.sign(cr);
        else if (Math.sign(cr) !== sg) {
          cv = false;
          break;
        }
      }
      let ar = 0;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i],
          p1 = pts[(i + 1) % pts.length];
        ar += p0[0] * p1[1] - p1[0] * p0[1];
      }
      ar = Math.abs(ar / 2);
      const tri3 = (A, B, C) => {
        const ux = B[0] - A[0],
          uy = B[1] - A[1],
          uz = B[2] - A[2],
          vx = C[0] - A[0],
          vy = C[1] - A[1],
          vz = C[2] - A[2];
        let nx2 = uy * vz - uz * vy,
          ny2 = uz * vx - ux * vz,
          nz2 = ux * vy - uy * vx;
        if (ny2 < 0) {
          [B, C] = [C, B];
          nx2 = -nx2;
          ny2 = -ny2;
          nz2 = -nz2;
        }
        const l = Math.hypot(nx2, ny2, nz2) || 1;
        [A, B, C].forEach((P) => {
          RG.p.push(P[0], P[1], P[2]);
          RG.n.push(nx2 / l, ny2 / l, nz2 / l);
          RG.u.push(P[0] / 2 + P[1] / 2, P[2] / 2);
        });
      };
      if (cv && ar < 450 && pts.length <= 12) {
        const mr = pts.reduce((m, p) => m + Math.hypot(p[0] - cx, p[1] - cz), 0) / pts.length,
          k = 1 + 0.35 / mr,
          rh = Math.min(2.4, Math.max(0.7, Math.sqrt(ar) * 0.17)),
          E = pts.map((p) => [cx + (p[0] - cx) * k, h, cz + (p[1] - cz) * k]),
          T = [cx, h + rh, cz];
        for (let i = 0; i < E.length; i++) {
          const A = E[i],
            Bq = E[(i + 1) % E.length];
          tri3(A, Bq, T);
          lines.push(A[0], A[1], A[2], T[0], T[1], T[2]);
          lines.push(A[0], A[1], A[2], Bq[0], Bq[1], Bq[2]);
        }
        const SF = G('soffit', mat('#efe6d6'));
        for (let i = 0; i < E.length; i++) {
          const A = E[i],
            Bq = E[(i + 1) % E.length],
            a0 = pts[i],
            b0 = pts[(i + 1) % pts.length];
          [
            [A[0], h, A[2]],
            [Bq[0], h, Bq[2]],
            [b0[0], h, b0[1]],
            [A[0], h, A[2]],
            [b0[0], h, b0[1]],
            [a0[0], h, a0[1]],
          ].forEach((P) => {
            SF.p.push(P[0], P[1] - 0.06, P[2]);
            SF.n.push(0, -1, 0);
            SF.u.push(0, 0);
          });
        }
      } else {
        const tri = THREE.ShapeUtils.triangulateShape(
          pts.map((p) => new THREE.Vector2(p[0], p[1])),
          [],
        );
        tri.forEach((t) => {
          const [a, b, c] = t.map((i) => pts[i]);
          const cy = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
          (cy < 0 ? [t[0], t[2], t[1]] : t).forEach((i) => {
            RG.p.push(pts[i][0], h + 0.02, pts[i][1]);
            RG.n.push(0, 1, 0);
            RG.u.push(pts[i][0] / 3, pts[i][1] / 3);
          });
        });
        const PW = G('w' + c, facW(c));
        for (let i = 0; i < pts.length; i++) {
          const a2 = pts[i],
            q2 = pts[(i + 1) % pts.length];
          [
            [a2[0], h, a2[1]],
            [q2[0], h, q2[1]],
            [q2[0], h + 0.45, q2[1]],
            [a2[0], h, a2[1]],
            [q2[0], h + 0.45, q2[1]],
            [a2[0], h + 0.45, a2[1]],
          ].forEach((P) => {
            PW.p.push(P[0], P[1], P[2]);
            PW.n.push(0, 0, 1);
            PW.u.push(0, 0.05);
          });
        }
      }
    })();
    if (y0) {
      for (const k in groups) {
        const P = groups[k].p;
        for (let i = (gl[k] || 0) + 1; i < P.length; i += 3) P[i] += y0;
      }
      for (let i = ln0 + 1; i < lines.length; i += 3) lines[i] += y0;
    }
  });
  const g = new THREE.Group();
  for (const k in groups) {
    const o = groups[k],
      geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2));
    const m = new THREE.Mesh(geo, o.m);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const ls = new THREE.LineSegments(lg, OUTM());
  ls.raycast = () => {};
  g.add(ls);
  return g;
}
const KEPT = {};
/** The city around the tower with its traffic. Kept per season, because it takes long to build. */
export const galataReal = () => (KEPT[SEASON] ||= buildGalata(rnd32(1055)));
function buildGalata(R) {
  const st = { movers: [], bystanders: [], waters: [] };
  const g = new THREE.Group(),
    S = SZ(),
    W = SEASON === 'winter';
  const base = pm(new THREE.PlaneGeometry(900, 900), mat(W ? '#eef0ee' : '#efe6d6'), 0, -0.03, 0);
  base.rotation.x = -Math.PI / 2;
  base.castShadow = false;
  g.add(base);
  const sea = pm(
    new THREE.PlaneGeometry(1200, 900),
    matT('wat' + SEASON, { map: waterT(), roughness: 0.35 }),
    0,
    -0.02,
    600,
  );
  sea.rotation.x = -Math.PI / 2;
  sea.castShadow = false;
  g.add(sea);
  st.waters.push(sea.material.map);
  {
    const eg = new THREE.Group(),
      ep = pm(new THREE.PlaneGeometry(700, 700), matT('wat' + SEASON, { map: waterT(), roughness: 0.35 }), 0, 0, 0);
    ep.rotation.x = -Math.PI / 2;
    ep.castShadow = false;
    eg.add(ep);
    eg.rotation.y = 0.611;
    eg.position.set(141 + 0.574 * 350, -0.025, 96 + 0.819 * 350);
    g.add(eg);
  }
  g.add(groundReal(R));
  const pal = [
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
  g.add(cityFromFootprints(GAL.b, pal, R, ['#d98a62', '#d98a62', '#cf7a58', '#d6d0c4']));
  // Galata Bridge, historic peninsula, quays, piers, cruise ship
  const b0 = new THREE.Vector3(7, 0, 157),
    b1 = new THREE.Vector3(-80, 0, 313);
  g.add(galataBridge(st, b0, b1, R));
  g.add(peninsula(st, R), quays(GALG));
  g.add(iskele(44, 160, 0.3), iskele(-112, 296, 0.4), iskele(-40, 302, -0.1));
  {
    const cs = cruiseShip();
    cs.position.set(171, -0.1, 87);
    cs.rotation.y = 2.18;
    cs.scale.setScalar(0.9);
    g.add(cs);
    const gp_ = sAdd(g, new THREE.BoxGeometry(70, 4, 10), '#e9e4d8', 150, 2, 50);
    gp_.rotation.y = 2.18 - Math.PI / 2;
  }
  // people and traffic on the real streets
  const pp = (p) => p.concat(p.slice().reverse().slice(1));
  GAL.p.forEach((p, i) => {
    for (let k = 0; k < (i % 3 ? 1 : 2); k++) {
      const o = makePerson(S.coat[Math.floor(R() * S.coat.length)], R);
      addMover(st, o, pp(p), 0.8 + R() * 0.6, R(), true);
    }
  });
  crowd(st, [loopPts(-7.6, -7.6, 7.6, 7.6)], 14, R);
  const taxi = '#f2c230';
  GAL.c.forEach((p, i) => {
    const o = makeVeh(
      i % 4 === 3 ? 'bus' : i % 2 ? 'taxi' : 'car',
      i % 2 ? taxi : ['#c94f3d', '#efede6', '#3d6fa8', '#2f3a45'][i % 4],
    );
    addMover(st, o, pp(p), 5 + R() * 3, R());
  });
  mergeStatic(g);
  const wakeM = (MT.wake ||= new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  }));
  const vapur = () => {
    const f = makeVeh('ferry'),
      w = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 16), wakeM);
    w.rotation.x = -Math.PI / 2;
    w.position.set(0, -0.12, -12);
    f.add(w);
    f.scale.setScalar(2.2);
    return f;
  };
  [
    [
      [78, 152, 0.05],
      [150, 230, 0.05],
      [245, 330, 0.05],
    ],
    [
      [-230, 176, 0.05],
      [-40, 170, 0.05],
      [140, 190, 0.05],
      [260, 250, 0.05],
    ],
    [
      [-30, 300, 0.05],
      [30, 240, 0.05],
      [120, 200, 0.05],
      [230, 260, 0.05],
    ],
    [
      [60, 158, 0.05],
      [-60, 182, 0.05],
      [-220, 200, 0.05],
    ],
  ].forEach((p, i) => addMover(st, vapur(), pp(p), 5.5 + i * 0.4, R()));
  for (let i = 0; i < 8; i++) {
    const b = makeVeh(
      ['boat', 'tug', 'fish', 'boat', 'fish', 'tug', 'boat', 'fish'][i],
      ['#e9e4d8', '#c94f3d', '#3d6fa8', '#f2c230', '#ffffff', '#2f6e5a', '#c94f3d', '#3d6fa8'][i],
    );
    b.scale.setScalar(1.6);
    const z = 162 + i * 14;
    addMover(
      st,
      b,
      pp([
        [-200, z, 0.05],
        [0, z + (i % 2 ? 8 : -8), 0.05],
        [220, z, 0.05],
      ]),
      2.5 + i * 0.6,
      R(),
    );
  }
  return { ...st, group: g };
}
const smM = {};
export const sMat = (c, o) =>
  smM[c + (o ? JSON.stringify(o) : '')] ||
  (smM[c + (o ? JSON.stringify(o) : '')] = new THREE.MeshStandardMaterial(
    Object.assign({ color: c, roughness: 0.85 }, o || {}),
  ));
const sAdd = (g, geo, c, x, y, z, o) => {
  const m = new THREE.Mesh(geo, sMat(c, o));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
};
const dome = (r) => new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
function minaretR(g, x, y, z, h, c, ld, n) {
  sAdd(g, new THREE.CylinderGeometry(0.5, 0.62, h, 14), c, x, y + h / 2, z);
  for (let i = 1; i <= n; i++)
    sAdd(g, new THREE.CylinderGeometry(0.95, 0.8, 0.35, 14), c, x, y + h * (0.55 + (0.3 * i) / n), z);
  sAdd(g, new THREE.ConeGeometry(0.55, 3.4, 14), ld, x, y + h + 1.7, z);
  sAdd(g, new THREE.CylinderGeometry(0.04, 0.04, 1, 6), '#c9a23a', x, y + h + 3.9, z);
}
function cami(o) {
  const g = new THREE.Group(),
    W = o.w,
    st = o.wall || '#e2dacb',
    ld = o.lead || '#8a949c';
  sAdd(g, new THREE.BoxGeometry(W, W * 0.42, W), st, 0, W * 0.21, 0);
  sAdd(g, new THREE.CylinderGeometry(W * 0.3, W * 0.32, W * 0.12, 28), st, 0, W * 0.48, 0);
  const md = sAdd(g, dome(W * 0.31), ld, 0, W * 0.54, 0);
  if (o.flat) md.scale.y = 0.62;
  sAdd(g, new THREE.CylinderGeometry(0.08, 0.08, 2, 6), '#c9a23a', 0, W * 0.54 + W * 0.31 * (o.flat ? 0.62 : 1) + 1, 0);
  const sides =
    o.semi === 4
      ? [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]
      : o.semi === 2
        ? [
            [0, 1],
            [0, -1],
          ]
        : [];
  sides.forEach(([a, b]) =>
    sAdd(g, dome(W * 0.22), ld, a * W * 0.3, W * 0.42, b * W * 0.3).scale.set(a ? 0.7 : 1, 0.85, b ? 0.7 : 1),
  );
  [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ].forEach(([a, b]) => {
    sAdd(g, new THREE.CylinderGeometry(W * 0.09, W * 0.09, W * 0.06, 14), st, a * W * 0.37, W * 0.45, b * W * 0.37);
    sAdd(g, dome(W * 0.1), ld, a * W * 0.37, W * 0.48, b * W * 0.37);
  });
  if (o.butt)
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([a, b]) =>
      sAdd(
        g,
        new THREE.BoxGeometry(a ? W * 0.12 : W * 0.5, W * 0.36, b ? W * 0.12 : W * 0.5),
        st,
        a * W * 0.53,
        W * 0.18,
        b * W * 0.53,
      ),
    );
  if (o.court) {
    const C = W * 0.95;
    sAdd(g, new THREE.BoxGeometry(W, W * 0.2, C), st, 0, W * 0.1, -(W / 2 + C / 2));
    for (let i = 0; i < 5; i++)
      for (const [ax, az] of [
        [i / 4 - 0.5, 0],
        [i / 4 - 0.5, 1],
      ])
        sAdd(g, dome(W * 0.06), ld, ax * W * 0.9, W * 0.2, -(W / 2 + C * (0.08 + az * 0.84)));
  }
  const mH = o.mh || W * 1.05,
    cz = o.court ? -(W / 2 + W * 0.95) : 0;
  const MP =
    o.min === 6
      ? [
          [0.62, 0.62],
          [-0.62, 0.62],
          [0.62, -0.62],
          [-0.62, -0.62],
          [0.62, cz / W - 0.05],
          [-0.62, cz / W - 0.05],
        ]
      : o.min === 4
        ? o.court
          ? [
              [0.6, 0.55],
              [-0.6, 0.55],
              [0.6, cz / W],
              [-0.6, cz / W],
            ]
          : [
              [0.62, 0.62],
              [-0.62, 0.62],
              [0.62, -0.62],
              [-0.62, -0.62],
            ]
        : [
            [0.62, -0.55],
            [-0.62, -0.55],
          ];
  MP.forEach(([a, b], i) =>
    minaretR(
      g,
      a * W,
      0,
      b * W,
      mH * (o.min === 4 && o.court && i > 1 ? 0.85 : 1),
      st,
      ld,
      o.min === 6 || i < 2 ? 3 : 2,
    ),
  );
  g.position.set(o.x, o.y, o.z);
  g.rotation.y = o.rot || 0;
  return g;
}
function spiceBazaar(x, y, z, rot) {
  const g = new THREE.Group(),
    c = '#cfa98a';
  sAdd(g, new THREE.BoxGeometry(6, 4.2, 40), c, 0, 2.1, 0);
  sAdd(g, new THREE.BoxGeometry(22, 4.2, 6), c, -8, 2.1, 17);
  for (let i = 0; i < 13; i++) sAdd(g, dome(1.6), '#8a949c', 0, 4.2, -18 + i * 3);
  for (let i = 0; i < 6; i++) sAdd(g, dome(1.6), '#8a949c', -4 - i * 3, 4.2, 17);
  g.position.set(x, y, z);
  g.rotation.y = rot;
  return g;
}
function topkapi(x, y, z) {
  const g = new THREE.Group(),
    c = '#d8cdb6';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    sAdd(g, new THREE.BoxGeometry(14, 4, 1.4), c, Math.cos(a) * 26, 2, Math.sin(a) * 26).rotation.y = -a + Math.PI / 2;
    sAdd(g, new THREE.CylinderGeometry(1.6, 1.8, 6, 10), c, Math.cos(a + 0.22) * 26.5, 3, Math.sin(a + 0.22) * 26.5);
  }
  sAdd(g, new THREE.BoxGeometry(18, 5, 10), '#e6dcc6', 0, 2.5, 0);
  sAdd(g, new THREE.CylinderGeometry(1.8, 2, 14, 10), '#e6dcc6', 6, 7, -2);
  sAdd(g, new THREE.ConeGeometry(2.4, 5, 10), '#7f8b95', 6, 16.5, -2);
  for (let i = 0; i < 8; i++) sAdd(g, new THREE.CylinderGeometry(0.5, 0.6, 3, 8), '#e6dcc6', -8 + i * 2.2, 6.5, 6);
  g.position.set(x, y, z);
  return g;
}
// peninsula terrain
const zS = (x) => (x < 180 ? 300 + 5 * Math.sin(x / 37) : 300 + (x - 180) * 1.3);
const PH_ = (x, z) => {
  const d = z - zS(x);
  if (d < 0) return -1;
  const k = Math.min(1, d / 55);
  return k * k * (3 - 2 * k) * (17 + 5 * Math.sin(x / 53) + 4 * Math.cos(z / 41)) + 0.15;
};
function peninsula(st, R) {
  const g = new THREE.Group(),
    Wn = SEASON === 'winter';
  const geo = new THREE.PlaneGeometry(820, 520, 110, 70);
  geo.rotateX(-Math.PI / 2);
  geo.translate(-20, 0, 555);
  const p = geo.attributes.position,
    col = [];
  const cA = new THREE.Color(Wn ? '#eef1f2' : '#d9cfba'),
    cB = new THREE.Color(Wn ? '#e3e8ea' : '#a9b98a'),
    tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      h = PH_(x, z);
    p.setY(i, h < 0 ? -1.2 : h);
    tmp.copy(cA).lerp(cB, ((Math.sin(x / 23) * Math.cos(z / 19) + 1) / 2) * 0.45);
    col.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const t = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  t.receiveShadow = true;
  g.add(t);
  // quay along the shore
  const q = [];
  for (let x = -420; x < 330; x += 6) {
    const a = [x, zS(x)],
      b = [x + 6, zS(x + 6)];
    q.push(a, b);
  }
  const qv = [];
  for (let i = 0; i < q.length; i += 2) {
    const [a, b] = [q[i], q[i + 1]];
    qv.push(a[0], -0.8, a[1], b[0], -0.8, b[1], b[0], 0.35, b[1], a[0], -0.8, a[1], b[0], 0.35, b[1], a[0], 0.35, a[1]);
  }
  const qg = new THREE.BufferGeometry();
  qg.setAttribute('position', new THREE.Float32BufferAttribute(qv, 3));
  qg.computeVertexNormals();
  g.add(new THREE.Mesh(qg, sMat('#a8a196', { side: THREE.DoubleSide })));
  const fv = [];
  for (let i = 0; i < q.length; i += 2) {
    const [a, b] = [q[i], q[i + 1]];
    fv.push(
      a[0],
      0.02,
      a[1] - 0.2,
      b[0],
      0.02,
      b[1] - 0.2,
      b[0],
      0.02,
      b[1] - 1.6,
      a[0],
      0.02,
      a[1] - 0.2,
      b[0],
      0.02,
      b[1] - 1.6,
      a[0],
      0.02,
      a[1] - 1.6,
    );
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(fv, 3));
  g.add(
    new THREE.Mesh(
      fg,
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  // dense historic fabric on the hills
  const bt = new Batch(),
    far = ['#e8d6b0', '#f2e2c4', '#e9b8a0', '#d7b98f', '#efe6d6', '#c9b8a6', '#e2c4b0', '#d98b6f'];
  const keep = [
    [-86, 322, 22],
    [-285, 353, 34],
    [-95, 330, 26],
    [168, 632, 34],
    [74, 748, 40],
    [273, 524, 32],
  ];
  for (let i = 0; i < 1400; i++) {
    const x = -400 + R() * 720,
      z = 308 + R() * 480,
      h = PH_(x, z);
    if (h < 0.3) continue;
    if (keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue;
    const w = 3 + R() * 4,
      d = 3 + R() * 4,
      fl = 2 + Math.floor(R() * 4);
    bt.add('b', geoBox(), 'F' + far[i % 8] + fl, facM(far[i % 8], fl), x, h - 1.5, z, w, fl * 1.15 + 0.5 + 1.5, d);
    bt.add(
      'h',
      geoHip(),
      'R' + (SZ().roof || '#c4704e'),
      roofM('#c4704e'),
      x,
      h + fl * 1.15 + 0.5,
      z,
      w + 0.35,
      1 + Math.min(w, d) * 0.12,
      d + 0.35,
    );
  }
  let off = 0;
  const tb2 = {
    add: (...a) => {
      a[5] += off;
      bt.add(...a);
    },
  };
  for (let i = 0; i < 220; i++) {
    const x = -400 + R() * 720,
      z = 310 + R() * 480,
      h = PH_(x, z);
    if (h < 0.3) continue;
    off = h;
    treeB(tb2, x, z, 1 + R() * 0.4, R, R() < 0.4 ? 'cypress' : 'broad');
  }
  g.add(bt.build());
  g.add(cami({ x: -86, y: PH_(-86, 322), z: 322, w: 15, semi: 4, min: 2, court: true, rot: 2.6 }));
  g.add(spiceBazaar(-104, PH_(-104, 318) + 0.1, 318, 2.6));
  g.add(cami({ x: -285, y: PH_(-285, 353), z: 353, w: 20, semi: 2, min: 4, court: true, rot: 2.75, mh: 24 }));
  g.add(
    cami({
      x: 168,
      y: PH_(168, 632),
      z: 632,
      w: 24,
      flat: true,
      butt: true,
      min: 4,
      wall: '#d9a08a',
      lead: '#7f8b95',
      rot: 2.4,
      mh: 22,
    }),
  );
  g.add(cami({ x: 74, y: PH_(74, 748), z: 748, w: 22, semi: 4, min: 6, court: true, rot: 2.5, mh: 24 }));
  g.add(topkapi(273, PH_(273, 524), 524));
  return g;
}
function galataBridge(st, b0, b1, R) {
  const g = new THREE.Group(),
    d = b1.clone().sub(b0),
    L = d.length(),
    u = d.clone().normalize(),
    n = new THREE.Vector3(u.z, 0, -u.x),
    W = 14;
  const loc = new THREE.Group();
  g.add(loc);
  for (let s = 10; s < L - 6; s += 17) sAdd(loc, new THREE.BoxGeometry(12, 4, 3.2), '#8e928f', 0, -1.5, s - L / 2);
  const arches = (MT.arches ||= (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#e9e1d0';
    x.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 4; i++) {
      x.fillStyle = '#3b4652';
      x.beginPath();
      x.moveTo(6 + i * 32, 64);
      x.lineTo(6 + i * 32, 28);
      x.arc(18 + i * 32, 28, 12, Math.PI, 0);
      x.lineTo(30 + i * 32, 64);
      x.fill();
      x.fillStyle = '#f3c96a';
      x.fillRect(9 + i * 32, 50, 18, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(L / 8, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  })());
  [-1, 1].forEach((sd) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.8, L - 4), arches);
    sh.position.set(sd * (W / 2 - 0.4), 1.5, 0);
    sh.castShadow = sh.receiveShadow = true;
    loc.add(sh);
    sAdd(loc, new THREE.BoxGeometry(3.4, 0.25, L - 4), '#cfc8ba', sd * (W / 2 - 1.8), 0.15, 0);
  });
  sAdd(loc, new THREE.BoxGeometry(W, 0.8, L), '#9da19f', 0, 3.3, 0);
  sAdd(loc, new THREE.BoxGeometry(W - 4.6, 0.06, L), '#5f6268', 0, 3.73, 0);
  [-1, 1].forEach((sd) => {
    sAdd(loc, new THREE.BoxGeometry(2.2, 0.12, L), '#d4cdbf', sd * (W / 2 - 1.1), 3.78, 0);
    sAdd(loc, new THREE.BoxGeometry(0.08, 0.9, L), '#4a5058', sd * (W / 2 - 0.05), 4.25, 0);
    sAdd(loc, new THREE.BoxGeometry(0.1, 0.1, L), '#4a5058', sd * (W / 2 - 0.05), 4.7, 0);
    for (let s = -L / 2 + 6; s < L / 2; s += 13) {
      sAdd(loc, new THREE.CylinderGeometry(0.07, 0.09, 4, 8), '#4a5058', sd * (W / 2 - 0.4), 5.7, s);
      sAdd(loc, new THREE.SphereGeometry(0.25, 10, 8), '#f3ecd0', sd * (W / 2 - 0.4), 7.8, s);
    }
  });
  [-0.7, 0.7].forEach((o) => sAdd(loc, new THREE.BoxGeometry(0.12, 0.08, L), '#aeb3b8', o, 3.8, 0));
  [-2.1, 2.1].forEach((o) => {
    for (let s = -L / 2; s < L / 2; s += 5) sAdd(loc, new THREE.BoxGeometry(0.12, 0.02, 2.4), '#f2efe6', o, 3.77, s);
  });
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([a, b]) => {
    sAdd(loc, new THREE.BoxGeometry(1.4, 6, 1.4), '#5a6470', a * (W / 2 + 0.2), 6.5, b * 7);
    sAdd(loc, new THREE.ConeGeometry(1.1, 1.6, 4), '#5a6470', a * (W / 2 + 0.2), 10.3, b * 7).rotation.y = Math.PI / 4;
  });
  sAdd(loc, new THREE.BoxGeometry(W + 1, 0.6, 0.6), '#5a6470', 0, 9.3, -7);
  sAdd(loc, new THREE.BoxGeometry(W + 1, 0.6, 0.6), '#5a6470', 0, 9.3, 7);
  g.position.copy(b0).addScaledVector(d, 0.5);
  g.rotation.y = Math.atan2(u.x, u.z);
  const P = (off, y, s0, s1) => [
    [b0.x + n.x * off + u.x * s0, b0.z + n.z * off + u.z * s0, y],
    [b0.x + n.x * off + u.x * s1, b0.z + n.z * off + u.z * s1, y],
  ];
  const S = SZ();
  for (let i = 0; i < 8; i++) {
    const dd = i % 2 ? 1 : -1,
      o = makeVeh(i % 3 ? 'car' : 'taxi', i % 3 ? ['#efede6', '#c94f3d', '#3d6fa8', '#2f3a45'][i % 4] : '#f2c230');
    addMover(st, o, P(dd * (i % 4 < 2 ? 2.9 : 4.6) * -1, 3.76, 0, L), dd * 7, R());
  }
  const tram = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const seg = grp();
    sAdd(seg, new THREE.BoxGeometry(2.5, 2.7, 8.6), '#f3f1ea', 0, 1.5, 0);
    sAdd(seg, new THREE.BoxGeometry(2.52, 0.9, 8.62), '#27313b', 0, 2, 0);
    sAdd(seg, new THREE.BoxGeometry(2.53, 0.35, 8.63), '#c8102e', 0, 0.6, 0);
    seg.position.z = (k - 1) * 9;
    tram.add(seg);
  }
  addMover(st, tram, P(0, 3.78, 0, L).concat(P(0, 3.78, L, 0).slice(1)), 6, 0.3);
  for (let i = 0; i < 12; i++) {
    const dd = i % 2 ? 1 : -1,
      o = makePerson(S.coat[Math.floor(R() * S.coat.length)], R);
    addMover(
      st,
      o,
      P(dd * (W / 2 - 1.1), 3.84, 0, L).concat(P(dd * (W / 2 - 1.1), 3.84, L, 0).slice(1)),
      0.9 + R() * 0.4,
      R(),
      true,
    );
  }
  for (let i = 0; i < 22; i++) {
    const dd = i % 2 ? 1 : -1,
      s = 8 + R() * (L - 16),
      f = makePerson(S.coat[Math.floor(R() * S.coat.length)], R),
      [a] = P(dd * (W / 2 - 0.6), 3.84, s, s);
    f.position.set(a[0], 3.84, a[1]);
    f.rotation.y = Math.atan2(n.x * dd, n.z * dd);
    const rod = new THREE.Mesh(gC('rod', () => new THREE.CylinderGeometry(0.015, 0.02, 3.2, 5)), sMat('#3a3a36'));
    rod.position.set(0, 1.6, 1.2);
    rod.rotation.x = 1.05;
    f.add(rod);
    st.bystanders.push(f);
  }
  return g;
}
function cruiseShip() {
  const g = new THREE.Group();
  g.add(vm(hull(hullPts(96, 13, 1), 3, -2.6), '#1f2a3a', { roughness: 0.6 }));
  g.add(vm(hull(hullPts(96, 13, 1), 4.5, 0.4), '#f6f5f1', { roughness: 0.5 }));
  for (let k = 0; k < 6; k++) {
    g.add(vm(hull(hullPts(78 - k * 4, 12.2, 1), 1.5, 4.9 + k * 1.5), '#f6f5f1', { roughness: 0.5 }));
    g.add(
      vm(hull(hullPts(78.2 - k * 4, 12.25, 1), 0.45, 5.5 + k * 1.5), '#2c3a4b', { roughness: 0.2, metalness: 0.3 }),
    );
  }
  const fu = vm(new THREE.CylinderGeometry(2.2, 2.6, 6, 20), '#f6f5f1');
  fu.position.set(0, 16, -26);
  fu.scale.z = 1.6;
  g.add(fu);
  const ft = vm(new THREE.CylinderGeometry(2.25, 2.25, 1.4, 20), '#c8102e');
  ft.position.set(0, 18.3, -26);
  ft.scale.z = 1.6;
  g.add(ft);
  [-1, 1].forEach((sd) => {
    for (let i = 0; i < 9; i++) {
      const lb = vm(new THREE.CylinderGeometry(0.6, 0.6, 3.2, 10), '#e8742e');
      lb.rotation.x = Math.PI / 2;
      lb.position.set(sd * 6.2, 6.6, -26 + i * 6);
      g.add(lb);
    }
  });
  const br = vm(new THREE.BoxGeometry(12.6, 1.6, 3), '#f6f5f1');
  br.position.set(0, 14.6, 22);
  g.add(br);
  const bw = vm(new THREE.BoxGeometry(12.7, 0.6, 3.05), '#2c3a4b', { roughness: 0.2 });
  bw.position.set(0, 14.9, 22);
  g.add(bw);
  return g;
}
function iskele(x, z, rot) {
  const g = new THREE.Group();
  sAdd(g, new THREE.BoxGeometry(18, 0.6, 8), '#8e928f', 0, 0.1, 0);
  sAdd(g, new THREE.BoxGeometry(16, 3.6, 6), '#f1ece0', 0, 2.2, 0);
  sAdd(g, new THREE.BoxGeometry(16.1, 0.9, 6.1), '#2c3a4b', 0, 2.6, 0, { roughness: 0.2 });
  const rf = sAdd(g, new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4), '#7f8b95', 0, 4.8, 0);
  rf.scale.set(16.6, 1.8, 6.6);
  sAdd(g, new THREE.CylinderGeometry(0.6, 0.8, 3, 8), '#f1ece0', 0, 7, 0);
  sAdd(g, new THREE.ConeGeometry(0.9, 1.6, 8), '#7f8b95', 0, 9.3, 0);
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  return g;
}
function quays(G) {
  const v = [],
    lo = GAL.org,
    hi = [GAL.org[0] + GAL.size, GAL.org[1] + GAL.size],
    ed = (p) =>
      Math.abs(p[0] - lo[0]) < 1 ||
      Math.abs(p[0] - hi[0]) < 1 ||
      Math.abs(p[1] - lo[1]) < 1 ||
      Math.abs(p[1] - hi[1]) < 1;
  G.water.forEach((sh) =>
    sh.forEach((r) => {
      for (let i = 0; i < r.length; i += 2) {
        const j = (i + 2) % r.length,
          a = [r[i], r[i + 1]],
          b = [r[j], r[j + 1]];
        if (ed(a) && ed(b)) continue;
        v.push(a[0], -0.8, a[1], b[0], -0.8, b[1], b[0], 0.3, b[1], a[0], -0.8, a[1], b[0], 0.3, b[1], a[0], 0.3, a[1]);
      }
    }),
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, sMat('#a8a196', { side: THREE.DoubleSide }));
}
