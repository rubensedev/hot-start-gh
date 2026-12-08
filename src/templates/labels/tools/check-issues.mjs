#!/usr/bin/env node
/**
 * Report open issues that were created without a priority or an impact.
 *
 * Whoever opens an issue chooses its `priority:*` and `impact:*` in the same
 * `gh issue create`. The automation stamps only `status:needs-triage`, so an
 * omission is invisible until someone looks. This tool is that look.
 *
 * Report only: it never edits a label, it exits 0 even when it lists issues,
 * and it fails no CI check. An issue opened from the web by a human is listed,
 * never blocked. Exit 1 means the tool itself could not run (for example `gh`
 * failed), which is an error of the tool and not an omission.
 *
 * Requires `gh` with read access to the repository.
 */
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const AXES = [
  { prefix: 'priority:', name: 'priority' },
  { prefix: 'impact:', name: 'impact' },
];

const NEEDS_QUOTING = /[\s"&|<>^()]/;

function windowsSafe(args) {
  if (process.platform !== 'win32') return args;
  return args.map((arg) => (NEEDS_QUOTING.test(String(arg)) ? `"${String(arg).replace(/"/g, '\\"')}"` : arg));
}

// The default backend: run the real `gh`. Everything that talks to GitHub goes
// through this wrapper so `main` can be handed a fake one by a test.
function gh(args) {
  const result = spawnSync('gh', windowsSafe(args), { encoding: 'utf8', shell: process.platform === 'win32' });
  const stdout = (result.stdout || '').trim();
  const stderr = (result.stderr || '').trim();
  return { ok: !result.error && result.status === 0, stdout, stderr, error: result.error };
}

function usage() {
  return (
    'Usage: node tools/check-issues.mjs\n' +
    '  Lists open issues without a priority:* or an impact:* label.\n' +
    '  Report only: applies no label and always exits 0 (1 if gh itself fails).\n'
  );
}

export function main({ argv = process.argv.slice(2), gh: ghBackend = gh, out = process.stdout, err = process.stderr } = {}) {
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      out.write(usage());
      return 0;
    }
    err.write(`unknown argument: ${arg}\n\n${usage()}`);
    return 2;
  }

  const listed = ghBackend(['issue', 'list', '--state', 'open', '--limit', '500', '--json', 'number,title,labels']);
  if (!listed.ok) {
    err.write(`cannot list issues: ${listed.stderr || listed.error}\n`);
    return 1;
  }

  let issues;
  try {
    issues = JSON.parse(listed.stdout || '[]');
  } catch {
    err.write('cannot list issues: gh returned output that is not JSON\n');
    return 1;
  }

  let count = 0;
  for (const issue of issues) {
    const names = (issue.labels ?? []).map((label) => label.name);
    const missing = AXES.filter((axis) => !names.some((name) => name.startsWith(axis.prefix))).map((axis) => axis.name);
    if (missing.length === 0) continue;
    count += 1;
    out.write(`#${issue.number} ${issue.title}: missing ${missing.join(' and ')}\n`);
  }

  if (count === 0) {
    out.write('every open issue is ranked\n');
  } else {
    out.write(`\n${count} open issue(s) without a full ranking. Report only: nothing was changed.\n`);
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
