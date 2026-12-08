import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildPlan } from '../src/plan.mjs';
import { resolveDefaults } from '../src/questions.mjs';

const TOOL = 'tools/check-issues.mjs';
const answers = resolveDefaults({ name: 'demo' });

function generated(given = answers) {
  return buildPlan(given, { baseVersion: '0.2.0' }).files;
}

async function withTool(run) {
  const source = generated().get(TOOL);
  assert.ok(source, `${TOOL} is part of the generated plan`);
  const dir = await mkdtemp(join(tmpdir(), 'hot-start-gh-check-issues-'));
  try {
    const file = join(dir, 'tool.mjs');
    await writeFile(file, source, 'utf8');
    const module = await import(pathToFileURL(file).href);
    return await run(module.main);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function capture() {
  const chunks = [];
  return { write: (t) => (chunks.push(String(t)), true), text: () => chunks.join('') };
}

function fakeGh(issues, { fail = false } = {}) {
  const calls = [];
  const gh = (args) => {
    calls.push(args);
    if (fail) return { ok: false, stdout: '', stderr: 'gh: not logged in' };
    return { ok: true, stdout: JSON.stringify(issues), stderr: '' };
  };
  return { gh, calls };
}

const labels = (...names) => names.map((name) => ({ name }));

async function run(issues, options) {
  const { gh, calls } = fakeGh(issues, options);
  const out = capture();
  const err = capture();
  const code = await withTool((main) => main({ argv: [], gh, out, err }));
  return { code, calls, out: out.text(), err: err.text() };
}

test('lists an issue that lacks priority', async () => {
  const r = await run([{ number: 7, title: 'No rank', labels: labels('type:bug', 'impact:internal') }]);
  assert.match(r.out, /#7\b.*priority/);
  assert.doesNotMatch(r.out, /#7\b.*impact/);
  assert.match(r.out, /1 open issue/);
});

test('lists an issue that lacks impact', async () => {
  const r = await run([{ number: 8, title: 'No impact', labels: labels('type:bug', 'priority:P2') }]);
  assert.match(r.out, /#8\b.*impact/);
  assert.doesNotMatch(r.out, /#8\b.*priority/);
});

test('lists both when both are missing', async () => {
  const r = await run([{ number: 9, title: 'Bare', labels: labels('status:needs-triage') }]);
  assert.match(r.out, /#9\b.*priority.*impact/);
});

test('is silent about a complete issue and says every issue is ranked', async () => {
  const r = await run([{ number: 1, title: 'Done', labels: labels('type:bug', 'priority:P1', 'impact:user-facing') }]);
  assert.doesNotMatch(r.out, /#1\b/);
  assert.match(r.out, /every open issue is ranked/);
  assert.equal(r.code, 0);
});

test('only reads: the single gh call is issue list', async () => {
  const r = await run([{ number: 7, title: 'x', labels: [] }]);
  assert.equal(r.calls.length, 1);
  assert.deepEqual(r.calls[0].slice(0, 2), ['issue', 'list']);
  assert.ok(r.calls[0].includes('--state') && r.calls[0].includes('open'));
  assert.ok(!r.calls.some((c) => c.includes('edit') || c[0] === 'label'));
});

test('exits 0 even when it lists issues', async () => {
  const r = await run([{ number: 7, title: 'x', labels: [] }]);
  assert.equal(r.code, 0);
});

test('exits 1 and prints the gh error to stderr when gh fails', async () => {
  const r = await run([], { fail: true });
  assert.equal(r.code, 1);
  assert.match(r.err, /gh: not logged in/);
  assert.equal(r.out, '');
});

test('--help exits 0 and an unknown argument exits 2', async () => {
  const { gh, calls } = fakeGh([]);
  const out = capture();
  const err = capture();
  assert.equal(await withTool((main) => main({ argv: ['--help'], gh, out, err })), 0);
  assert.match(out.text(), /Usage/);
  const err2 = capture();
  assert.equal(await withTool((main) => main({ argv: ['--nope'], gh, out: capture(), err: err2 })), 2);
  assert.match(err2.text(), /unknown argument: --nope/);
  assert.equal(calls.length, 0);
});

test('generated AGENTS.md carries the label rule and the report when labels are on', () => {
  const agents = generated().get('AGENTS.md');
  assert.match(agents, /gh issue create/);
  assert.match(agents, /--label/);
  assert.match(agents, /check-issues/);
  assert.doesNotMatch(agents, /\{\{/);
});

test('generated AGENTS.md does not mention the tool when labels are off', () => {
  const files = generated(resolveDefaults({ name: 'demo', layers: { labels: false } }));
  const agents = files.get('AGENTS.md');
  assert.doesNotMatch(agents, /check-issues/);
  assert.doesNotMatch(agents, /gh issue create/);
  assert.equal(files.has(TOOL), false);
});
