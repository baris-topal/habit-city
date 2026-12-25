import type { Object3D } from 'three';

export function mergeStatic<T extends Object3D>(root: T, moving?: Object3D[]): T;
