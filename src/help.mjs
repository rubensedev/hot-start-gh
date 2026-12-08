import { QUESTIONS } from './questions.mjs';

// The part of the help that no question table can know: the commands, what the
// behaviour flags do, and the exit codes. Everything about answers is derived
// from QUESTIONS, so a new question shows up here without anyone editing text.
const USAGE = `Generate a project base from a questionnaire, then keep it updatable.

Usage
  hot-start-gh new [dir] [options]        scaffold a new project
  hot-start-gh configure [dir] [options]  adopt an existing project
  hot-start-gh upgrade [dir] [options]    bring a generated project up to date
  hot-start-gh help | --help | -h
  hot-start-gh version | -v
`;

const BEHAVIOUR = `Behaviour
  --config <file>               answers from a JSON file, flags win
  --yes                         accept every default, never ask
  --print                       list the files without writing them (new, configure)
                                configure: --print --force previews what --force would replace
  --force                       new: write into a non-empty directory
                                configure: replace files that already exist
  --init-git                    new: run git init and install the hooks
  --apply                       upgrade: write the changes (dry run by default)
  --check                       upgrade: exit 2 when anything is pending
  --accept <path>               upgrade: keep your edit of a conflicting file (writes at once, no --apply)
  --forget <path>               upgrade: stop managing a file you deleted on purpose (writes at once)
  --field <key=value>           upgrade: answer a question added by this version
  --json                        new, configure, upgrade: one JSON document on stdout, the human text on stderr

In a terminal, new and configure ask the questionnaire, offering the default of
every answer. Press enter to accept it, or a single dash to clear it. --yes, a
non-interactive shell, or an explicit flag for that answer skips the question.

Exit codes
  0  success
  1  an error the user can fix
  2  conflicts, or pending changes under --check
`;

const COLUMN = 30;

function pad(left) {
  return left.length >= COLUMN ? `${left} ` : left.padEnd(COLUMN);
}

function valueHint(question) {
  if (question.type === 'select') return `<${question.choices.join('|')}>`;
  if (question.list) return '<a,b,...>';
  return '<value>';
}

function pairs(entries) {
  const lines = [];
  for (let index = 0; index < entries.length; index += 2) {
    const left = entries[index];
    const right = entries[index + 1];
    lines.push(right === undefined ? `  ${left}` : `  ${pad(left)}${right}`);
  }
  return lines;
}

/** The full help text, from the question table plus the static usage. */
export function buildHelp({ version, questions = QUESTIONS } = {}) {
  const values = questions.filter((question) => !question.layer && question.type !== 'confirm');
  const booleans = questions.filter((question) => !question.layer && question.type === 'confirm');
  const layers = questions.filter((question) => question.layer);

  const sections = [`hot-start-gh ${version}\n\n${USAGE}`];
  sections.push(['Answers', ...pairs(values.map((question) => `--${question.flag} ${valueHint(question)}`))].join('\n') + '\n');
  if (booleans.length > 0) {
    sections.push(
      [
        'Yes/no answers (--x sets it, --no-x clears it; --x=true and --x=false also work)',
        ...booleans.map((question) => `  --${question.flag} / --no-${question.flag}`.padEnd(COLUMN + 2) + `${question.prompt}`),
      ].join('\n') + '\n',
    );
  }
  if (layers.length > 0) {
    sections.push(
      [
        'Layers (all enabled by default)',
        ...layers.map((question) => `  --${question.flag} / --no-${question.flag}`),
      ].join('\n') + '\n',
    );
  }
  sections.push(BEHAVIOUR);
  return sections.join('\n');
}
