/** Shared pieces of the real-map areas. */
import * as THREE from 'three';
import { modelOf } from './models.js';
import { makeVeh } from './movers.js';
import { inkify } from './outlines.js';

export const tY = (bt, y) => ({
  add: (...a) => {
    a[5] += y;
    bt.add(...a);
  },
});
export const OTT = [
  '#e8d6b0',
  '#f2e2c4',
  '#e9b8a0',
  '#d7b98f',
  '#efe6d6',
  '#c9b8a6',
  '#e2c4b0',
  '#d98b6f',
  '#c9d3c0',
  '#e7a38c',
];
export const lmModel = (landmarkId, x, z, ry = 0, y = 0) => {
  const L = modelOf(landmarkId),
    g = new THREE.Group();
  L.P.forEach((f) => g.add(f()));
  if (L.sxz) g.scale.set(L.sxz, 1, L.sxz);
  if (L.sx) g.scale.x = L.sx;
  const o = new THREE.Group();
  o.add(g);
  o.position.set(x, y, z);
  o.rotation.y = ry;
  inkify(o);
  return o;
};
export const ferryM = () => {
  const f = makeVeh('ferry'),
    w = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 16),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }),
    );
  w.rotation.x = -Math.PI / 2;
  w.position.set(0, -0.12, -12);
  f.add(w);
  f.scale.setScalar(2.2);
  return f;
};
export const ppath = (p) => p.concat(p.slice().reverse().slice(1));
