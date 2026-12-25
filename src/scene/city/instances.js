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

/** Splits an object into one geometry per material: a house has other walls than roof. */
function layersOf({ geometry, material }) {
  if (!Array.isArray(material)) return [{ geometry, material }];
  return geometry.groups.map(({ start, count, materialIndex }) => {
    const layer = geometry.clone().setIndex([...geometry.index.array.slice(start, start + count)]);
    return { geometry: layer.toNonIndexed(), material: material[materialIndex] };
  });
}

/** Replaces the plain meshes and outlines under `root` by one per material. Parts that still move go in `moving`. */
export function mergeStatic(root, moving = []) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const batches = new Map();
  // Returns whether nothing of `o` is left, so that its parent may go too.
  const collect = (o) => {
    if (moving.includes(o)) return false;
    const emptied = o.children.map(collect).every(Boolean);
    const plain = o.isLineSegments || (o.isMesh && !o.isInstancedMesh);
    if (!plain || !emptied || o === root) return false;
    layersOf(o).forEach(({ geometry, material }) => {
      const k = [o.type, material.id, o.castShadow, o.receiveShadow, Object.keys(geometry.attributes).sort()].join();
      if (!batches.has(k)) batches.set(k, { first: o, material, parts: [] });
      batches.get(k).parts.push({ o, geometry });
    });
    return true;
  };
  collect(root);
  for (const { first, material, parts } of batches.values()) {
    const indexed = parts.every(({ geometry }) => geometry.index);
    const merged = new first.constructor(
      mergeGeometries(
        parts.map(({ o, geometry }) => {
          const geo = indexed || !geometry.index ? geometry.clone() : geometry.toNonIndexed();
          return geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoot, o.matrixWorld));
        }),
      ),
      material,
    );
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    if (Object.hasOwn(first, 'raycast')) merged.raycast = first.raycast;
    parts.forEach(({ o }) => o.removeFromParent());
    root.add(merged);
  }
  return root;
}
