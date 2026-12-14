import { expect, it } from 'vitest';
import { greeting } from '#src/greeting';

it('greets the supplied name', () => {
  expect(greeting('Ada')).toBe('Hello, Ada.');
});
