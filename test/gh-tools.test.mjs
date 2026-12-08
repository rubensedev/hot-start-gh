import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildPlan } from '../src/plan.mjs';
import { resolveDefaults } from '../src/questions.mjs';

const VERSION = '0.2.0';
const answers = resolveDefaults({ name: 'demo' });

/**
 * The generated tools take their backend by injection, so the whole behaviour
 * is observable without `gh`, a network, or a child process. Each one is read
 * from the generated plan — never from `tools/` — because the templates are
 * what this repository ships.
 */
function generatedTool(relPath) {
  const source = buildPlan(answers, { baseVersion: VERSION }).files.get(relPath);
  assert.ok(source, `${relPath} is part of the generated plan`);
  return source;
}

async function withTool(relPath, run) {
  const dir = await mkdtemp(join(tmpdir(), 'hot-start-gh-gh-tool-'));
  try {
    const file = join(dir, 'tool.mjs');
    await writeFile(file, generatedTool(relPath), 'utf8');
    const module = await import(pathToFileURL(file).href);
    assert.equal(typeof module.main, 'function', `${relPath} exports main`);
    return await run(module.main);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function capture() {
  const chunks = [];
  return {
    write(text) {
      chunks.push(String(text));
      return true;
    },
    text() {
      return chunks.join('');
    },
  };
}

/** Records every call and answers with whatever the handler scripts. */
function fakeGh(handler = () => ({ ok: true, code: 0, stdout: '', stderr: '' })) {
  const calls = [];
  const gh = (args, body) => {
    calls.push({ args, body });
    return handler(args, body) ?? { ok: true, code: 0, stdout: '', stderr: '' };
  };
  gh.calls = calls;
  return gh;
}

const ok = (data) => ({ ok: true, code: 0, stdout: typeof data === 'string' ? data : JSON.stringify(data), stderr: '' });
const failed = (stderr, code = 1) => ({ ok: false, code, stdout: '', stderr });

test('approve-issue refuses without the order it would quote', async () => {
  await withTool('tools/approve-issue.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh();

    const code = main({ argv: ['12'], gh, out, err });

    assert.equal(code, 2);
    assert.equal(out.text(), '');
    assert.match(err.text(), /refusing to approve without --instruction\./);
    assert.match(err.text(), /Usage: node tools\/approve-issue\.mjs/);
    assert.equal(gh.calls.length, 0, 'nothing is read or written before the order exists');
  });
});

test('approve-issue edits the label and records the instruction verbatim', async () => {
  await withTool('tools/approve-issue.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'issue' && args[1] === 'view') {
        return ok({ number: 12, state: 'OPEN', title: 'Fix it', labels: [{ name: 'status:needs-triage' }] });
      }
      return ok('');
    });

    const instruction = 'approved, go ahead — do all the issues';
    const code = main({ argv: ['12', '--instruction', instruction], gh, out, err });

    assert.equal(code, 0);
    assert.equal(err.text(), '');
    assert.match(out.text(), /issue #12: approved and recorded/);

    const edit = gh.calls.find((call) => call.args[0] === 'issue' && call.args[1] === 'edit');
    assert.ok(edit, 'the label edit was attempted');
    assert.deepEqual(edit.args, [
      'issue',
      'edit',
      '12',
      '--add-label',
      'status:approved',
      '--remove-label',
      'status:needs-triage',
    ]);

    const comment = gh.calls.find((call) => call.args[0] === 'issue' && call.args[1] === 'comment');
    assert.ok(comment, 'the instruction was recorded as a comment');
    assert.deepEqual(comment.args.slice(0, 4), ['issue', 'comment', '12', '--body']);
    assert.ok(comment.args[4].includes(`«${instruction}»`), 'the words are quoted, not paraphrased');
    assert.match(comment.args[4], /Label applied: status:approved/);
  });
});

test('approve-issue exits 1 when gh refuses the approval', async () => {
  await withTool('tools/approve-issue.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'issue' && args[1] === 'view') {
        return ok({ number: 7, state: 'OPEN', title: 'Broken', labels: [{ name: 'type:bug' }] });
      }
      return failed('HTTP 403: Resource not accessible by integration');
    });

    const code = main({ argv: ['7', '--instruction', 'go ahead'], gh, out, err });

    assert.equal(code, 1);
    assert.match(err.text(), /cannot approve #7: HTTP 403: Resource not accessible by integration/);
    assert.equal(
      gh.calls.some((call) => call.args[1] === 'comment'),
      false,
      'an approval that did not happen records no instruction',
    );
  });
});

test('apply-labels gives every label its colour, description and force flag', async () => {
  await withTool('tools/apply-labels.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh();

    const code = main({ argv: [], gh, out, err });

    assert.equal(code, 0);
    assert.equal(err.text(), '');

    // Two operations on one vocabulary: the taxonomy is created, and the labels
    // GitHub creates in every repository are deleted so only one remains.
    const creates = gh.calls.filter(({ args }) => args[1] === 'create');
    const deletes = gh.calls.filter(({ args }) => args[1] === 'delete');
    assert.equal(creates.length, 18, 'the whole taxonomy is applied');
    assert.equal(deletes.length, 10, 'the built-in labels are removed');
    assert.equal(creates.length + deletes.length, gh.calls.length, 'nothing else is asked of gh');

    const names = new Set();
    for (const { args } of creates) {
      assert.deepEqual(args.slice(0, 3), ['label', 'create', args[2]]);
      assert.match(args[2], /^(type|status|priority|impact|size):/, `${args[2]} is a taxonomy label`);
      assert.equal(args.length, 8, `${args[2]} carries exactly name, colour, description and force`);
      assert.equal(args[3], '--color');
      assert.match(args[4], /^[0-9a-f]{6}$/, `${args[2]} has a hex colour`);
      assert.equal(args[5], '--description');
      assert.ok(args[6].length > 0, `${args[2]} has a description`);
      assert.equal(args[7], '--force', `${args[2]} updates instead of failing`);
      names.add(args[2]);
    }
    assert.equal(names.size, 18, 'no label is applied twice');
    assert.ok(names.has('status:done'), 'closed issues have a status label');

    for (const { args } of deletes) {
      assert.equal(args[0], 'label', `${args[2]} is a label operation`);
      assert.equal(args.length, 4, `${args[2]} is deleted by name, with nothing to configure`);
      assert.match(args[2], /^[a-z][a-z ]*$/, `${args[2]} is a GitHub default, not a taxonomy label`);
    }

    assert.match(out.text(), /labels: 18 applied, 0 failed/);
    assert.match(out.text(), /built-in labels: 10 removed, 0 already absent, 0 failed/);
  });
});

test('apply-labels exits 1 when one label cannot be applied', async () => {
  await withTool('tools/apply-labels.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => (args[2] === 'type:bug' ? failed('HTTP 403') : ok('')));

    const code = main({ argv: [], gh, out, err });

    assert.equal(code, 1);
    assert.match(err.text(), /failed: type:bug — HTTP 403/);
    assert.match(out.text(), /labels: 17 applied, 1 failed/);
    assert.equal(
      gh.calls.filter(({ args }) => args[1] === 'create').length,
      18,
      'one failure does not stop the rest of the taxonomy',
    );
  });
});

test('setup-branches --check exits 2 when protection is missing', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') {
        return ok({ owner: { login: 'rubensedev' }, name: 'demo', defaultBranchRef: { name: answers.defaultBranch } });
      }
      const path = String(args[1] ?? '');
      if (path.endsWith('/protection')) return failed('Branch not protected', 404);
      if (args[0] === 'api' && args[1] === 'repos/rubensedev/demo') return ok('true');
      return ok('');
    });

    const code = main({ argv: ['--check', '--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 2);
    assert.equal(err.text(), '');
    assert.match(out.text(), new RegExp(`pending: protection on ${answers.defaultBranch} differs or is missing`));
    assert.match(out.text(), new RegExp(`pending: protection on ${answers.integrationBranch} differs or is missing`));
    assert.match(out.text(), /2 change\(s\) pending/);
    assert.equal(
      gh.calls.some((call) => call.args.includes('-X')),
      false,
      'a check never asks gh to change anything',
    );
  });
});

test('setup-branches --check exits 0 when the branches already hold', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') {
        return ok({ owner: { login: 'rubensedev' }, name: 'demo', defaultBranchRef: { name: answers.defaultBranch } });
      }
      const path = String(args[1] ?? '');
      if (path.endsWith('/protection')) {
        return ok({
          allow_force_pushes: { enabled: false },
          allow_deletions: { enabled: false },
          required_pull_request_reviews: { required_approving_review_count: 0 },
        });
      }
      if (args[0] === 'api' && args[1] === 'repos/rubensedev/demo') return ok('true');
      return ok('');
    });

    const code = main({ argv: ['--check', '--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 0);
    assert.equal(err.text(), '');
    assert.match(out.text(), /repo(?:sitory)?: rubensedev\/demo/);
    assert.match(out.text(), /branches: up to date/);
  });
});

test('setup-project --check exits 2 when the board does not exist', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev', type: 'User' }, name: 'demo' });
      if (args[0] === 'project' && args[1] === 'list') return ok({ projects: [] });
      return ok('');
    });

    const code = main({ argv: ['--check', '--owner', 'rubensedev'], gh, out, err });

    assert.equal(code, 2);
    assert.equal(err.text(), '');
    assert.ok(
      out.text().includes(`pending: project "${answers.projectTitle}" does not exist`),
      'the missing board is named with the title it would be created under',
    );
    assert.match(out.text(), /1 change\(s\) pending/);

    const list = gh.calls.find((call) => call.args[0] === 'project' && call.args[1] === 'list');
    assert.deepEqual(list.args, ['project', 'list', '--owner', 'rubensedev', '--format', 'json', '--limit', '100']);
  });
});

test('setup-project --check exits 0 when the board and its fields exist', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev', type: 'User' }, name: 'demo' });
      if (args[0] === 'project' && args[1] === 'list') {
        return ok({ projects: [{ title: answers.projectTitle, number: 3 }] });
      }
      if (args[0] === 'project' && args[1] === 'field-list') {
        return ok({
          fields: [
            { name: 'Priority', options: [{ name: 'P0' }, { name: 'P1' }, { name: 'P2' }, { name: 'P3' }] },
            { name: 'Impact', options: [{ name: 'user-facing' }, { name: 'internal' }] },
          ],
        });
      }
      return ok('');
    });

    const code = main({ argv: ['--check', '--owner', 'rubensedev'], gh, out, err });

    assert.equal(code, 0);
    assert.equal(err.text(), '');
    assert.ok(out.text().includes(`project: "${answers.projectTitle}" (#3) exists`));
    assert.match(out.text(), /project: up to date/);

    const fields = gh.calls.find((call) => call.args[0] === 'project' && call.args[1] === 'field-list');
    assert.deepEqual(fields.args, ['project', 'field-list', '3', '--owner', 'rubensedev', '--format', 'json']);
  });
});

test('setup --check aggregates pending child steps and exits 2', async () => {
  await withTool('tools/setup.mjs', (main) => {
    const out = capture();
    const err = capture();
    const calls = [];
    const run = (scriptPath, args) => {
      calls.push({ scriptPath: String(scriptPath).replace(/\\/g, '/'), args });
      if (String(scriptPath).replace(/\\/g, '/').endsWith('setup-project.mjs')) {
        return { status: 2, stdout: 'pending: field "Priority" is missing\n', stderr: '' };
      }
      return { status: 0, stdout: 'ok\n', stderr: '' };
    };
    const present = new Set(['setup-hooks.mjs', 'apply-labels.mjs', 'setup-project.mjs', 'setup-branches.mjs']);

    const code = main({
      argv: ['--check'],
      out,
      err,
      run,
      toolsDir: '/virtual/tools',
      exists: (path) => present.has(String(path).replace(/\\/g, '/').split('/').pop()),
    });

    assert.equal(code, 2);
    assert.match(out.text(), /setup summary:/);
    assert.match(out.text(), /project: pending/);
    assert.match(out.text(), /setup: pending work remains/);
    assert.deepEqual(
      calls.map((call) => call.args),
      [['--check'], ['--check'], ['--check', '--sync'], ['--check']],
    );
    assert.equal(err.text(), '');
  });
});

test('setup runs project with --sync and exits 0 when every step succeeds', async () => {
  await withTool('tools/setup.mjs', (main) => {
    const out = capture();
    const calls = [];
    const run = (scriptPath, args) => {
      calls.push({ script: String(scriptPath).replace(/\\/g, '/').split('/').pop(), args });
      return { status: 0, stdout: 'ok\n', stderr: '' };
    };

    const code = main({
      argv: [],
      out,
      err: capture(),
      run,
      toolsDir: '/virtual/tools',
      exists: () => true,
    });

    assert.equal(code, 0);
    assert.match(out.text(), /setup: done/);
    assert.deepEqual(
      calls.map((call) => [call.script, ...call.args]),
      [
        ['setup-hooks.mjs'],
        ['apply-labels.mjs'],
        ['setup-project.mjs', '--sync'],
        ['setup-branches.mjs'],
        ['setup-actions.mjs'],
      ],
    );
  });
});

test('apply-labels --check exits 2 when a taxonomy label is missing', async () => {
  await withTool('tools/apply-labels.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'label' && args[1] === 'list') {
        return ok([{ name: 'type:bug' }, { name: 'bug' }]);
      }
      return ok('');
    });

    const code = main({ argv: ['--check'], gh, out, err });

    assert.equal(code, 2);
    assert.match(out.text(), /pending: label "type:feature" is missing/);
    assert.match(out.text(), /pending: built-in label "bug" is still present/);
    assert.equal(err.text(), '');
  });
});

test('setup-hooks --check exits 2 when hooksPath is wrong', async () => {
  await withTool('tools/setup-hooks.mjs', (main) => {
    const out = capture();
    const err = capture();
    const git = (args) => {
      if (args[0] === 'rev-parse') return { status: 0, stdout: 'true\n', stderr: '' };
      if (args[0] === 'config' && args[1] === '--get') return { status: 1, stdout: '', stderr: '' };
      return { status: 1, stdout: '', stderr: 'unexpected' };
    };

    const code = main({
      argv: ['--check'],
      out,
      err,
      git,
      exists: () => true,
      readdir: () => ['commit-msg'],
      chmod: () => {},
    });

    assert.equal(code, 2);
    assert.match(out.text(), /pending: core.hooksPath is not set to \.githooks/);
    assert.equal(err.text(), '');
  });
});

test('link-pull-requests links from closing keywords via addCloseIssueReferences', async () => {
  await withTool('tools/link-pull-requests.mjs', async (main) => {
    const out = capture();
    const err = capture();
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev' }, name: 'demo' });
      if (args[0] === 'pr' && args[1] === 'view') {
        return ok({ number: 9, body: 'Closes #4\nFixes #5', url: 'https://example/pr/9' });
      }
      const queryArg = args.find((arg) => String(arg).startsWith('query=')) ?? '';
      if (args[0] === 'api' && args[1] === 'graphql' && String(queryArg).includes('pullRequest')) {
        return ok({
          data: {
            repository: {
              pullRequest: { id: 'PR_1', number: 9, closingIssuesReferences: { nodes: [{ number: 4 }] } },
              i0: { id: 'I_4', number: 4 },
              i1: { id: 'I_5', number: 5 },
            },
          },
        });
      }
      if (args[0] === 'api' && args[1] === 'graphql') {
        return ok({ data: { addCloseIssueReferences: { clientMutationId: null } } });
      }
      return ok('');
    });

    const code = main({ argv: ['--pr', '9'], gh, out, err });
    assert.equal(code, 0);
    assert.equal(err.text(), '');
    assert.match(out.text(), /pr #9: linked to #5/);
    assert.match(out.text(), /1 link\(s\) created/);
    assert.ok(
      gh.calls.some((call) => call.args.some((arg) => String(arg).includes('addCloseIssueReferences'))),
      'the closing-reference mutation was sent',
    );
  });

  const source = generatedTool('tools/link-pull-requests.mjs');
  const dir = await mkdtemp(join(tmpdir(), 'hot-start-gh-link-parser-'));
  try {
    const file = join(dir, 'tool.mjs');
    await writeFile(file, source, 'utf8');
    const module = await import(pathToFileURL(file).href);
    assert.deepEqual(module.closingIssueNumbers('Closes #12\nAlso fixes #12 and Resolves: #34'), [12, 34]);
    assert.deepEqual(module.closingIssueNumbers('See #12 and talks about closing'), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('every generated tool keeps its help and rejects unknown arguments without exiting', async () => {
  const tools = [
    ['tools/apply-labels.mjs', 'Usage: node tools/apply-labels.mjs'],
    ['tools/approve-issue.mjs', 'Usage: node tools/approve-issue.mjs'],
    ['tools/setup-branches.mjs', 'Usage: node tools/setup-branches.mjs'],
    ['tools/setup-project.mjs', 'Usage: node tools/setup-project.mjs'],
    ['tools/setup.mjs', 'Usage: node tools/setup.mjs'],
    ['tools/link-pull-requests.mjs', 'Usage: node tools/link-pull-requests.mjs'],
  ];

  for (const [relPath, usage] of tools) {
    await withTool(relPath, (main) => {
      const helpOut = capture();
      const helpErr = capture();
      const helpGh = fakeGh();
      assert.equal(main({ argv: ['--help'], gh: helpGh, out: helpOut, err: helpErr }), 0, `${relPath} --help exits 0`);
      assert.ok(helpOut.text().includes(usage), `${relPath} --help prints its usage`);
      assert.equal(helpErr.text(), '');
      assert.equal(helpGh.calls.length, 0, `${relPath} --help touches nothing`);

      const badOut = capture();
      const badErr = capture();
      const badGh = fakeGh();
      assert.equal(main({ argv: ['--nope'], gh: badGh, out: badOut, err: badErr }), 2, `${relPath} rejects an unknown argument`);
      assert.match(badErr.text(), /unknown argument: --nope/);
      assert.equal(badGh.calls.length, 0);
    });
  }
});

async function withToolModule(relPath, run) {
  const dir = await mkdtemp(join(tmpdir(), 'hot-start-gh-gh-tool-'));
  try {
    const file = join(dir, 'tool.mjs');
    await writeFile(file, generatedTool(relPath), 'utf8');
    return await run(await import(pathToFileURL(file).href));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('setup-branches hands the JSON body to gh api on stdin with --input -', async () => {
  await withToolModule('tools/setup-branches.mjs', (tool) => {
    assert.equal(typeof tool.gh, 'function', 'the real backend is exported so its argv can be observed');
    const seen = [];
    const spawn = (command, args, options) => {
      seen.push({ command, args, options });
      return { status: 0, stdout: '{}', stderr: '' };
    };
    const body = { ref: 'refs/heads/develop', sha: 'abc123' };

    const withBody = tool.gh(['api', '-X', 'POST', 'repos/o/r/git/refs'], body, spawn);
    const withoutBody = tool.gh(['api', 'repos/o/r/branches/develop'], null, spawn);

    assert.equal(withBody.ok, true);
    assert.equal(seen[0].options.input, JSON.stringify(body), 'the body travels on stdin');
    assert.deepEqual(seen[0].args.slice(-2), ['--input', '-'], 'gh api reads stdin only when told to');
    assert.equal(withoutBody.ok, true);
    assert.equal(seen[1].args.includes('--input'), false, 'a call without a body asks for no stdin');
    assert.equal(seen[1].options.input, undefined);
  });
});

test('setup-branches --check exits 2 when only the integration branch is unprotected', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const protectedSettings = {
      allow_force_pushes: { enabled: false },
      allow_deletions: { enabled: false },
      required_pull_request_reviews: { required_approving_review_count: 0 },
    };
    const gh = fakeGh((args) => {
      if (args[0] === 'repo') {
        return ok({ owner: { login: 'rubensedev' }, name: 'demo', defaultBranchRef: { name: answers.defaultBranch } });
      }
      const path = String(args[1] ?? '');
      if (path.endsWith(`/branches/${answers.integrationBranch}/protection`)) return failed('HTTP 404');
      if (path.endsWith('/protection')) return ok(protectedSettings);
      if (args[0] === 'api' && args[1] === 'repos/rubensedev/demo') return ok('true');
      return ok('');
    });

    const code = main({ argv: ['--check', '--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 2, 'one unprotected long-lived branch is enough to fail a check');
    assert.match(out.text(), new RegExp(`protection on ${answers.integrationBranch} differs or is missing`));
  });
});

const PLAN_LIMIT = 'gh: Upgrade to GitHub Pro or make this repository public to enable this feature. (HTTP 403)';

function planLimitedGh({ onProtection }) {
  return fakeGh((args) => {
    if (args[0] === 'repo') {
      return ok({ owner: { login: 'rubensedev' }, name: 'demo', defaultBranchRef: { name: answers.defaultBranch } });
    }
    if (args.some((arg) => String(arg).endsWith('/protection'))) return onProtection(args);
    if (args[0] === 'api' && args[1] === 'repos/rubensedev/demo') return ok('true');
    return ok('');
  });
}

test('setup-branches reports a plan limit as a known limitation, not as pending work, under --check', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = planLimitedGh({ onProtection: () => failed(PLAN_LIMIT) });

    const code = main({ argv: ['--check', '--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 0, 'nothing a script could fix is pending');
    assert.match(out.text(), /limitation: .*branch protection is not available/i);
    assert.match(out.text(), /free plan/i);
    assert.match(out.text(), /make the repository public/i, 'the options are named');
    assert.equal(/pending:/.test(out.text()), false);
    assert.equal(/token with the repo scope/.test(err.text() + out.text()), false, 'the permission hint does not apply');
  });
});

test('setup-branches keeps going and exits 0 when applying protection hits the plan limit', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = planLimitedGh({
      onProtection: (args) => (args.includes('PUT') ? failed(PLAN_LIMIT) : failed('HTTP 404')),
    });

    const code = main({ argv: ['--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 0);
    assert.equal(err.text(), '', 'a plan limit is not an error');
    assert.match(out.text(), /limitation: .*branch protection is not available/i);
    assert.match(out.text(), /branches: setup complete/);
    assert.match(out.text(), /known limitation/i, 'the closing line does not claim a clean setup');
  });
});

test('setup-branches still fails with the permission hint on a real 403', async () => {
  await withTool('tools/setup-branches.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = planLimitedGh({
      onProtection: (args) => (args.includes('PUT') ? failed('gh: Must have admin rights to Repository. (HTTP 403)') : failed('HTTP 404')),
    });

    const code = main({ argv: ['--owner', 'rubensedev', '--repo', 'demo'], gh, out, err });

    assert.equal(code, 1);
    assert.match(err.text(), /cannot protect/);
    assert.match(err.text(), /admin on the repository/);
  });
});

const actionsPermissions = (overrides = {}) => ({
  default_workflow_permissions: 'read',
  can_approve_pull_request_reviews: false,
  ...overrides,
});

function actionsGh({ current, put = ok('') } = {}) {
  return fakeGh((args) => {
    if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev' }, name: 'demo' });
    if (args.includes('-X')) return put;
    return current ?? ok(actionsPermissions());
  });
}

test('setup-actions --check exits 2 and writes nothing while Actions cannot open pull requests', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = actionsGh();

    const code = main({ argv: ['--check'], gh, out, err });

    assert.equal(code, 2);
    assert.match(out.text(), /pending: GitHub Actions cannot create pull requests/);
    assert.equal(gh.calls.some((call) => call.args.includes('-X')), false, 'a check never changes anything');
  });
});

test('setup-actions enables the permission and keeps the workflow token permissions it found', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = actionsGh({ current: ok(actionsPermissions({ default_workflow_permissions: 'write' })) });

    const code = main({ argv: [], gh, out, err });

    assert.equal(code, 0);
    const put = gh.calls.find((call) => call.args.includes('-X'));
    assert.ok(put, 'the permission is written');
    assert.deepEqual(put.args.slice(0, 3), ['api', '-X', 'PUT']);
    assert.ok(put.args.includes('repos/rubensedev/demo/actions/permissions/workflow'));
    assert.ok(put.args.includes('default_workflow_permissions=write'), 'the existing default is not changed');
    assert.ok(put.args.includes('can_approve_pull_request_reviews=true'));
  });
});

test('setup-actions changes nothing when the permission already holds', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    const out = capture();
    const gh = actionsGh({ current: ok(actionsPermissions({ can_approve_pull_request_reviews: true })) });

    assert.equal(main({ argv: ['--check'], gh, out, err: capture() }), 0);
    assert.equal(main({ argv: [], gh, out, err: capture() }), 0);
    assert.equal(gh.calls.some((call) => call.args.includes('-X')), false);
    assert.match(out.text(), /already allowed/);
  });
});

test('setup-actions names the setting to change by hand when an organization policy refuses it', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    const out = capture();
    const err = capture();
    const gh = actionsGh({ put: failed('gh: Actions policy is controlled by the organization (HTTP 409)') });

    const code = main({ argv: [], gh, out, err });

    assert.equal(code, 1);
    assert.match(err.text(), /cannot allow GitHub Actions to create pull requests/);
    assert.match(err.text(), /organization/i);
    assert.match(err.text(), /Settings → Actions → General/);
  });
});

function boardGh({ issues, onBoard }) {
  return fakeGh((args) => {
    if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev', type: 'User' }, name: 'demo' });
    if (args[0] === 'project' && args[1] === 'list') return ok({ projects: [{ title: answers.projectTitle, number: 3 }] });
    if (args[0] === 'project' && args[1] === 'field-list') {
      return ok({
        fields: [
          { name: 'Priority', options: [{ name: 'P0' }, { name: 'P1' }, { name: 'P2' }, { name: 'P3' }] },
          { name: 'Impact', options: [{ name: 'user-facing' }, { name: 'internal' }] },
        ],
      });
    }
    if (args[0] === 'issue' && args[1] === 'list') return ok(issues.map((url) => ({ url })));
    if (args[0] === 'project' && args[1] === 'item-list') return ok({ items: onBoard.map((url) => ({ content: { url } })) });
    return ok('');
  });
}

test('setup-project --check reports an open issue missing from the board, with or without --sync', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    for (const extra of [[], ['--sync']]) {
      const out = capture();
      const gh = boardGh({ issues: ['https://github.com/o/r/issues/1', 'https://github.com/o/r/issues/2'], onBoard: ['https://github.com/o/r/issues/1'] });

      const code = main({ argv: ['--check', ...extra, '--owner', 'rubensedev'], gh, out, err: capture() });

      assert.equal(code, 2, `--check ${extra.join(' ')} exits 2 while an issue is off the board`);
      assert.match(out.text(), /pending: issue https:\/\/github\.com\/o\/r\/issues\/2 is not on the board/);
      assert.equal(gh.calls.some((call) => call.args[1] === 'item-add'), false, 'a check never writes');
    }
  });
});

test('setup-project --check exits 0 when every open issue is on the board', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    const gh = boardGh({ issues: ['https://github.com/o/r/issues/1'], onBoard: ['https://github.com/o/r/issues/1'] });

    assert.equal(main({ argv: ['--check', '--owner', 'rubensedev'], gh, out, err: capture() }), 0);
    assert.match(out.text(), /project: up to date/);
  });
});

// A board with items whose labels and Priority/Impact fields are set per case.
function fieldsGh(items) {
  return fakeGh((args) => {
    if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev', type: 'User' }, name: 'demo' });
    if (args[0] === 'project' && args[1] === 'list') return ok({ projects: [{ title: answers.projectTitle, number: 3, id: 'PVT_1' }] });
    if (args[0] === 'project' && args[1] === 'field-list') {
      return ok({
        fields: [
          { id: 'F_P', name: 'Priority', options: ['P0', 'P1', 'P2', 'P3'].map((name) => ({ id: `O_${name}`, name })) },
          { id: 'F_I', name: 'Impact', options: ['user-facing', 'internal'].map((name) => ({ id: `O_${name}`, name })) },
        ],
      });
    }
    if (args[0] === 'issue' && args[1] === 'list') return ok(items.map((item) => ({ url: item.content.url })));
    if (args[0] === 'project' && args[1] === 'item-list') return ok({ items });
    return ok('');
  });
}

const boardItem = (number, labels, fields = {}) => ({
  id: `ITEM_${number}`,
  content: { number, url: `https://github.com/o/r/issues/${number}`, type: 'Issue' },
  labels,
  ...fields,
});

test('setup-project --sync fills an empty field from its label and --check reports it without writing', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const items = [boardItem(2, ['status:approved', 'priority:P1', 'impact:user-facing'])];

    const checkOut = capture();
    const checkGh = fieldsGh(items);
    assert.equal(main({ argv: ['--check', '--owner', 'rubensedev'], gh: checkGh, out: checkOut, err: capture() }), 2);
    assert.match(checkOut.text(), /pending: issue #2: field "Priority" is empty but its label says P1/);
    assert.match(checkOut.text(), /pending: issue #2: field "Impact" is empty but its label says user-facing/);
    assert.equal(checkGh.calls.some((call) => call.args[1] === 'item-edit'), false, 'a check never writes');

    const out = capture();
    const gh = fieldsGh(items);
    assert.equal(main({ argv: ['--sync', '--owner', 'rubensedev'], gh, out, err: capture() }), 0);
    const edits = gh.calls.filter((call) => call.args[1] === 'item-edit').map((call) => call.args);
    assert.deepEqual(edits, [
      ['project', 'item-edit', '--id', 'ITEM_2', '--project-id', 'PVT_1', '--field-id', 'F_P', '--single-select-option-id', 'O_P1'],
      ['project', 'item-edit', '--id', 'ITEM_2', '--project-id', 'PVT_1', '--field-id', 'F_I', '--single-select-option-id', 'O_user-facing'],
    ]);
    assert.match(out.text(), /fields: #2 Priority set to P1 from its label/);
  });
});

test('setup-project --sync lets the field win over a stale label, and leaves agreeing or ambiguous items alone', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const items = [
      boardItem(3, ['priority:P3'], { priority: 'P1' }),
      boardItem(4, ['priority:P2', 'impact:internal'], { priority: 'P2', impact: 'internal' }),
      boardItem(5, ['priority:P0', 'priority:P3']),
    ];
    const out = capture();
    const gh = fieldsGh(items);

    assert.equal(main({ argv: ['--sync', '--owner', 'rubensedev'], gh, out, err: capture() }), 0);

    const writes = gh.calls.filter((call) => call.args[1] === 'item-edit' || (call.args[0] === 'issue' && call.args[1] === 'edit'));
    assert.deepEqual(writes.map((call) => call.args), [['issue', 'edit', '3', '--remove-label', 'priority:P3', '--add-label', 'priority:P1']]);
    assert.match(out.text(), /label priority:P3 corrected to priority:P1 \(the field wins\)/);
  });
});

test('setup-project --check exits 0 when every label and field agree', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const items = [boardItem(4, ['priority:P2', 'impact:internal'], { priority: 'P2', impact: 'internal' })];
    const out = capture();

    assert.equal(main({ argv: ['--check', '--owner', 'rubensedev'], gh: fieldsGh(items), out, err: capture() }), 0);
    assert.match(out.text(), /project: up to date/);
  });
});

// A board whose views are read and created through `gh api`.
function viewGh({ views, createFails = false }) {
  return fakeGh((args) => {
    if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev', type: 'User' }, name: 'demo' });
    if (args[0] === 'project' && args[1] === 'list') return ok({ projects: [{ title: answers.projectTitle, number: 3, id: 'PVT_1' }] });
    if (args[0] === 'project' && args[1] === 'field-list') {
      const names = ['Title', 'Assignees', 'Status', 'Labels', 'Linked pull requests', 'Sub-issues progress'];
      return ok({
        fields: [
          ...names.map((name) => ({ id: `N_${name}`, name })),
          { id: 'F_P', name: 'Priority', options: ['P0', 'P1', 'P2', 'P3'].map((name) => ({ name })) },
          { id: 'F_I', name: 'Impact', options: ['user-facing', 'internal'].map((name) => ({ name })) },
        ],
      });
    }
    if (args[0] === 'api' && args[1] === 'graphql') {
      const query = args.find((arg) => arg.startsWith('query=')) ?? '';
      if (query.includes('views(first')) return ok({ data: { node: { views: { nodes: views.map((name) => ({ id: name, name })) } } } });
      return ok({});
    }
    if (args[0] === 'api' && args[1] === 'users/rubensedev/projectsV2/3/fields?per_page=100') {
      return ok(['Title', 'Assignees', 'Status', 'Labels', 'Linked pull requests', 'Sub-issues progress'].map((name, index) => ({ id: 100 + index, name })));
    }
    if (args[0] === 'api' && args.includes('POST')) {
      return createFails ? { ok: false, code: 1, stdout: '', stderr: 'HTTP 403' } : ok({ node_id: 'V_NEW' });
    }
    if (args[0] === 'issue' || (args[0] === 'project' && args[1] === 'item-list')) return ok(args[0] === 'issue' ? [] : { items: [] });
    return ok('');
  });
}

test('setup-project creates the triage view grouped by Status, then asks for the column order', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    const gh = viewGh({ views: ['View 1'] });

    assert.equal(main({ argv: ['--owner', 'rubensedev'], gh, out, err: capture() }), 0);

    const post = gh.calls.find((call) => call.args.includes('POST')).args;
    assert.equal(post[3], 'users/rubensedev/projectsV2/3/views');
    assert.ok(post.includes('name=Triage board'));
    assert.deepEqual(post.filter((arg) => arg.startsWith('visible_fields[]=')), ['visible_fields[]=100', 'visible_fields[]=103', 'visible_fields[]=102', 'visible_fields[]=104', 'visible_fields[]=105', 'visible_fields[]=101']);
    assert.ok(post.includes('group_by[]=102'), 'grouped by Status');
    const order = gh.calls.map((call) => call.args.find((arg) => arg.startsWith('query=mutation')) ?? '').find(Boolean);
    assert.match(order, /viewId: "V_NEW"/);
    assert.match(order, /visibleFieldIds: \["N_Title","N_Labels","N_Status","N_Linked pull requests","N_Sub-issues progress","N_Assignees"\]/);
    assert.match(out.text(), /view: created "Triage board" grouped by Status/);
  });
});

test('setup-project leaves an existing triage view alone, and --check reports a missing one without writing', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    const gh = viewGh({ views: ['View 1', 'Triage board'] });
    assert.equal(main({ argv: ['--owner', 'rubensedev'], gh, out, err: capture() }), 0);
    assert.match(out.text(), /view: "Triage board" exists/);
    assert.equal(gh.calls.some((call) => call.args.includes('POST')), false, 'no duplicate view');

    const checkOut = capture();
    const checkGh = viewGh({ views: ['View 1'] });
    assert.equal(main({ argv: ['--check', '--owner', 'rubensedev'], gh: checkGh, out: checkOut, err: capture() }), 2);
    assert.match(checkOut.text(), /pending: view "Triage board" does not exist/);
    assert.equal(checkGh.calls.some((call) => call.args.includes('POST')), false, 'a check never writes');
  });
});

test('setup-project prints the manual step when the view cannot be created, and still succeeds', async () => {
  await withTool('tools/setup-project.mjs', (main) => {
    const out = capture();
    assert.equal(main({ argv: ['--owner', 'rubensedev'], gh: viewGh({ views: [], createFails: true }), out, err: capture() }), 0);
    assert.match(out.text(), /manual: the "Triage board" view was not created \(HTTP 403\)/);
  });
});

function tokenGh(secrets) {
  return fakeGh((args) => {
    if (args[0] === 'repo') return ok({ owner: { login: 'rubensedev' }, name: 'demo' });
    if (args[0] === 'secret') return secrets;
    return ok(actionsPermissions({ can_approve_pull_request_reviews: true }));
  });
}

test('setup-actions reports a missing RELEASE_TOKEN as a manual step and still exits 0', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    for (const argv of [[], ['--check']]) {
      const out = capture();
      const gh = tokenGh(ok([{ name: 'OTHER' }]));

      assert.equal(main({ argv, gh, out, err: capture() }), 0, argv.join(' '));
      assert.match(out.text(), /manual: RELEASE_TOKEN is not set/);
      assert.match(out.text(), /gh secret set RELEASE_TOKEN --repo rubensedev\/demo/);
    }
  });
});

test('setup-actions says RELEASE_TOKEN is set, or that it could not be read', async () => {
  await withTool('tools/setup-actions.mjs', (main) => {
    const set = capture();
    assert.equal(main({ argv: [], gh: tokenGh(ok([{ name: 'RELEASE_TOKEN' }])), out: set, err: capture() }), 0);
    assert.match(set.text(), /release token: RELEASE_TOKEN is set/);

    const unreadable = capture();
    assert.equal(main({ argv: [], gh: tokenGh({ ok: false, code: 1, stdout: '', stderr: 'HTTP 403' }), out: unreadable, err: capture() }), 0);
    assert.match(unreadable.text(), /release token: could not be read/);
  });
});

// A user-supplied value such as an autolink template (`.../browse/<num>`) goes through
// cmd.exe on Windows, where `<`, `>`, `&`, `|` and `^` are operators unless quoted (#123).
const GH_TOOLS = [
  'tools/setup-autolinks.mjs',
  'tools/setup-branches.mjs',
  'tools/apply-labels.mjs',
  'tools/approve-issue.mjs',
  'tools/check-issues.mjs',
  'tools/link-pull-requests.mjs',
  'tools/setup-project.mjs',
  'tools/setup-actions.mjs',
];

test('every gh-calling tool quotes an argument holding a cmd.exe operator', () => {
  for (const relPath of GH_TOOLS) {
    const source = generatedTool(relPath);
    const declared = source.match(/const NEEDS_QUOTING = (\/.*\/);/);
    assert.ok(declared, `${relPath} declares NEEDS_QUOTING`);
    const pattern = new RegExp(declared[1].slice(1, -1));
    for (const value of ['url_template=https://t.example.com/browse/<num>', 'a&b', 'a|b', 'a>b', 'a^b', 'two words', 'plain']) {
      const quoted = /[\s"&|<>^()]/.test(value);
      assert.equal(pattern.test(value), quoted, `${relPath} treats ${value} ${quoted ? 'as needing quotes' : 'as plain'}`);
    }
  }
});

test('a gh argument with <num> reaches the shell inside double quotes on Windows', async () => {
  if (process.platform !== 'win32') return;
  await withToolModule('tools/setup-branches.mjs', (tool) => {
    const seen = [];
    tool.gh(['api', '-f', 'url_template=https://t.example.com/browse/<num>'], null, (command, args) => {
      seen.push(args);
      return { status: 0, stdout: '{}', stderr: '' };
    });
    assert.ok(seen[0].includes('"url_template=https://t.example.com/browse/<num>"'), JSON.stringify(seen[0]));
  });
});
