import { execFileSync } from 'node:child_process';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { createInterface } from 'node:readline';

process.chdir(resolve(import.meta.dirname, '..'));

const read = (path) => readFileSync(path, 'utf8');
const pkg = JSON.parse(read('package.json'));
const readme = read('README.md').replaceAll('\r\n', '\n');
const cli = createInterface({ input: process.stdin, output: process.stdout });
const lines = cli[Symbol.asyncIterator]();

async function ask(prompt, fallback = '') {
  process.stdout.write(`${prompt}${fallback ? ` [${fallback}]` : ''}: `);
  const { value, done } = await lines.next();
  if (done) throw new Error('Setup cancelled. No files changed.');
  return value.trim() || fallback;
}

async function confirm(prompt) {
  return /^(y|yes)$/i.test(await ask(prompt, 'N'));
}

async function setup() {
  if (
    !readme.includes('## Make it your own') ||
    !readme.includes('## Environment')
  ) {
    throw new Error('The starter README has already been customized.');
  }
  const name = await ask('Package name', basename(process.cwd()).toLowerCase());
  if (
    !/^(@[a-z0-9-]+\/)?[a-z0-9][a-z0-9._-]*$/.test(name) ||
    name.length > 214
  ) {
    throw new Error(
      'Use a lowercase package name such as my-app or @team/my-app.'
    );
  }
  const description = await ask('Description', pkg.description);
  const author = await ask('Author', pkg.author);
  const repo = await ask('GitHub repository (owner/name, optional)');
  if (repo && !/^[\w-]+\/[\w.-]+$/.test(repo)) {
    throw new Error('Expected a GitHub repository in owner/name format.');
  }
  const removeExample = await confirm(
    'Reset src/index.ts and .env.example and delete the greeting and its test?'
  );
  const removeSetup = await confirm(
    'Remove this one-time setup script and its package command?'
  );

  // Check every file before the first write, including staged edits.
  const paths = ['package.json', 'README.md'];
  if (removeSetup) paths.push('scripts/setup-project.mjs');
  if (removeExample) {
    paths.push(
      'src/index.ts',
      'src/greeting.ts',
      'test/greeting.test.ts',
      '.env.example'
    );
  }
  const changes = execFileSync(
    'git',
    ['status', '--porcelain', '--', ...paths],
    { encoding: 'utf8' }
  );
  if (changes) {
    throw new Error('Setup would overwrite local edits. No files changed.');
  }

  if (pkg.name === 'typescript-node-starter') pkg.version = '0.1.0';
  pkg.name = name;
  if (description) pkg.description = description;
  if (author) pkg.author = author;
  if (repo) pkg.repository = `github:${repo}`;
  if (removeSetup) delete pkg.scripts['setup:project'];

  const templateBadge = '[![CI]';
  const badges = (readme.match(/^\[!\[.*$/gm) ?? []).filter(
    (line) => !line.startsWith(templateBadge)
  );
  if (repo) {
    const url = `https://github.com/${repo}/actions/workflows/ci.yml`;
    badges.unshift(`[![CI](${url}/badge.svg)](${url})`);
  }
  const intro = [
    `# ${name}`,
    badges.join('\n'),
    description,
    '## Quick start',
    'Install the Node.js version in `.nvmrc` and the pnpm version in `package.json`.',
    '```sh\npnpm install\npnpm dev\n```',
  ];
  let docs = readme.slice(readme.indexOf('## Environment'));
  if (removeExample) {
    docs = docs
      .replace(/^ +greeting(?:\.test)?\.ts .*\n/gm, '')
      .replace("```ts\nimport { greeting } from '#src/greeting';\n```\n\n", '');
    writeFileSync('src/index.ts', '// Start your application here.\n');
    writeFileSync('.env.example', '# Add local configuration keys here.\n');
    unlinkSync('src/greeting.ts');
    unlinkSync('test/greeting.test.ts');
  }
  writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  writeFileSync('README.md', [...intro.filter(Boolean), docs].join('\n\n'));
  if (removeSetup) unlinkSync(import.meta.filename);
  console.log(`\nConfigured ${name}. Run pnpm verify to check the project.`);
}

try {
  await setup();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  cli.close();
}
