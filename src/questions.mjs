/**
 * The questionnaire. Every question must change at least one generated file,
 * and that mapping is asserted in test/questions.test.mjs: a question whose
 * answer changes nothing is a question that should not be asked.
 */

const NAME = /^[a-z0-9][a-z0-9._-]*$/;

/**
 * The values a comma-separated answer names. Trimmed, because it is typed by
 * hand, and without empties, because a trailing comma is not a level.
 */
export function levelList(value) {
  return String(value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');
}

/**
 * The same list as an array literal, so a generated script can build one label
 * or one field option per level instead of inventing the levels itself.
 */
export function levelLiteral(value) {
  return JSON.stringify(levelList(value));
}

/**
 * The taxonomy this base shipped with. A layer can be enabled without the labels
 * layer — a Project still has to offer some options — so these are the values
 * used when the questions that own them were never asked.
 */
export const SHIPPED_LEVELS = {
  priorityLevels: 'P0,P1,P2,P3',
  impactLevels: 'user-facing,internal',
  defaultPriority: 'P2',
  defaultImpact: 'internal',
};

/**
 * The four taxonomy answers, with the shipped values standing in for any that
 * were never asked because the layers that ask them are off.
 */
export function taxonomyAnswers(answers = {}) {
  const resolved = {};
  for (const [id, fallback] of Object.entries(SHIPPED_LEVELS)) {
    const value = answers[id];
    const empty = value === undefined || value === null || String(value).trim() === '';
    resolved[id] = empty ? fallback : value;
  }
  return resolved;
}

/*
 * The variables every layer that names the taxonomy needs: the configured
 * levels, the same levels as an array literal for a generated script, the
 * options of a single-select field, the labels of a table cell, and the two
 * ends of the ranking. Computed once, so three layers cannot disagree.
 */
export function taxonomyVars(answers = {}) {
  const taxonomy = taxonomyAnswers(answers);
  const priorityLevels = levelList(taxonomy.priorityLevels);
  const impactLevels = levelList(taxonomy.impactLevels);
  return {
    ...taxonomy,
    priorityLevelsJson: levelLiteral(taxonomy.priorityLevels),
    impactLevelsJson: levelLiteral(taxonomy.impactLevels),
    priorityLabels: priorityLevels.map((level) => `\`priority:${level}\``).join(', '),
    impactLabels: impactLevels.map((level) => `\`impact:${level}\``).join(', '),
    priorityOptions: priorityLevels.join(', '),
    impactOptions: impactLevels.join(', '),
    priorityFirst: priorityLevels[0] ?? '',
    priorityLast: priorityLevels[priorityLevels.length - 1] ?? '',
  };
}

// The answers to a yes/no question. Typed by habit at a list question, they
// were once accepted as the only level (#92).
const YES_NO = /^(y|n|yes|no)$/i;

function levelProblem(value) {
  const levels = levelList(value);
  if (levels.length === 0) return 'name at least one level';
  const yesNo = levels.find((level) => YES_NO.test(level));
  if (yesNo) return `"${yesNo}" is not a level; this is a comma-separated list, not a yes/no question (for example P0,P1,P2)`;
  if (levels.length < 2) return `"${levels[0]}" is a single level; name at least two, separated by commas`;
  const spaced = levels.find((level) => /\s/.test(level));
  if (spaced) return `"${spaced}" has whitespace; a level is a single token`;
  const duplicate = levels.find((level, index) => levels.indexOf(level) !== index);
  if (duplicate) return `"${duplicate}" is listed twice`;
  return null;
}

function memberProblem(value, answers, levelsId, noun) {
  // A list that is itself invalid is reported on the list, not twice for its default.
  if (levelProblem(answers[levelsId]) !== null) return null;
  const levels = levelList(answers[levelsId]);
  return levels.includes(String(value).trim())
    ? null
    : `"${value}" is not one of the ${noun} levels you entered (${levelsId}): ${levels.join(', ')}`;
}

/**
 * Derive a default from a list: the shipped value when it is one of the levels,
 * otherwise the level `pick` chooses. An unusable list falls back to the shipped value.
 */
function derivedLevel(answers, levelsId, shipped, pick) {
  const levels = levelProblem(answers[levelsId]) === null ? levelList(answers[levelsId]) : [];
  if (levels.length === 0 || levels.includes(shipped)) return shipped;
  return pick(levels);
}

/**
 * The rules of `git check-ref-format --branch`, so a name that git would refuse
 * is refused here instead of reaching a workflow or a hook.
 */
export function branchProblem(value) {
  const name = String(value);
  const shown = JSON.stringify(name);
  if (/[\s\x00-\x1f\x7f]/.test(name)) return `${shown} is not a valid git branch name: it has whitespace or control characters`;
  const bad = name.match(/[~^:?*[\\]/);
  if (bad) return `${shown} is not a valid git branch name: "${bad[0]}" is not allowed`;
  if (name.includes('..')) return `${shown} is not a valid git branch name: ".." is not allowed`;
  if (name.includes('@{') || name === '@') return `${shown} is not a valid git branch name: "@{" and a lone "@" are not allowed`;
  if (name.startsWith('-')) return `${shown} is not a valid git branch name: it cannot start with "-"`;
  if (name.startsWith('/') || name.endsWith('/') || name.includes('//')) {
    return `${shown} is not a valid git branch name: it has an empty path component`;
  }
  if (name.endsWith('.')) return `${shown} is not a valid git branch name: it cannot end with "."`;
  const component = name.split('/').find((part) => part.startsWith('.') || part.endsWith('.lock'));
  if (component !== undefined) {
    return `${shown} is not a valid git branch name: a component cannot start with "." or end with ".lock"`;
  }
  return null;
}

/**
 * An autolink reference is a pair: the key prefix a tracker recognises and the
 * URL template it expands to. Half a pair is not a feature nobody asked for —
 * a prefix with no template expands to nothing and a template with no prefix
 * is never matched — so the pair is validated as one, from whichever half the
 * questionnaire actually received.
 */
function autolinkProblem(value, answers, otherId) {
  if (String(answers[otherId] ?? '').trim() !== '') return null;
  return otherId === 'autolinkUrl'
    ? 'a key prefix needs the URL template it expands to'
    : 'a URL template needs the key prefix it applies to';
}

export const LAYERS = [
  { id: 'docs', prompt: 'Documentation system: knowledge router, ADRs and a checker that runs in CI' },
  { id: 'agents', prompt: 'Agent layer: entry document and skills convention (defers work tracking to Gentle AI ODD)' },
  { id: 'github', prompt: 'GitHub layer: issue forms and pull request template' },
  { id: 'labels', prompt: 'Label taxonomy: type, status, priority and impact' },
  { id: 'project', prompt: 'GitHub Project: priority and impact fields, set up by script' },
  { id: 'branches', prompt: 'Branching model: integration branch, protection and merged-branch cleanup' },
  { id: 'ci', prompt: 'Continuous integration: checks workflow' },
  { id: 'hooks', prompt: 'Git hooks: commit message validation, pre-push checks, post-merge cleanup' },
  { id: 'release', prompt: 'Releases: semantic versioning, changelog, tags and GitHub Releases' },
];

export const QUESTIONS = [
  {
    id: 'name',
    flag: 'name',
    type: 'text',
    prompt: 'Project name (package name, lowercase, no spaces)',
    validate: (value) => (NAME.test(value) ? null : 'use lowercase letters, digits, dots, dashes or underscores'),
  },
  {
    id: 'description',
    flag: 'description',
    type: 'text',
    prompt: 'One-line description',
    default: '',
  },
  {
    id: 'license',
    flag: 'license',
    type: 'select',
    prompt: 'Licence',
    choices: ['MIT', 'none'],
    default: 'MIT',
  },
  {
    id: 'defaultBranch',
    flag: 'default-branch',
    type: 'text',
    prompt: 'Default branch',
    default: 'main',
    validate: (value) => (value.trim() ? branchProblem(value) : 'a default branch is required'),
  },
  {
    id: 'integrationBranch',
    flag: 'integration-branch',
    type: 'text',
    prompt: 'Integration branch (empty to use the default branch)',
    default: 'develop',
    validate: (value) => branchProblem(value),
  },
  {
    id: 'packageManager',
    flag: 'package-manager',
    type: 'select',
    prompt: 'Package manager',
    choices: ['npm', 'pnpm', 'yarn', 'none'],
    default: 'npm',
  },
  {
    id: 'testCommand',
    flag: 'test-command',
    type: 'text',
    prompt: 'Command that runs the tests (empty to skip)',
    // Not asked (#126): free text with no hint of what is valid, and empty is the
    // usual answer. The flag and the config key stay; `configure` detects the
    // project's own scripts.
    ask: false,
    default: '',
  },
  {
    id: 'lintCommand',
    flag: 'lint-command',
    type: 'text',
    prompt: 'Command that lints (empty to skip)',
    // Not asked (#126): free text with no hint of what is valid, and empty is the
    // usual answer. The flag and the config key stay; `configure` detects the
    // project's own scripts.
    ask: false,
    default: '',
  },
  {
    id: 'buildCommand',
    flag: 'build-command',
    type: 'text',
    prompt: 'Command that builds (empty to skip)',
    // Not asked (#126): free text with no hint of what is valid, and empty is the
    // usual answer. The flag and the config key stay; `configure` detects the
    // project's own scripts.
    ask: false,
    default: '',
  },
  // The layers come before the questions that depend on them: asking for a
  // Project title before asking whether the user wants a Project at all is a
  // question with a wrong premise.
  ...LAYERS.map((layer) => ({
    id: `layer:${layer.id}`,
    flag: `layer-${layer.id}`,
    layer: layer.id,
    type: 'confirm',
    prompt: layer.prompt,
    default: true,
  })),
  // The taxonomy is configurable, but it is still one taxonomy: the levels are
  // named once here and every generated file — labels, forms, Project fields,
  // the triage document — is built from the same names.
  {
    id: 'priorityLevels',
    flag: 'priority-levels',
    type: 'text',
    prompt: 'Priority levels, highest first (comma-separated)',
    list: true,
    default: SHIPPED_LEVELS.priorityLevels,
    when: (answers) => answers.layers?.labels === true,
    validate: (value) => levelProblem(value),
  },
  {
    id: 'impactLevels',
    flag: 'impact-levels',
    type: 'text',
    prompt: 'Impact levels (comma-separated)',
    list: true,
    default: SHIPPED_LEVELS.impactLevels,
    when: (answers) => answers.layers?.labels === true,
    validate: (value) => levelProblem(value),
  },
  {
    id: 'defaultPriority',
    flag: 'default-priority',
    type: 'text',
    prompt: 'Priority level marked as a common suggestion (not auto-applied to issues)',
    // Not asked (#93): derived from the levels, still settable by flag or config.
    ask: false,
    default: (answers) =>
      derivedLevel(answers, 'priorityLevels', SHIPPED_LEVELS.defaultPriority, (levels) => levels[Math.floor(levels.length / 2)]),
    when: (answers) => answers.layers?.labels === true,
    validate: (value, answers) => memberProblem(value, answers, 'priorityLevels', 'priority'),
  },
  {
    id: 'defaultImpact',
    flag: 'default-impact',
    type: 'text',
    prompt: 'Impact level marked as a common suggestion (not auto-applied to issues)',
    ask: false,
    default: (answers) =>
      derivedLevel(answers, 'impactLevels', SHIPPED_LEVELS.defaultImpact, (levels) => levels[levels.length - 1]),
    when: (answers) => answers.layers?.labels === true,
    validate: (value, answers) => memberProblem(value, answers, 'impactLevels', 'impact'),
  },
  {
    id: 'requireIssueReference',
    flag: 'require-issue',
    type: 'confirm',
    prompt: 'Require the issue reference in every commit subject',
    default: true,
    when: (answers) => answers.layers?.hooks === true,
  },
  {
    id: 'projectTitle',
    flag: 'project-title',
    type: 'text',
    prompt: 'GitHub Project title',
    default: (answers) => `${answers.name} triage`,
    when: (answers) => answers.layers?.project === true,
  },
  // Autolinks are a repository setting, so they belong to the layer that owns
  // the repository settings. Both empty is an answer: no autolink, and the
  // script then reports that instead of inventing one.
  {
    id: 'autolinkPrefix',
    flag: 'autolink-prefix',
    type: 'text',
    prompt: 'Autolink key prefix, e.g. ENG- (empty for none)',
    default: '',
    when: (answers) => answers.layers?.project === true,
    validate: (value, answers) => autolinkProblem(value, answers, 'autolinkUrl'),
  },
  {
    id: 'autolinkUrl',
    flag: 'autolink-url',
    type: 'text',
    prompt: 'Autolink URL template with <num>, e.g. https://tracker.example.com/browse/<num> (empty for none)',
    default: '',
    when: (answers) => answers.layers?.project === true,
    validate: (value, answers) => autolinkProblem(value, answers, 'autolinkPrefix'),
  },
];

const LEGACY_LAYER_KEY = /^layer:/;

/** Whether answers still carry the `layer:<id>` copies older versions wrote. */
export function hasLegacyLayerKeys(answers = {}) {
  return Object.keys(answers).some((key) => LEGACY_LAYER_KEY.test(key));
}

/**
 * A layer toggle lives once, in `answers.layers.<id>`. Manifests written by
 * older versions also hold a `layer:<id>` copy, which could disagree with it
 * (#87); `layers` wins, so the copies are dropped.
 */
export function stripLegacyLayerKeys(answers = {}) {
  return Object.fromEntries(Object.entries(answers).filter(([key]) => !LEGACY_LAYER_KEY.test(key)));
}

export function layerDefaults() {
  return Object.fromEntries(LAYERS.map((layer) => [layer.id, true]));
}

export function visibleQuestions(answers) {
  return QUESTIONS.filter((question) => (typeof question.when === 'function' ? question.when(answers) : true));
}

/**
 * Fill defaults for everything not supplied, so `--yes` and a config file
 * both produce a complete answer set.
 */
export function resolveDefaults(answers = {}) {
  const resolved = stripLegacyLayerKeys(answers);
  if (!resolved.layers) {
    resolved.layers = layerDefaults();
  } else {
    resolved.layers = { ...layerDefaults(), ...resolved.layers };
  }
  for (let pass = 0; pass < 3; pass += 1) {
    for (const question of visibleQuestions(resolved)) {
      if (question.layer || resolved[question.id] !== undefined) continue;
      const fallback = typeof question.default === 'function' ? question.default(resolved) : question.default;
      if (fallback === undefined) continue;
      resolved[question.id] = fallback;
    }
  }
  return resolved;
}

/**
 * Attempts a list answer gets before the run gives up (#92).
 */
export const MAX_ATTEMPTS = 5;

/**
 * What is wrong with one typed answer, or null. The same rules validateAnswers
 * applies at the end, applied here while the person is still at the prompt
 * (#126): an empty answer is left to the defaults, except the project name.
 */
function answerProblem(question, value, resolved) {
  if (typeof value !== 'string') return null;
  if (value === '') return question.id === 'name' ? 'a project name is required' : null;
  if (question.type === 'select' && !question.choices.includes(value)) {
    return `"${value}" is not one of ${question.choices.join(', ')}`;
  }
  return typeof question.validate === 'function' ? question.validate(value, resolved) : null;
}

/**
 * Ask one question. A refused answer is reported with its reason and asked
 * again, so a slip never discards the answers before it, and nothing typed here
 * can fail the run at the very end.
 */
async function askOne({ question, current, ask, resolved, report }) {
  let problem = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let value;
    try {
      value = await ask(question, current, problem);
      problem = value === undefined ? null : answerProblem(question, value, resolved);
    } catch (error) {
      // The asker refuses a select outside its choices with an ArgError that
      // already names the question; anything else is a real failure.
      // By name: args.mjs imports this module, so the class cannot be imported here.
      if (error?.name !== 'ArgError') throw error;
      problem = error.message.replace(`${question.id}: `, '');
    }
    if (problem === null) return value;
    if (attempt < MAX_ATTEMPTS && typeof report === 'function') report(`${question.id}: ${problem}`);
  }
  throw new Error(`${question.id}: ${problem} (gave up after ${MAX_ATTEMPTS} attempts)`);
}

/**
 * Walk the questionnaire in order, asking only what the caller did not already
 * answer. The asker is injected so the flow is testable without a terminal:
 * `ask(question, currentValue)` resolves to the answer for that question.
 *
 * A question can reveal another one (the Project title only exists when the
 * Project layer is on), so the walk repeats until a pass asks nothing new.
 */
export async function askAnswers({ given = {}, defaults = {}, ask, report = null }) {
  const resolved = resolveDefaults({ ...defaults, ...given });
  const answered = new Set(Object.keys(given).filter((key) => given[key] !== undefined && key !== 'layers'));
  for (const [layer, value] of Object.entries(given.layers ?? {})) {
    if (value !== undefined) answered.add(`layer:${layer}`);
  }

  for (;;) {
    let askedSomething = false;
    for (const question of QUESTIONS) {
      // Visibility is evaluated as the walk advances, not snapshotted at the
      // start: turning a layer off must remove its questions from this run.
      const visible = typeof question.when === 'function' ? question.when(resolved) : true;
      if (!visible || answered.has(question.id)) continue;
      if (question.ask === false) {
        // Derived, never asked: it follows the answers given so far. A stored
        // value is kept only while it still fits them.
        const stored = defaults[question.id];
        const keep = stored !== undefined && stored !== '' && question.validate?.(String(stored), resolved) == null;
        const derived = typeof question.default === 'function' ? question.default(resolved) : question.default;
        resolved[question.id] = keep ? stored : derived;
        continue;
      }
      const current = question.layer ? resolved.layers[question.layer] : resolved[question.id];
      const value = await askOne({ question, current, ask, resolved, report });
      answered.add(question.id);
      if (value === undefined) continue;
      if (question.layer) {
        resolved.layers = { ...resolved.layers, [question.layer]: value };
      } else {
        resolved[question.id] = value;
      }
      askedSomething = true;
    }
    if (!askedSomething) break;
  }

  return resolved;
}

/**
 * A command such as `npm test` asks the package manager to run a script, and a
 * script only exists where a package.json defines it. A fresh scaffold writes
 * no package.json, so this is where that incoherence is caught — here, with an
 * actionable message — instead of in a red pipeline on the first push.
 */
const PACKAGE_MANAGERS = new Set(['npm', 'pnpm', 'yarn']);

// Words that are package-manager subcommands rather than script names.
const BUILT_IN = new Set([
  'install', 'i', 'ci', 'add', 'remove', 'rm', 'update', 'up', 'upgrade', 'audit', 'publish',
  'pack', 'version', 'help', 'dlx', 'exec', 'why', 'list', 'ls', 'outdated', 'link', 'unlink',
  'prune', 'rebuild', 'run-script', 'create', 'set', 'config', 'store', 'workspace',
]);

export function scriptInvocation(command) {
  const match = String(command ?? '').trim().match(/^(\S+)\s+(?:run\s+)?([a-z][\w:.-]*)$/);
  if (!match) return null;
  const [, manager, word] = match;
  if (!PACKAGE_MANAGERS.has(manager) || BUILT_IN.has(word)) return null;
  return { manager, script: word };
}

export function unrunnableCommands(answers, { hasPackageJson }) {
  if (hasPackageJson) return [];
  return ['testCommand', 'lintCommand', 'buildCommand']
    .map((id) => ({ id, value: answers[id], invocation: scriptInvocation(answers[id]) }))
    .filter((entry) => entry.invocation)
    .map((entry) => `${entry.id} "${entry.value}" asks ${entry.invocation.manager} to run the script "${entry.invocation.script}"`);
}

export function validateAnswers(answers) {
  const problems = [];
  for (const question of visibleQuestions(answers)) {
    const value = answers[question.id];
    if (value === undefined || value === null || value === '') {
      if (question.id === 'name') problems.push('a project name is required');
      continue;
    }
    if (typeof question.validate === 'function') {
      // The whole answer set is passed: a default only means something next to
      // the levels it is supposed to belong to.
      const problem = question.validate(value, answers);
      if (problem) problems.push(`${question.id}: ${problem}`);
    }
    if (question.type === 'select' && !question.choices.includes(value)) {
      problems.push(`${question.id}: "${value}" is not one of ${question.choices.join(', ')}`);
    }
  }
  return problems;
}
