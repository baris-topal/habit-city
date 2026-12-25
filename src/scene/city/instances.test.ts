import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { mergeStatic } from './instances.js';

const triangles = (root: THREE.Object3D) => {
  let count = 0;
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) count += (o.geometry.index ?? o.geometry.attributes.position).count / 3;
  });
  return count;
};

describe('merging meshes that stand still', () => {
  it('keeps every wall of a house with several materials', () => {
    const [wall, roof] = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
    const root = new THREE.Group();
    for (const x of [0, 5]) {
      const house = new THREE.Mesh(new THREE.BoxGeometry(), [wall, wall, roof, roof, wall, wall]);
      house.position.x = x;
      root.add(house, new THREE.Mesh(new THREE.ConeGeometry(), roof));
    }
    const before = triangles(root);
    mergeStatic(root);
    expect(triangles(root)).toBe(before);
    expect(root.children).toHaveLength(2);
    expect(new THREE.Box3().setFromObject(root).max.x).toBeCloseTo(5.5);
  });

  it('leaves moving parts and what hangs on them alone', () => {
    const root = new THREE.Group();
    const arm = new THREE.Group();
    arm.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
    root.add(arm);
    mergeStatic(root, [arm]);
    expect(arm.parent).toBe(root);
    expect(arm.children).toHaveLength(1);
  });
});
