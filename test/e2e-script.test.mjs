import { test } from 'node:test';
import assert from 'node:assert/strict';
import { main, plan, assertDeletable, REPO_PREFIX } from '../tools/e2e.mjs';

function sink() {
  const chunks = [];
  return { write(text) { chunks.push(String(text)); }, text() { return chunks.join(''); } };
}

const NOW = () => new Date(Date.UTC(2026, 11, 8, 10, 20, 30));
const io = { makeTempDir: () => '/tmp/fake-e2e', pathExists: () => true, removeDir() {}, writeFile() {}, readWorkflows: () => [], writeFile() {}, readWorkflows: () => [], sleep: async () => {} };

// A fake backend for gh, git and node. `fail(line)` decides which call fails;
// `line` is the command followed by its arguments.
function fakeRun({ fail = () => false, scopes = 'repo, workflow, delete_repo, project' } = {}) {
  const calls = [];
  const run = (command, args = [], options = {}) => {
    const line = `${command === process.execPath ? 'node' : command} ${args.join(' ')}`;
    calls.push({ line, command, args, options });
    if (fail(line)) return { ok: false, code: 1, stdout: '', stderr: `fake failure: ${line}` };
    if (line.startsWith('gh auth status')) return { ok: true, code: 0, stdout: `Token scopes: ${scopes}`, stderr: '' };
    if (line.startsWith('gh api user')) return { ok: true, code: 0, stdout: 'tester', stderr: '' };
    return { ok: true, code: 0, stdout: '', stderr: '' };
  };
  return { run, calls };
}

async function go(argv, backend, env = {}) {
  const out = sink();
  const err = sink();
  const code = await main({ argv, env, run: backend.run, out, err, now: NOW, io });
  return { code, out: out.text(), err: err.text() };
}

const SETUP_FAILS = (line) => line.includes('tools/setup.mjs');

test('without --confirm nothing is executed and the plan is printed (exit 0)', async () => {
  const backend = fakeRun();
  const result = await go([], backend);
  assert.equal(result.code, 0);
  assert.equal(backend.calls.length, 0);
  assert.match(result.out, /dry run/i);
  for (const step of plan()) assert.ok(result.out.includes(step.name), `the plan output omits ${step.name}`);
  assert.match(result.out, /--confirm/);
});

test('--help prints the usage and executes nothing', async () => {
  const backend = fakeRun();
  const result = await go(['--help'], backend);
  assert.equal(result.code, 0);
  assert.equal(backend.calls.length, 0);
  assert.match(result.out, /--visibility/);
  assert.match(result.out, /--keep/);
});

test('with CI set and no --confirm it refuses (exit 1) and executes nothing', async () => {
  const backend = fakeRun();
  const result = await go([], backend, { CI: 'true' });
  assert.equal(result.code, 1);
  assert.equal(backend.calls.length, 0);
  assert.match(result.err, /CI/);
});

test('plan() order is the documented sequence', () => {
  assert.deepEqual(
    plan().map((step) => step.name),
    ['preflight', 'scaffold', 'static check', 'create repository', 'setup', 'branch assertions', 'feature pull request', 'release train', 'release', 'cleanup'],
  );
  for (const step of plan()) assert.ok(step.intent.length > 10);
});

test('the repository name carries the e2e prefix and the UTC timestamp', async () => {
  const backend = fakeRun({ fail: SETUP_FAILS });
  await go(['--confirm'], backend);
  const create = backend.calls.find((call) => call.line.startsWith('gh repo create'));
  assert.ok(create, 'gh repo create was never called');
  assert.equal(create.args[2], 'tester/hot-start-gh-e2e-20261208102030');
  assert.equal(REPO_PREFIX, 'hot-start-gh-e2e-');
});

test('cleanup refuses to delete a name without the prefix or one this run did not create', () => {
  assert.throws(() => assertDeletable('someone/precious-repo', new Set(['someone/precious-repo'])), /hot-start-gh-e2e-/);
  assert.throws(() => assertDeletable('tester/hot-start-gh-e2e-20261208102030', new Set()), /created by this run/);
  assert.doesNotThrow(() => assertDeletable('tester/hot-start-gh-e2e-20261208102030', new Set(['tester/hot-start-gh-e2e-20261208102030'])));
});

test('a failing step stops the sequence but the cleanup still runs and deletes the created repository', async () => {
  const backend = fakeRun({ fail: SETUP_FAILS });
  const result = await go(['--confirm'], backend);
  assert.equal(result.code, 1);
  const lines = backend.calls.map((call) => call.line);
  assert.ok(lines.some((line) => line.startsWith('gh repo create')));
  assert.ok(!lines.some((line) => line.startsWith('gh pr create')), 'steps after the failure must not run');
  assert.ok(lines.some((line) => line.startsWith('gh repo delete tester/hot-start-gh-e2e-')), 'cleanup must delete');
  assert.match(result.out, /FAIL/);
});

test('a failure before the repository exists deletes nothing', async () => {
  const backend = fakeRun({ fail: (line) => line.startsWith('gh auth status') });
  const result = await go(['--confirm'], backend);
  assert.equal(result.code, 1);
  assert.ok(!backend.calls.some((call) => call.line.startsWith('gh repo delete')));
  assert.ok(!backend.calls.some((call) => call.line.startsWith('gh repo create')));
});

test('--keep skips the delete and says the repository was kept', async () => {
  const backend = fakeRun({ fail: SETUP_FAILS });
  const result = await go(['--confirm', '--keep'], backend);
  assert.equal(result.code, 1);
  assert.ok(!backend.calls.some((call) => call.line.startsWith('gh repo delete')));
  assert.match(result.out, /kept/i);
});

test('a missing delete_repo scope prints the human instructions and exits 1', async () => {
  const base = fakeRun({ fail: SETUP_FAILS });
  const run = (command, args, options) => {
    const line = `${command} ${(args || []).join(' ')}`;
    if (line.startsWith('gh repo delete')) {
      base.calls.push({ line, command, args, options });
      return { ok: false, code: 1, stdout: '', stderr: 'HTTP 403: This API operation needs the "delete_repo" scope.' };
    }
    return base.run(command, args, options);
  };
  const out = sink();
  const err = sink();
  const code = await main({ argv: ['--confirm'], env: {}, run, out, err, now: NOW, io });
  const text = out.text() + err.text();
  assert.equal(code, 1);
  assert.match(text, /gh auth refresh -s delete_repo/);
  assert.match(text, /gh repo delete tester\/hot-start-gh-e2e-20261208102030 --yes/);
});

test('--visibility rejects anything but public or private', async () => {
  const backend = fakeRun();
  const result = await go(['--confirm', '--visibility', 'internal'], backend);
  assert.equal(result.code, 2);
  assert.equal(backend.calls.length, 0);
});
