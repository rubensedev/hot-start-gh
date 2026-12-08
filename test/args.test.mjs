import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, ArgError, assertFlagsFor } from '../src/args.mjs';

test('takes the command from the first positional', () => {
  const parsed = parseArgs(['new', 'my-app']);
  assert.equal(parsed.command, 'new');
  assert.deepEqual(parsed.args, ['my-app']);
});

test('reads a value flag', () => {
  const parsed = parseArgs(['new', '--name', 'demo']);
  assert.equal(parsed.flags.name, 'demo');
});

test('reads --key=value', () => {
  assert.equal(parseArgs(['new', '--name=demo']).flags.name, 'demo');
});

test('a boolean never swallows the next argument', () => {
  const parsed = parseArgs(['new', '--print', 'my-app']);
  assert.equal(parsed.flags.print, true);
  assert.deepEqual(parsed.args, ['my-app']);
});

test('a --no- prefix turns a flag off', () => {
  assert.equal(parseArgs(['new', '--no-layer-project']).flags['layer-project'], false);
  assert.equal(parseArgs(['new', '--no-force']).flags.force, false);
});

test('collects repeated --field pairs', () => {
  const parsed = parseArgs(['upgrade', '--field', 'name=demo', '--field', 'license=none']);
  assert.deepEqual(parsed.fields, { name: 'demo', license: 'none' });
});

test('rejects the retired documentation-language flag', () => {
  assert.throws(() => parseArgs(['new', '--language', 'es']), /unknown option --language/);
});

test('keeps an = inside a field value', () => {
  assert.deepEqual(parseArgs(['upgrade', '--field', 'command=a=b']).fields, { command: 'a=b' });
});

test('rejects a --field without a pair', () => {
  assert.throws(() => parseArgs(['upgrade', '--field']), ArgError);
  assert.throws(() => parseArgs(['upgrade', '--field', 'nope']), ArgError);
});

test('supports the short help and version flags', () => {
  assert.equal(parseArgs(['-h']).command, 'help');
  assert.equal(parseArgs(['-v']).command, 'version');
});

test('rejects an unknown short option', () => {
  assert.throws(() => parseArgs(['-x']), ArgError);
});

test('a bare -- passes the rest through as positionals', () => {
  const parsed = parseArgs(['new', '--', '--weird-dir']);
  assert.deepEqual(parsed.args, ['--weird-dir']);
});

test('an unknown option is rejected instead of swallowing the directory', () => {
  assert.throws(() => parseArgs(['upgrade', '--aaply', '.']), /unknown option --aaply/);
});

test('an option that takes a value refuses to become a boolean', () => {
  assert.throws(() => parseArgs(['new', '--config']), /--config needs a value/);
});

test('a flag is refused by the commands that do not use it', () => {
  assert.throws(() => assertFlagsFor('configure', { check: true }), /--check belongs to upgrade/);
  assert.throws(() => assertFlagsFor('new', { apply: true }), /--apply belongs to upgrade/);
  assert.doesNotThrow(() => assertFlagsFor('upgrade', { check: true }));
});

test('--accept and --forget take a path and belong to upgrade only', () => {
  const parsed = parseArgs(['upgrade', '.', '--accept', 'README.md', '--forget', 'docs/a.md']);
  assert.equal(parsed.flags.accept, 'README.md');
  assert.equal(parsed.flags.forget, 'docs/a.md');
  assert.deepEqual(parsed.args, ['.']);
  assert.throws(() => parseArgs(['upgrade', '--accept']), /--accept needs a value/);
  assert.throws(() => assertFlagsFor('configure', { accept: 'x' }), /--accept belongs to upgrade, not `configure`/);
  assert.throws(() => assertFlagsFor('new', { forget: 'x' }), /--forget belongs to upgrade, not `new`/);
  assert.doesNotThrow(() => assertFlagsFor('upgrade', { accept: 'x', forget: 'y' }));
});

test('--print is allowed for configure and still refused for upgrade', () => {
  assert.doesNotThrow(() => assertFlagsFor('configure', { print: true }));
  assert.throws(() => assertFlagsFor('upgrade', { print: true }), /--print belongs to new or configure, not `upgrade`/);
  assert.doesNotThrow(() => assertFlagsFor('new', { print: true }));
});
