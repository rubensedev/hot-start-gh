import { join, resolve } from 'node:path';
import { basename } from 'node:path';
import { buildPlan } from '../plan.mjs';
import { BASELINE_DIR, MANIFEST_FILE, assertCliNotOlder, buildManifest, parseManifest, sameContent, serializeManifest } from '../manifest.mjs';
import { askAnswers, resolveDefaults, unrunnableCommands, validateAnswers } from '../questions.mjs';
import { answersFromFlags, mergeAnswers, readConfigFile } from '../answers.mjs';
import { listEntries, readIfExists, writeText } from '../fs.mjs';
import { nextSteps } from './new.mjs';

const DETECTABLE = [
  ['test', 'testCommand', (pm) => `${pm} test`],
  ['lint', 'lintCommand', (pm) => `${pm} run lint`],
  ['build', 'buildCommand', (pm) => `${pm} run build`],
];

/**
 * The scripts an existing package.json already defines, as the commands that
 * run them. With no package manager there is nothing to run them with.
 */
function detectCommands(packageText, packageManager) {
  if (packageText === null || !packageManager || packageManager === 'none') return {};
  let scripts;
  try {
    scripts = JSON.parse(packageText)?.scripts;
  } catch {
    return {};
  }
  if (!scripts || typeof scripts !== 'object') return {};
  const found = {};
  for (const [script, id, command] of DETECTABLE) {
    if (typeof scripts[script] === 'string' && scripts[script].trim() !== '') found[id] = { script, command: command(packageManager) };
  }
  return found;
}

/**
 * Adopt a project that already exists. The rule that cannot bend: a file this
 * command did not create is never overwritten without --force, and a file it
 * skipped is never recorded as managed, so a later upgrade cannot touch it.
 *
 * The mirror rule matters just as much: a file this command created in an
 * earlier run is still ours after a skipped re-run, so it stays managed. Only
 * losing that record would silence the upgrade that owns it.
 */
export async function runConfigure({ args, flags, baseVersion, out = console, ask = null }) {
  const target = resolve(args[0] ?? '.');
  const entries = await listEntries(target);
  if (entries === null) {
    throw new Error(`${target} does not exist. Use \`new\` to create a project.`);
  }

  const previousText = await readIfExists(join(target, MANIFEST_FILE));
  const previous = previousText ? parseManifest(previousText) : null;
  if (previous) assertCliNotOlder(baseVersion, previous.baseVersion);

  // Precedence: flags, then a config file, then the answers this project
  // already recorded, then the defaults. Re-running configure must not reset
  // answers the user gave once: it is an adoption step, not a fresh scaffold.
  const config = await readConfigFile(flags.config);
  // For the three commands an empty stored answer means "never answered", so
  // it must not block what the project's own package.json offers.
  const stored = { ...(previous?.answers ?? {}) };
  for (const [, id] of DETECTABLE) if (stored[id] === '') delete stored[id];
  const fixed = mergeAnswers(mergeAnswers(stored, config), answersFromFlags(flags));
  const packageText = await readIfExists(join(target, 'package.json'));
  const detected = detectCommands(packageText, fixed.packageManager ?? 'npm');
  const detectedDefaults = Object.fromEntries(
    Object.entries(detected).filter(([id]) => fixed[id] === undefined).map(([id, entry]) => [id, entry.command]),
  );
  const merged = { ...detectedDefaults, ...fixed, layers: fixed.layers };
  const answers = ask
    ? await askAnswers({
        given: mergeAnswers(config, answersFromFlags(flags)),
        defaults: { ...detectedDefaults, ...stored, name: stored.name ?? basename(target) },
        ask,
        report: (message) => out.log(message),
      })
    : resolveDefaults({ ...merged, name: merged.name ?? basename(target) });
  for (const [id, entry] of Object.entries(detected)) {
    if (id in detectedDefaults && answers[id] === entry.command) out.log(`detected: ${entry.script} -> ${entry.command}`);
  }

  const problems = validateAnswers(answers);
  if (problems.length > 0) {
    throw new Error(`invalid answers:\n  ${problems.join('\n  ')}`);
  }

  // Adopting a project that already defines its scripts is the case where
  // `npm test` means something; without that file the same rule as `new` holds.
  const unrunnable = unrunnableCommands(answers, {
    hasPackageJson: packageText !== null,
  });
  if (unrunnable.length > 0) {
    throw new Error(
      `this project has no package.json, so these cannot work:\n  ${unrunnable.join('\n  ')}\n\n` +
        'Answer the command itself (for example --test-command "node --test") or leave them empty.',
    );
  }

  const plan = buildPlan(answers, { baseVersion });
  // The scaffold writes a minimal package.json for a project that has none. An
  // adopted project owns its own: it is never planned, skipped, recorded or
  // offered for replacement by --force.
  if (packageText !== null) plan.files.delete('package.json');

  const created = [];
  const identical = [];
  const skipped = [];
  const overwritten = [];

  // A project that already owns its documentation router cannot receive the
  // generated corpus: the documents would exist and the router would not link
  // them, which is exactly the incoherence docs-check reports. Skip the whole
  // corpus instead of shipping a broken half.
  const existingRouter = await readIfExists(join(target, 'docs/index.md'));
  const routerConflicts =
    existingRouter !== null &&
    previous?.managed?.['docs/index.md'] === undefined &&
    !sameContent(existingRouter, plan.files.get('docs/index.md')) &&
    flags.force !== true;
  // docs.yml runs the checker, so it travels with it and is skipped with it.
  const corpusPaths = ['docs-check.config.json', 'tools/check-docs.mjs', '.github/workflows/docs.yml'];
  const inCorpus = (path) =>
    (routerConflicts && (path.startsWith('docs/') || corpusPaths.includes(path))) || false;

  // Paths the project asked to stop managing (`upgrade --forget`) are never
  // written, recorded or re-created here.
  const ignored = new Set(previous?.ignored ?? []);

  const print = flags.print === true;
  const write = async (path, content) => {
    if (!print) await writeText(join(target, path), content);
  };

  for (const [path, content] of plan.files) {
    if (ignored.has(path)) continue;
    if (path === '.github/workflows/docs.yml' && ignored.has('tools/check-docs.mjs')) continue;
    if (inCorpus(path)) {
      skipped.push({ path, reason: 'the project already owns docs/index.md; the generated corpus was skipped' });
      continue;
    }

    const current = await readIfExists(join(target, path));

    if (current === null) {
      await write(path, content);
      await write(`${BASELINE_DIR}/${path}`, content);
      created.push(path);
      continue;
    }

    if (sameContent(current, content)) {
      if ((await readIfExists(join(target, BASELINE_DIR, path))) === null) {
        await write(`${BASELINE_DIR}/${path}`, content);
      }
      identical.push(path);
      continue;
    }

    if (flags.force === true) {
      await write(path, content);
      await write(`${BASELINE_DIR}/${path}`, content);
      overwritten.push(path);
      continue;
    }

    skipped.push({ path, reason: 'already exists with different content; left untouched' });
  }

  if (print) {
    const list = (kind, paths) => paths.forEach((path) => out.log(`  ${kind} ${path}`));
    list('create', created);
    list('identical', identical);
    list('replace', overwritten);
    for (const entry of skipped) out.log(`  skip ${entry.path}: ${entry.reason}`);
    out.log(
      `\n${created.length} would be created, ${identical.length} identical, ${skipped.length} would be skipped` +
        (flags.force === true ? `, ${overwritten.length} would be replaced` : '') +
        ' (nothing was written)',
    );
    if (skipped.length > 0 && flags.force !== true) out.log('Add --force to preview the files it would replace.');
    return { target, created, identical, skipped, overwritten, answers, manifest: null };
  }

  const owned = new Map([...plan.files].filter(([path]) => !ignored.has(path)));
  const manifest = buildManifest({
    version: baseVersion,
    answers: { ...(previous?.answers ?? {}), ...answers },
    files: new Map([...owned].filter(([path]) => !skipped.some((entry) => entry.path === path))),
    // Re-adopting is not regenerating: the project keeps the date it was first generated.
    generatedAt: previous?.generatedAt,
  });
  if (previous) {
    // Everything this project already owned stays owned, including the files
    // that were skipped above: skipping is a decision about writing, never
    // about who is responsible for the file afterwards.
    for (const [path, hash] of Object.entries(previous.managed)) {
      if (!manifest.managed[path]) manifest.managed[path] = hash;
    }
    // Same order as a fresh manifest, so a re-run that changes nothing writes the same bytes.
    manifest.managed = Object.fromEntries(Object.entries(manifest.managed).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
  }
  if (ignored.size > 0) manifest.ignored = [...ignored].sort();
  // A run that changes nothing leaves the manifest, like every other file, byte-identical.
  const manifestText = serializeManifest(manifest);
  if (manifestText !== previousText) await writeText(join(target, MANIFEST_FILE), manifestText);

  out.log(`${created.length} file(s) created, ${identical.length} already correct, ${skipped.length} skipped`);
  for (const entry of skipped) out.log(`  skipped ${entry.path}: ${entry.reason}`);
  if (routerConflicts) {
    out.log(
      '\nThis project already has docs/index.md, so the generated documentation corpus was not written.\n' +
        'Register your own documents there, or remove docs/index.md and re-run to take the generated one.',
    );
  }
  if (overwritten.length > 0) {
    out.log(`  overwritten with --force: ${overwritten.join(', ')}`);
  }
  if (skipped.length > 0) {
    out.log('\nRe-run with --print --force to preview what --force would replace, or delete the files and run this again.');
  }
  out.log('\nnext:');
  // An adopted project is already where the user works and already has history,
  // so the steps that only make sense for a new directory are left out.
  const adoptedSteps = nextSteps(answers, target, false).filter(
    (step) => step !== 'git init' && !step.startsWith('cd ') && !step.startsWith('git add'),
  );
  for (const step of adoptedSteps) out.log(`  ${step}`);

  return { target, created, identical, skipped, overwritten, answers, manifest };
}
