// Offline structural checks on the DRAFT workflow (text-based; no YAML dependency, no network).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const wf = readFileSync(
  new URL('../../.github/workflows/mnemonic-art-pilot.yml', import.meta.url),
  'utf8',
);
const code = wf
  .split('\n')
  .filter((l) => !l.trim().startsWith('#'))
  .map((l) => l.replace(/\s+#\s.*$/, ''))
  .join('\n');

test('only workflow_dispatch; read-only permissions; owner-only on main', () => {
  assert.match(code, /^on:\n {2}workflow_dispatch:/m);
  assert.doesNotMatch(code, /pull_request|issue_comment|push:|schedule:|workflow_run/);
  assert.match(code, /permissions:\n {2}contents: read\n {2}actions: read/);
  assert.doesNotMatch(code, /(contents|actions|id-token|packages|issues|pull-requests): write/);
  assert.match(code, /github\.ref == 'refs\/heads\/main'/);
  assert.match(code, /github\.actor == 'dorai4vn'/);
  assert.match(code, /environment: mnemonic-art-pilot/);
});

test('every action is pinned to a 40-hex SHA', () => {
  const uses = [...code.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
  assert.ok(uses.length >= 4);
  for (const u of uses) assert.match(u, /@[0-9a-f]{40}$/, u);
});

test('secret appears in exactly one step (Generate); checkout uses typed exact SHA', () => {
  assert.equal(code.match(/secrets\./g).length, 1);
  const gen = code.slice(
    code.indexOf('- name: Generate'),
    code.indexOf('- name: Verify checksums'),
  );
  assert.match(gen, /secrets\.MNEMONIC_IMAGE_API_KEY/);
  assert.match(gen, /--max-retries 0/);
  assert.match(gen, /--expect-manifest/);
  assert.match(code, /ref: \$\{\{ inputs\.reviewed_sha \}\}/);
  assert.match(code, /\[0-9a-f\]\{40\}/);
  assert.match(code, /checked-out HEAD != reviewed_sha/);
  assert.match(code, /persist-credentials: false/);
});

test('artifact includes hidden files and fails when empty; provenance chain enforced', () => {
  assert.match(code, /include-hidden-files: true/);
  assert.match(code, /if-no-files-found: error/);
  assert.match(code, /must be the LATEST run/);
  assert.match(code, /first_run=true refused/);
  assert.match(code, /previous_run_id required unless first_run=true/);
});

test('inputs never interpolated into shell run blocks', () => {
  const steps = code.split(/\n\s+- (?=name:|uses:|run:)/);
  let runSteps = 0;
  for (const st of steps) {
    const i = st.search(/^(\s*- )?\s*run: /m);
    if (i < 0) continue;
    runSteps++;
    assert.doesNotMatch(st.slice(i), /\$\{\{\s*(inputs|github\.event)\./);
  }
  assert.ok(runSteps >= 5);
});

// ---- Execute the real shell of the draft steps (no network: `gh` is a local stub) ----
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function stepRun(name) {
  const lines = wf.split('\n');
  const i = lines.findIndex((l) => l.includes(`- name: ${name}`));
  assert.ok(i >= 0, name);
  const r = lines.findIndex((l, k) => k > i && /^\s+run: \|/.test(l));
  const out = [];
  for (
    let k = r + 1;
    k < lines.length && (lines[k].startsWith('          ') || lines[k] === '');
    k++
  )
    out.push(lines[k].slice(10));
  return out.join('\n');
}
const BASE = {
  IN_SHA: 'a'.repeat(40),
  IN_ONLY: '山',
  IN_CAP: '1',
  IN_FIRST: 'true',
  PREV_RUN: '',
  RECOVER_RUN: '',
  RECOVERABLE_RUN: '46057258136',
  PYTHONUTF8: '1',
};
function runValidate(over) {
  return spawnSync('bash', ['-c', stepRun('Validate inputs')], {
    env: { PATH: process.env.PATH, ...BASE, ...over },
    encoding: 'utf8',
  });
}

test('validate inputs: real shell accepts Hanzi (no [:ascii:] regex any more)', () => {
  assert.doesNotMatch(code, /\[:ascii:\]/);
  for (const only of ['山', '水,木,火', '魚,鳥'])
    assert.equal(runValidate({ IN_ONLY: only, IN_FIRST: 'false', PREV_RUN: '5' }).status, 0, only);
  assert.equal(runValidate({}).status, 0);
});

test('validate inputs: rejects non-Hanzi, duplicates, too many, bad sha/cap/ids', () => {
  const bad = [
    { IN_ONLY: 'a' },
    { IN_ONLY: '山山' },
    { IN_ONLY: '山,山', IN_FIRST: 'false', PREV_RUN: '5' },
    { IN_ONLY: '山\n' },
    { IN_ONLY: '😀' },
    { IN_ONLY: '，' },
    { IN_ONLY: '山,水', IN_FIRST: 'true' },
    {
      IN_ONLY: '山,水,木,火,日,月,人,雨,魚,鳥,山'.replace(',山', ''),
      IN_FIRST: 'false',
      PREV_RUN: '5',
    }, // 10 ok -> see below
    { IN_SHA: 'A'.repeat(40) },
    { IN_SHA: 'a'.repeat(39) },
    { IN_CAP: '2' },
    { IN_CAP: '0' },
    { IN_CAP: '1.001' },
    { IN_FIRST: 'false', PREV_RUN: '' },
    { IN_FIRST: 'false', PREV_RUN: 'x1' },
    { IN_FIRST: 'true', PREV_RUN: '5' },
    { RECOVER_RUN: '123' },
    { RECOVER_RUN: '46057258136', IN_FIRST: 'false', PREV_RUN: '5' },
  ];
  const results = bad.map((o) => runValidate(o).status);
  // the 10-character list is valid (exactly 10) -> status 0; every other case must fail
  results.forEach((s, i) => {
    if (i === 7) assert.equal(s, 0, 'exactly 10 chars allowed');
    else assert.notEqual(s, 0, JSON.stringify(bad[i]));
  });
  assert.notEqual(
    runValidate({ IN_ONLY: '山,水,木,火,日,月,人,雨,魚,鳥,大', IN_FIRST: 'false', PREV_RUN: '5' })
      .status,
    0,
  );
  assert.equal(runValidate({ RECOVER_RUN: '46057258136' }).status, 0);
});

test('verify/upload are conditional on setup + manifest existence; secret still only in Generate', () => {
  assert.match(code, /id: install/);
  assert.match(
    code,
    /steps\.install\.outcome == 'success' && steps\.detect\.outputs\.exists == 'true'/,
  );
  assert.match(code, /always\(\) && steps\.detect\.outputs\.exists == 'true'/);
  assert.equal(code.match(/secrets\./g).length, 1);
  assert.match(code, /--expect-manifest "\$expect"/);
});

test('revise input: only with first_run=false; passed as a flag array, never interpolated', () => {
  assert.match(code, /IN_REVISE: \$\{\{ inputs\.revise \}\}/);
  assert.equal(
    runValidate({ IN_ONLY: '人,雨', IN_FIRST: 'false', PREV_RUN: '5', IN_REVISE: 'true' }).status,
    0,
  );
  assert.notEqual(runValidate({ IN_REVISE: 'true' }).status, 0); // first_run=true + revise
  const gen = code.slice(code.indexOf('- name: Generate'), code.indexOf('- name: Detect'));
  assert.match(gen, /extra\+=\(--revise\)/);
  assert.match(gen, /"\$\{extra\[@\]\}"/);
});
