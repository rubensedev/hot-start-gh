import { readFileSync } from 'node:fs';
import { render } from '../render.mjs';

const template = (...parts) =>
  readFileSync(new URL(`../templates/docs/${parts.join('/')}`, import.meta.url), 'utf8');

/**
 * Documents owned by other layers. The router links to them only when the
 * owning layer is enabled, because the checker fails on a link that resolves
 * to nothing and on a document that nobody links to.
 */
const SIBLING_ROWS = [
  {
    layer: 'github',
    link: '../CONTRIBUTING.md',
    question: 'May I, or must I? (issues, branches, commits, pull requests)',
  },
  {
    layer: 'labels',
    link: 'knowledge/triage.md',
    question: 'How do I triage, and what does priority mean?',
  },
  {
    layer: 'project',
    link: 'knowledge/github-project.md',
    question: 'How is the GitHub Project set up?',
  },
  {
    layer: 'project',
    link: 'knowledge/github-setup.md',
    question: 'How do I finish the GitHub setup by hand, in order?',
  },
  {
    layer: 'branches',
    link: 'knowledge/branches.md',
    question: 'Which branches exist, and how are they protected?',
  },
  {
    layer: 'release',
    link: 'knowledge/releases.md',
    question: 'How is a release cut?',
  },
  {
    layer: 'release',
    link: 'knowledge/releases.md',
    question: 'How is the package published to npm?',
  },
  {
    layer: 'agents',
    link: '../AGENTS.md',
    question: 'Where does an agent start?',
  },
];

function rowsFor(answers) {
  const rows = [
    {
      question: 'What is this project?',
      link: '../README.md',
    },
    {
      question: 'How do I write or register a document?',
      link: 'knowledge/writing-docs.md',
    },
    {
      question: 'Why was decision X taken?',
      link: 'adr/0001-record-architecture-decisions.md',
    },
    ...SIBLING_ROWS.filter((row) => answers.layers?.[row.layer] === true),
  ];

  return rows.map((row) => `| ${row.question} | [${row.link.split('/').pop()}](${row.link}) |`).join('\n');
}

function workingOnThisProject(answers) {
  const lines = [];
  if (answers.packageManager && answers.packageManager !== 'none') {
    lines.push(`- Install dependencies with \`${answers.packageManager} install\`.`);
  }
  if (answers.testCommand) lines.push(`- Run the tests with \`${answers.testCommand}\`.`);
  if (answers.lintCommand) lines.push(`- Lint with \`${answers.lintCommand}\`.`);
  if (answers.buildCommand) lines.push(`- Build with \`${answers.buildCommand}\`.`);
  if (answers.layers?.docs) lines.push('- Check the documentation with `node tools/check-docs.mjs`.');
  if (answers.layers?.hooks) lines.push('- Install the git hooks with `node tools/setup-hooks.mjs`.');
  if (answers.layers?.labels) lines.push('- Apply the label taxonomy with `node tools/apply-labels.mjs`.');
  if (answers.layers?.project) lines.push('- Create the GitHub Project fields with `node tools/setup-project.mjs`.');
  return lines.length > 0 ? lines.join('\n') : 'No commands are configured yet.';
}

export function build({ answers, add }) {
  const vars = {
    ...answers,
    tableRows: rowsFor(answers),
    workingOnThisProject: workingOnThisProject(answers),
    licenseText: answers.license && answers.license !== 'none' ? `${answers.license}. See LICENSE.` : 'No licence declared.',
    year: new Date().getFullYear(),
    author: answers.name,
  };

  add('docs', 'README.md', render(template('README.md'), vars, { file: 'README.md' }));
  add('docs', '.gitattributes', template('gitattributes'));
  add('docs', 'docs-check.config.json', template('docs-check.config.json'));
  add('docs', 'tools/check-docs.mjs', template('tools/check-docs.mjs'));
  add('docs', 'docs/index.md', render(template('index.md'), vars, { file: 'docs/index.md' }));
  add(
    'docs',
    'docs/knowledge/writing-docs.md',
    render(template('knowledge/writing-docs.md'), vars, { file: 'docs/knowledge/writing-docs.md' }),
  );
  add(
    'docs',
    'docs/adr/0001-record-architecture-decisions.md',
    render(template('adr/0001-record-architecture-decisions.md'), vars, {
      file: 'docs/adr/0001-record-architecture-decisions.md',
    }),
  );

  if (answers.license === 'MIT') {
    add('docs', 'LICENSE', render(template('LICENSE-MIT.template'), vars, { file: 'LICENSE' }));
  }
}
