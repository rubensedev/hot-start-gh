#!/usr/bin/env node
/**
 * Link pull requests to the issues named by closing keywords in the body.
 *
 * GitHub only creates that Development-panel link from a closing keyword when
 * the pull request's base is the repository default branch. This package
 * merges into an integration branch that is often not the default, so the
 * Project's "Linked pull requests" column stays empty. The GraphQL mutation
 * `addCloseIssueReferences` creates the same manual link the Development
 * panel would, without waiting for a default-branch merge.
 *
 * Idempotent: linking an already-linked pair succeeds and changes nothing.
 *
 * Requires `gh` with permission to edit issues in the repository.
 */
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Same keyword set GitHub documents for closing references. Cross-repo forms
// (owner/repo#N) are ignored: the Project column is per-repository, and the
// mutation links within one repository.
const CLOSING_KEYWORD =
  /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s*#(\d+)\b/gi;

const NEEDS_QUOTING = /[\s"&|<>^()]/;

function windowsSafe(args) {
  if (process.platform !== 'win32') return args;
  return args.map((arg) => (NEEDS_QUOTING.test(String(arg)) ? `"${String(arg).replace(/"/g, '\\"')}"` : arg));
}

function gh(args) {
  const result = spawnSync('gh', windowsSafe(args), { encoding: 'utf8', shell: process.platform === 'win32' });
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

/** Issue numbers named by closing keywords in `text`, unique, in first-seen order. */
export function closingIssueNumbers(text) {
  const seen = new Set();
  const numbers = [];
  const source = String(text ?? '');
  for (const match of source.matchAll(CLOSING_KEYWORD)) {
    const number = Number(match[1]);
    if (!Number.isInteger(number) || number < 1 || seen.has(number)) continue;
    seen.add(number);
    numbers.push(number);
  }
  return numbers;
}

function usage() {
  return (
    'Usage: node tools/link-pull-requests.mjs (--pr <number> | --sync) [options]\n' +
      '  --pr <number>   link one pull request from its body keywords\n' +
      '  --sync          link every open pull request that names issues\n' +
      '  --owner <login> defaults to the repository owner\n' +
      '  --repo <name>   defaults to the repository name\n' +
      '  --check         report only; exit 2 when a named issue is not linked yet\n'
  );
}

function parseArgs(argv, out, err) {
  const options = { pr: null, sync: false, owner: null, repo: null, check: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--pr') {
      options.pr = argv[(index += 1)];
    } else if (arg.startsWith('--pr=')) {
      options.pr = arg.slice('--pr='.length);
    } else if (arg === '--sync') {
      options.sync = true;
    } else if (arg === '--check') {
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
      out.write(usage());
      return { code: 0 };
    } else {
      err.write(`unknown argument: ${arg}\n`);
      return { code: 2 };
    }
  }
  if ((options.pr == null) === !options.sync) {
    err.write('refusing to run without exactly one of --pr <number> or --sync.\n');
    err.write(usage());
    return { code: 2 };
  }
  if (options.pr != null && !/^\d+$/.test(String(options.pr))) {
    err.write(`invalid pull request number: ${options.pr}\n`);
    return { code: 2 };
  }
  return { options, code: null };
}

function fail(ctx, message, detail) {
  ctx.err.write(`${message}${detail ? `: ${detail}` : ''}\n`);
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

function resolveRepo(options, ctx) {
  if (options.owner && options.repo) return { owner: options.owner, name: options.repo };
  const repo = ctx.gh(['repo', 'view', '--json', 'owner,name']);
  if (!repo.ok) fail(ctx, 'cannot read the repository', repo.stderr || repo.error);
  const data = parseJson(repo.stdout, {});
  return {
    owner: options.owner ?? data.owner?.login,
    name: options.repo ?? data.name,
  };
}

function listTargets(options, ctx, owner, name) {
  if (options.pr != null) {
    const viewed = ctx.gh([
      'pr',
      'view',
      String(options.pr),
      '--repo',
      `${owner}/${name}`,
      '--json',
      'number,body,url',
    ]);
    if (!viewed.ok) fail(ctx, `cannot read pull request #${options.pr}`, viewed.stderr || viewed.error);
    const pr = parseJson(viewed.stdout, {});
    return [{ number: pr.number, body: pr.body ?? '', url: pr.url }];
  }

  const listed = ctx.gh(['pr', 'list', '--repo', `${owner}/${name}`, '--state', 'open', '--json', 'number,body,url', '--limit', '100']);
  if (!listed.ok) fail(ctx, 'cannot list open pull requests', listed.stderr || listed.error);
  return parseJson(listed.stdout, []);
}

function nodeIds(ctx, owner, name, prNumber, issueNumbers) {
  const issueFields = issueNumbers
    .map((number, index) => `i${index}: issue(number: ${number}) { id number }`)
    .join(' ');
  const query =
    `query($owner: String!, $name: String!, $pr: Int!) { repository(owner: $owner, name: $name) { ` +
    `pullRequest(number: $pr) { id number closingIssuesReferences(first: 20) { nodes { number } } } ${issueFields} } }`;

  const result = ctx.gh([
    'api',
    'graphql',
    '-f',
    `query=${query}`,
    '-F',
    `owner=${owner}`,
    '-F',
    `name=${name}`,
    '-F',
    `pr=${prNumber}`,
  ]);
  if (!result.ok) fail(ctx, `cannot resolve node ids for pull request #${prNumber}`, result.stderr || result.error);
  const repository = parseJson(result.stdout, {})?.data?.repository;
  if (!repository?.pullRequest?.id) fail(ctx, `pull request #${prNumber} was not found`);

  const linked = new Set((repository.pullRequest.closingIssuesReferences?.nodes ?? []).map((node) => node.number));
  const issues = [];
  for (let index = 0; index < issueNumbers.length; index += 1) {
    const issue = repository[`i${index}`];
    if (!issue?.id) {
      ctx.out.write(`pr #${prNumber}: issue #${issueNumbers[index]} not found; skipped\n`);
      continue;
    }
    issues.push({ id: issue.id, number: issue.number, already: linked.has(issue.number) });
  }
  return { pullRequestId: repository.pullRequest.id, issues };
}

function link(ctx, issueId, pullRequestId) {
  const mutation =
    'mutation($issueId: ID!, $prIds: [ID!]!) { addCloseIssueReferences(input: { issueId: $issueId, pullRequestIds: $prIds }) { clientMutationId } }';
  const result = ctx.gh([
    'api',
    'graphql',
    '-f',
    `query=${mutation}`,
    '-F',
    `issueId=${issueId}`,
    '-f',
    `prIds=${pullRequestId}`,
  ]);
  if (!result.ok) fail(ctx, 'cannot add closing reference', result.stderr || result.error);
  const errors = parseJson(result.stdout, {})?.errors;
  if (errors?.length) fail(ctx, 'cannot add closing reference', errors.map((entry) => entry.message).join('; '));
}

function run(options, ctx) {
  const { out } = ctx;
  const { owner, name } = resolveRepo(options, ctx);
  if (!owner || !name) fail(ctx, 'cannot determine the repository; pass --owner and --repo');

  const targets = listTargets(options, ctx, owner, name);
  let pending = 0;
  let linked = 0;

  for (const pr of targets) {
    const numbers = closingIssueNumbers(pr.body);
    if (numbers.length === 0) {
      out.write(`pr #${pr.number}: no closing keywords; nothing to link\n`);
      continue;
    }

    const resolved = nodeIds(ctx, owner, name, pr.number, numbers);
    const missing = resolved.issues.filter((issue) => !issue.already);
    if (missing.length === 0) {
      out.write(`pr #${pr.number}: already linked to ${numbers.map((n) => `#${n}`).join(', ')}\n`);
      continue;
    }

    if (options.check) {
      pending += missing.length;
      out.write(`pending: pr #${pr.number} → ${missing.map((issue) => `#${issue.number}`).join(', ')}\n`);
      continue;
    }

    for (const issue of missing) {
      link(ctx, issue.id, resolved.pullRequestId);
      linked += 1;
      out.write(`pr #${pr.number}: linked to #${issue.number}\n`);
    }
  }

  if (options.check) {
    if (pending === 0) {
      out.write('link-pull-requests: up to date\n');
      return 0;
    }
    out.write(`\n${pending} link(s) pending. Re-run without --check to apply them.\n`);
    return 2;
  }

  out.write(linked === 0 ? 'link-pull-requests: nothing new to link\n' : `link-pull-requests: ${linked} link(s) created\n`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
