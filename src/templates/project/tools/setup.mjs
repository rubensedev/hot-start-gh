#!/usr/bin/env node
/**
 * Run the GitHub-layer setup scripts in the documented order, or report their
 * pending state under `--check`.
 *
 * Order: hooks → labels → project --sync → branches → actions. A script that is not
 * present next to this file is skipped, so a project that disabled a layer
 * still gets a single command for the layers it kept.
 *
 * `--check` forwards `--check` to every step and exits 2 when any step reports
 * pending work, matching the individual tools.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TOOLS_DIR = dirname(fileURLToPath(import.meta.url));

const STEPS = [
  { id: 'hooks', script: 'setup-hooks.mjs', applyArgs: [], checkArgs: ['--check'] },
  { id: 'labels', script: 'apply-labels.mjs', applyArgs: [], checkArgs: ['--check'] },
  { id: 'project', script: 'setup-project.mjs', applyArgs: ['--sync'], checkArgs: ['--check', '--sync'] },
  { id: 'branches', script: 'setup-branches.mjs', applyArgs: [], checkArgs: ['--check'] },
  { id: 'actions', script: 'setup-actions.mjs', applyArgs: [], checkArgs: ['--check'] },
];

function parseArgs(argv, out, err) {
  const options = { check: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') {
      options.check = true;
    } else if (arg === '--help' || arg === '-h') {
      out.write(
        'Usage: node tools/setup.mjs [--check]\n' +
          '  Run hooks → labels → project --sync → branches → actions in order.\n' +
          '  --check   report only; exit 2 when any step is pending\n',
      );
      return { code: 0 };
    } else {
      err.write(`unknown argument: ${arg}\n`);
      return { code: 2 };
    }
  }
  return { options, code: null };
}

function defaultRun(scriptPath, args) {
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    encoding: 'utf8',
    cwd: join(TOOLS_DIR, '..'),
  });
  return {
    status: result.status ?? 1,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    error: result.error,
  };
}

export function main({
  argv = process.argv.slice(2),
  out = process.stdout,
  err = process.stderr,
  run = defaultRun,
  toolsDir = TOOLS_DIR,
  steps = STEPS,
  exists = existsSync,
} = {}) {
  const parsed = parseArgs(argv, out, err);
  if (parsed.code !== null) return parsed.code;
  const { check } = parsed.options;

  const results = [];
  for (const step of steps) {
    const scriptPath = join(toolsDir, step.script);
    if (!exists(scriptPath)) {
      out.write(`setup: skip ${step.id} (${step.script} not present)\n`);
      results.push({ id: step.id, status: 'skipped' });
      continue;
    }

    const args = check ? step.checkArgs : step.applyArgs;
    out.write(`\n== ${step.id}: node tools/${step.script}${args.length ? ` ${args.join(' ')}` : ''} ==\n`);
    const result = run(scriptPath, args);
    if (result.stdout) out.write(result.stdout.endsWith('\n') ? result.stdout : `${result.stdout}\n`);
    if (result.stderr) err.write(result.stderr.endsWith('\n') ? result.stderr : `${result.stderr}\n`);

    if (result.error) {
      results.push({ id: step.id, status: 'failed', code: 1, detail: String(result.error.message || result.error) });
      continue;
    }

    const code = result.status ?? 1;
    if (code === 0) {
      results.push({ id: step.id, status: 'ok', code });
    } else if (check && code === 2) {
      results.push({ id: step.id, status: 'pending', code });
    } else {
      results.push({ id: step.id, status: 'failed', code });
    }
  }

  out.write('\nsetup summary:\n');
  for (const entry of results) {
    if (entry.status === 'skipped') out.write(`  ${entry.id}: skipped\n`);
    else if (entry.status === 'ok') out.write(`  ${entry.id}: ok\n`);
    else if (entry.status === 'pending') out.write(`  ${entry.id}: pending\n`);
    else out.write(`  ${entry.id}: failed (exit ${entry.code}${entry.detail ? `: ${entry.detail}` : ''})\n`);
  }

  if (results.some((entry) => entry.status === 'failed')) return 1;
  if (check && results.some((entry) => entry.status === 'pending')) {
    out.write('\nsetup: pending work remains. Re-run without --check to apply it.\n');
    return 2;
  }
  if (results.every((entry) => entry.status === 'skipped')) {
    err.write('setup: no setup scripts found next to this file\n');
    return 1;
  }
  out.write(check ? '\nsetup: up to date\n' : '\nsetup: done\n');
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
