import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile, chmod } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildPlan } from '../src/plan.mjs';
import { resolveDefaults } from '../src/questions.mjs';

// The validator is a template, so it is tested where a project would see it:
// rendered by the plan, written to disk and imported as the hook would run it.
async function loadValidator({ requireIssueReference }) {
  const plan = buildPlan(resolveDefaults({ name: 'demo-project', requireIssueReference }), { baseVersion: '0.2.0' });
  const source = plan.files.get('tools/validate-commit-msg.mjs');
  assert.ok(source, 'the hooks layer ships the validator');
  const dir = await mkdtemp(join(tmpdir(), 'hot-start-gh-validator-'));
  const path = join(dir, 'validate-commit-msg.mjs');
  await writeFile(path, source, 'utf8');
  try {
    return (await import(pathToFileURL(path).href)).validate;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const strict = await loadValidator({ requireIssueReference: true });
const relaxed = await loadValidator({ requireIssueReference: false });

test('accepts a conventional commit with a scope and an issue reference', () => {
  assert.deepEqual(strict('feat(scope): add the thing (#12)'), { ok: true, problems: [] });
});

test('accepts a breaking change marker', () => {
  assert.equal(strict('fix(api)!: drop the legacy field (#34)').ok, true);
});

test('accepts every documented type', () => {
  for (const type of ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']) {
    assert.equal(strict(`${type}: do the thing (#7)`).ok, true, type);
  }
});

test('rejects a subject that names no issue', () => {
  const result = strict('feat(scope): add the thing');
  assert.equal(result.ok, false);
  assert.match(result.problems.join(' '), /must end with the issue it belongs to/);
});

test('rejects an issue reference that is not a number', () => {
  assert.equal(strict('feat: add the thing (#abc)').ok, false);
});

test('a commit with no issue says so explicitly', () => {
  assert.equal(strict('chore(deps): bump the runner [no-issue]').ok, true);
});

test('the reference is optional when the project turns the rule off', () => {
  assert.equal(relaxed('feat(scope): add the thing').ok, true);
  assert.equal(relaxed('feat(scope): add the thing (#12)').ok, true);
});

test('rejects a capitalised type', () => {
  assert.equal(strict('Feat: add the thing (#1)').ok, false);
});

test('rejects a missing colon', () => {
  assert.equal(strict('feat add the thing (#1)').ok, false);
});

test('rejects a subject over the limit', () => {
  const long = `feat: ${'a'.repeat(120)} (#1)`;
  assert.equal(strict(long).ok, false);
});

test('rejects a subject that ends with a period', () => {
  assert.equal(strict('feat: add the thing. (#1)').ok, false);
});

test('ignores merge, revert and fixup commits', () => {
  for (const header of ['Merge branch main into develop', 'Revert "feat: x"', 'fixup! feat: x (#1)', 'squash! feat: x']) {
    assert.equal(strict(`${header}\n`).ok, true, header);
  }
});

test('ignores comment lines and blank lines', () => {
  assert.equal(strict('# a comment\n\nfeat: add the thing (#1)\n').ok, true);
});

test('rejects an empty message', () => {
  assert.equal(strict('\n\n').ok, false);
  assert.equal(strict('# only comments\n').ok, false);
});

// post-merge runs real git: a bare remote, a clone, and a squash-merged branch.
test('post-merge deletes a squash-merged branch whose remote is gone, and keeps a live one', async () => {
  const plan = buildPlan(resolveDefaults({ name: 'demo-project' }), { baseVersion: '0.2.0' });
  const hook = plan.files.get('.githooks/post-merge');
  const root = await mkdtemp(join(tmpdir(), 'hot-start-gh-postmerge-'));
  const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout;
  };
  try {
    const remote = join(root, 'remote.git');
    const work = join(root, 'work');
    git(root, 'init', '--bare', '-b', 'main', remote);
    git(root, 'clone', remote, work);
    git(work, 'checkout', '-b', 'main');
    await writeFile(join(work, 'a.txt'), 'a\n');
    git(work, 'add', '.');
    git(work, 'commit', '-m', 'init');
    git(work, 'push', '-u', 'origin', 'main');
    for (const name of ['feat/squashed', 'feat/alive']) {
      git(work, 'checkout', '-b', name, 'main');
      await writeFile(join(work, `${name.replace('/', '-')}.txt`), 'x\n');
      git(work, 'add', '.');
      git(work, 'commit', '-m', name);
      git(work, 'push', '-u', 'origin', name);
    }
    git(work, 'checkout', 'main');
    git(work, 'merge', '--squash', 'feat/squashed');
    git(work, 'commit', '-m', 'squash feat/squashed');
    git(work, 'push', 'origin', 'main');
    git(work, 'push', 'origin', '--delete', 'feat/squashed');

    const hookPath = join(root, 'post-merge');
    await writeFile(hookPath, hook, 'utf8');
    await chmod(hookPath, 0o755);
    const run = spawnSync('sh', [hookPath], { cwd: work, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /deleted feat\/squashed \(its remote branch is gone/);

    const branches = git(work, 'branch', '--format=%(refname:short)');
    assert.equal(branches.includes('feat/squashed'), false, 'the squash-merged branch is pruned');
    assert.equal(branches.includes('feat/alive'), true, 'a branch whose remote still exists is kept');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
