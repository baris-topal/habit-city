import { expect, test } from 'vitest';

const sources = import.meta.glob<string>(['./game/**/*.{ts,tsx}', './scene/**/*.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

function importsOf(folder: string): string[] {
  return Object.entries(sources)
    .filter(([path]) => path.startsWith(`./${folder}/`))
    .flatMap(([, code]) => [...code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)])
    .map((match) => match[1]!);
}

test('game imports only its own files', () => {
  const imports = importsOf('game');
  expect(imports.length).toBeGreaterThan(0);
  expect(imports.filter((name) => !name.startsWith('./'))).toEqual([]);
});

test('scene imports only three, game and its own files', () => {
  const imports = importsOf('scene');
  expect(imports.length).toBeGreaterThan(0);
  expect(imports.filter((name) => !/^(three(\/|$)|\.\/|\.\.\/game$)/.test(name))).toEqual([]);
});
