/** Jobs needed to finish any landmark; one ticked habit earns one job. */
export const JOBS_PER_LANDMARK = 35;

export interface Landmark {
  id: string;
  name: string;
  /** Place name shown to the player. */
  place: string;
  lon: number;
  lat: number;
  /** Building stages, in construction order. The 2D and 3D art follow the same list. */
  parts: readonly string[];
  /** How many separate pieces the 3D model of each part has; more pieces make a longer job. */
  pieces: readonly number[];
  history: readonly [title: string, credit: string, fact: string];
}

export interface PlayableCountry {
  id: string;
  name: string;
  /** Landmark ids in the order they unlock. */
  landmarks: readonly string[];
}

const numbered = (count: number, label: (n: number) => string) =>
  Array.from({ length: count }, (_, i) => label(i + 1));

export const LANDMARKS: readonly Landmark[] = [
  {
    id: 'Istanbul', name: 'Galata Tower', place: 'Istanbul', lon: 29, lat: 41,
    parts: ['Foundation', ...numbered(4, (n) => `Tower ring ${n}`), 'Entrance door', 'Windows', 'Viewing gallery', 'Conical roof', 'Finial'],
    pieces: [2, 2, 2, 2, 2, 2, 4, 3, 1, 1],
    history: ['Galata Tower', 'built by the Genoese, 1348', 'Once the tallest building in Istanbul.'],
  },
  {
    id: 'Hagia Sophia', name: 'Hagia Sophia', place: 'Istanbul', lon: 28.98, lat: 41.01,
    parts: ['Foundation', 'Lower walls', 'Windows', 'Buttress piers', 'Upper walls', 'Half domes', 'Dome drum', 'Main dome', 'Minarets', 'Finial'],
    pieces: [2, 5, 7, 2, 5, 3, 3, 1, 4, 1],
    history: ['Hagia Sophia', 'Isidore of Miletus & Anthemius of Tralles, 537', 'Its dome was the largest in the world for nearly a thousand years.'],
  },
  {
    id: 'Blue Mosque', name: 'Blue Mosque', place: 'Istanbul', lon: 28.977, lat: 41.005,
    parts: ['Foundation', 'Prayer hall walls', 'Windows', 'Courtyard arcade', 'Corner turrets', 'Half domes', 'Dome drum', 'Main dome', 'Minarets', 'Finial'],
    pieces: [1, 3, 10, 7, 5, 3, 4, 1, 6, 1],
    history: ['Sultan Ahmed Mosque', 'Sedefkâr Mehmed Ağa, 1609–1617', 'Known for its six minarets and blue İznik tiles.'],
  },
  {
    id: 'Topkapi Palace', name: 'Topkapı Palace', place: 'Istanbul', lon: 28.983, lat: 41.011,
    parts: ['Foundation', 'Gate wall', 'Gate towers', 'Gate passage', 'Conical roofs', 'Pavilions', 'Kitchen chimneys', 'Tower of Justice', 'Justice tower spire'],
    pieces: [2, 3, 3, 6, 2, 6, 9, 3, 3],
    history: ['Topkapı Palace', 'commissioned by Mehmed II, 1459–1478', 'Home of the Ottoman sultans for almost 400 years.'],
  },
  {
    id: 'Maiden Tower', name: "Maiden's Tower", place: 'Istanbul', lon: 29.004, lat: 41.021,
    parts: ['Foundation', 'Sea wall', 'Main building', 'Tower shaft', 'Windows', 'Lead roof', 'Tower gallery', 'Cupola', 'Spire & flag'],
    pieces: [2, 4, 2, 3, 4, 2, 3, 2, 3],
    history: ["Maiden's Tower", "today's tower rebuilt in 1763", 'A tower has stood on this rock since Byzantine times.'],
  },
  {
    id: 'Dolmabahce Palace', name: 'Dolmabahçe Palace', place: 'Istanbul', lon: 29, lat: 41.039,
    parts: ['Foundation', 'Ground floor', 'Ground colonnade', 'First floor', 'Windows', 'Central hall', 'Cornice & pediments', 'Ceremonial hall dome', 'Finial'],
    pieces: [2, 2, 1, 2, 5, 3, 3, 3, 2],
    history: ['Dolmabahçe Palace', 'Garabet & Nigoğayos Balyan, 1843–1856', 'Its ceremonial hall holds a crystal chandelier of about 4.5 tonnes.'],
  },
  {
    id: 'Anitkabir', name: 'Anıtkabir', place: 'Ankara', lon: 32.84, lat: 39.925,
    parts: ['Foundation', 'Stepped podium', 'Ceremonial stairs', 'Hall walls', 'Colonnade', 'Roof entablature', 'Roof attic', 'Flag mast'],
    pieces: [3, 4, 5, 5, 7, 4, 4, 6],
    history: ['Anıtkabir', 'Emin Onat & Orhan Arda, 1944–1953', "Atatürk's mausoleum on Rasattepe hill in Ankara."],
  },
  {
    id: 'Selimiye Mosque', name: 'Selimiye Mosque', place: 'Edirne', lon: 26.56, lat: 41.68,
    parts: ['Foundation', 'Base walls', 'Windows', 'Octagon & turrets', 'Dome drum', 'Main dome', 'East minarets', 'West minarets', 'Finial'],
    pieces: [2, 3, 6, 9, 4, 2, 3, 3, 1],
    history: ['Selimiye Mosque', 'Mimar Sinan, 1568–1575', 'Sinan called it his masterpiece.'],
  },
  {
    id: 'Library of Celsus', name: 'Library of Celsus', place: 'Ephesus', lon: 27.34, lat: 37.94,
    parts: ['Foundation', 'Front steps', 'Back wall', 'Lower columns', 'Lower entablature', 'Statues', 'Upper columns', 'Pediments', 'Cornice'],
    pieces: [2, 2, 4, 5, 3, 2, 4, 3, 2],
    history: ['Library of Celsus', 'built by Gaius Julius Aquila, about 117 AD', 'Built in honour of his father; it once held about 12,000 scrolls.'],
  },
  {
    id: 'Sumela Monastery', name: 'Sümela Monastery', place: 'Trabzon', lon: 39.66, lat: 40.69,
    parts: ['Foundation', 'Cliff face', 'Retaining wall', 'Aqueduct', 'Monastery blocks', 'Arched windows', 'Tiled roofs', 'Rock church', 'Bell tower'],
    pieces: [4, 4, 4, 3, 5, 15, 2, 6, 5],
    history: ['Sümela Monastery', 'founded around 386 AD', 'Built into a cliff high above the Altındere valley.'],
  },
  {
    id: 'Pisa', name: 'Leaning Tower of Pisa', place: 'Pisa', lon: 10.4, lat: 43.7,
    parts: ['Foundation', 'Ground floor', ...numbered(6, (n) => `Gallery ${n}`), 'Bell chamber', 'Roof'],
    pieces: [1, 14, 20, 20, 20, 20, 20, 20, 12, 2],
    history: ['Leaning Tower of Pisa', 'begun 1173, finished 1372', 'It started to lean while it was still being built.'],
  },
  {
    id: 'Rome', name: 'Colosseum', place: 'Rome', lon: 12.5, lat: 41.9,
    parts: ['Foundation', ...[1, 2, 3].flatMap((n) => [`Level ${n} wall`, `Level ${n} arches`]), 'Attic storey', 'Attic windows'],
    pieces: [2, 3, 30, 3, 30, 3, 30, 3, 30],
    history: ['Colosseum', 'Vespasian & Titus, 70–80 AD', 'It could seat around 50,000 spectators.'],
  },
  {
    id: 'Paris', name: 'Eiffel Tower', place: 'Paris', lon: 2.35, lat: 48.85,
    parts: ['Leg footings', 'Left leg', 'Right leg', 'Great arch', 'First platform', 'Middle section', 'Second platform', 'Upper section', 'Summit platform', 'Antenna'],
    pieces: [4, 4, 4, 4, 2, 6, 1, 6, 2, 1],
    history: ['Eiffel Tower', "Gustave Eiffel's company, 1887–1889", "Built for the 1889 World's Fair."],
  },
  {
    id: 'Agra', name: 'Taj Mahal', place: 'Agra', lon: 78, lat: 27.2,
    parts: ['Plinth', 'Main hall', 'Great iwan', 'Side niches', 'Dome drum', 'Onion dome', 'Finial', 'Chhatris', 'Left minaret', 'Right minaret'],
    pieces: [1, 5, 4, 4, 1, 1, 2, 8, 12, 12],
    history: ['Taj Mahal', 'Ustad Ahmad Lahauri, 1632–1653', 'Built by Shah Jahan in memory of Mumtaz Mahal.'],
  },
  {
    id: 'Dubai', name: 'Burj Khalifa', place: 'Dubai', lon: 55.3, lat: 25.2,
    parts: ['Foundation', ...numbered(6, (n) => `Section ${n}`), 'Spire'],
    pieces: [1, 7, 7, 7, 7, 7, 7, 1],
    history: ['Burj Khalifa', 'Adrian Smith (SOM), 2004–2010', 'At 828 m, the tallest building in the world.'],
  },
];

/** Countries with landmarks. Ids match the country shapes on the globe. */
export const PLAYABLE_COUNTRIES: readonly PlayableCountry[] = [
  {
    id: 'Turkey', name: 'Türkiye',
    landmarks: ['Istanbul', 'Hagia Sophia', 'Blue Mosque', 'Topkapi Palace', 'Maiden Tower', 'Dolmabahce Palace', 'Anitkabir', 'Selimiye Mosque', 'Library of Celsus', 'Sumela Monastery'],
  },
  { id: 'Italy', name: 'Italy', landmarks: ['Pisa', 'Rome'] },
  { id: 'France', name: 'France', landmarks: ['Paris'] },
  { id: 'India', name: 'India', landmarks: ['Agra'] },
  { id: 'United Arab Emirates', name: 'United Arab Emirates', landmarks: ['Dubai'] },
];

const landmarksById = new Map(LANDMARKS.map((landmark) => [landmark.id, landmark]));
const countriesById = new Map(PLAYABLE_COUNTRIES.map((country) => [country.id, country]));

export const isLandmark = (id: unknown): id is string => typeof id === 'string' && landmarksById.has(id);

export function landmark(id: string): Landmark {
  const found = landmarksById.get(id);
  if (!found) throw new Error(`Unknown landmark: ${id}`);
  return found;
}

export const playableCountry = (id: string) => countriesById.get(id);

export function countryOf(landmarkId: string): PlayableCountry {
  const found = PLAYABLE_COUNTRIES.find((country) => country.landmarks.includes(landmarkId));
  if (!found) throw new Error(`Landmark without a country: ${landmarkId}`);
  return found;
}
