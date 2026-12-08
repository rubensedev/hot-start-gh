#!/usr/bin/env node
/**
 * Set up the triage board: a GitHub Project with the two single-select fields
 * that labels cannot enforce, linked to this repository, and optionally
 * populated with the issues that are already open.
 *
 * Idempotent: running it again reports what already holds and changes nothing.
 * `--check` reports only and exits 2 when something is pending, which is what
 * a CI job or a fresh pair of eyes wants.
 *
 * Requires a `gh` token with the `project` scope:
 *   gh auth refresh -s project
 */
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const FIELDS = [
  { name: 'Priority', options: ["P0","P1","P2","P3"] },
  { name: 'Impact', options: ["user-facing","internal"] },
];

const DEFAULT_TITLE = 'hot-start-gh triage';

// The triage view: grouped by Status, these columns in this order. GitHub's
// untouched "View 1" is a plain table and cannot be regrouped in place, so the
// setup adds this one beside it and never deletes or edits a view it did not make.
const VIEW_NAME = 'Triage board';
const VIEW_COLUMNS = ['Title', 'Labels', 'Status', 'Linked pull requests', 'Sub-issues progress', 'Assignees'];
const VIEW_GROUP = 'Status';

// Returns either the parsed options or the exit code that ends the run, so the
// caller decides when the process stops.
function parseArgs(argv, out, err) {
  const options = { title: DEFAULT_TITLE, owner: null, check: false, sync: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') {
      options.check = true;
    } else if (arg === '--sync') {
      options.sync = true;
    } else if (arg === '--project-title') {
      options.title = argv[(index += 1)];
    } else if (arg.startsWith('--project-title=')) {
      options.title = arg.slice('--project-title='.length);
    } else if (arg === '--owner') {
      options.owner = argv[(index += 1)];
    } else if (arg.startsWith('--owner=')) {
      options.owner = arg.slice('--owner='.length);
    } else if (arg === '--help' || arg === '-h') {
      out.write(
        `Usage: node tools/setup-project.mjs [options]\n` +
          `  --project-title "<title>"  defaults to "${DEFAULT_TITLE}"\n` +
          `  --owner <login>            defaults to the repository owner\n` +
          `  --sync                     add the open issues that are not on the board yet\n` +
          `  --check                    report only; exit 2 when something is pending\n`,
      );
      return { code: 0 };
    } else {
      err.write(`unknown argument: ${arg}\n`);
      return { code: 2 };
    }
  }
  return { options, code: null };
}

const NEEDS_QUOTING = /[\s"&|<>^()]/;

function windowsSafe(args) {
  if (process.platform !== 'win32') return args;
  return args.map((arg) => (NEEDS_QUOTING.test(String(arg)) ? `"${String(arg).replace(/"/g, '\\"')}"` : arg));
}

// The default backend: run the real `gh`. Everything that talks to GitHub goes
// through this wrapper so `main` can be handed a fake one by a test.
function gh(args) {
  const spawnOptions = { encoding: 'utf8', shell: process.platform === 'win32' };
  const result = spawnSync('gh', windowsSafe(args), spawnOptions);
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

function scopeHint(detail) {
  if (/scope|forbidden|HTTP 403/i.test(detail)) {
    return 'hint: the token needs the project scope. Run `gh auth refresh -s project` and try again.';
  }
  if (/not logged in|auth/i.test(detail)) {
    return 'hint: run `gh auth login` first.';
  }
  return null;
}

// Signalled by throwing: `fail` is reached from the helpers below too, and the
// exit code is the caller's decision, not a second process.exit.
function fail(ctx, message, detail) {
  const hint = scopeHint(String(detail ?? ''));
  ctx.err.write(`${message}${detail ? `: ${detail}` : ''}\n${hint ? `${hint}\n` : ''}`);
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
  const pending = [];

  const repo = gh(['repo', 'view', '--json', 'owner,name']);
  if (!repo.ok) fail(ctx, 'cannot read the repository', repo.stderr || repo.error);
  const { owner, name } = parseJson(repo.stdout, {});
  const ownerLogin = options.owner ?? owner?.login;
  if (!ownerLogin) fail(ctx, 'cannot determine the repository owner; pass --owner <login>');

  const listed = gh(['project', 'list', '--owner', ownerLogin, '--format', 'json', '--limit', '100']);
  if (!listed.ok) fail(ctx, 'cannot list projects', listed.stderr || listed.error);
  const projects = parseJson(listed.stdout, { projects: [] }).projects ?? [];
  let project = projects.find((entry) => entry.title === options.title);

  if (options.check) {
    if (project) {
      out.write(`project: "${project.title}" (#${project.number}) exists\n`);
    } else {
      pending.push(`project "${options.title}" does not exist`);
    }

    if (project) {
      const current = gh(['project', 'field-list', String(project.number), '--owner', ownerLogin, '--format', 'json']);
      if (!current.ok) fail(ctx, 'cannot read the fields', current.stderr || current.error);
      const present = new Set((parseJson(current.stdout, { fields: [] }).fields ?? []).map((field) => field.name));
      for (const field of FIELDS) {
        if (!present.has(field.name)) pending.push(`field "${field.name}" is missing`);
      }
      // A check reports the board too: without --sync it used to say "up to date"
      // while open issues were missing, contradicting what the setup guide says.
      for (const item of unboard(ctx, project, ownerLogin)) pending.push(`issue ${item} is not on the board`);
      for (const change of divergences(ctx, project, ownerLogin)) pending.push(describe(change));
      const views = readViews(ctx, project);
      if (views === null) {
        out.write(`view: could not be read; check "${VIEW_NAME}" by hand\n`);
      } else if (!views.includes(VIEW_NAME)) {
        pending.push(`view "${VIEW_NAME}" does not exist`);
      }
    }

    if (pending.length === 0) {
      out.write('project: up to date\n');
      return 0;
    }
    for (const item of pending) out.write(`pending: ${item}\n`);
    out.write(`\n${pending.length} change(s) pending. Re-run without --check to apply them.\n`);
    return 2;
  }

  if (project) {
    out.write(`project: found "${project.title}" (#${project.number})\n`);
  } else {
    const created = gh(['project', 'create', '--owner', ownerLogin, '--title', options.title, '--format', 'json']);
    if (!created.ok) fail(ctx, 'cannot create the project', created.stderr || created.error);
    project = parseJson(created.stdout, {});
    out.write(`project: created "${options.title}" (#${project.number})\n`);
  }

  const linked = gh(['project', 'link', String(project.number), '--owner', ownerLogin, '--repo', `${ownerLogin}/${name}`]);
  if (linked.ok) {
    out.write(`repository: linked ${ownerLogin}/${name}\n`);
  } else if (/already linked/i.test(linked.stderr)) {
    out.write(`repository: already linked to ${ownerLogin}/${name}\n`);
  } else {
    ctx.err.write(`could not link the repository: ${linked.stderr}\n`);
  }

  const existing = gh(['project', 'field-list', String(project.number), '--owner', ownerLogin, '--format', 'json']);
  if (!existing.ok) fail(ctx, 'cannot read the fields', existing.stderr || existing.error);
  const fields = parseJson(existing.stdout, { fields: [] }).fields ?? [];
  const present = new Set(fields.map((field) => field.name));

  for (const field of FIELDS) {
    if (present.has(field.name)) {
      const current = fields.find((entry) => entry.name === field.name);
      const existingOptions = (current?.options ?? []).map((option) => option.name);
      const missing = field.options.filter((option) => !existingOptions.includes(option));
      // Rewriting a single-select field replaces its options and drops the
      // values already chosen, so divergence is reported, never "fixed".
      out.write(
        missing.length === 0
          ? `field: "${field.name}" exists with ${existingOptions.join(', ')}\n`
          : `field: "${field.name}" exists, missing option(s) ${missing.join(', ')} — add them in the Project settings\n`,
      );
      continue;
    }
    const created = gh([
      'project',
      'field-create',
      String(project.number),
      '--owner',
      ownerLogin,
      '--name',
      field.name,
      '--data-type',
      'SINGLE_SELECT',
      '--single-select-options',
      field.options.join(','),
      '--format',
      'json',
    ]);
    if (!created.ok) fail(ctx, `cannot create field "${field.name}"`, created.stderr || created.error);
    out.write(`field: created "${field.name}" (${field.options.join(', ')})\n`);
  }

  ensureView(ctx, project, ownerLogin, owner?.type, fields);

  reportAutoAdd(ctx, project, ownerLogin, owner?.type);

  if (options.sync) {
    const missing = unboard(ctx, project, ownerLogin);
    if (missing.length === 0) {
      out.write('board: every open issue is already on it\n');
    }
    for (const url of missing) {
      const added = gh(['project', 'item-add', String(project.number), '--owner', ownerLogin, '--url', url]);
      if (!added.ok) fail(ctx, `cannot add ${url} to the board`, added.stderr || added.error);
      out.write(`board: added ${url}\n`);
    }
    reconcile(ctx, project, ownerLogin, fields);
  }

  out.write('project setup complete\n');
  return 0;
}

/**
 * GitHub's own "Auto-add to project" is a workflow, and the API exposes
 * `deleteProjectV2Workflow` and nothing else: no mutation creates or enables
 * one. So this is reported, never silently assumed — and it is never a pending
 * change, because no script can satisfy it and a gate that cannot close is a
 * gate people learn to ignore.
 */
function reportAutoAdd(ctx, project, ownerLogin, ownerType) {
  const { gh, out } = ctx;
  // One line on purpose: this argument travels through cmd.exe on Windows, and
  // a newline inside it does not survive the trip.
  const query =
    'query($owner: String!, $number: Int!) { repositoryOwner(login: $owner) { ' +
    '... on User { projectV2(number: $number) { workflows(first: 20) { nodes { name enabled } } } } ' +
    '... on Organization { projectV2(number: $number) { workflows(first: 20) { nodes { name enabled } } } } } }';

  const result = gh(['api', 'graphql', '-f', `query=${query}`, '-F', `owner=${ownerLogin}`, '-F', `number=${project.number}`]);
  if (!result.ok) {
    out.write(`auto-add: could not be read (${(result.stderr || result.error || '').split('\n')[0]}); check it by hand\n`);
    return;
  }

  const workflows = parseJson(result.stdout, {})?.data?.repositoryOwner?.projectV2?.workflows?.nodes ?? [];
  const autoAdd = workflows.find((entry) => /auto-add(?! sub-issues)/i.test(entry.name) && entry.enabled);

  if (autoAdd) {
    out.write('auto-add: "Auto-add to project" is enabled\n');
    return;
  }

  const base = ownerType === 'Organization' ? `https://github.com/orgs/${ownerLogin}` : `https://github.com/users/${ownerLogin}`;
  out.write(
    'manual: enable "Auto-add to project" once in the interface; the API only exposes deleteProjectV2Workflow, so no script can create it:\n' +
      `  ${base}/projects/${project.number}/workflows\n` +
      '  filter: is:issue is:open. Until then, `node tools/setup-project.mjs --sync` is the catch-up.\n',
  );
}

function readViews(ctx, project) {
  const query =
    'query($id: ID!) { node(id: $id) { ... on ProjectV2 { views(first: 50) { nodes { id name } } } } }';
  const result = ctx.gh(['api', 'graphql', '-f', `query=${query}`, '-F', `id=${project.id}`]);
  if (!result.ok) return null;
  const nodes = parseJson(result.stdout, null)?.data?.node?.views?.nodes;
  return Array.isArray(nodes) ? nodes.map((view) => view.name) : null;
}

/**
 * Create the triage view once. REST creates it grouped by Status (grouping can
 * only be set at creation) with the columns in field-ID order; GraphQL then
 * asks for the intended order. A failure is a manual step, never a failed
 * setup: the board works without the view.
 */
function ensureView(ctx, project, ownerLogin, ownerType, fields) {
  const { gh, out, err } = ctx;
  const manual = (why) =>
    out.write(
      `manual: the "${VIEW_NAME}" view was not created (${why}); add it in the Project: group by ${VIEW_GROUP}, columns ${VIEW_COLUMNS.join(', ')}\n`,
    );

  const views = readViews(ctx, project);
  if (views === null) return manual('views could not be read');
  if (views.includes(VIEW_NAME)) {
    out.write(`view: "${VIEW_NAME}" exists\n`);
    return;
  }

  const base = `${ownerType === 'Organization' ? 'orgs' : 'users'}/${ownerLogin}/projectsV2/${project.number}`;
  const listed = gh(['api', `${base}/fields?per_page=100`]);
  const rest = parseJson(listed.stdout, null);
  if (!listed.ok || !Array.isArray(rest)) return manual('the fields could not be read');
  const numeric = (name) => rest.find((field) => field.name === name)?.id;
  const nodeId = (name) => fields.find((field) => field.name === name)?.id;
  const missing = VIEW_COLUMNS.filter((name) => !numeric(name) || !nodeId(name));
  if (missing.length > 0) return manual(`no such field: ${missing.join(', ')}`);

  const created = gh([
    'api',
    '-X',
    'POST',
    `${base}/views`,
    '-f',
    `name=${VIEW_NAME}`,
    '-f',
    'layout=table',
    ...VIEW_COLUMNS.flatMap((name) => ['-F', `visible_fields[]=${numeric(name)}`]),
    '-F',
    `group_by[]=${numeric(VIEW_GROUP)}`,
  ]);
  const view = parseJson(created.stdout, null);
  if (!created.ok || !view?.node_id) return manual((created.stderr || created.error || 'no view returned').toString().split('\n')[0]);
  out.write(`view: created "${VIEW_NAME}" grouped by ${VIEW_GROUP}\n`);

  const ids = VIEW_COLUMNS.map((name) => JSON.stringify(nodeId(name))).join(',');
  const mutation = `mutation { updateProjectV2View(input: {viewId: ${JSON.stringify(view.node_id)}, configuration: {visibleFieldIds: [${ids}]}}) { projectV2View { id } } }`;
  const ordered = gh(['api', 'graphql', '-f', `query=${mutation}`]);
  if (!ordered.ok) err.write(`view: created, but the column order could not be set: ${(ordered.stderr || '').split('\n')[0]}\n`);
  else out.write(`view: columns ${VIEW_COLUMNS.join(', ')}\n`);
}

const OPTION_NAMES = (field) => new Set(field.options);

function describe(change) {
  return change.kind === 'fill'
    ? `issue #${change.number}: field "${change.field}" is empty but its label says ${change.value}`
    : `issue #${change.number}: field "${change.field}" says ${change.value} but its label says ${change.label}`;
}

/**
 * Where an issue's `priority:*` / `impact:*` label and its Project field
 * disagree. The field is the source of truth, so an empty field is filled from
 * the label (the label was all anyone had set) and a field that holds another
 * answer wins: the label is the one corrected. Reading is separate from
 * writing so `--check` and `--sync` agree on what is pending.
 */
function divergences(ctx, project, ownerLogin) {
  const { gh } = ctx;
  const items = gh(['project', 'item-list', String(project.number), '--owner', ownerLogin, '--format', 'json', '--limit', '500']);
  if (!items.ok) fail(ctx, 'cannot list the board items', items.stderr || items.error);
  const changes = [];
  for (const item of parseJson(items.stdout, { items: [] }).items ?? []) {
    const number = item.content?.number;
    if (!number) continue;
    const labels = item.labels ?? [];
    for (const field of FIELDS) {
      const prefix = `${field.name.toLowerCase()}:`;
      const known = OPTION_NAMES(field);
      const fromLabels = labels.filter((name) => name.startsWith(prefix) && known.has(name.slice(prefix.length)));
      // Two labels on one axis is what the field exists to prevent; there is no
      // single answer to copy, so nothing is guessed.
      if (fromLabels.length !== 1) continue;
      const label = fromLabels[0].slice(prefix.length);
      const current = item[field.name.toLowerCase()];
      if (!current) {
        changes.push({ kind: 'fill', item: item.id, number, field: field.name, value: label, labelName: fromLabels[0] });
      } else if (current !== label && known.has(current)) {
        changes.push({ kind: 'relabel', number, field: field.name, value: current, label, labelName: fromLabels[0], newLabel: `${prefix}${current}` });
      }
    }
  }
  return changes;
}

function reconcile(ctx, project, ownerLogin, fields) {
  const { gh, out, err } = ctx;
  const changes = divergences(ctx, project, ownerLogin);
  if (changes.length === 0) {
    out.write('fields: every label and field agree\n');
    return;
  }
  for (const change of changes) {
    let result;
    if (change.kind === 'fill') {
      const field = fields.find((entry) => entry.name === change.field);
      const option = (field?.options ?? []).find((entry) => entry.name === change.value);
      if (!field?.id || !option?.id || !project.id) {
        err.write(`fields: cannot fill "${change.field}" for #${change.number}: no id for the field or option\n`);
        continue;
      }
      result = gh(['project', 'item-edit', '--id', change.item, '--project-id', project.id, '--field-id', field.id, '--single-select-option-id', option.id]);
    } else {
      result = gh(['issue', 'edit', String(change.number), '--remove-label', change.labelName, '--add-label', change.newLabel]);
    }
    if (!result.ok) {
      err.write(`fields: could not reconcile #${change.number} ${change.field}: ${(result.stderr || result.error || '').toString().split('\n')[0]}\n`);
      continue;
    }
    out.write(
      change.kind === 'fill'
        ? `fields: #${change.number} ${change.field} set to ${change.value} from its label\n`
        : `fields: #${change.number} label ${change.labelName} corrected to ${change.newLabel} (the field wins)\n`,
    );
  }
}

/**
 * The open issues that are not on the board yet. Reading this before writing
 * anything is what makes `--sync` idempotent and `--check` honest.
 */
function unboard(ctx, project, ownerLogin) {
  const { gh } = ctx;
  const open = gh(['issue', 'list', '--state', 'open', '--json', 'url', '--limit', '500']);
  if (!open.ok) fail(ctx, 'cannot list the open issues', open.stderr || open.error);
  const issues = parseJson(open.stdout, []).map((issue) => issue.url);

  const items = gh(['project', 'item-list', String(project.number), '--owner', ownerLogin, '--format', 'json', '--limit', '500']);
  if (!items.ok) fail(ctx, 'cannot list the board items', items.stderr || items.error);
  const onBoard = new Set(
    (parseJson(items.stdout, { items: [] }).items ?? []).map((item) => item.content?.url).filter(Boolean),
  );

  return issues.filter((url) => !onBoard.has(url));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
