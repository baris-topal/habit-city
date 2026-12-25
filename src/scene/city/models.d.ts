import type { Group } from 'three';

/** `P` holds one function per building part. */
export function modelOf(landmarkId: string): { P: (() => Group)[] } | undefined;
