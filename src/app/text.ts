import {
  countryOf, isCountryDone, isCountryOpen, landmark, landmarksUntilUnlock, playableCountry, wasBuilt, type GameState,
} from '../game';

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

export function landmarkLockText(state: GameState, id: string): string {
  const country = countryOf(id);
  if (!isCountryOpen(state, country.id)) return `${country.name} is locked.`;
  const left = landmarksUntilUnlock(state, id);
  return `${landmark(id).name} unlocks after you finish ${left} more landmark${left === 1 ? '' : 's'} in ${country.name}.`;
}

export function countryLockText(state: GameState, name: string): string {
  const home = playableCountry(state.homeCountry ?? 'Turkey')!;
  if (isCountryDone(state, home)) return `${name} is locked. Finish the country you're building to unlock another one.`;
  const built = home.landmarks.filter((id) => wasBuilt(state, id)).length;
  const total = home.landmarks.length;
  return `${name} is locked. Finish ${total === 1 ? 'the' : `all ${total}`} ${home.name} landmark${total === 1 ? '' : 's'} to unlock a new country (${built} / ${total} built).`;
}
