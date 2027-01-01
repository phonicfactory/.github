import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { addedLines, check, findIn, isChecked } from './check.mjs';
import { known } from './known.mjs';

const ids = (text, repo = 'web', only) => findIn(text, repo, only).map(({ entry }) => entry.id);

/** One line that should warn for each entry. */
const copies = {
  recording: 'const r = new MediaRecorder(stream);',
  'sign-in': 'const client = new NodeOAuthClient({});',
  'service-auth': 'await verifyJwt(token, did);',
  speech: 'await ai.run("@cf/openai/whisper-large-v3-turbo", {});',
  phone: 'fetch(`https://api.twilio.com/2010-04-01`);',
  'audio-names': 'const POST = "dev.antiphony.audio.post";',
  'service-identity': '{ id, type: "Multikey", controller: did, publicKeyMultibase: key }',
  'antiphony-register': 'call("dev.antiphony.tenant.register")',
  spaces: 'call("com.atproto.space.putRecord")',
  'account-lookup': 'fetch(`https://plc.directory/${did}`)',
};

test('every entry catches a copy, and lets its own repo be', () => {
  assert.deepEqual(Object.keys(copies), known.map(({ id }) => id));
  for (const { id, home } of known) {
    assert.deepEqual(ids(copies[id]), [id]);
    assert.deepEqual(ids(copies[id], home[0]), []);
  }
});

test('every package it recommends is in the index', () => {
  const index = readFileSync(new URL('../../FACTORY-INDEX.md', import.meta.url), 'utf8');
  for (const { use } of known) {
    const name = /@phonicfactory\/([\w-]+)/.exec(use)[1];
    assert.ok(index.includes(name), `${name} is missing from FACTORY-INDEX.md`);
  }
});

test('using the shared version is quiet', () => {
  assert.deepEqual(ids('import { useAudioRecorder } from "@phonicfactory/antiphony-capture-kit";\nimport { verifyServiceAuth } from "@phonicfactory/atproto-cf-auth/service-auth";\nimport { NSID } from "@phonicfactory/antiphony-shared/nsid";\ninterface Method { type: "Multikey"; publicKeyMultibase: string }'), []);
});

test('comments are quiet, and so is a line kept for a reason', () => {
  const line = copies.recording;
  assert.deepEqual(ids(`// ${line}`), []);
  assert.deepEqual(ids(`// reuse-ok: needs raw frames\n${line}`), []);
  assert.deepEqual(ids(`${line} // reuse-ok: needs raw frames`), []);
  assert.deepEqual(ids(`// reuse-ok:\n${line}`), ['recording']);
});

test('only code we wrote is checked', () => {
  assert.deepEqual(['src/a.ts', 'src/a.test.ts', 'src/a.d.ts', 'dist/a.js', 'README.md', 'packages/x/node_modules/a.js'].filter(isChecked), ['src/a.ts']);
});

test('code that looks like a diff header is not one', () => {
  const diff = ['--- a/one.ts', '+++ b/one.ts', '@@ -4,1 +4,2 @@', '--- a/x', '+++ b/fake.ts', '+ok', '@@ -9,0 +12 @@', '+more', '--- a/gone.ts', '+++ /dev/null', '@@ -1 +0,0 @@', '-bye'].join('\n');
  assert.deepEqual([...addedLines(diff)].map(([path, lines]) => [path, [...lines]]), [['one.ts', [4, 5, 12]]]);
});

test('on a pull request, only what it adds warns, and the build still passes', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'reuse-'));
  t.after(() => rmSync(root, { recursive: true }));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root });
  git('init', '-q');
  writeFileSync(join(root, 'old.ts'), `${copies.recording}\n`);
  git('add', '-A');
  git('commit', '-qm', 'before');
  git('mv', 'old.ts', 'moved.ts');
  writeFileSync(join(root, 'héllo, new.ts'), `const a = 1;\n${copies.phone}\n`);
  symlinkSync('/etc/passwd', join(root, 'link.ts'));
  git('add', '-A');
  git('commit', '-qm', 'after');
  assert.deepEqual(check(root, 'web', false).map(({ path, line }) => [path, line]), [['héllo, new.ts', 2]]);
  assert.equal(check(root, 'web', true).length, 2);

  const env = { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'phonicfactory/web', GITHUB_STEP_SUMMARY: join(root, 'summary.md') };
  const run = spawnSync(process.execPath, [new URL('check.mjs', import.meta.url).pathname], { cwd: root, env, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /^::warning file=héllo%2C new\.ts,line=2,title=Already in the factory::Calling Twilio/);
  assert.match(readFileSync(env.GITHUB_STEP_SUMMARY, 'utf8'), /Switchboard/);
});
