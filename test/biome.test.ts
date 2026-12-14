import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, it } from 'vitest';

const cli = fileURLToPath(import.meta.resolve('@biomejs/biome/bin/biome'));
const directory = mkdtempSync(join(tmpdir(), 'biome-test-'));
afterAll(() => rmSync(directory, { recursive: true, force: true }));

function lint(source: string) {
  const file = join(directory, 'fixture.ts');
  writeFileSync(file, source);
  return spawnSync(
    process.execPath,
    [cli, 'lint', '--only=plugin', '--reporter=concise', file],
    { encoding: 'utf8' }
  );
}

it.each([
  ['const x = 1\n', 'Missing semicolon.'],
  ['const x = "test";\n', 'Use single quotes.'],
  ['const x = 1;\n\n\nconst y = 2;\n', 'Remove extra blank lines.'],
  ['const x = 1;\r\n\r\n', 'Remove extra blank lines.'],
])('reports %s', (source, message) => {
  const result = lint(source);
  expect(result.status).toBe(1);
  expect(result.stdout + result.stderr).toContain(message);
});

it('allows apostrophes, a single blank line, and newlines in comments and strings', () => {
  const result = lint(
    'const label = "it\'s fine";\n\n/* a\n\n\nb */\nconst text = `a\n\n\nb`;\n'
  );
  expect(result.status, result.stdout + result.stderr).toBe(0);
});
