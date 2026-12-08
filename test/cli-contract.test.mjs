import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS } from '../src/questions.mjs';
import { answersFromFlags } from '../src/answers.mjs';
import { parseArgs, ArgError } from '../src/args.mjs';
import { buildHelp } from '../src/help.mjs';
import { listFiles, withTempDir } from './helpers.mjs';

const BIN = fileURLToPath(new URL('../bin/hot-start-gh.mjs', import.meta.url));

function cli(args, options = {}) {
  return spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8', ...options });
}

async function treeHash(root) {
  const entries = [];
  for (const path of await listFiles(root)) {
    entries.push(`${path} ${createHash('sha256').update(await readFile(join(root, path))).digest('hex')}`);
  }
  return entries;
}

// #100.1: --json is one document on stdout, the human text goes to stderr.
test('new --yes --json writes one JSON document on stdout and the summary on stderr', async () => {
  await withTempDir(async (dir) => {
    const result = cli(['new', join(dir, 'p'), '--yes', '--name', 'demo', '--json']);
    assert.equal(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout);
    assert.equal(typeof parsed.target, 'string');
    assert.match(result.stderr, /file\(s\) written to/);
    assert.doesNotMatch(result.stdout, /file\(s\) written to/);
  });
});

test('configure --yes --json writes one JSON document on stdout and the summary on stderr', async () => {
  await withTempDir(async (dir) => {
    const result = cli(['configure', dir, '--yes', '--name', 'demo', '--json']);
    assert.equal(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout);
    assert.ok(Array.isArray(parsed.created));
    assert.match(result.stderr, /file\(s\) created/);
    assert.doesNotMatch(result.stdout, /file\(s\) created/);
  });
});

test('configure . --yes --json run from the project directory is parseable', async () => {
  await withTempDir(async (dir) => {
    const result = cli(['configure', '.', '--yes', '--name', 'demo', '--json'], { cwd: dir });
    assert.equal(result.status, 0, result.stderr);
    JSON.parse(result.stdout);
  });
});

test('upgrade --json writes one JSON document on stdout and the human lines on stderr', async () => {
  await withTempDir(async (dir) => {
    assert.equal(cli(['new', dir, '--yes', '--name', 'demo', '--force']).status, 0);
    const result = cli(['upgrade', dir, '--json']);
    assert.equal(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout);
    assert.ok(Array.isArray(parsed.actions));
    assert.match(result.stderr, /up to date at/);
    assert.doesNotMatch(result.stdout, /up to date at/);
  });
});

test('without --json the human text stays on stdout', async () => {
  await withTempDir(async (dir) => {
    const created = cli(['new', join(dir, 'p'), '--yes', '--name', 'demo']);
    assert.equal(created.status, 0, created.stderr);
    assert.match(created.stdout, /file\(s\) written to/);
    assert.equal(created.stderr, '');
    const upgraded = cli(['upgrade', join(dir, 'p')]);
    assert.match(upgraded.stdout, /up to date at/);
    assert.equal(upgraded.stderr, '');
  });
});

// #100.2: a run that changes nothing leaves every byte alone.
test('configure --yes twice leaves the whole tree byte-identical and keeps generatedAt', async () => {
  await withTempDir(async (dir) => {
    assert.equal(cli(['configure', dir, '--yes', '--name', 'demo']).status, 0);
    const first = await treeHash(dir);
    const generatedAt = JSON.parse(await readFile(join(dir, 'hot-start-gh.json'), 'utf8')).generatedAt;
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(cli(['configure', dir, '--yes', '--name', 'demo']).status, 0);
    assert.deepEqual(await treeHash(dir), first);
    assert.equal(JSON.parse(await readFile(join(dir, 'hot-start-gh.json'), 'utf8')).generatedAt, generatedAt);
  });
});

test('configure that really changes something rewrites the manifest and keeps the first generatedAt', async () => {
  await withTempDir(async (dir) => {
    assert.equal(cli(['configure', dir, '--yes', '--name', 'demo']).status, 0);
    const path = join(dir, 'hot-start-gh.json');
    const before = JSON.parse(await readFile(path, 'utf8'));
    await writeFile(path, `${JSON.stringify({ ...before, baseVersion: '0.0.1' }, null, 2)}\n`);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(cli(['configure', dir, '--yes', '--name', 'demo']).status, 0);
    const afterVersion = JSON.parse(await readFile(path, 'utf8'));
    assert.notEqual(afterVersion.baseVersion, '0.0.1');
    assert.equal(afterVersion.generatedAt, before.generatedAt);

    assert.equal(cli(['configure', dir, '--yes', '--no-layer-release']).status, 0);
    const afterToggle = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(afterToggle.answers.layers.release, false);
    assert.equal(afterToggle.generatedAt, before.generatedAt);
  });
});

test('new keeps writing a fresh generatedAt', async () => {
  await withTempDir(async (dir) => {
    const target = join(dir, 'p');
    assert.equal(cli(['new', target, '--yes', '--name', 'demo']).status, 0);
    const first = JSON.parse(await readFile(join(target, 'hot-start-gh.json'), 'utf8')).generatedAt;
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(cli(['new', target, '--yes', '--name', 'demo', '--force']).status, 0);
    const second = JSON.parse(await readFile(join(target, 'hot-start-gh.json'), 'utf8')).generatedAt;
    assert.notEqual(second, first);
  });
});

// #100.3: the help is generated from the question table.
test('--help lists every question flag, and the layers by name', () => {
  const help = cli(['--help']).stdout;
  for (const question of QUESTIONS) {
    assert.ok(help.includes(`--${question.flag}`), `--${question.flag} is missing from --help`);
    if (question.layer) assert.ok(help.includes(`--no-${question.flag}`), `--no-${question.flag} is missing`);
  }
  for (const flag of ['--layer-branches', '--priority-levels', '--impact-levels', '--default-priority', '--default-impact', '--autolink-prefix', '--autolink-url', '--require-issue', '--no-require-issue']) {
    assert.ok(help.includes(flag), `${flag} is missing from --help`);
  }
  assert.match(help, /--accept <path>/);
  assert.match(help, /--forget <path>/);
  assert.match(help, /Exit codes/);
  assert.match(help, /--print\s+list the files without writing them \(new, configure\)/);
});

test('adding a question to the table changes the help without touching the help text', () => {
  const extra = { id: 'extraThing', flag: 'extra-thing', type: 'text', prompt: 'Extra', default: '' };
  const flagQuestion = { id: 'extraFlag', flag: 'extra-flag', type: 'confirm', prompt: 'Extra flag', default: true };
  const layer = { id: 'layer:extra', flag: 'layer-extra', layer: 'extra', type: 'confirm', prompt: 'Extra layer', default: true };
  const base = buildHelp({ version: '9.9.9', questions: QUESTIONS });
  const grown = buildHelp({ version: '9.9.9', questions: [...QUESTIONS, extra, flagQuestion, layer] });
  assert.notEqual(grown, base);
  for (const flag of ['--extra-thing', '--extra-flag', '--no-extra-flag', '--layer-extra']) {
    assert.ok(grown.includes(flag), flag);
    assert.ok(!base.includes(flag), flag);
  }
  assert.ok(base.startsWith('hot-start-gh 9.9.9'));
});

// #100.4: confirm questions that are not layers are boolean flags.
test('--require-issue and --no-require-issue set the boolean answer', () => {
  assert.equal(parseArgs(['new', '--require-issue']).flags['require-issue'], true);
  assert.equal(parseArgs(['new', '--no-require-issue']).flags['require-issue'], false);
  assert.equal(parseArgs(['new', '--require-issue=true']).flags['require-issue'], true);
  assert.equal(parseArgs(['new', '--require-issue=false']).flags['require-issue'], false);
  assert.deepEqual(parseArgs(['new', '--require-issue', 'dir']).positional, ['new', 'dir']);
  assert.equal(answersFromFlags({ 'require-issue': false }).requireIssueReference, false);
  assert.equal(answersFromFlags({ 'require-issue': true }).requireIssueReference, true);
  assert.deepEqual(answersFromFlags({}), {});
});

test('--require-issue rejects any other value with a clear message', () => {
  assert.throws(() => parseArgs(['new', '--require-issue=maybe']), (error) => error instanceof ArgError && /--require-issue.*true or false/.test(error.message));
  assert.throws(() => parseArgs(['new', '--no-require-issue=true']), (error) => error instanceof ArgError && /--no-require-issue/.test(error.message));
});

test('configure --no-require-issue stores false and --require-issue stores true', async () => {
  await withTempDir(async (dir) => {
    const read = async () => JSON.parse(await readFile(join(dir, 'hot-start-gh.json'), 'utf8')).answers.requireIssueReference;
    assert.equal(cli(['configure', dir, '--yes', '--name', 'demo', '--no-require-issue']).status, 0);
    assert.equal(await read(), false);
    assert.equal(cli(['configure', dir, '--yes', '--require-issue']).status, 0);
    assert.equal(await read(), true);
  });
});

test('layer flags keep their previous behaviour', () => {
  assert.equal(parseArgs(['new', '--layer-docs']).flags['layer-docs'], true);
  assert.equal(parseArgs(['new', '--no-layer-docs']).flags['layer-docs'], false);
  assert.deepEqual(answersFromFlags({ 'layer-docs': false, 'layer-ci': true }).layers, { docs: false, ci: true });
  assert.equal(answersFromFlags({ name: 'x' }).name, 'x');
  assert.throws(() => parseArgs(['new', '--no-name']), /--no-name is not an option/);
});

// #100.5: an unknown command is one line.
test('an unknown command prints one line on stderr and exits 1', () => {
  const result = cli(['foo']);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, 'unknown command: foo; run hot-start-gh --help\n');
});

test('--help prints the full help on stdout and no command still prints it', () => {
  const help = cli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /^hot-start-gh \d/);
  assert.equal(help.stderr, '');
  const bare = cli([]);
  assert.equal(bare.status, 0);
  assert.equal(bare.stdout, help.stdout);
});

test('--require-issue takes a literal true/false token as its value', async () => {
  await withTempDir(async (dir) => {
    const result = cli(['configure', dir, '--yes', '--name', 'demo', '--require-issue', 'false']);
    assert.equal(result.status, 0, result.stderr);
    const manifest = JSON.parse(await readFile(join(dir, 'hot-start-gh.json'), 'utf8'));
    assert.equal(manifest.answers.requireIssueReference, false);
  });
});

test('every confirm flag row is separated from its prompt by a space', () => {
  const help = buildHelp({ version: '0.5.0' });
  for (const q of QUESTIONS.filter((x) => !x.layer && x.type === 'confirm')) {
    assert.ok(!help.includes(`--no-${q.flag}${q.prompt}`), `--no-${q.flag} runs into its prompt`);
  }
});
