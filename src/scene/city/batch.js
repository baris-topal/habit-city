/** Instanced houses, trees and simple shapes. */
import * as THREE from 'three';
import { LOW } from './device.js';
import { mat } from './kit.js';
import { MT, SEASON, SZ, facT, matT, roofT } from './materials.js';

const GEO = {};
export const geoBox = () => GEO.b || (GEO.b = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
export const geoHip = () =>
  GEO.h || (GEO.h = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0));
const geoIco = () => GEO.i || (GEO.i = new THREE.SphereGeometry(1, ...(LOW ? [8, 6] : [12, 9])));
const LMt = {};
const matL = (c) => LMt[c] || (LMt[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
const geoCone = () => GEO.c || (GEO.c = new THREE.ConeGeometry(1, 1, 8).translate(0, 0.5, 0));
export const geoCyl = () => GEO.y || (GEO.y = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0));
export const geoHemi = () => GEO.e || (GEO.e = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2));
export const OUTM = () =>
  MT._out || (MT._out = new THREE.LineBasicMaterial({ color: '#5b4a3e', transparent: true, opacity: 0.22 }));
export class Batch {
  constructor() {
    this.b = {};
    this.ol = [];
  }
  outline(x, y, z, w, h, d, hip, ry = 0) {
    this.ol.push([x, y, z, w, h, d, hip, ry]);
  }
  add(gk, geo, mk, m, x, y, z, sx, sy, sz, ry = 0) {
    const k = gk + '|' + mk;
    (this.b[k] || (this.b[k] = { geo, m, l: [] })).l.push([x, y, z, sx, sy, sz, ry]);
  }
  build() {
    const g = new THREE.Group(),
      m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      p = new THREE.Vector3(),
      s = new THREE.Vector3(),
      Y = new THREE.Vector3(0, 1, 0);
    for (const k in this.b) {
      const { geo, m, l } = this.b[k];
      const im = new THREE.InstancedMesh(geo, m, l.length);
      l.forEach((a, i) => {
        p.set(a[0], a[1], a[2]);
        s.set(a[3], a[4], a[5]);
        q.setFromAxisAngle(Y, a[6]);
        m4.compose(p, q, s);
        im.setMatrixAt(i, m4);
      });
      im.castShadow = true;
      im.receiveShadow = true;
      g.add(im);
    }
    if (this.ol.length) {
      const v = [];
      this.ol.forEach(([x, y, z, w, h, d, hip]) => {
        const X = [x - w / 2, x + w / 2],
          Z = [z - d / 2, z + d / 2],
          Y2 = [y, y + h],
          c = [];
        for (const a of X) for (const b of Z) c.push([a, b]);
        const E = (p, q) => v.push(...p, ...q);
        [
          [0, 1],
          [1, 3],
          [3, 2],
          [2, 0],
        ].forEach(([i, j]) => {
          E([c[i][0], Y2[0], c[i][1]], [c[j][0], Y2[0], c[j][1]]);
          E([c[i][0], Y2[1], c[i][1]], [c[j][0], Y2[1], c[j][1]]);
        });
        c.forEach((p) => E([p[0], Y2[0], p[1]], [p[0], Y2[1], p[1]]));
        if (hip) {
          const t = [x, y + h + hip, z];
          c.forEach((p) => E([p[0], y + h, p[1]], t));
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.add(new THREE.LineSegments(geo, OUTM()));
    }
    return g;
  }
}
export const facM = (c, fl, glass) => {
  const k = 'F' + c + fl + (glass || '');
  if (MT[k]) return MT[k];
  const t = facT(c, glass).clone();
  t.needsUpdate = true;
  t.repeat.set(3, fl);
  return (MT[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
};
export const roofM = (c) => {
  const rc = SZ().roof || c;
  return matT('R' + rc, { map: roofT(rc) });
};
export function treeB(bt, x, z, s, R, type) {
  const S = SZ(),
    tr = mat('#6b4f36');
  if (type === 'palm') {
    bt.add('y', geoCyl(), 'tr', tr, x, 0, z, 0.13 * s, 3.6 * s, 0.13 * s);
    const lc = S.leaf ? '#5f9a45' : '#7d8a5a';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bt.add(
        'b',
        geoBox(),
        'lf' + lc,
        mat(lc),
        x + Math.cos(a) * 0.8 * s,
        3.45 * s,
        z + Math.sin(a) * 0.8 * s,
        1.7 * s,
        0.06,
        0.4 * s,
        -a,
      );
    }
    return;
  }
  if (type === 'conifer' || type === 'cypress') {
    const cy = type === 'cypress';
    bt.add('y', geoCyl(), 'tr', tr, x, 0, z, 0.12 * s, 0.7 * s, 0.12 * s);
    const cc = cy ? '#3f6a3a' : '#40703b';
    if (cy) {
      bt.add('c', geoCone(), 'cn' + cc, mat(cc), x, 0.5 * s, z, 0.6 * s, 3.6 * s, 0.6 * s);
      if (SEASON === 'winter') bt.add('c', geoCone(), 'snow', mat('#f3f6f8'), x, 2.9 * s, z, 0.3 * s, 1.3 * s, 0.3 * s);
    } else {
      [
        [1.5, 2.4, 0.6],
        [1.15, 2, 1.7],
        [0.75, 1.6, 2.8],
      ].forEach(([r, h, y]) => {
        bt.add('c', geoCone(), 'cn' + cc, mat(cc), x, y * s, z, r * s, h * s, r * s);
        if (SEASON === 'winter')
          bt.add(
            'c',
            geoCone(),
            'snow',
            mat('#f3f6f8'),
            x,
            (y + h * 0.45) * s,
            z,
            r * 0.62 * s,
            h * 0.56 * s,
            r * 0.62 * s,
          );
      });
    }
    return;
  }
  if (type === 'umbrella') {
    bt.add('y', geoCyl(), 'tr', tr, x, 0, z, 0.15 * s, 3.2 * s, 0.15 * s);
    const lc = S.leaf ? S.leaf[0] : '#6f7a5a';
    bt.add('i', geoIco(), 'lf' + lc, matL(lc), x, 3.3 * s, z, 2 * s, 0.6 * s, 2 * s);
    return;
  }
  bt.add('y', geoCyl(), 'tr', tr, x, 0, z, 0.16 * s, 1.9 * s, 0.16 * s);
  if (!S.leaf) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + R();
      bt.add(
        'y',
        geoCyl(),
        'tr',
        tr,
        x + Math.cos(a) * 0.4 * s,
        1.6 * s,
        z + Math.sin(a) * 0.4 * s,
        0.05 * s,
        1.2 * s,
        0.05 * s,
      );
    }
    return;
  }
  const n = 5 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) {
    const c = S.leaf[Math.floor(R() * S.leaf.length)];
    const r = (0.7 + R() * 0.5) * s;
    bt.add(
      'i',
      geoIco(),
      'lf' + c,
      matL(c),
      x + (R() - 0.5) * 1.2 * s,
      (2.2 + R() * 1.1) * s,
      z + (R() - 0.5) * 1.2 * s,
      r,
      r * 0.9,
      r,
    );
  }
}
