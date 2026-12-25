/** Animations that lay blocks and fly pieces into place. */
import * as THREE from 'three';
import { discard } from './kit.js';
import { ease, tw } from './tween.js';

export const bodyMeshes = (g) => {
  const ms = [];
  g.updateMatrixWorld(true);
  g.traverse((m) => {
    if (m.isMesh) {
      const b = new THREE.Box3().setFromObject(m),
        s = b.getSize(new THREE.Vector3());
      ms.push({ m, b, v: s.x * s.y * s.z });
    }
  });
  const mx = Math.max(...ms.map((o) => o.v));
  return ms.filter((o) => o.v >= mx * 0.25);
};
export const isIron = (ms) =>
  ms.some(({ m }) => {
    let o = m,
      a = 0;
    while (o && !o.userData.site) {
      a += Math.abs(o.rotation.x) + Math.abs(o.rotation.y) + Math.abs(o.rotation.z);
      o = o.parent;
    }
    return a > 0.05 || (m.geometry.parameters && m.geometry.parameters.radialSegments === 4);
  });
function blockSlots(ms, y0, y1, bl) {
  const S = [],
    ch = 0.42;
  ms.forEach(({ m, b }) => {
    const cy = m.geometry.type.startsWith('Cylinder'),
      cx = (b.min.x + b.max.x) / 2,
      cz = (b.min.z + b.max.z) / 2,
      ya = Math.max(y0, b.min.y),
      yb = Math.min(y1, b.max.y);
    if (yb - ya < 0.05) return;
    const nc = Math.max(1, Math.round((yb - ya) / ch)),
      h = (yb - ya) / nc;
    for (let c = 0; c < nc; c++) {
      const y = ya + h * (c + 0.5);
      if (cy) {
        const r = (b.max.x - b.min.x) / 2 + 0.02,
          n = Math.max(8, Math.round((2 * Math.PI * r) / bl));
        for (let i = 0; i < n; i++) {
          const a = ((i + (c % 2) * 0.5) / n) * Math.PI * 2;
          S.push({
            x: cx + Math.cos(a) * r,
            y,
            z: cz + Math.sin(a) * r,
            ry: Math.atan2(-Math.cos(a), -Math.sin(a)),
            w: ((2 * Math.PI * r) / n) * 0.95,
            h: h * 0.9,
            d: 0.42,
            o: c * 1000 + i,
          });
        }
      } else {
        const w = b.max.x - b.min.x,
          d = b.max.z - b.min.z,
          side = (len, fn) => {
            const n = Math.max(2, Math.round(len / bl));
            for (let i = 0; i < n; i++) fn((i + 0.5) / n, len / n, i);
          };
        side(w, (f, L, i) => {
          S.push(
            { x: b.min.x + f * w, y, z: b.max.z - 0.21, ry: 0, w: L * 0.95, h: h * 0.9, d: 0.42, o: c * 1000 + i },
            {
              x: b.max.x - f * w,
              y,
              z: b.min.z + 0.21,
              ry: 0,
              w: L * 0.95,
              h: h * 0.9,
              d: 0.42,
              o: c * 1000 + 500 + i,
            },
          );
        });
        side(d, (f, L, i) => {
          S.push(
            {
              x: b.max.x - 0.21,
              y,
              z: b.min.z + f * d,
              ry: Math.PI / 2,
              w: L * 0.95,
              h: h * 0.9,
              d: 0.42,
              o: c * 1000 + 250 + i,
            },
            {
              x: b.min.x + 0.21,
              y,
              z: b.max.z - f * d,
              ry: Math.PI / 2,
              w: L * 0.95,
              h: h * 0.9,
              d: 0.42,
              o: c * 1000 + 750 + i,
            },
          );
        });
      }
    }
  });
  return S.sort((a, b) => a.o - b.o);
}
/** Uses larger blocks when there are too many. Every body needs a few, so some jobs never get below the limit. */
export function blocksFor(ms, y0, y1) {
  let bl = 1.1,
    S = blockSlots(ms, y0, y1, bl);
  for (let tries = 0; S.length > 230 && tries < 12; tries++) {
    bl *= 1.35;
    S = blockSlots(ms, y0, y1, bl);
  }
  return S;
}
export async function layBlocks(st, ms, y0, y1, ws, D) {
  const S = blocksFor(ms, y0, y1);
  if (!S.length) return;
  const mm = ms[0].m.material,
    base = mm.userData.real ? new THREE.Color('#ffffff') : mm.color.clone(),
    n = S.length,
    im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      mm.userData.real ? mm : new THREE.MeshStandardMaterial({ roughness: 0.95 }),
      n,
    );
  // The blocks move every frame, so a culling sphere cached from the first one would hide them.
  im.frustumCulled = false;
  im.castShadow = true;
  im.receiveShadow = true;
  const col = new THREE.Color();
  S.forEach((s, i) => {
    col.copy(base).offsetHSL(0, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.08);
    im.setColorAt(i, col);
  });
  const m4 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    p = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    Y = new THREE.Vector3(0, 1, 0),
    zero = new THREE.Vector3(0, 0, 0);
  const src = S.map((s) => {
    let best = null,
      bd = 1e9;
    ws.forEach((w) => {
      const d = Math.hypot(w.position.x - s.x, w.position.z - s.z);
      if (d < bd) {
        bd = d;
        best = w;
      }
    });
    return best ? [best.position.x, best.position.y + 1.05, best.position.z] : [s.x + 2, s.y, s.z + 2];
  });
  st.fx.add(im);
  await tw(D, (t) => {
    for (let i = 0; i < n; i++) {
      const s = S[i],
        t0 = (i / n) * 0.86,
        u = Math.min(1, Math.max(0, (t - t0) / 0.14));
      if (u <= 0) {
        m4.compose(p.set(0, -50, 0), q.identity(), zero);
        im.setMatrixAt(i, m4);
        continue;
      }
      const e = ease(u),
        [sx, sy, sz] = src[i];
      p.set(sx + (s.x - sx) * e, sy + (s.y - sy) * e + Math.sin(Math.PI * u) * 0.9, sz + (s.z - sz) * e);
      q.setFromAxisAngle(Y, s.ry * e + (1 - e) * 0.6);
      sc.set(s.w, s.h, s.d);
      m4.compose(p, q, sc);
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  discard(im);
  if (im.material !== mm) im.material.dispose();
}
function clipY(poly, lo, hi) {
  const cut = (P, keep, yv) => {
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        ka = keep(a.y),
        kb = keep(b.y);
      if (ka) out.push(a);
      if (ka !== kb) {
        const t = (yv - a.y) / (b.y - a.y);
        out.push(a.clone().lerp(b, t));
      }
    }
    return out;
  };
  const P = cut(poly, (y) => y >= lo, lo);
  if (P.length < 3) return [];
  return cut(P, (y) => y <= hi, hi);
}
export function slabPieces(g, yA, yB, maxN) {
  g.updateMatrixWorld(true);
  let secN = 16,
    lh = 0.7,
    arr = [];
  for (let it = 0; it < 6; it++) {
    const layers = Math.max(1, Math.round((yB - yA) / lh)),
      h = (yB - yA) / layers,
      bk = new Map();
    g.traverse((m) => {
      if (!m.isMesh) return;
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
        pos = geo.attributes.position,
        mw = m.matrixWorld,
        bb = new THREE.Box3().setFromObject(m),
        cx = (bb.min.x + bb.max.x) / 2,
        cz = (bb.min.z + bb.max.z) / 2;
      if (bb.max.y < yA - 1e-3 || bb.min.y > yB + 1e-3) return;
      for (let t = 0; t + 2 < pos.count; t += 3) {
        const tri = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(pos, t + j).applyMatrix4(mw));
        for (let L = 0; L < layers; L++) {
          const lo = yA + L * h,
            hi = lo + h,
            poly = clipY(tri, lo, hi);
          if (poly.length < 3) continue;
          const c = poly.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / poly.length),
            sec = Math.min(secN - 1, Math.floor(((Math.atan2(c.z - cz, c.x - cx) + Math.PI) / (2 * Math.PI)) * secN)),
            key = m.uuid + '|' + L + '|' + sec;
          let b = bk.get(key);
          if (!b) {
            b = { mat: m.material, v: [], L, sec };
            bk.set(key, b);
          }
          for (let i = 1; i < poly.length - 1; i++) b.v.push(poly[0], poly[i], poly[i + 1]);
        }
      }
    });
    arr = [...bk.values()];
    if (arr.length <= maxN) break;
    secN = Math.max(2, secN >> 1);
    lh *= 1.5;
  }
  return arr
    .sort((a, b) => a.L - b.L || a.sec - b.sec)
    .map((b) => {
      const c = b.v.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / b.v.length),
        f = new Float32Array(b.v.length * 3);
      b.v.forEach((p, i) => {
        f[i * 3] = p.x - c.x;
        f[i * 3 + 1] = p.y - c.y;
        f[i * 3 + 2] = p.z - c.z;
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(f, 3));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, b.mat);
      m.castShadow = true;
      m.userData.to = c;
      return m;
    });
}
export function lineSlabPieces(g) {
  g.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(g),
    yA = bb.min.y,
    yB = bb.max.y,
    cx = (bb.min.x + bb.max.x) / 2,
    cz = (bb.min.z + bb.max.z) / 2,
    layers = Math.max(2, Math.round((yB - yA) / 1.2)),
    h = (yB - yA) / layers,
    bk = new Map();
  let mat = null;
  g.traverse((l) => {
    if (!l.isLineSegments) return;
    mat = l.material;
    const pos = l.geometry.attributes.position,
      mw = l.matrixWorld;
    for (let i = 0; i + 1 < pos.count; i += 2) {
      const a = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mw),
        b = new THREE.Vector3().fromBufferAttribute(pos, i + 1).applyMatrix4(mw),
        c = a.clone().add(b).multiplyScalar(0.5),
        L = Math.min(layers - 1, Math.floor((c.y - yA) / h)),
        sec = Math.min(7, Math.floor(((Math.atan2(c.z - cz, c.x - cx) + Math.PI) / (2 * Math.PI)) * 8)),
        k = L * 8 + sec;
      let q = bk.get(k);
      if (!q) {
        q = { v: [], k };
        bk.set(k, q);
      }
      q.v.push(a, b);
    }
  });
  return [...bk.values()]
    .sort((a, b) => a.k - b.k)
    .map((q) => {
      const c = q.v.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / q.v.length),
        f = new Float32Array(q.v.length * 3);
      q.v.forEach((p, i) => {
        f[i * 3] = p.x - c.x;
        f[i * 3 + 1] = p.y - c.y;
        f[i * 3 + 2] = p.z - c.z;
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(f, 3));
      const m = new THREE.LineSegments(geo, mat);
      m.userData.to = c;
      return m;
    });
}
export async function flyPieces(st, pcs, src, D, fn) {
  if (!pcs.length) {
    await tw(D, (t) => fn && fn(t));
    return;
  }
  const n = pcs.length,
    from = pcs.map((p) => src(p.userData.to)),
    spin = pcs.map(
      () => new THREE.Euler((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4),
    );
  pcs.forEach((p) => {
    p.visible = false;
    st.fx.add(p);
  });
  await tw(D, (t) => {
    for (let i = 0; i < n; i++) {
      const p = pcs[i],
        t0 = (i / n) * 0.86,
        u = Math.min(1, Math.max(0, (t - t0) / 0.14));
      p.visible = u > 0;
      if (u <= 0) continue;
      const e = ease(u),
        a = from[i],
        b = p.userData.to;
      p.position.set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + Math.sin(Math.PI * u) * 1.1, a.z + (b.z - a.z) * e);
      p.rotation.set(spin[i].x * (1 - e), spin[i].y * (1 - e), spin[i].z * (1 - e));
    }
    fn && fn(t);
  });
  pcs.forEach(discard);
}
export const nearestHand = (ws) => (v) => {
  let best = null,
    bd = 1e9;
  ws.forEach((w) => {
    const d = Math.hypot(w.position.x - v.x, w.position.z - v.z);
    if (d < bd) {
      bd = d;
      best = w;
    }
  });
  return best
    ? new THREE.Vector3(best.position.x, best.position.y + 1.05, best.position.z)
    : v.clone().add(new THREE.Vector3(2, 0, 2));
};
export function frameOn(st, bb, y0, y1) {
  const c = new THREE.Vector3((bb.min.x + bb.max.x) / 2, (y0 + y1) / 2, (bb.min.z + bb.max.z) / 2),
    hw = (Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2) * 1.25 + 1.5,
    hh = Math.max(1.5, (y1 - y0) / 2) * 1.6 + 1,
    a = st.cam.aspect,
    v = (st.cam.fov * Math.PI) / 360,
    hz = Math.atan(Math.tan(v) * a),
    need = Math.max(hw / Math.tan(hz), hh / Math.tan(v)) + hw;
  st.goalT.copy(c);
  st.goalD = need / Math.max(1, 0.8 / a);
}
