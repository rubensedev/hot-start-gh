#!/usr/bin/env node
/**
 * Opt-in end-to-end smoke test of the GitHub layer against a REAL throwaway
 * repository (#89). The unit tests use an injectable `gh`, which cannot see a
 * defect in a real `gh` invocation or in real GitHub behaviour; this script can.
 *
 * It scaffolds with the CLI of this checkout, pushes the result to a new
 * repository named `hot-start-gh-e2e-<UTC timestamp>`, runs the scaffold's own
 * `setup.mjs`, opens a feature pull request, merges the release train, waits for
 * the release workflow and the first release (v0.1.0), then deletes what it created.
 *
 * Nothing real happens without `--confirm`. It is never part of `npm test`
 * and never runs in CI. See docs/knowledge/e2e.md.
 *
 * The logic is injectable: `main({ argv, env, run, out, err, now, io })` takes
 * the command backend, and `plan()` returns the ordered steps without running
 * anything, so a test can assert the sequence with no GitHub.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, rmSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const REPO_PREFIX = 'hot-start-gh-e2e-';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const POLL_MS = 15_000;
const FEATURE_BRANCH = 'feat/e2e-smoke';

const STEPS = [
  { id: 'preflight', name: 'preflight', intent: 'Check gh authentication and token scopes, and print the node and git versions.' },
  { id: 'scaffold', name: 'scaffold', intent: 'Scaffold a project into a temp directory with the CLI of this checkout and assert the generated files exist.' },
  { id: 'static', name: 'static check', intent: 'Assert every run: step of every generated workflow is satisfiable by the generated files.' },
  { id: 'create', name: 'create repository', intent: `Create the throwaway repository ${REPO_PREFIX}<timestamp> with gh and push the scaffold to main.` },
  { id: 'setup', name: 'setup', intent: "Run the scaffold's own tools/setup.mjs, then its --check, setup-branches --check and setup-actions --check." },
  { id: 'branches', name: 'branch assertions', intent: 'Assert through gh api: develop exists, both branches are protected, delete_branch_on_merge is on.' },
  { id: 'feature', name: 'feature pull request', intent: 'Open feat/e2e-smoke into develop, wait for the checks workflow to succeed, merge it.' },
  { id: 'train', name: 'release train', intent: 'Open develop into main, wait for the checks workflow to succeed, merge it.' },
  { id: 'release', name: 'release', intent: 'Wait for the release workflow, merge the release-please pull request, wait for Release v0.1.0 and the develop sync.' },
  { id: 'cleanup', name: 'cleanup', intent: 'Delete the repository this run created (unless --keep) and the temp directory.' },
];

/** The ordered steps, each `{ id, name, intent }`. Pure: executes nothing. */
export function plan() {
  return STEPS.map((step) => ({ ...step }));
}

// ---------------------------------------------------------------------------
// Static half: every `run:` step of a workflow is satisfiable by the files.
// ---------------------------------------------------------------------------

function indentOf(line) {
  return line.length - line.trimStart().length;
}

/**
 * Read the `run:` steps of a workflow with a small line-based reader (no YAML
 * dependency). A block body (`run: |`, `run: >-`) yields one entry per line.
 * Returns `[{ name, command }]`.
 */
export function extractRunCommands(text) {
  const lines = String(text).split(/\r?\n/);
  const found = [];
  let stepName = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\s*-\s/.test(line)) stepName = null;
    const named = line.match(/^\s*(?:-\s+)?name:\s*(.+?)\s*$/);
    if (named) stepName = named[1].replace(/^["']|["']$/g, '');
    const match = line.match(/^(\s*)(-\s+)?run:\s*(.*?)\s*$/);
    if (!match) continue;
    const keyIndent = match[1].length + (match[2] ? match[2].length : 0);
    const value = match[3];
    if (/^[|>][+-]?$/.test(value)) {
      for (let next = index + 1; next < lines.length; next += 1) {
        const body = lines[next];
        if (body.trim() !== '' && indentOf(body) <= keyIndent) break;
        const command = body.trim();
        if (command && !command.startsWith('#')) found.push({ name: stepName, command });
        index = next;
      }
    } else if (value) {
      found.push({ name: stepName, command: value.replace(/^(["'])(.*)\1$/, '$2') });
    }
  }
  return found;
}

const PACKAGE_MANAGERS = new Set(['npm', 'pnpm', 'yarn']);
const SCRIPT_FILE = /\.(mjs|cjs|js)$/;

function segments(command) {
  return command.split(/&&|\|\||;|\|/).map((part) => part.trim()).filter(Boolean);
}

/**
 * Check one workflow. `exists(path)` says whether a repository-relative file
 * was generated. Returns the unsatisfiable steps as
 * `{ workflow, step, missing, reason }`; an empty list means every step holds.
 */
export function checkWorkflow(workflow, text, exists) {
  const problems = [];
  for (const { name, command } of extractRunCommands(text)) {
    const step = name ? `${name} (${command})` : command;
    for (const segment of segments(command)) {
      const tokens = segment.split(/\s+/);
      if (tokens[0] === 'node') {
        const target = tokens.slice(1).find((token) => !token.startsWith('-'));
        if (!target || /[$`{}]|^["']/.test(target) || !SCRIPT_FILE.test(target)) continue;
        const path = target.replace(/^\.\//, '');
        if (!exists(path)) problems.push({ workflow, step, missing: path, reason: `names ${path}, which the scaffold does not generate` });
      } else if (PACKAGE_MANAGERS.has(tokens[0]) && !/\s(-g|--global)(\s|$)/.test(segment)) {
        if (!exists('package.json')) {
          problems.push({ workflow, step, missing: 'package.json', reason: 'runs a package manager but the scaffold generates no package.json' });
        }
      }
    }
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Guards and helpers.
// ---------------------------------------------------------------------------

/** Throws unless `fullName` (`owner/name`) is a repository this run created, with the e2e prefix. */
export function assertDeletable(fullName, created) {
  const name = String(fullName).split('/').pop();
  if (!name.startsWith(REPO_PREFIX)) {
    throw new Error(`refusing to delete ${fullName}: the name does not start with ${REPO_PREFIX}`);
  }
  if (!created.has(fullName)) {
    throw new Error(`refusing to delete ${fullName}: it was not created by this run`);
  }
}

export function parseScopes(text) {
  const match = String(text).match(/token scopes:\s*(.+)/i);
  if (!match) return null;
  return match[1].split(',').map((scope) => scope.replace(/['"\s]/g, '')).filter(Boolean);
}

function stamp(date) {
  return date.toISOString().replace(/\D/g, '').slice(0, 14);
}

function parseJson(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

// On Windows the arguments are joined into one command line, so an argument
// carrying a space arrives as several. Same pattern as tools/setup-branches.mjs.
const NEEDS_QUOTING = /[\s"]/;

function windowsSafe(args) {
  if (process.platform !== 'win32') return args;
  return args.map((arg) => (NEEDS_QUOTING.test(String(arg)) ? `"${String(arg).replace(/"/g, '\\"')}"` : arg));
}

/** The default backend: the real command, never interactive. */
export function defaultRun(command, args = [], options = {}) {
  const viaShell = process.platform === 'win32' && command !== process.execPath;
  const result = spawnSync(command, viaShell ? windowsSafe(args) : args, {
    encoding: 'utf8',
    shell: viaShell,
    cwd: options.cwd,
    env: { ...process.env, GH_PROMPT_DISABLED: '1' },
    maxBuffer: 32 * 1024 * 1024,
  });
  return {
    ok: !result.error && result.status === 0,
    code: result.status,
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim() || (result.error ? String(result.error.message) : ''),
  };
}

const DEFAULT_IO = {
  makeTempDir: () => mkdtempSync(join(tmpdir(), 'hot-start-gh-e2e-')),
  pathExists: (path) => existsSync(path),
  removeDir: (path) => rmSync(path, { recursive: true, force: true }),
  writeFile: (path, text) => writeFileSync(path, text),
  readWorkflows: (dir) => readdirSync(dir).filter((name) => name.endsWith('.yml')).map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') })),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  pollMs: POLL_MS,
};

const HELP =
  'Usage: node tools/e2e.mjs [--confirm] [--visibility public|private] [--keep] [--owner <login>] [--timeout <minutes>]\n' +
  '  End-to-end smoke test of the GitHub layer against a real throwaway repository.\n' +
  '  --confirm             REQUIRED to do anything real; without it the plan is printed (dry run)\n' +
  '  --visibility <v>      public (default) or private\n' +
  '  --keep                do not delete the repository at the end\n' +
  '  --owner <login>       account that owns the repository (default: the authenticated user)\n' +
  '  --timeout <minutes>   bound for each wait (default 25)\n' +
  '  --help                this text\n' +
  `  The repository is named ${REPO_PREFIX}<UTC yyyymmddhhmmss>. Never part of npm test or CI.\n`;

function parseArgs(argv) {
  const options = { confirm: false, visibility: 'public', keep: false, owner: null, timeout: 25, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = (flag) => (arg.startsWith(`${flag}=`) ? arg.slice(flag.length + 1) : argv[(index += 1)]);
    if (arg === '--confirm') options.confirm = true;
    else if (arg === '--keep') options.keep = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--visibility' || arg.startsWith('--visibility=')) options.visibility = value('--visibility');
    else if (arg === '--owner' || arg.startsWith('--owner=')) options.owner = value('--owner');
    else if (arg === '--timeout' || arg.startsWith('--timeout=')) options.timeout = Number(value('--timeout'));
    else return { error: `unknown argument: ${arg}` };
  }
  if (!['public', 'private'].includes(options.visibility)) return { error: '--visibility must be public or private' };
  if (!Number.isFinite(options.timeout) || options.timeout <= 0) return { error: '--timeout must be a positive number of minutes' };
  if (options.owner !== null && !/^[A-Za-z0-9-]+$/.test(options.owner ?? '')) return { error: '--owner must be a login' };
  return { options };
}

// ---------------------------------------------------------------------------
// The steps. A step returns `{ status: 'PASS'|'SKIPPED', evidence }` or throws.
// ---------------------------------------------------------------------------

function fail(message) {
  throw new Error(message);
}

function detail(result) {
  return [result.stderr, result.stdout].filter(Boolean).join(' | ').slice(0, 600) || `exit ${result.code}`;
}

function must(ctx, label, command, args, options = {}) {
  const result = ctx.run(command, args, options);
  if (!result.ok) fail(`${label} failed: ${detail(result)}`);
  return result;
}

const gh = (ctx, label, args, options) => must(ctx, label, 'gh', args, options);
const git = (ctx, label, args) => must(ctx, label, 'git', args, { cwd: ctx.dir });
const nodeIn = (ctx, args) => ctx.run(process.execPath, args, { cwd: ctx.dir });

/** Poll `probe()` (returns `{ done, value, last }`) until done or the bounded wait runs out. */
async function waitFor(ctx, label, probe) {
  const attempts = Math.max(1, Math.ceil((ctx.options.timeout * 60_000) / ctx.io.pollMs));
  let last = 'nothing observed';
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const seen = probe();
    last = seen.last;
    if (seen.done) return seen.value;
    if (attempt < attempts - 1) await ctx.io.sleep(ctx.io.pollMs);
  }
  return fail(`timed out after ${ctx.options.timeout} minutes waiting for ${label}; last observed: ${last}`);
}

function waitForRun(ctx, workflow, sha) {
  return waitFor(ctx, `workflow "${workflow}" on ${sha.slice(0, 7)}`, () => {
    const listed = ctx.run('gh', ['run', 'list', '--repo', ctx.full, '--workflow', workflow, '--limit', '30', '--json', 'databaseId,status,conclusion,headSha']);
    const runs = parseJson(listed.stdout, []).filter((entry) => entry.headSha === sha);
    if (!runs.length) return { done: false, last: 'no run yet' };
    const pending = runs.find((entry) => entry.status !== 'completed');
    if (pending) return { done: false, last: `status ${pending.status}` };
    const good = runs.find((entry) => entry.conclusion === 'success');
    if (good) return { done: true, value: good, last: 'success' };
    return fail(`workflow "${workflow}" concluded ${runs.map((entry) => entry.conclusion).join(', ')} (run ${runs[0].databaseId}); last observed: completed`);
  });
}

const headSha = (ctx, branch) => gh(ctx, `read ${branch}`, ['api', `repos/${ctx.full}/branches/${branch}`, '--jq', '.commit.sha']).stdout;

function summaryStatuses(text) {
  const statuses = {};
  for (const match of String(text).matchAll(/^\s{2}([a-z-]+): (ok|pending|failed|skipped)/gm)) statuses[match[1]] = match[2];
  return statuses;
}

/**
 * Did the checks run on the release pull request? One opened with the workflow's
 * own GITHUB_TOKEN gets failed runs with zero jobs (#88). Report-only: without a
 * RELEASE_TOKEN secret that is the documented outcome, not a failure of the run.
 */
function releasePrChecks(ctx, number) {
  const head = gh(ctx, 'release pull request head', ['pr', 'view', String(number), '--repo', ctx.full, '--json', 'headRefOid', '--jq', '.headRefOid']).stdout.trim();
  const listed = ctx.run('gh', ['run', 'list', '--repo', ctx.full, '--commit', head, '--event', 'pull_request', '--json', 'databaseId,conclusion']);
  const runs = parseJson(listed.stdout, []);
  const empty = runs.filter((entry) => {
    const jobs = ctx.run('gh', ['run', 'view', String(entry.databaseId), '--repo', ctx.full, '--json', 'jobs']);
    return entry.conclusion === 'failure' && parseJson(jobs.stdout, { jobs: [] }).jobs.length === 0;
  });
  if (runs.length && empty.length === 0) return 'release PR checks ran';
  const why = runs.length ? `${empty.length} of ${runs.length} runs failed with zero jobs` : 'no pull_request run was recorded';
  ctx.manual.push(`The release pull request's checks did not run (${why}): it was opened with GITHUB_TOKEN. Store a RELEASE_TOKEN secret (docs/knowledge/releases.md).`);
  return `release PR checks did not run (${why}; RELEASE_TOKEN absent)`;
}

const IMPLEMENTATIONS = {
  async preflight(ctx) {
    const auth = ctx.run('gh', ['auth', 'status']);
    if (!auth.ok) fail(`gh auth status failed: ${detail(auth)}`);
    const scopes = parseScopes(`${auth.stdout}\n${auth.stderr}`);
    const notes = [];
    if (scopes) {
      for (const scope of ['repo', 'workflow']) if (!scopes.includes(scope)) fail(`the gh token lacks the ${scope} scope; run: gh auth refresh -s ${scope}`);
      if (!scopes.includes('delete_repo') && !ctx.options.keep) fail('the gh token lacks the delete_repo scope, so the repository could not be removed; run: gh auth refresh -s delete_repo (or pass --keep)');
      if (!scopes.includes('project')) notes.push('no project scope: the project step will be skipped');
    } else {
      notes.push('token scopes not reported by gh (fine-grained or GH_TOKEN): scopes unchecked');
    }
    if (!ctx.options.owner) {
      const user = gh(ctx, 'gh api user', ['api', 'user', '--jq', '.login']);
      ctx.owner = user.stdout.trim();
      if (!ctx.owner) fail('could not read the authenticated login from gh api user');
    } else {
      ctx.owner = ctx.options.owner;
    }
    ctx.full = `${ctx.owner}/${ctx.name}`;
    const gitVersion = ctx.run('git', ['--version']);
    return { status: 'PASS', evidence: [`owner ${ctx.owner}`, `node ${process.version}`, gitVersion.stdout || 'git', ...notes].join('; ') };
  },

  async scaffold(ctx) {
    ctx.tmp = ctx.io.makeTempDir();
    ctx.dir = join(ctx.tmp, ctx.name);
    must(ctx, 'scaffold', process.execPath, [join(ROOT, 'bin', 'hot-start-gh.mjs'), 'new', ctx.dir, '--yes', '--name', ctx.name, '--test-command', 'node --test', '--init-git'], { cwd: ROOT });
    const expected = ['hot-start-gh.json', 'package.json', 'tools/setup.mjs', '.github/workflows/checks.yml', '.github/workflows/release.yml'];
    const missing = expected.filter((path) => !ctx.io.pathExists(join(ctx.dir, path)));
    if (missing.length) fail(`the scaffold lacks: ${missing.join(', ')}`);
    return { status: 'PASS', evidence: `${ctx.dir} (${expected.length} key files present)` };
  },

  async static(ctx) {
    const workflows = ctx.io.readWorkflows(join(ctx.dir, '.github', 'workflows'));
    const names = workflows.map((workflow) => workflow.name);
    const problems = workflows.flatMap((workflow) =>
      checkWorkflow(workflow.name, workflow.text, (path) => ctx.io.pathExists(join(ctx.dir, path))),
    );
    if (problems.length) fail(problems.map((p) => `${p.workflow}: step "${p.step}" ${p.reason}`).join('; '));
    return { status: 'PASS', evidence: `${names.length} workflows, every run: step satisfiable` };
  },

  async create(ctx) {
    git(ctx, 'git add', ['add', '-A']);
    git(ctx, 'git commit', ['commit', '-m', 'chore: initial commit [no-issue]']);
    git(ctx, 'git branch', ['branch', '-M', 'main']);
    gh(ctx, 'gh repo create', ['repo', 'create', ctx.full, `--${ctx.options.visibility}`, '--source', ctx.dir, '--push'], { cwd: ctx.dir });
    ctx.created.add(ctx.full);
    return { status: 'PASS', evidence: `${ctx.full} (${ctx.options.visibility}), main pushed` };
  },

  async setup(ctx) {
    const notes = [];
    const applied = nodeIn(ctx, ['tools/setup.mjs']);
    const applyStatus = summaryStatuses(`${applied.stdout}\n${applied.stderr}`);
    if (!applied.ok) {
      const failed = Object.entries(applyStatus).filter(([, status]) => status === 'failed').map(([id]) => id);
      const scopeProblem = /scope|read:project|project/i.test(`${applied.stdout}\n${applied.stderr}`);
      if (failed.length === 1 && failed[0] === 'project' && scopeProblem) notes.push('project step SKIPPED: the token lacks the project scope (gh auth refresh -s project)');
      else fail(`tools/setup.mjs failed (exit ${applied.code}): ${detail(applied)}`);
    }
    const checked = nodeIn(ctx, ['tools/setup.mjs', '--check']);
    if (!checked.ok) {
      const pending = Object.entries(summaryStatuses(`${checked.stdout}\n${checked.stderr}`)).filter(([, status]) => status !== 'ok' && status !== 'skipped').map(([id]) => id);
      const known = pending.every((id) => id === 'project' || (id === 'branches' && ctx.options.visibility === 'private'));
      if (!pending.length || !known) fail(`tools/setup.mjs --check exit ${checked.code}, pending: ${pending.join(', ') || 'unknown'}: ${detail(checked)}`);
      notes.push(`--check reports only the known limitations (${pending.join(', ')})`);
    }
    for (const script of ['tools/setup-branches.mjs', 'tools/setup-actions.mjs']) {
      const result = nodeIn(ctx, [script, '--check']);
      const tolerated = ctx.options.visibility === 'private' && script.includes('branches') && /limitation/i.test(`${result.stdout}${result.stderr}`);
      if (!result.ok && !tolerated) fail(`${script} --check exit ${result.code}: ${detail(result)}`);
    }
    return { status: 'PASS', evidence: ['setup applied', ...notes].join('; ') };
  },

  async branches(ctx) {
    const evidence = [];
    gh(ctx, 'develop exists', ['api', `repos/${ctx.full}/branches/develop`, '--jq', '.name']);
    evidence.push('develop exists');
    for (const branch of ['main', 'develop']) {
      const protection = ctx.run('gh', ['api', `repos/${ctx.full}/branches/${branch}/protection`, '--jq', '.allow_force_pushes.enabled']);
      if (ctx.options.visibility === 'public') {
        if (!protection.ok) fail(`${branch} is not protected: ${detail(protection)}`);
        evidence.push(`${branch} protected`);
      } else if (protection.ok) {
        evidence.push(`${branch} protected (unexpected on a free private repository)`);
      } else if (/upgrade to github pro|make this repository public/i.test(detail(protection))) {
        evidence.push(`${branch}: documented plan limitation (no protection on private repositories)`);
      } else {
        fail(`${branch} protection could not be read: ${detail(protection)}`);
      }
    }
    const merging = gh(ctx, 'delete_branch_on_merge', ['api', `repos/${ctx.full}`, '--jq', '.delete_branch_on_merge']);
    if (merging.stdout.trim() !== 'true') fail(`delete_branch_on_merge is ${merging.stdout.trim() || 'unknown'}, expected true`);
    evidence.push('delete_branch_on_merge true');
    return { status: 'PASS', evidence: evidence.join('; ') };
  },

  async feature(ctx) {
    git(ctx, 'git fetch', ['fetch', 'origin', 'develop']);
    git(ctx, 'git checkout', ['checkout', '-b', FEATURE_BRANCH, 'origin/develop']);
    ctx.io.writeFile(join(ctx.dir, 'e2e-smoke.md'), '# e2e smoke\n\nWritten by tools/e2e.mjs.\n');
    git(ctx, 'git add', ['add', 'e2e-smoke.md']);
    git(ctx, 'git commit', ['commit', '-m', 'feat: add the e2e smoke file [no-issue]']);
    git(ctx, 'git push', ['push', '-u', 'origin', FEATURE_BRANCH]);
    const sha = git(ctx, 'git rev-parse', ['rev-parse', 'HEAD']).stdout || 'unknown';
    const created = gh(ctx, 'gh pr create', ['pr', 'create', '--repo', ctx.full, '--base', 'develop', '--head', FEATURE_BRANCH, '--title', 'feat: add the e2e smoke file [no-issue]', '--body', 'Opened by tools/e2e.mjs. [no-issue]']);
    const url = created.stdout.split(/\s+/).pop();
    const run = await waitForRun(ctx, 'checks', sha);
    gh(ctx, 'gh pr merge', ['pr', 'merge', url, '--repo', ctx.full, '--merge']);
    return { status: 'PASS', evidence: `${url}; checks run ${run.databaseId} success; merged` };
  },

  async train(ctx) {
    const sha = headSha(ctx, 'develop');
    const created = gh(ctx, 'gh pr create', ['pr', 'create', '--repo', ctx.full, '--base', 'main', '--head', 'develop', '--title', 'chore: release train [no-issue]', '--body', 'Release train opened by tools/e2e.mjs. [no-issue]']);
    const url = created.stdout.split(/\s+/).pop();
    const run = await waitForRun(ctx, 'checks', sha);
    gh(ctx, 'gh pr merge', ['pr', 'merge', url, '--repo', ctx.full, '--merge']);
    return { status: 'PASS', evidence: `${url}; checks run ${run.databaseId} success; merged` };
  },

  async release(ctx) {
    const evidence = [];
    const first = await waitForRun(ctx, 'release', headSha(ctx, 'main'));
    evidence.push(`release run ${first.databaseId} success`);
    const pr = await waitFor(ctx, 'the release-please pull request (label "autorelease: pending")', () => {
      const listed = ctx.run('gh', ['pr', 'list', '--repo', ctx.full, '--base', 'main', '--label', 'autorelease: pending', '--state', 'open', '--json', 'number,title']);
      const prs = parseJson(listed.stdout, []);
      return prs.length ? { done: true, value: prs[0], last: `PR #${prs[0].number}` } : { done: false, last: 'no open release-please pull request' };
    });
    evidence.push(`release-please PR #${pr.number}`);
    evidence.push(releasePrChecks(ctx, pr.number));
    gh(ctx, 'gh pr merge', ['pr', 'merge', String(pr.number), '--repo', ctx.full, '--merge']);
    await waitFor(ctx, 'Release v0.1.0', () => {
      const listed = ctx.run('gh', ['release', 'list', '--repo', ctx.full, '--json', 'tagName']);
      const tags = parseJson(listed.stdout, []).map((release) => release.tagName);
      if (tags.includes('v0.1.0')) return { done: true, value: true, last: 'published' };
      // A different first release will not turn into v0.1.0 by waiting.
      if (tags.length) fail(`the first release is ${tags.join(', ')}, expected v0.1.0 (the release config must start below 1.0.0)`);
      return { done: false, last: tags.length ? tags.join(', ') : 'no release yet' };
    });
    evidence.push('Release v0.1.0 exists');
    const second = await waitForRun(ctx, 'release', headSha(ctx, 'main'));
    const jobs = parseJson(gh(ctx, 'gh run view', ['run', 'view', String(second.databaseId), '--repo', ctx.full, '--json', 'jobs']).stdout, { jobs: [] }).jobs;
    const sync = jobs.find((job) => /^sync/i.test(job.name));
    if (!sync || sync.conclusion !== 'success') fail(`the sync-integration job did not succeed; last observed: ${sync ? sync.conclusion || sync.status : 'job not found'}`);
    gh(ctx, 'develop still exists', ['api', `repos/${ctx.full}/branches/develop`, '--jq', '.name']);
    const sync_prs = parseJson(gh(ctx, 'sync pull request', ['pr', 'list', '--repo', ctx.full, '--base', 'develop', '--head', 'main', '--state', 'all', '--json', 'number']).stdout, []);
    const behind = gh(ctx, 'compare develop with main', ['api', `repos/${ctx.full}/compare/develop...main`, '--jq', '.ahead_by']).stdout.trim();
    if (!sync_prs.length && behind !== '0') fail(`develop exists but neither a sync pull request nor main-in-develop was found (main is ${behind || 'unknown'} commits ahead)`);
    evidence.push(sync_prs.length ? `sync PR #${sync_prs[0].number} main -> develop` : 'develop already contains main', 'sync job success');
    return { status: 'PASS', evidence: evidence.join('; ') };
  },

  async cleanup(ctx) {
    const notes = [];
    let status = 'PASS';
    if (ctx.created.size && !ctx.options.keep) {
      for (const full of ctx.created) {
        assertDeletable(full, ctx.created);
        const result = ctx.run('gh', ['repo', 'delete', full, '--yes']);
        if (result.ok) {
          notes.push(`deleted ${full}`);
        } else {
          status = 'FAIL';
          const reason = detail(result);
          notes.push(`could not delete ${full}: ${reason}`);
          ctx.manual.push(
            /delete_repo/.test(reason) || /scope/i.test(reason)
              ? `The token lacks the delete_repo scope. Run, as the human:\n  gh auth refresh -s delete_repo\n  gh repo delete ${full} --yes`
              : `Delete it by hand:\n  gh repo delete ${full} --yes`,
          );
        }
      }
    } else if (ctx.created.size) {
      notes.push(`kept ${[...ctx.created].join(', ')} (--keep)`);
    } else {
      notes.push('no repository was created, nothing to delete');
    }
    if (ctx.tmp) {
      ctx.io.removeDir(ctx.tmp);
      notes.push('temp directory removed');
    }
    return { status, evidence: notes.join('; '), failed: status === 'FAIL' };
  },
};

function repoName(now) {
  return `${REPO_PREFIX}${stamp(now())}`;
}

function printPlan(out, name, options) {
  out.write(`e2e dry run: nothing is executed and nothing is created.\n`);
  out.write(`  would create: ${options.owner ?? '<owner>'}/${name} (${options.visibility})${options.keep ? ', kept at the end' : ', deleted at the end'}\n`);
  out.write(`  each wait is bounded by ${options.timeout} minutes\n\nplan:\n`);
  plan().forEach((step, index) => out.write(`  ${index + 1}. ${step.name}: ${step.intent}\n`));
  out.write('\nRe-run with --confirm to execute it for real: npm run e2e -- --confirm --visibility public\n');
}

function table(out, results) {
  out.write('\nsummary:\n');
  for (const entry of results) {
    out.write(`  ${entry.status.padEnd(7)} ${entry.name.padEnd(22)} ${String(entry.seconds).padStart(5)}s  ${entry.evidence ?? ''}\n`);
  }
}

/**
 * Run the smoke test. Returns the exit code (0 pass or dry, 1 failure, 2 usage).
 * `run(command, args, options)` returns `{ ok, code, stdout, stderr }`.
 */
export async function main({ argv = process.argv.slice(2), env = process.env, run = defaultRun, out = process.stdout, err = process.stderr, now = () => new Date(), io = {} } = {}) {
  const parsed = parseArgs(argv);
  if (parsed.error) {
    err.write(`${parsed.error}\n${HELP}`);
    return 2;
  }
  const { options } = parsed;
  if (options.help) {
    out.write(HELP);
    return 0;
  }
  if (env.CI && !options.confirm) {
    err.write('e2e: refusing to run with CI set and no --confirm. This test creates a real repository; it is never part of CI.\n');
    return 1;
  }
  const name = repoName(now);
  if (!options.confirm) {
    printPlan(out, name, options);
    return 0;
  }

  const ctx = { options, run, io: { ...DEFAULT_IO, ...io }, name, created: new Set(), manual: [], owner: options.owner, full: null, dir: null, tmp: null };
  out.write(`e2e: ${name} (${options.visibility}); each wait is bounded by ${options.timeout} minutes\n`);
  const results = [];
  let failed = false;
  for (const step of plan()) {
    if (failed && step.id !== 'cleanup') {
      results.push({ name: step.name, status: 'SKIPPED', seconds: 0, evidence: 'not run: an earlier step failed' });
      continue;
    }
    const started = now().getTime();
    let result;
    try {
      out.write(`-> ${step.name}\n`);
      result = await IMPLEMENTATIONS[step.id](ctx);
    } catch (error) {
      result = { status: 'FAIL', evidence: error.message, failed: true };
    }
    const seconds = Math.round((now().getTime() - started) / 1000);
    out.write(`${result.status.padEnd(7)} ${step.name}: ${result.evidence}\n`);
    results.push({ name: step.name, status: result.status, seconds, evidence: result.evidence });
    if (result.status === 'FAIL') failed = true;
  }
  table(out, results);
  for (const instruction of ctx.manual) err.write(`\n${instruction}\n`);
  if (ctx.manual.length) out.write('\nmanual follow-up needed: see the instructions above.\n');
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => process.exit(code));
}
