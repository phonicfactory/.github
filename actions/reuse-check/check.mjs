// Warns when a pull request adds something the factory already has. It never fails a build.
//
//   node check.mjs         lines added since HEAD's first parent, as on a pull request
//   node check.mjs --all   every line in the repo, for bringing FACTORY-INDEX.md up to date
//
// Run it inside the repo to check. To keep a line on purpose, say why on it or on the
// line above: `// reuse-ok: this runs before sign-in exists`.

import { execFileSync } from 'node:child_process';
import { appendFileSync, lstatSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { known } from './known.mjs';

const INDEX = 'https://github.com/phonicfactory/.github/blob/main/FACTORY-INDEX.md';
const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|astro|svelte|vue)$/;
const NOT_OURS = /(^|\/)(node_modules|dist|build|vendor|test|tests|__tests__|testing|fixtures|e2e|spikes)\/|\.(test|spec|fixtures|d)\.[a-z]+$/;
const COMMENT = /^\s*(\/\/|\/?\*|<!--|#)/;
const KEEP = /reuse-ok:\s*\S/;
/** Longer lines are generated or minified. */
const MAX_LINE = 2000;

export const isChecked = (path) => CODE.test(path) && !NOT_OURS.test(path);

/** The lines a diff adds: path → line numbers. Takes the output of `git diff --unified=0`. */
export function addedLines(diff) {
  const added = new Map();
  let path = null;
  let skip = 0;
  for (const line of diff.split('\n')) {
    // Content is counted past, so a line of code that looks like a header isn't read as one.
    if (skip > 0 && /^[+-]/.test(line)) {
      skip--;
      continue;
    }
    skip = 0;
    if (line.startsWith('+++ ')) path = line.startsWith('+++ b/') ? line.slice(6).replace(/\t$/, '') : null;
    const hunk = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!hunk) continue;
    const [removed, start, count] = [Number(hunk[1] ?? 1), Number(hunk[2]), Number(hunk[3] ?? 1)];
    skip = removed + count;
    if (path === null) continue;
    const lines = added.get(path) ?? new Set();
    for (let i = 0; i < count; i++) lines.add(start + i);
    added.set(path, lines);
  }
  return added;
}

/** What in one file the factory already has. `only` limits it to some line numbers. */
export function findIn(text, repo, only = null) {
  const lines = text.split('\n');
  const found = [];
  for (const entry of known) {
    if (entry.home.includes(repo)) continue;
    const at = lines.findIndex(
      (line, i) =>
        (!only || only.has(i + 1)) &&
        line.length <= MAX_LINE &&
        !COMMENT.test(line) &&
        entry.pattern.test(line) &&
        !KEEP.test(line) &&
        !KEEP.test(lines[i - 1] ?? ''),
    );
    // Once per file is enough to make the point.
    if (at !== -1) found.push({ entry, line: at + 1 });
  }
  return found;
}

export const advice = ({ what, use, shared = true }) =>
  shared
    ? `${what}: the factory already has this. Use ${use}.`
    : `${what}: other repos have written this too, and there's no shared version yet. It belongs in ${use}. Copy the best one, or move it there.`;

const git = (root, ...args) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

export function check(root, repo, all) {
  const files = all
    ? new Map(git(root, 'ls-files', '-z').split('\0').filter(Boolean).map((path) => [path, null]))
    : addedLines(git(root, 'diff', '--unified=0', '--no-color', '--no-ext-diff', '--src-prefix=a/', '--dst-prefix=b/', '--find-renames', 'HEAD^1', 'HEAD'));
  const findings = [];
  for (const [path, only] of files) {
    if (!isChecked(path)) continue;
    const full = join(root, path);
    // Links aren't followed: they can point outside the repo.
    if (!lstatSync(full, { throwIfNoEntry: false })?.isFile()) continue;
    for (const found of findIn(readFileSync(full, 'utf8'), repo, only)) findings.push({ path, ...found });
  }
  return findings;
}

const escape = (text) => text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
const escapeProperty = (text) => escape(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
const KEEPING = 'If this one is different, add `reuse-ok:` and the reason in a comment on the line above.';

function report(findings) {
  if (findings.length === 0) return console.log('Nothing here that the factory already has.');
  for (const { path, line, entry } of findings) {
    const text = `${advice(entry)} ${KEEPING} ${INDEX}`;
    console.log(process.env.GITHUB_ACTIONS ? `::warning file=${escapeProperty(path)},line=${line},title=Already in the factory::${escape(text)}` : `${path}:${line}  ${advice(entry)}`);
  }
  // GitHub shows only ten warnings for a step. The summary has them all.
  if (process.env.GITHUB_STEP_SUMMARY) {
    const rows = findings.map(({ path, line, entry }) => `- \`${path.replaceAll('`', '')}:${line}\` ${advice(entry)}`);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Already in the factory\n\n${rows.join('\n')}\n\n${KEEPING} [What's in the factory](${INDEX})\n`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = git(process.cwd(), 'rev-parse', '--show-toplevel').trimEnd();
  const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? basename(root);
  report(check(root, repo, process.argv.includes('--all')));
}
