import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { parseHeaderText } from './parser.ts';
import { formatJson, formatTable } from './format.ts';

const usage = `Usage: cookieparse <headers.txt> [--json]

Each non-empty line must contain one Set-Cookie header.`;

function main(argv: string[]): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        json: { type: 'boolean', short: 'j' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'invalid arguments');
    return 2;
  }

  if (parsed.values.help) {
    console.log(usage);
    return 0;
  }

  const file = parsed.positionals[0];
  if (!file) {
    console.error(usage);
    return 2;
  }

  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    console.error(`cannot read ${file}`);
    return 1;
  }

  const result = parseHeaderText(text);
  for (const issue of result.issues) {
    console.error(`line ${issue.line}: ${issue.message}`);
  }
  if (result.records.length === 0) {
    console.error('no cookies parsed');
    return 1;
  }

  console.log(parsed.values.json ? formatJson(result.records) : formatTable(result.records));
  return result.issues.length > 0 ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
