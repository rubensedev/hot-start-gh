import { readFileSync } from 'node:fs';
import { render } from '../render.mjs';

const template = (...parts) =>
  readFileSync(new URL(`../templates/agents/${parts.join('/')}`, import.meta.url), 'utf8');

function commandList(answers) {
  const lines = [];
  if (answers.packageManager && answers.packageManager !== 'none') {
    lines.push(`- \`${answers.packageManager} install\` — install dependencies`);
  }
  if (answers.lintCommand) lines.push(`- \`${answers.lintCommand}\` — lint`);
  if (answers.testCommand) lines.push(`- \`${answers.testCommand}\` — run the tests`);
  if (answers.buildCommand) lines.push(`- \`${answers.buildCommand}\` — build`);
  if (answers.layers?.docs) lines.push('- `node tools/check-docs.mjs` — check the documentation');
  if (answers.layers?.project) {
    lines.push('- `node tools/setup.mjs` — run the GitHub-layer setup (hooks → labels → project → branches)');
    lines.push('- `node tools/setup.mjs --check` — report pending GitHub-layer setup; exit 2 when anything is pending');
  } else {
    if (answers.layers?.hooks) lines.push('- `node tools/setup-hooks.mjs` — install the git hooks');
    if (answers.layers?.labels) lines.push('- `node tools/apply-labels.mjs` — apply the label taxonomy');
  }
  return lines.length > 0 ? lines.join('\n') : '- No commands are configured yet.';
}

// Only meaningful when the labels layer exists: it ships the report and the
// taxonomy the rule refers to.
const ISSUE_RULES = [
  '## Creating issues',
  '',
  'Every `gh issue create` carries `--label` for exactly one `type:*`, one `priority:*` and one `impact:*`, chosen by whoever opens the issue. `status:needs-triage` is the only label the automation adds; nothing applies a priority or an impact for you.',
  '',
  '`node tools/check-issues.mjs` reports open issues that skipped the rule. It only reports: it applies no label and fails no check.',
  '',
  '',
].join('\n');

export function build({ answers, add }) {
  const vars = {
    ...answers,
    commands: commandList(answers),
    issueRules: answers.layers?.labels === true ? ISSUE_RULES : '',
  };

  add('agents', 'AGENTS.md', render(template('AGENTS.md'), vars, { file: 'AGENTS.md' }));
  add('agents', 'skills/README.md', template('skills/README.md'));
}
