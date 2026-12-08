import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { askAnswers, resolveDefaults, validateAnswers } from '../src/questions.mjs';
import { createAsker } from '../src/prompt.mjs';
import { listEntries } from '../src/fs.mjs';
import { withTempDir } from './helpers.mjs';

const BIN = fileURLToPath(new URL('../bin/hot-start-gh.mjs', import.meta.url));

function cli(args, options = {}) {
  return spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8', ...options });
}

// ---------------------------------------------------------------- #86 (a)

const INVALID_BRANCHES = ['bad branch', 'a..b', '-x', 'x/', 'x.lock', 'a~b', 'a@{b', 'x.', '/x', 'a//b', 'a^b', 'a:b', 'a?b', 'a*b', 'a[b', 'a\\b', '.hidden', 'a/.b', 'a/b.lock'];
const VALID_BRANCHES = ['main', 'feat/x', 'release-1.0', 'develop', 'v1.2'];

test('#86a: an invalid git ref is refused for the default and the integration branch', () => {
  for (const [id, key] of [['defaultBranch', 'defaultBranch'], ['integrationBranch', 'integrationBranch']]) {
    for (const name of INVALID_BRANCHES) {
      const problems = validateAnswers(resolveDefaults({ name: 'demo', [key]: name }));
      assert.ok(
        problems.some((problem) => problem.startsWith(`${id}: `)),
        `${id} "${name}" must be refused, got ${JSON.stringify(problems)}`,
      );
    }
  }
});

test('#86a: valid branch names are still accepted', () => {
  for (const name of VALID_BRANCHES) {
    assert.deepEqual(validateAnswers(resolveDefaults({ name: 'demo', defaultBranch: name, integrationBranch: name })), [], name);
  }
  assert.deepEqual(validateAnswers(resolveDefaults({ name: 'demo', integrationBranch: '' })), [], 'empty integration branch uses the default');
});

test('#86a: the CLI names the option and writes nothing for an invalid branch', async () => {
  await withTempDir(async (dir) => {
    for (const [flag, id] of [['--default-branch', 'defaultBranch'], ['--integration-branch', 'integrationBranch']]) {
      const target = join(dir, id);
      const result = cli(['new', target, '--yes', '--name', 'demo', flag, 'bad branch']);
      assert.equal(result.status, 1, result.stdout);
      assert.match(result.stderr, new RegExp(`invalid answers:\\n\\s+${id}: .*bad branch`));
      assert.equal(await listEntries(target), null, 'nothing is written');
    }
    const ok = cli(['new', join(dir, 'ok'), '--yes', '--default-branch', 'main', '--integration-branch', 'feat/x']);
    assert.equal(ok.status, 0, ok.stderr);
  });
});

// ---------------------------------------------------------------- #86 (b)

test('#86b: default == integration scaffolds, and the docs say the sync job is skipped', async () => {
  await withTempDir(async (dir) => {
    const target = join(dir, 'g');
    const result = cli(['new', target, '--yes', '--default-branch', 'main', '--integration-branch', 'main']);
    assert.equal(result.status, 0, result.stderr);
    const manifest = JSON.parse(await readFile(join(target, 'hot-start-gh.json'), 'utf8'));
    assert.equal(manifest.answers.defaultBranch, 'main');
    assert.equal(manifest.answers.integrationBranch, 'main');
    const releases = await readFile(join(target, 'docs/knowledge/releases.md'), 'utf8');
    const branches = await readFile(join(target, 'docs/knowledge/branches.md'), 'utf8');
    assert.match(releases, /the same branch[\s\S]*sync job is skipped/);
    assert.match(branches, /same branch[\s\S]*sync job is skipped/);
  });
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /default branch and the integration branch[^.]*same[\s\S]{0,200}sync job is skipped/);
});

// ---------------------------------------------------------------- #86 (c)

test('#86c: new --print succeeds in a non-empty directory and writes nothing; without it, it still fails', async () => {
  await withTempDir(async (dir) => {
    await writeFile(join(dir, 'keep.txt'), 'x');
    const print = cli(['new', '.', '--yes', '--print', '--name', 'demo'], { cwd: dir });
    assert.equal(print.status, 0, print.stderr);
    assert.match(print.stdout, /README\.md/);
    assert.match(print.stdout, /file\(s\) would be written/);
    assert.deepEqual(await listEntries(dir), ['keep.txt']);

    const real = cli(['new', '.', '--yes', '--name', 'demo'], { cwd: dir });
    assert.equal(real.status, 1);
    assert.match(real.stderr, /already has files \(keep\.txt\)\. Use `configure` to adopt an existing project, or --force to write anyway\./);
    assert.deepEqual(await listEntries(dir), ['keep.txt']);
  });
});

// ---------------------------------------------------------------- #86 (d)

test('#86d: --config errors name the option, the path and the cause', async () => {
  await withTempDir(async (dir) => {
    const bad = join(dir, 'bad.json');
    await writeFile(bad, '{ nope');
    const invalid = cli(['new', join(dir, 'h'), '--yes', '--config', bad]);
    assert.equal(invalid.status, 1);
    assert.ok(invalid.stderr.includes(`--config ${bad}: invalid JSON (`), invalid.stderr);
    assert.match(invalid.stderr, /JSON|property name|position/i);

    const missing = join(dir, 'missing.json');
    const absent = cli(['new', join(dir, 'i'), '--yes', '--config', missing]);
    assert.equal(absent.status, 1);
    assert.ok(absent.stderr.includes(`--config ${missing}: cannot read the file (`), absent.stderr);
    assert.match(absent.stderr, /ENOENT/);

    const list = join(dir, 'list.json');
    await writeFile(list, '[1]');
    const array = cli(['new', join(dir, 'j'), '--yes', '--config', list]);
    assert.equal(array.status, 1);
    assert.ok(array.stderr.includes(`${list}: expected a JSON object`), array.stderr);

    const configure = cli(['configure', dir, '--yes', '--print', '--config', bad]);
    assert.ok(configure.stderr.includes(`--config ${bad}: invalid JSON (`), 'configure shares the reader');
  });
});

// ---------------------------------------------------------------- #86 (e)

test('#86e: --json is refused by commands that produce no JSON, and kept by those that do', async () => {
  for (const args of [['help', '--json'], ['--help', '--json'], ['version', '--json'], ['--version', '--json']]) {
    const result = cli(args);
    assert.equal(result.status, 1, args.join(' '));
    assert.match(result.stderr, /--json is not supported by `(help|version)`; it applies to new, configure and upgrade/);
    assert.equal(result.stdout, '');
  }
  await withTempDir(async (dir) => {
    const created = cli(['new', join(dir, 'j'), '--yes', '--json', '--name', 'demo']);
    assert.equal(created.status, 0, created.stderr);
    const start = created.stdout.indexOf('{');
    assert.ok(start >= 0, 'new --json still prints its summary');
    const summary = JSON.parse(created.stdout.slice(start));
    assert.ok(Array.isArray(summary.written));
    assert.equal(cli(['upgrade', join(dir, 'j'), '--json']).status, 0);
    assert.equal(cli(['configure', join(dir, 'j'), '--yes', '--print', '--json']).status, 0);
  });
});

// ---------------------------------------------------------------- #93

test('#93: the questionnaire never asks defaultPriority or defaultImpact', async () => {
  const asked = [];
  const answers = await askAnswers({
    given: { name: 'demo' },
    ask: async (question, current) => {
      asked.push(question.id);
      return current;
    },
  });
  assert.ok(asked.includes('priorityLevels') && asked.includes('impactLevels'));
  assert.equal(asked.includes('defaultPriority'), false);
  assert.equal(asked.includes('defaultImpact'), false);
  assert.equal(answers.defaultPriority, 'P2');
  assert.equal(answers.defaultImpact, 'internal');
});

test('#93: the derived defaults follow the levels the user typed', async () => {
  const run = async (priorityLevels, impactLevels) =>
    askAnswers({
      given: { name: 'demo' },
      ask: async (question, current) => {
        if (question.id === 'priorityLevels') return priorityLevels;
        if (question.id === 'impactLevels') return impactLevels;
        return current;
      },
    });

  const kept = await run('P0,P1,P2', 'user-facing,internal,docs');
  assert.equal(kept.defaultPriority, 'P2', 'P2 is a level, so it stays');
  assert.equal(kept.defaultImpact, 'internal', 'internal is a level, so it stays');

  const two = await run('P0,P1', 'user-facing,docs');
  assert.equal(two.defaultPriority, 'P1', 'middle level of two');
  assert.equal(two.defaultImpact, 'docs', 'last impact level');
  assert.deepEqual(validateAnswers(two), []);

  const three = await run('urgent,normal,low', 'customer,support,ops');
  assert.equal(three.defaultPriority, 'normal');
  assert.equal(three.defaultImpact, 'ops');

  assert.deepEqual(
    [resolveDefaults({ name: 'demo', priorityLevels: 'a,b,c,d,e', impactLevels: 'x,z' })].map((a) => [a.defaultPriority, a.defaultImpact])[0],
    ['c', 'z'],
    'non-interactive runs derive the same way',
  );
});

test('#93: a stored default that still fits survives, one that no longer fits is derived again', async () => {
  const keep = await askAnswers({
    given: { name: 'demo' },
    defaults: { priorityLevels: 'a,b,c', defaultPriority: 'c' },
    ask: async (question, current) => current,
  });
  assert.equal(keep.defaultPriority, 'c');

  const changed = await askAnswers({
    given: { name: 'demo' },
    defaults: { priorityLevels: 'a,b,c', defaultPriority: 'c' },
    ask: async (question, current) => (question.id === 'priorityLevels' ? 'x,z' : current),
  });
  assert.equal(changed.defaultPriority, 'z');
});

test('#93: the flags and the config keys still work and are still validated', async () => {
  await withTempDir(async (dir) => {
    const flagged = cli(['new', join(dir, 'a'), '--yes', '--default-priority', 'P1', '--default-impact', 'user-facing']);
    assert.equal(flagged.status, 0, flagged.stderr);
    const manifest = JSON.parse(await readFile(join(dir, 'a', 'hot-start-gh.json'), 'utf8'));
    assert.equal(manifest.answers.defaultPriority, 'P1');
    assert.equal(manifest.answers.defaultImpact, 'user-facing');

    const config = join(dir, 'c.json');
    await writeFile(config, JSON.stringify({ defaultPriority: 'P9' }));
    const refused = cli(['new', join(dir, 'b'), '--yes', '--config', config]);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /defaultPriority: "P9" is not one of the priority levels you entered \(priorityLevels\): P0, P1, P2, P3/);

    // A given answer is not asked and is not overwritten by the derivation.
    const given = await askAnswers({
      given: { name: 'demo', defaultPriority: 'P0' },
      ask: async (question, current) => current,
    });
    assert.equal(given.defaultPriority, 'P0');
  });
});

// ---------------------------------------------------------------- #92

test('#92: a list answer that fails validation is asked again', async () => {
  const replies = ['y', 'P0,P1,P2'];
  const seen = [];
  const problems = [];
  const answers = await askAnswers({
    given: { name: 'demo' },
    report: (message) => problems.push(message),
    ask: async (question, current) => {
      if (question.id === 'priorityLevels') {
        seen.push(question.id);
        return replies.shift();
      }
      return current;
    },
  });
  assert.deepEqual(seen, ['priorityLevels', 'priorityLevels']);
  assert.equal(answers.priorityLevels, 'P0,P1,P2');
  assert.equal(problems.length, 1);
  assert.match(problems[0], /priorityLevels: "y" is not a level/);
});

test('#92: after 5 wrong answers an error names the question', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      askAnswers({
        given: { name: 'demo' },
        ask: async (question, current) => {
          if (question.id === 'impactLevels') {
            calls += 1;
            return 'n';
          }
          return current;
        },
      }),
    /impactLevels: .*after 5 attempts/,
  );
  assert.equal(calls, 5);
});

test('#92: a real asker shows why the answer was refused', async () => {
  const lines = [];
  const replies = ['y', 'a,b'];
  const ask = createAsker(async () => replies.shift() ?? '');
  const answers = await askAnswers({
    given: { name: 'demo' },
    report: (message) => lines.push(message),
    ask: (question, current, problem) => (question.id === 'priorityLevels' ? ask(question, current, problem) : current),
  });
  assert.equal(answers.priorityLevels, 'a,b');
  assert.equal(lines.length, 1);
});

test('#92: a single level and the tokens y/n/yes/no are not levels', () => {
  for (const value of ['y', 'n', 'yes', 'no', 'Y', 'NO', 'P0', 'user-facing']) {
    for (const id of ['priorityLevels', 'impactLevels']) {
      const problems = validateAnswers(resolveDefaults({ name: 'demo', [id]: value }));
      assert.ok(problems.some((problem) => problem.startsWith(`${id}: `)), `${id} "${value}" must be refused`);
    }
  }
  assert.deepEqual(validateAnswers(resolveDefaults({ name: 'demo', priorityLevels: 'P0,P1', impactLevels: 'a,b' })), []);
});

test('#92: a default that is not among the levels names the list as the culprit', () => {
  const problems = validateAnswers(resolveDefaults({ name: 'demo', priorityLevels: 'P0,P1', defaultPriority: 'P2' }));
  assert.deepEqual(problems, ['defaultPriority: "P2" is not one of the priority levels you entered (priorityLevels): P0, P1']);
  const impact = validateAnswers(resolveDefaults({ name: 'demo', impactLevels: 'a,b', defaultImpact: 'internal' }));
  assert.deepEqual(impact, ['defaultImpact: "internal" is not one of the impact levels you entered (impactLevels): a, b']);
});

test('#92: non-interactive {"priorityLevels":"y"} blames priorityLevels, not the defaults, and not "incomplete"', async () => {
  await withTempDir(async (dir) => {
    const config = join(dir, 'c.json');
    await writeFile(config, JSON.stringify({ priorityLevels: 'y' }));
    const result = cli(['new', join(dir, 't'), '--yes', '--config', config, '--name', 'demo']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /invalid answers:\n\s+priorityLevels: /);
    assert.doesNotMatch(result.stderr, /defaultPriority/);
    assert.doesNotMatch(result.stderr, /incomplete/);
    assert.equal(await listEntries(join(dir, 't')), null);
  });
});

test('#92: configure and upgrade say "invalid answers" too', async () => {
  await withTempDir(async (dir) => {
    const config = join(dir, 'c.json');
    await writeFile(config, JSON.stringify({ defaultBranch: 'a..b' }));
    const configure = cli(['configure', dir, '--yes', '--print', '--config', config, '--name', 'demo']);
    assert.match(configure.stderr, /invalid answers:\n\s+defaultBranch: /);

    const project = join(dir, 'p');
    assert.equal(cli(['new', project, '--yes', '--name', 'demo']).status, 0);
    const manifestPath = join(project, 'hot-start-gh.json');
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    manifest.answers.defaultBranch = 'bad branch';
    await mkdir(project, { recursive: true });
    await writeFile(manifestPath, JSON.stringify(manifest));
    const upgrade = cli(['upgrade', project]);
    assert.equal(upgrade.status, 1);
    assert.match(upgrade.stderr, /invalid answers:\n\s+defaultBranch: /);
  });
});

test('#126: a select answer outside its choices is refused and asked again, keeping earlier answers', async () => {
  const lines = [];
  const replies = ['nub', 'pnpm'];
  const real = createAsker(async () => replies.shift() ?? '');
  const asked = [];
  const answers = await askAnswers({
    given: { name: 'demo' },
    report: (message) => lines.push(message),
    ask: (question, current, problem) => {
      asked.push(question.id);
      if (question.id === 'defaultBranch') return Promise.resolve('trunk');
      return question.id === 'packageManager' ? real(question, current, problem) : Promise.resolve(current);
    },
  });
  assert.equal(answers.packageManager, 'pnpm');
  assert.equal(answers.defaultBranch, 'trunk', 'the answer before the slip survives');
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^packageManager: "nub" is not one of npm, pnpm, yarn, none/);
  assert.equal(asked.filter((id) => id === 'packageManager').length, 2);
});

test('#126: a text answer that fails its rule is asked again on the spot', async () => {
  const replies = ['bad branch name', 'main'];
  const lines = [];
  const answers = await askAnswers({
    given: { name: 'demo' },
    report: (message) => lines.push(message),
    ask: async (question, current) => (question.id === 'defaultBranch' ? replies.shift() : current),
  });
  assert.equal(answers.defaultBranch, 'main');
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^defaultBranch: /);
});

test('#126: five refused answers in a row stop the run naming the question', async () => {
  await assert.rejects(
    () => askAnswers({ given: { name: 'demo' }, ask: async (question, current) => (question.id === 'packageManager' ? 'nub' : current) }),
    /packageManager: .*gave up after 5 attempts/,
  );
});

test('#126: the questionnaire no longer asks for the test, lint and build commands, but their flags still work', async () => {
  const asked = [];
  const answers = await askAnswers({
    given: { name: 'demo', testCommand: 'node --test' },
    ask: async (question, current) => {
      asked.push(question.id);
      return current;
    },
  });
  for (const id of ['testCommand', 'lintCommand', 'buildCommand']) assert.equal(asked.includes(id), false, id);
  assert.equal(answers.testCommand, 'node --test');
  assert.equal(answers.lintCommand, '');
});
