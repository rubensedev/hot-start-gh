import { readFileSync } from 'node:fs';
import { render } from '../render.mjs';

const template = (path) => readFileSync(new URL(`../templates/release/${path}`, import.meta.url), 'utf8');

function releaseType(answers) {
  return answers.packageManager && answers.packageManager !== 'none' ? 'node' : 'simple';
}

export function build({ answers, add }) {
  const vars = {
    ...answers,
    releaseType: releaseType(answers),
    integrationBranch: answers.integrationBranch || answers.defaultBranch,
  };

  add(
    'release',
    'release-please-config.json',
    render(template('release-please-config.json'), vars, { file: 'release-please-config.json' }),
  );
  add('release', '.release-please-manifest.json', template('.release-please-manifest.json'));
  add('release', 'tools/setup-actions.mjs', template('tools/setup-actions.mjs'));
  // npm Trusted Publisher only applies when the project is a Node package. The
  // publish job is part of this workflow, not a workflow of its own: a release
  // created with GITHUB_TOKEN cannot trigger `on: release`.
  const publishJob = vars.releaseType === 'node' ? template('fragments/publish-job.yml') : '';
  add(
    'release',
    '.github/workflows/release.yml',
    render(`${template('.github/workflows/release.yml').replace(/\n+$/, '\n')}${publishJob}`, vars, {
      file: '.github/workflows/release.yml',
    }),
  );
  add('release', 'docs/knowledge/releases.md', render(template('docs/knowledge/releases.md'), vars, { file: 'docs/knowledge/releases.md' }));
}
