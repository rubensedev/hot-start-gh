#!/usr/bin/env node
/**
 * Let GitHub Actions open pull requests, which release-please needs to publish
 * its release pull request. The repository setting is "Allow GitHub Actions to
 * create and approve pull requests"; without it the release workflow writes its
 * branch and then fails with "GitHub Actions is not permitted to create or
 * approve pull requests".
 *
 * The default permissions of the workflow token are left as found: only the one
 * permission this project depends on is changed.
 *
 * Idempotent. `--check` reports without writing and exits 2 when the permission
 * is missing. An organization policy can forbid the setting; that case is
 * reported with the place to change it by hand.
 *
 * Requires a `gh` token with the `repo` scope and admin on the repository.
 */
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function parseArgs(argv, out, err) {
  const options = { check: false, owner: null, repo: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') {
      options.check = true;
    } else if (arg === '--owner') {
      options.owner = argv[(index += 1)];
    } else if (arg.startsWith('--owner=')) {
      options.owner = arg.slice('--owner='.length);
    } else if (arg === '--repo') {
      options.repo = argv[(index += 1)];
    } else if (arg.startsWith('--repo=')) {
      options.repo = arg.slice('--repo='.length);
    } else if (arg === '--help' || arg === '-h') {
      out.write('Usage: node tools/setup-actions.mjs [--check] [--owner <login>] [--repo <name>]\n');
      return { code: 0 };
    } else {
      err.write(`unknown argument: ${arg}\n`);
      return { code: 2 };
    }
  }
  return { options, code: null };
}

// On Windows the arguments are joined into one command line, so an argument
// carrying a space arrives as several arguments.
const NEEDS_QUOTING = /[\s"&|<>^()]/;

function windowsSafe(args) {
  if (process.platform !== 'win32') return args;
  return args.map((arg) => (NEEDS_QUOTING.test(String(arg)) ? `"${String(arg).replace(/"/g, '\\"')}"` : arg));
}

// The default backend: run the real `gh`. `main` can be handed a fake one.
export function gh(args, spawn = spawnSync) {
  const result = spawn('gh', windowsSafe(args), { encoding: 'utf8', shell: process.platform === 'win32' });
  const stdout = (result.stdout || '').trim();
  const stderr = (result.stderr || '').trim();
  return { ok: !result.error && result.status === 0, code: result.status, stdout, stderr, error: result.error };
}

function parseJson(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

const SETTING_PATH = 'Settings → Actions → General → Workflow permissions → "Allow GitHub Actions to create and approve pull requests"';

// Signalled by throwing: the exit code is the caller's decision.
function fail(ctx, message, detail) {
  const organization = /organi[sz]ation|policy|409/i.test(String(detail ?? ''))
    ? 'An organization policy may forbid this setting: an owner has to allow it under the organization\'s Actions settings first.\n'
    : '';
  ctx.err.write(`${message}${detail ? `: ${detail}` : ''}\n${organization}To change it by hand: ${SETTING_PATH}.\n`);
  const error = new Error(message);
  error.exitCode = 1;
  throw error;
}

export function main({ argv = process.argv.slice(2), gh: ghBackend = gh, out = process.stdout, err = process.stderr } = {}) {
  const parsed = parseArgs(argv, out, err);
  if (parsed.code !== null) return parsed.code;

  const ctx = { gh: ghBackend, out, err };
  try {
    return run(parsed.options, ctx);
  } catch (error) {
    if (error && typeof error.exitCode === 'number') return error.exitCode;
    throw error;
  }
}

function run(options, ctx) {
  const { gh, out } = ctx;

  const view = gh(['repo', 'view', '--json', 'owner,name']);
  if (!view.ok) fail(ctx, 'cannot read the repository', view.stderr || view.error);
  const info = parseJson(view.stdout, {});
  const owner = options.owner ?? info.owner?.login;
  const name = options.repo ?? info.name;
  if (!owner || !name) fail(ctx, 'cannot determine the repository; pass --owner <login> --repo <name>');

  out.write(`repository: ${owner}/${name}\n`);

  const path = `repos/${owner}/${name}/actions/permissions/workflow`;
  const current = gh(['api', path]);
  if (!current.ok) fail(ctx, 'cannot read the Actions workflow permissions', current.stderr || current.error);
  const settings = parseJson(current.stdout, {});

  if (settings.can_approve_pull_request_reviews === true) {
    out.write('actions: GitHub Actions is already allowed to create pull requests\n');
    reportReleaseToken(ctx, owner, name);
    return 0;
  }

  if (options.check) {
    out.write('pending: GitHub Actions cannot create pull requests, so release-please cannot open the release pull request\n');
    out.write('\n1 change(s) pending. Re-run without --check to apply it.\n');
    return 2;
  }

  const applied = gh([
    'api',
    '-X',
    'PUT',
    path,
    '-f',
    `default_workflow_permissions=${settings.default_workflow_permissions || 'read'}`,
    '-F',
    'can_approve_pull_request_reviews=true',
  ]);
  if (!applied.ok) fail(ctx, 'cannot allow GitHub Actions to create pull requests', applied.stderr || applied.error);
  out.write('actions: GitHub Actions may now create pull requests\n');
  reportReleaseToken(ctx, owner, name);
  return 0;
}

/**
 * The release pull request is opened by the workflow's GITHUB_TOKEN, and a pull
 * request opened that way never runs its checks (they show as failed runs with
 * zero jobs). A `RELEASE_TOKEN` secret fixes that, but no script can create a
 * token, so a missing one is reported and never a pending change: a gate that
 * cannot close is a gate people learn to ignore.
 */
function reportReleaseToken(ctx, owner, name) {
  const { gh, out } = ctx;
  const listed = gh(['secret', 'list', '--repo', `${owner}/${name}`, '--json', 'name']);
  const names = parseJson(listed.stdout, null);
  if (!listed.ok || !Array.isArray(names)) {
    out.write('release token: could not be read; check the RELEASE_TOKEN secret by hand\n');
    return;
  }
  if (names.some((secret) => secret.name === 'RELEASE_TOKEN')) {
    out.write('release token: RELEASE_TOKEN is set\n');
    return;
  }
  out.write(
    'manual: RELEASE_TOKEN is not set, so checks will not run on the release pull request (GitHub shows failed runs with zero jobs).\n' +
      '  Create a fine-grained token for this repository (Contents and Pull requests: read and write), then:\n' +
      `  gh secret set RELEASE_TOKEN --repo ${owner}/${name}\n` +
      '  Without it, re-run the three workflows on the release pull request before merging (see docs/knowledge/releases.md).\n',
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
