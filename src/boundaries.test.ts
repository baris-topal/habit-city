import { expect, test } from 'vitest';

const sources = import.meta.glob<string>(['./{game,scene}/**/*.{ts,tsx,js}', '!./**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Imports of a folder; relative ones are resolved to a path from src, such as "game/days". */
function importsOf(folder: string): string[] {
  return Object.entries(sources)
    .filter(([path]) => path.startsWith(`./${folder}/`))
    .flatMap(([path, code]) =>
      [...code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(([, name]) =>
        name!.startsWith('.') ? new URL(name!, `file:///${path.slice(2)}`).pathname.slice(1) : name!,
      ),
    );
}

test('game imports only its own files', () => {
  const imports = importsOf('game');
  expect(imports.length).toBeGreaterThan(0);
  expect(imports.filter((name) => !name.startsWith('game/'))).toEqual([]);
});

test('scene imports only three, game and its own files', () => {
  const imports = importsOf('scene');
  expect(imports.length).toBeGreaterThan(0);
  expect(imports.filter((name) => !/^(three(\/|$)|scene\/|game$)/.test(name))).toEqual([]);
});
