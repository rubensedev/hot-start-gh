import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runNew } from '../src/index.mjs';
import { checkWorkflow, extractRunCommands } from '../tools/e2e.mjs';
import { withTempDir, listFiles, readText } from './helpers.mjs';

const silent = { log() {} };

// Every `run:` step of every generated workflow must be satisfiable by the
// files the scaffold generated. No network: this is the static half of #89.
async function unsatisfiedSteps(target) {
  const files = new Set(await listFiles(target));
  const workflowDir = join(target, '.github/workflows');
  const names = (await readdir(workflowDir)).filter((name) => name.endsWith('.yml'));
  const problems = [];
  for (const name of names) {
    const text = await readText(target, `.github/workflows/${name}`);
    problems.push(...checkWorkflow(name, text, (path) => files.has(path)));
  }
  return { problems, count: names.length };
}

const COMBINATIONS = [
  ['default answers', {}],
  ['package manager none', { 'package-manager': 'none' }],
  ['docs layer off', { 'layer-docs': false }],
  ['release layer off', { 'layer-release': false }],
  ['project layer off', { 'layer-project': false }],
  ['pnpm with a test command', { 'package-manager': 'pnpm', 'test-command': 'node --test' }],
];

for (const [label, flags] of COMBINATIONS) {
  test(`every workflow step is satisfiable by the generated files: ${label}`, async () => {
    await withTempDir(async (dir) => {
      const target = join(dir, 'app');
      await runNew({ args: [target], flags: { yes: true, name: 'demo-project', ...flags }, baseVersion: '0.1.0', out: silent });
      const { problems, count } = await unsatisfiedSteps(target);
      assert.ok(count > 0, 'the scaffold generated no workflow to check');
      assert.deepEqual(problems, [], problems.map((p) => `${p.workflow}: step "${p.step}" ${p.reason}`).join('\n'));
    });
  });
}

test('the checker fails, naming workflow, step and file, for a step that names a missing file', () => {
  const broken = ['name: broken', 'jobs:', '  a:', '    steps:', '      - name: Gone', '        run: node tools/not-there.mjs --flag'].join('\n');
  const problems = checkWorkflow('broken.yml', broken, () => false);
  assert.equal(problems.length, 1);
  assert.equal(problems[0].workflow, 'broken.yml');
  assert.match(problems[0].step, /node tools\/not-there\.mjs/);
  assert.equal(problems[0].missing, 'tools/not-there.mjs');
});

test('the checker fails an install step when there is no package.json, and accepts it when there is', () => {
  const text = ['jobs:', '  a:', '    steps:', '      - run: npm install', '      - run: node --test'].join('\n');
  const without = checkWorkflow('ci.yml', text, () => false);
  assert.equal(without.length, 1);
  assert.equal(without[0].missing, 'package.json');
  assert.deepEqual(checkWorkflow('ci.yml', text, (path) => path === 'package.json'), []);
});

test('the checker reads block bodies and ignores scripts it cannot resolve statically', () => {
  const text = [
    'steps:',
    '  - name: Block',
    '    run: |',
    '      set -euo pipefail',
    '      node tools/a.mjs --x',
    '      echo "node tools/ignored.mjs"',
    '  - run: node "$SCRIPT"',
    '  - run: gh label create x',
  ].join('\n');
  const commands = extractRunCommands(text).map((entry) => entry.command);
  assert.ok(commands.includes('node tools/a.mjs --x'));
  const problems = checkWorkflow('b.yml', text, (path) => path === 'tools/a.mjs');
  assert.deepEqual(problems, []);
});
