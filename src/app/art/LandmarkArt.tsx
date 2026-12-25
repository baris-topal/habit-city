import { JOBS_PER_LANDMARK, landmark } from '../../game';
import { landmarkArt } from './drawings';

/** How many drawn parts stand after `jobs` jobs. */
const partsAfter = (id: string, jobs: number) => Math.floor((jobs / JOBS_PER_LANDMARK) * landmark(id).parts.length);

/** The landmark's drawing as an SVG group: unbuilt parts are faint. */
export function LandmarkShape({ id, jobs = JOBS_PER_LANDMARK, ghost = 0.3 }: { id: string; jobs?: number; ghost?: number }) {
  return (
    <>
      {jobs < JOBS_PER_LANDMARK && <g opacity={ghost} dangerouslySetInnerHTML={{ __html: landmarkArt(id) }} />}
      <g dangerouslySetInnerHTML={{ __html: landmarkArt(id, partsAfter(id, jobs)) }} />
    </>
  );
}

export const LandmarkPicture = (props: { id: string; jobs?: number; ghost?: number }) => (
  <svg viewBox="70 0 260 225" aria-hidden="true">
    <LandmarkShape {...props} />
  </svg>
);
