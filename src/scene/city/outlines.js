/** Ink outlines and the hatched ghost of unbuilt parts. */
import * as THREE from 'three';
import { OUTM } from './batch.js';
import { hatchT } from './materials.js';

let ghostM = null,
  edgeM = null;
export function inkify(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.ink || o.isInstancedMesh) return;
    const t = o.geometry.type;
    if (/Icosa|Sphere|Dodeca/.test(t)) return;
    if (/Cone/.test(t) && o.geometry.parameters.radialSegments > 6) return;
    o.userData.ink = 1;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 32), OUTM());
    l.raycast = () => {};
    o.add(l);
  });
}
export function ghostOf(grpObj) {
  ghostM =
    ghostM ||
    new THREE.MeshStandardMaterial({
      color: '#e2eee8',
      map: hatchT(),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      roughness: 1,
    });
  edgeM = edgeM || new THREE.LineBasicMaterial({ color: '#6f948a', transparent: true, opacity: 0.55 });
  grpObj.traverse((o) => {
    if (o.isMesh) {
      o.material = ghostM;
      o.castShadow = false;
      o.receiveShadow = false;
      o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), edgeM));
    }
  });
  return grpObj;
}
