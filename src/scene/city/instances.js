/** Draws many small meshes in few calls. Every draw call costs a phone about as much as a whole house. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PM = {};
/** A white version of a plain material, so that one draw call can hold every colour. */
function tintable(m) {
  const k = [m.roughness, m.metalness, m.flatShading, m.side, m.emissive.getHex(), m.emissiveIntensity].join();
  return (PM[k] ||= Object.assign(m.clone(), { color: new THREE.Color('#ffffff') }));
}

/**
 * Draws `objects` as instances: one call for all meshes that share a geometry.
 * The objects stay out of the scene and only hold the poses. Call `update` after moving some of them.
 */
export function instanceObjects(objects) {
  const batches = new Map();
  objects.forEach((object) => {
    object.removeFromParent();
    object.updateMatrixWorld(true);
    object.traverse((part) => {
      if (!part.isMesh) return;
      const plain = part.material.isMeshStandardMaterial && !part.material.map;
      const material = plain ? tintable(part.material) : part.material;
      const k = [part.geometry.id, material.id, part.castShadow, part.receiveShadow].join();
      if (!batches.has(k)) batches.set(k, { material, plain, parts: [] });
      batches.get(k).parts.push(part);
    });
  });
  const group = new THREE.Group();
  const list = [...batches.values()].map(({ material, plain, parts }) => {
    const im = new THREE.InstancedMesh(parts[0].geometry, material, parts.length);
    im.castShadow = parts[0].castShadow;
    im.receiveShadow = parts[0].receiveShadow;
    im.frustumCulled = false; // its instances move all over the map
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (plain) parts.forEach((part, i) => im.setColorAt(i, part.material.color));
    group.add(im);
    return { im, parts };
  });
  const write = () =>
    list.forEach(({ im, parts }) => {
      parts.forEach((part, i) => im.setMatrixAt(i, part.matrixWorld));
      im.instanceMatrix.needsUpdate = true;
    });
  write();
  return {
    group,
    update(moved) {
      moved.forEach((object) => object.updateMatrixWorld());
      write();
    },
  };
}

/** Replaces the plain meshes under `root` by one mesh per material. Parts that still move go in `moving`. */
export function mergeStatic(root, moving = []) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const batches = new Map();
  const collect = (o) => {
    if (moving.includes(o)) return;
    o.children.forEach(collect);
    if (!o.isMesh || o.isInstancedMesh || o.children.length || o.material.transparent) return;
    const k = [o.material.id, o.castShadow, o.receiveShadow, Object.keys(o.geometry.attributes).sort()].join();
    if (!batches.has(k)) batches.set(k, []);
    batches.get(k).push(o);
  };
  collect(root);
  for (const meshes of batches.values()) {
    if (meshes.length < 2) continue;
    const indexed = meshes.every((o) => o.geometry.index);
    const merged = new THREE.Mesh(
      mergeGeometries(
        meshes.map((o) => {
          const geo = indexed || !o.geometry.index ? o.geometry.clone() : o.geometry.toNonIndexed();
          return geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoot, o.matrixWorld));
        }),
      ),
      meshes[0].material,
    );
    merged.castShadow = meshes[0].castShadow;
    merged.receiveShadow = meshes[0].receiveShadow;
    meshes.forEach((o) => o.removeFromParent());
    root.add(merged);
  }
  return root;
}
