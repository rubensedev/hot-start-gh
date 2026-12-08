import { QUESTIONS } from './questions.mjs';

const SHORT = new Map([
  ['-h', 'help'],
  ['-v', 'version'],
]);

const BOOLEANS = new Set([
  'help',
  'version',
  'yes',
  'force',
  'print',
  'apply',
  'check',
  'init-git',
  'json',
  'quiet',
]);

// Options that carry a value in the following token. Everything else that
// looks like a long option is a typo: guessing would move the target directory
// into the flag and run against the wrong place.
const VALUE_FLAGS = new Set(['config', 'accept', 'forget', ...QUESTIONS.filter((question) => !question.layer && question.type !== 'confirm').map((question) => question.flag)]);

// Yes/no answers that are not layers (`--require-issue`) are boolean flags too.
const BOOLEAN_QUESTION_FLAGS = new Set(QUESTIONS.filter((question) => !question.layer && question.type === 'confirm').map((question) => question.flag));

const QUESTION_FLAGS = new Set(QUESTIONS.map((question) => question.flag));

const COMMON_FLAGS = ['help', 'version', 'json', 'quiet'];

const FLAGS_BY_COMMAND = {
  new: new Set([...COMMON_FLAGS, 'yes', 'force', 'print', 'init-git', 'config']),
  configure: new Set([...COMMON_FLAGS, 'yes', 'force', 'print', 'config']),
  upgrade: new Set([...COMMON_FLAGS, 'apply', 'check', 'accept', 'forget']),
};

export class ArgError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ArgError';
  }
}

/**
 * A small, predictable parser. Two rules keep it honest:
 * a flag listed in BOOLEANS never swallows the next argument, and anything
 * else that looks like `--name` takes the next non-flag token as its value.
 */
export function parseArgs(argv) {
  const flags = {};
  const fields = {};
  const positional = [];

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === '--') {
      positional.push(...argv.slice(index + 1));
      break;
    }

    if (token.startsWith('--')) {
      let name = token.slice(2);
      let value;

      const equals = name.indexOf('=');
      if (equals !== -1) {
        value = name.slice(equals + 1);
        name = name.slice(0, equals);
      }

      const negated = name.startsWith('no-');
      const base = negated ? name.slice(3) : name;
      const isBooleanQuestion = BOOLEAN_QUESTION_FLAGS.has(base);
      const isBoolean = BOOLEANS.has(base) || base.startsWith('layer-') || isBooleanQuestion;
      const takesValue = VALUE_FLAGS.has(base) || base === 'field';

      if (!isBoolean && !takesValue) {
        throw new ArgError(`unknown option ${negated ? `--no-${base}` : `--${base}`}`);
      }
      if (negated && !isBoolean) {
        throw new ArgError(`--no-${base} is not an option`);
      }

      if (isBooleanQuestion) {
        if (negated) {
          if (value !== undefined) throw new ArgError(`--no-${base} takes no value`);
          flags[base] = false;
          continue;
        }
        // A literal true/false right after the flag is its value, as it was when the flag took one.
        if (value === undefined && (argv[index + 1] === 'true' || argv[index + 1] === 'false')) {
          value = argv[index + 1];
          index += 1;
        }
        if (value !== undefined && value !== 'true' && value !== 'false') {
          throw new ArgError(`--${base} takes true or false, not "${value}"`);
        }
        flags[base] = value === undefined ? true : value === 'true';
        continue;
      }

      if (negated) {
        flags[base] = value === undefined ? false : value === 'true';
        continue;
      }

      if (base === 'field') {
        const pair = value ?? argv[++index];
        if (!pair || !pair.includes('=')) {
          throw new ArgError('--field needs key=value');
        }
        const splitAt = pair.indexOf('=');
        fields[pair.slice(0, splitAt)] = pair.slice(splitAt + 1);
        continue;
      }

      if (value !== undefined) {
        flags[base] = value;
        continue;
      }

      if (isBoolean) {
        flags[base] = true;
        continue;
      }

      const following = argv[index + 1];
      if (following === undefined || following.startsWith('-')) {
        throw new ArgError(`--${base} needs a value`);
      }
      flags[base] = following;
      index += 1;
      continue;
    }

    if (token.startsWith('-') && token.length > 1) {
      const name = SHORT.get(token);
      if (!name) {
        throw new ArgError(`unknown option ${token}`);
      }
      flags[name] = true;
      continue;
    }

    positional.push(token);
  }

  const command = positional[0] ?? (flags.version ? 'version' : 'help');

  return { command, args: positional.slice(1), flags, fields, positional };
}

export function hasFlag(flags, name) {
  return flags[name] === true;
}

/**
 * A flag that belongs to another command is a mistake, not an invitation to
 * ignore it: `configure --check` used to exit 0 while files were skipped.
 */
export function assertFlagsFor(command, flags = {}) {
  const allowed = FLAGS_BY_COMMAND[command];
  if (!allowed) return;
  for (const name of Object.keys(flags)) {
    if (allowed.has(name)) continue;
    if (QUESTION_FLAGS.has(name) && (command === 'new' || command === 'configure')) continue;
    const owners = Object.entries(FLAGS_BY_COMMAND)
      .filter(([, set]) => set.has(name))
      .map(([owner]) => owner);
    throw new ArgError(
      owners.length > 0
        ? `--${name} belongs to ${owners.join(' or ')}, not \`${command}\``
        : `--${name} is not an option for \`${command}\``,
    );
  }
}
