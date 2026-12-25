import { JOBS_PER_LANDMARK, landmark, LANDMARKS } from './landmarks';

/** dig: groundwork · work: walls, course by course · multi: repeated pieces · crane: lifted parts */
export type JobKind = 'dig' | 'work' | 'multi' | 'crane';

export interface PlanPart {
  index: number;
  name: string;
  kind: JobKind;
  jobs: number;
  /** Separate pieces the part's model is made of. */
  pieces: number;
}

export interface PlanStep {
  part: number;
  /** 1-based job within the part. */
  job: number;
  label: string;
}

export interface Plan {
  parts: PlanPart[];
  steps: PlanStep[];
}

const BASE_JOBS: Record<JobKind, number> = { dig: 4, crane: 3, work: 3, multi: 3 };
const DIG_LABELS = ['stake out & string lines', 'excavate', 'lay rebar', 'pour concrete'];
const CRANE_LABELS = ['lift the frame', 'fit the panels', 'fix in place'];

function kindOf(name: string, pieces: number): JobKind {
  if (/Foundation|footing|Plinth/i.test(name)) return 'dig';
  if (/roof|dome|Spire|Finial|Antenna|Chhatri|Bell|Summit|platform|gallery|arch$|drum/i.test(name)) return 'crane';
  return pieces >= 6 ? 'multi' : 'work';
}

function labelOf(part: PlanPart, job: number): string {
  if (part.kind === 'dig') return DIG_LABELS[Math.min(3, job - 1)]!;
  if (part.kind === 'crane') return CRANE_LABELS[Math.min(2, Math.round(((job - 1) / (part.jobs - 1 || 1)) * 2))]!;
  if (part.kind === 'multi') return `${job} of ${part.jobs}`;
  if (job === 1) return 'scaffold & first course';
  return job === part.jobs ? 'top course & strip scaffold' : `course ${job}`;
}

/** Splits a landmark's parts into exactly 35 jobs. */
function createPlan(landmarkId: string): Plan {
  const { parts: names, pieces } = landmark(landmarkId);
  const parts = names.map((name, index): PlanPart => {
    const kind = kindOf(name, pieces[index]!);
    return { index, name, kind, jobs: BASE_JOBS[kind], pieces: pieces[index]! };
  });
  let total = parts.reduce((sum, part) => sum + part.jobs, 0);
  const stretchable = parts.filter((part) => part.kind === 'work' || part.kind === 'multi');
  for (let i = 0; total < JOBS_PER_LANDMARK; i++, total++) stretchable[i % stretchable.length]!.jobs++;
  for (; total > JOBS_PER_LANDMARK; total--) {
    parts.filter((part) => part.jobs > 2 && part.kind !== 'dig').sort((a, b) => b.jobs - a.jobs)[0]!.jobs--;
  }
  const steps = parts.flatMap((part) =>
    Array.from({ length: part.jobs }, (_, i) => ({
      part: part.index,
      job: i + 1,
      label: `${part.name}: ${labelOf(part, i + 1)}`,
    })),
  );
  return { parts, steps };
}

const plans = new Map(LANDMARKS.map(({ id }) => [id, createPlan(id)]));

export const planOf = (landmarkId: string): Plan => plans.get(landmarkId)!;

/** Jobs finished on each part after `done` jobs. */
export function partProgress(plan: Plan, done: number): number[] {
  const progress = plan.parts.map(() => 0);
  for (const step of plan.steps.slice(0, done)) progress[step.part] = step.job;
  return progress;
}
