import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listEntries, readIfExists } from '../src/fs.mjs';
import { withTempDir } from './helpers.mjs';

const BIN = fileURLToPath(new URL('../bin/hot-start-gh.mjs', import.meta.url));

function cli(args) {
  return spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' });
}

test('a missing file reads as absent, a wrong path type does not', async () => {
  await withTempDir(async (dir) => {
    assert.equal(await readIfExists(join(dir, 'nothing-here.md')), null);

    await writeFile(join(dir, 'plain-file.md'), 'content\n');
    await assert.rejects(() => listEntries(join(dir, 'plain-file.md')), /is a file, not a directory/);
  });
});

test('the CLI refuses a flag that belongs to another command', () => {
  const result = cli(['configure', '.', '--check']);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /--check belongs to upgrade, not `configure`/);
});

test('the CLI refuses a misspelled option instead of treating it as a value', () => {
  const result = cli(['upgrade', '--aaply', '.']);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /unknown option --aaply/);
});

test('the help documents --accept, --forget and the exit codes', () => {
  const result = cli(['--help']);
  assert.match(result.stdout, /--accept <path>/);
  assert.match(result.stdout, /--forget <path>/);
  assert.match(result.stdout, /Exit codes/);
});

test('the CLI refuses --accept on a command that does not own it', () => {
  const result = cli(['configure', '.', '--accept', 'README.md']);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /--accept belongs to upgrade, not `configure`/);
});

test('configure --print writes nothing through the CLI', async () => {
  await withTempDir(async (dir) => {
    await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'x', scripts: { test: 'node --test' } }));
    const result = cli(['configure', dir, '--print', '--yes', '--name', 'demo']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /create \.github\/workflows\/checks\.yml/);
    assert.match(result.stdout, /detected: test -> npm test/);
    assert.deepEqual(await listEntries(dir), ['package.json']);
  });
});

test('the CLI still refuses --print for upgrade', () => {
  const result = cli(['upgrade', '.', '--print']);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /--print belongs to new or configure, not `upgrade`/);
});

test('the help documents --print for configure and the force preview', () => {
  const result = cli(['--help']);
  assert.match(result.stdout, /--print\s+list the files without writing them \(new, configure\)/);
  assert.match(result.stdout, /--print --force/);
});
