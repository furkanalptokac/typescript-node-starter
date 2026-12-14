import { expect, it } from 'vitest';

it('resolves #src to TypeScript without starting the application', () => {
  expect(import.meta.resolve('#src/index')).toBe(
    new URL('../src/index.ts', import.meta.url).href
  );
});
