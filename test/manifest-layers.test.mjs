import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runNew, runConfigure, runUpgrade } from '../src/index.mjs';
import { parseManifest, buildManifest, hash } from '../src/manifest.mjs';
import { askAnswers, resolveDefaults, validateAnswers, visibleQuestions } from '../src/questions.mjs';
import { withTempDir } from './helpers.mjs';

const VERSION = '0.1.0';
const BIN = fileURLToPath(new URL('../bin/hot-start-gh.mjs', import.meta.url));
const silent = { log() {} };
const OFF = { 'layer-ci': false, 'layer-hooks': false };

const layerKeys = (answers) => Object.keys(answers).filter((key) => key.startsWith('layer:'));
const read = async (target) => readFile(join(target, 'hot-start-gh.json'), 'utf8');

async function scaffold(dir, flags = {}) {
  const target = join(dir, 'app');
  await runNew({ args: [target], flags: { yes: true, name: 'demo-project', ...flags }, baseVersion: VERSION, out: silent });
  return target;
}

// What a manifest written before this change looked like: the same answers plus
// a layer:<id> copy of every layer toggle.
async function legacy(target) {
  const manifest = JSON.parse(await read(target));
  for (const [id, value] of Object.entries(manifest.answers.layers)) manifest.answers[`layer:${id}`] = value;
  const text = `${JSON.stringify(manifest, null, 2)}\n`;
  await writeFile(join(target, 'hot-start-gh.json'), text);
  return { manifest, text };
}

function bin(target, extra) {
  return spawnSync(process.execPath, [BIN, 'upgrade', target, ...extra], { encoding: 'utf8' });
}

test('new stores each layer once, under answers.layers', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    const { answers } = JSON.parse(await read(target));
    assert.equal(answers.layers.ci, false);
    assert.equal(answers.layers.hooks, false);
    assert.equal(answers.layers.docs, true);
    assert.deepEqual(layerKeys(answers), []);
  });
});

test('the CLI `new --yes --no-layer-ci --no-layer-hooks` writes no layer:* key', async () => {
  await withTempDir(async (dir) => {
    const target = join(dir, 'j');
    const run = spawnSync(process.execPath, [BIN, 'new', target, '--yes', '--no-layer-ci', '--no-layer-hooks'], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    const { answers } = JSON.parse(await read(target));
    assert.equal(answers.layers.ci, false);
    assert.deepEqual(layerKeys(answers), []);
  });
});

test('configure on an empty project writes no layer:* key', async () => {
  await withTempDir(async (dir) => {
    const target = join(dir, 'empty');
    await mkdir(target);
    await runConfigure({ args: [target], flags: { yes: true, name: 'demo-project', ...OFF }, baseVersion: VERSION, out: silent });
    const { answers } = JSON.parse(await read(target));
    assert.equal(answers.layers.ci, false);
    assert.deepEqual(layerKeys(answers), []);
  });
});

test('upgrade --apply keeps the manifest free of layer:* keys', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    await runUpgrade({ args: [target], flags: { apply: true }, baseVersion: '0.2.0', out: silent });
    const { answers } = JSON.parse(await read(target));
    assert.equal(answers.layers.ci, false);
    assert.deepEqual(layerKeys(answers), []);
  });
});

test('buildManifest strips layer:* keys defensively', () => {
  const manifest = buildManifest({
    version: VERSION,
    answers: { name: 'x', layers: { ci: false }, 'layer:ci': true },
    files: new Map(),
  });
  assert.deepEqual(manifest.answers, { name: 'x', layers: { ci: false } });
});

test('an old manifest with layer:* keys is accepted by parseManifest', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    const { text } = await legacy(target);
    const parsed = parseManifest(text);
    assert.equal(parsed.answers['layer:ci'], false);
    assert.equal(parsed.answers.layers.ci, false);
  });
});

test('upgrade (dry run and --check) reports an old manifest as up to date and writes nothing', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    const { text } = await legacy(target);
    const result = await runUpgrade({ args: [target], flags: {}, baseVersion: VERSION, out: silent });
    assert.equal(result.pending.length, 0);
    assert.equal(result.applied, false);
    for (const extra of [[], ['--check']]) {
      const run = bin(target, extra);
      assert.equal(run.status, 0, run.stdout + run.stderr);
      assert.match(run.stdout, /up to date/);
    }
    assert.equal(await read(target), text);
  });
});

test('upgrade --apply migrates an old manifest once, keeping everything else', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    const { manifest: before } = await legacy(target);
    const apply = () => runUpgrade({ args: [target], flags: { apply: true }, baseVersion: VERSION, out: silent });
    const result = await apply();
    assert.equal(result.applied, true);
    const after = JSON.parse(await read(target));
    assert.deepEqual(layerKeys(after.answers), []);
    assert.equal(after.answers.layers.ci, false);
    assert.equal(after.generatedAt, before.generatedAt);
    assert.equal(after.baseVersion, before.baseVersion);
    assert.deepEqual(after.managed, before.managed);
    const once = await read(target);
    await apply();
    assert.equal(await read(target), once);
  });
});

test('configure drops layer:* keys from an old manifest and a layer that was off stays off', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir, OFF);
    await legacy(target);
    await runConfigure({ args: [target], flags: {}, baseVersion: VERSION, out: silent });
    const { answers } = JSON.parse(await read(target));
    assert.deepEqual(layerKeys(answers), []);
    assert.equal(answers.layers.ci, false);
    assert.equal(answers.layers.hooks, false);
    assert.equal(answers.name, 'demo-project');
  });
});

test('resolveDefaults and askAnswers keep layers in answers.layers only', async () => {
  const resolved = resolveDefaults({ name: 'x', layers: { ci: false }, 'layer:ci': true });
  assert.deepEqual(layerKeys(resolved), []);
  assert.equal(resolved.layers.ci, false);
  assert.deepEqual(validateAnswers(resolved), []);

  const asked = [];
  const answers = await askAnswers({
    given: { name: 'x' },
    ask: async (question, current) => {
      asked.push(question.id);
      return question.layer === 'ci' ? false : current;
    },
  });
  assert.ok(asked.includes('layer:ci'));
  assert.equal(answers.layers.ci, false);
  assert.equal(answers.layers.docs, true);
  assert.deepEqual(layerKeys(answers), []);
  assert.ok(visibleQuestions(answers).some((question) => question.id === 'layer:ci'));
});

test('an interactive layer question is offered the current toggle as its default', async () => {
  const seen = {};
  await askAnswers({
    given: { name: 'x' },
    defaults: { layers: { ci: false } },
    ask: async (question, current) => {
      if (question.layer) seen[question.layer] = current;
      return current;
    },
  });
  assert.equal(seen.ci, false);
  assert.equal(seen.docs, true);
});

test('--accept and --forget never write the legacy layer keys back', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir);
    await legacy(target);
    await writeFile(join(target, 'AGENTS.md'), '# my own agents file\n');

    // A baseline that differs from what this version generates makes the local edit a conflict.
    const manifest = JSON.parse(await read(target));
    manifest.managed['AGENTS.md'] = hash('# an older generated version\n');
    await writeFile(join(target, 'hot-start-gh.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    await writeFile(join(target, '.hot-start-gh/baseline/AGENTS.md'), '# an older generated version\n');

    await runUpgrade({ args: [target], flags: { accept: 'AGENTS.md' }, baseVersion: VERSION, out: silent });

    assert.deepEqual(layerKeys(JSON.parse(await read(target)).answers), []);
  });
});

test('a migration keeps answers.layers when a legacy layer:* copy disagrees with it', async () => {
  await withTempDir(async (dir) => {
    const target = await scaffold(dir);
    const manifest = JSON.parse(await read(target));
    manifest.answers.layers.ci = false;
    manifest.answers['layer:ci'] = true;
    await writeFile(join(target, 'hot-start-gh.json'), `${JSON.stringify(manifest, null, 2)}\n`);

    await runUpgrade({ args: [target], flags: { apply: true }, baseVersion: VERSION, out: silent });

    const { answers } = JSON.parse(await read(target));
    assert.equal(answers.layers.ci, false, 'the structured answer is the source of truth');
    assert.deepEqual(layerKeys(answers), []);
  });
});
