import shapes from './data/countries.json';
import { playableCountry } from './landmarks';

export type LonLat = readonly [lon: number, lat: number];
export type Ring = readonly LonLat[];

export interface Country {
  id: string;
  name: string;
  polygons: readonly Ring[];
  /** The largest polygon. */
  mainland: Ring;
  center: LonLat;
}

function area(ring: Ring): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j]![0] + ring[i]![0]) * (ring[j]![1] - ring[i]![1]);
  }
  return Math.abs(sum / 2);
}

function contains(ring: Ring, [x, y]: LonLat): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The average of the outline, nudged onto land for curved countries. */
function centerOf(ring: Ring): LonLat {
  const average = (axis: 0 | 1) => ring.reduce((sum, point) => sum + point[axis], 0) / ring.length;
  const center: LonLat = [average(0), average(1)];
  if (contains(ring, center)) return center;
  const candidates = ring
    .map(([lon, lat]): LonLat => [(lon * 3 + center[0]) / 4, (lat * 3 + center[1]) / 4])
    .filter((point) => contains(ring, point));
  const distance = (point: LonLat) => Math.hypot(point[0] - center[0], point[1] - center[1]);
  return candidates.sort((a, b) => distance(a) - distance(b))[0] ?? center;
}

export const COUNTRIES: readonly Country[] = shapes.map((shape) => {
  const polygons = shape.p as unknown as Ring[];
  const mainland = [...polygons].sort((a, b) => area(b) - area(a))[0]!;
  return { id: shape.n, name: playableCountry(shape.n)?.name ?? shape.n, polygons, mainland, center: centerOf(mainland) };
});

export const countryAt = (point: LonLat) =>
  COUNTRIES.find((country) => country.polygons.some((ring) => contains(ring, point)));

export function country(id: string): Country {
  const found = COUNTRIES.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Unknown country: ${id}`);
  return found;
}
