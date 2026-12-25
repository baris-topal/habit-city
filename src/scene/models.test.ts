import { expect, test, vi } from 'vitest';
import { Box3 } from 'three';
import { LANDMARKS, planOf } from '../game';

// Models paint textures on a canvas; the shapes are all this test needs.
const anything: unknown = new Proxy(() => {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : anything), apply: () => anything, set: () => true });
vi.stubGlobal('document', { createElement: () => ({ getContext: () => anything }) });
vi.stubGlobal('matchMedia', () => ({ matches: false }));
vi.stubGlobal('screen', { width: 1920, height: 1080 });

const { modelOf } = await import('./city/models.js');
const { blocksFor, bodyMeshes } = await import('./city/assembly.js');

test.each(LANDMARKS)('$name has a model for every part', ({ id, pieces }) => {
  expect(modelOf(id)!.P.map((part) => part().children.length)).toEqual(pieces);
});

test.each(LANDMARKS)('$name can lay the blocks of every job', ({ id }) => {
  const model = modelOf(id)!;
  for (const part of planOf(id).parts.filter(({ kind }) => kind === 'work')) {
    const group = model.P[part.index]!();
    const bodies = bodyMeshes(group);
    const { min, max } = new Box3().setFromObject(group);
    const height = (max.y - min.y) / part.jobs;
    for (let job = 0; job < part.jobs; job++) {
      const blocks = blocksFor(bodies, min.y + height * job, min.y + height * (job + 1));
      expect(blocks.length, `${part.index}:${job}`).toBeLessThan(3000);
    }
  }
});
