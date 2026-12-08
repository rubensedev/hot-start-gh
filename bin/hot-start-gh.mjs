#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { ArgError, assertFlagsFor, parseArgs } from '../src/args.mjs';
import { createAsker } from '../src/prompt.mjs';
import { runNew } from '../src/commands/new.mjs';
import { runConfigure } from '../src/commands/configure.mjs';
import { runUpgrade } from '../src/commands/upgrade.mjs';
import { RenderError } from '../src/render.mjs';
import { ManifestError } from '../src/manifest.mjs';
import { PlanError } from '../src/plan.mjs';
import { buildHelp } from '../src/help.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const HELP = buildHelp({ version: pkg.version });

function summarise(result, json) {
  if (!json) return;
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  const { command, args, flags, fields } = parsed;

  if (flags.json === true && (flags.help === true || flags.version === true || command === 'help' || command === 'version')) {
    const name = flags.version === true || command === 'version' ? 'version' : 'help';
    throw new ArgError(`--json is not supported by \`${name}\`; it applies to new, configure and upgrade`);
  }

  if (flags.help === true || command === 'help') {
    process.stdout.write(HELP);
    return 0;
  }
  if (flags.version === true || command === 'version') {
    process.stdout.write(`${pkg.version}\n`);
    return 0;
  }

  if (!['new', 'configure', 'upgrade'].includes(command)) {
    process.stderr.write(`unknown command: ${command}; run hot-start-gh --help\n`);
    return 1;
  }

  assertFlagsFor(command, flags);
  if (Object.keys(fields).length > 0 && command !== 'upgrade') {
    throw new ArgError(`--field belongs to upgrade, not \`${command}\``);
  }

  const baseVersion = pkg.version;

  const wantsQuestions =
    process.stdin.isTTY === true &&
    flags.yes !== true &&
    flags.print !== true &&
    (command === 'new' || command === 'configure');

  let rl = null;
  let ask = null;
  if (wantsQuestions) {
    rl = createInterface({ input: process.stdin, output: flags.json === true ? process.stderr : process.stdout });
    ask = createAsker((prompt) => rl.question(prompt));
  }

  try {
    return await dispatch({ command, args, flags, fields, baseVersion, ask });
  } finally {
    rl?.close();
  }
}

// With --json stdout is reserved for the one document; every human line goes to stderr.
async function dispatch({ command, args, flags, fields, baseVersion, ask }) {
  const out = flags.json === true ? { log: (...parts) => console.error(...parts) } : console;
  if (command === 'new') {
    const result = await runNew({ args, flags, baseVersion, ask, out });
    summarise(result, flags.json);
    return 0;
  }

  if (command === 'configure') {
    const result = await runConfigure({ args, flags, baseVersion, ask, out });
    summarise(result, flags.json);
    return 0;
  }

  if (command === 'upgrade') {
    const result = await runUpgrade({ args, flags, fields, baseVersion, out });
    summarise({ ...result, actions: result.actions, conflicts: result.conflicts }, flags.json);
    if (result.conflicts.length > 0) return 2;
    if (flags.check === true && result.pending.length > 0) return 2;
    return 0;
  }

  return 1;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    if (error instanceof ArgError || error instanceof RenderError || error instanceof ManifestError || error instanceof PlanError) {
      process.stderr.write(`${error.message}\n`);
      process.exit(1);
    }
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
