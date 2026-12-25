import type { Box3, Group, Mesh } from 'three';

export interface Body {
  m: Mesh;
  b: Box3;
}
export function bodyMeshes(group: Group): Body[];
/** The blocks laid on `bodies` between two heights. */
export function blocksFor(bodies: Body[], bottom: number, top: number): unknown[];
