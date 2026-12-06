#!/usr/bin/env node
/**
 * Point git at the versioned hooks in .githooks/ instead of copying files into
 * .git/hooks, which is the only way hook changes can be reviewed in a diff.
 *
 * Idempotent: running it again reports what already holds and changes nothing.
 * `--check` reports without writing and exits 2 when hooksPath is wrong or
 * `.githooks/` is missing.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const HOOKS_DIR = '.githooks';

function parseArgs(argv, out, err) {
  const options = { check: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') {
      options.check = true;
    } else if (arg === '--help' || arg === '-h') {
      out.write(
        'Usage: node tools/setup-hooks.mjs [--check]\n' +
          '  --check   report only; exit 2 when core.hooksPath is not .githooks\n',
      );
      return { code: 0 };
    } else {
      err.write(`unknown argument: ${arg}\n`);
      return { code: 2 };
    }
  }
  return { options, code: null };
}

function defaultGit(args) {
  return spawnSync('git', args, { encoding: 'utf8', shell: process.platform === 'win32' });
}

export function main({
  argv = process.argv.slice(2),
  out = process.stdout,
  err = process.stderr,
  git: gitBackend = defaultGit,
  exists = existsSync,
  readdir = readdirSync,
  chmod = chmodSync,
} = {}) {
  const parsed = parseArgs(argv, out, err);
  if (parsed.code !== null) return parsed.code;
  const { check } = parsed.options;

  const inside = gitBackend(['rev-parse', '--is-inside-work-tree']);
  if (inside.status !== 0 || String(inside.stdout || '').trim() !== 'true') {
    err.write('not a git repository: run this from the project root after `git init`\n');
    return 1;
  }

  if (!exists(HOOKS_DIR)) {
    if (check) {
      out.write(`pending: ${HOOKS_DIR}/ does not exist\n`);
      out.write('\n1 change(s) pending. Re-run without --check to apply them.\n');
      return 2;
    }
    err.write(`${HOOKS_DIR}/ does not exist\n`);
    return 1;
  }

  const current = gitBackend(['config', '--get', 'core.hooksPath']);
  const configuredPath = String(current.stdout || '').trim();
  const holds = current.status === 0 && configuredPath === HOOKS_DIR;

  if (check) {
    if (holds) {
      out.write(`git: core.hooksPath = ${HOOKS_DIR}\n`);
      out.write('hooks: up to date\n');
      return 0;
    }
    out.write(
      configuredPath
        ? `pending: core.hooksPath is "${configuredPath}", expected "${HOOKS_DIR}"\n`
        : `pending: core.hooksPath is not set to ${HOOKS_DIR}\n`,
    );
    out.write('\n1 change(s) pending. Re-run without --check to apply them.\n');
    return 2;
  }

  if (!holds) {
    const configured = gitBackend(['config', 'core.hooksPath', HOOKS_DIR]);
    if (configured.status !== 0) {
      err.write(`could not set core.hooksPath: ${String(configured.stderr || '').trim()}\n`);
      return 1;
    }
  }
  out.write(`git: core.hooksPath = ${HOOKS_DIR}\n`);

  for (const entry of readdir(HOOKS_DIR)) {
    if (entry.startsWith('.')) continue;
    const path = join(HOOKS_DIR, entry);
    try {
      chmod(path, 0o755);
      out.write(`made executable: ${path}\n`);
    } catch (error) {
      out.write(`could not change mode of ${path} (${error.code ?? error.message}); git for Windows runs hooks regardless\n`);
    }
  }

  out.write('hooks installed\n');
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
