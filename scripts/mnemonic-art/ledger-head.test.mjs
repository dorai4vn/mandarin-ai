// Offline tests of the shared ledger-head logic using a fake `gh` and mocked fixtures only (no network, no paid call).
// Also proves the SAME code is embedded byte-identical in all three launchers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const canon = readFileSync(new URL('./ledger-head.py', import.meta.url), 'utf8');
const WF = ['pilot', 'production', 'remediation'];
const wfText = (n) =>
  readFileSync(new URL(`../../.github/workflows/mnemonic-art-${n}.yml`, import.meta.url), 'utf8');

function embedded(text) {
  const m = text.match(/python3 -I - ledger <<'PY'\n([\s\S]*?)\n {10}PY\n/);
  assert.ok(m, 'ledger heredoc present');
  return m[1]
    .split('\n')
    .map((l) => l.slice(10))
    .join('\n');
}

test('all three launchers embed the identical canonical ledger code', () => {
  for (const n of WF) {
    assert.equal(embedded(wfText(n)) + '\n', canon, n);
    const t = wfText(n);
    assert.match(t, /python3 -I - manifest <<'PY'/);
    assert.match(t, /Reject reruns/);
    assert.doesNotMatch(t, /gh run list/);
    assert.doesNotMatch(t, /--limit 200/);
    // rerun guard precedes anything touching artifacts/secrets
    assert.ok(t.indexOf('Reject reruns') < t.indexOf('Verify ledger chain'));
    assert.ok(t.indexOf('Verify ledger chain') < t.indexOf('actions/checkout'));
    assert.ok(t.indexOf('Verify ledger chain') < t.indexOf('secrets.MNEMONIC_IMAGE_API_KEY'));
  }
});

const gen = (c = 'skipped') => ({
  name: 'Generate (the ONLY step with the secret)',
  conclusion: c,
});
const job = (attempt, steps, status = 'completed') => ({ run_attempt: attempt, status, steps });
const FREE = [job(1, [{ name: 'Validate inputs', conclusion: 'failure' }, gen()])];
const run = (id, wf, o = {}) => ({
  id,
  created_at: `2026-01-01T00:00:${String(id % 60).padStart(2, '0')}Z`,
  run_attempt: 1,
  path: `.github/workflows/mnemonic-art-${wf}.yml`,
  ...o,
});
const art = (o = {}) => ({
  total_count: 1,
  artifacts: [{ name: 'mnemonic-art-pilot', expired: false, ...o }],
});
const NOART = { total_count: 0, artifacts: [] };

// world: {runs:{pilot:[..],production:[..],remediation:[..]}, inprog:{wf:[..]}, jobs:{id:[..]}, arts:{id:obj}, raw:{path-substring:text}, fail:[substr]}
function ledger(world, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'led-'));
  writeFileSync(join(dir, 'world.json'), JSON.stringify(world));
  writeFileSync(
    join(dir, 'gh'),
    `#!/usr/bin/env node
const fs=require('fs');const w=JSON.parse(fs.readFileSync(process.env.FIX+'/world.json','utf8'));
const p=process.argv[process.argv.length-1];
fs.appendFileSync(process.env.FIX+'/calls.log',p+'\\n');
for(const f of w.fail||[]) if(p.includes(f)){console.error('boom');process.exit(1);}
for(const [k,v] of Object.entries(w.raw||{})) if(p.includes(k)){process.stdout.write(v);process.exit(0);}
let m;
if((m=p.match(/workflows\\/(mnemonic-art-[a-z]+)\\.yml\\/runs.*status=(\\w+)/))){
  const wf=m[1].replace('mnemonic-art-','');const list=(m[2]==='completed'?w.runs:w.inprog||{})[wf]||[];
  // two pages to exercise pagination (--slurp)
  const h=Math.ceil(list.length/2);console.log(JSON.stringify([{workflow_runs:list.slice(0,h)},{workflow_runs:list.slice(h)}]));process.exit(0);}
if((m=p.match(/runs\\/(\\d+)\\/jobs/))){console.log(JSON.stringify([{jobs:(w.jobs||{})[m[1]]||[]}]));process.exit(0);}
if((m=p.match(/runs\\/(\\d+)\\/artifacts/))){console.log(JSON.stringify([(w.arts||{})[m[1]]||{total_count:0,artifacts:[]}]));process.exit(0);}
if((m=p.match(/actions\\/runs\\/(\\d+)$/))){console.log(JSON.stringify([(w.single||{})[m[1]]]));process.exit(0);}
console.error('unexpected '+p);process.exit(9);
`,
  );
  chmodSync(join(dir, 'gh'), 0o755);
  writeFileSync(join(dir, 'ledger.py'), canon);
  const r = spawnSync('python3', ['-I', join(dir, 'ledger.py'), 'ledger'], {
    cwd: dir,
    encoding: 'utf8',
    env: {
      PATH: `${dir}:${process.env.PATH}`,
      FIX: dir,
      GH_REPO: 'o/r',
      THIS_RUN: '999',
      RUN_ATTEMPT: '1',
      LEDGER_MODE: 'chain',
      PREV_RUN: '',
      RECOVER_RUN: '',
      ...env,
    },
  });
  return {
    ...r,
    out: r.stdout + r.stderr,
    calls: (() => {
      try {
        return readFileSync(join(dir, 'calls.log'), 'utf8');
      } catch {
        return '';
      }
    })(),
  };
}
const ok = (r) => assert.equal(r.status, 0, r.out);
const bad = (r, re) => {
  assert.notEqual(r.status, 0, r.out);
  if (re) assert.match(r.out, re);
};
const spent = (id, wf = 'production') => ({
  runs: { [wf]: [run(id, wf)] },
  jobs: { [id]: [job(1, [gen('success')])] },
  arts: { [id]: art() },
});
const merge = (...ws) =>
  ws.reduce(
    (a, b) => ({
      ...a,
      ...b,
      runs: { ...a.runs, ...b.runs },
      jobs: { ...a.jobs, ...b.jobs },
      arts: { ...a.arts, ...b.arts },
    }),
    { runs: {}, jobs: {}, arts: {} },
  );

test('chain: latest across all three workflows, paginated per workflow (no repo-wide list)', () => {
  const w = merge(spent(10, 'pilot'), spent(20, 'production'), spent(30, 'remediation'));
  ok(ledger(w, { PREV_RUN: '30' }));
  bad(ledger(w, { PREV_RUN: '20' }), /LATEST run \(30\)/); // stale previous_run_id
  const r = ledger(w, { PREV_RUN: '30' });
  assert.match(r.calls, /workflows\/mnemonic-art-pilot\.yml\/runs/);
  assert.doesNotMatch(r.calls, /actions\/runs\?/);
});

test('unrelated CI flooding cannot hide the ledger run (only workflow-specific endpoints are read)', () => {
  const w = merge(spent(10, 'pilot'));
  w.runs.ci = Array.from({ length: 500 }, (_, i) => run(1000 + i, 'ci'));
  ok(ledger(w, { PREV_RUN: '10' }));
});

test('pagination: ledger run on the second page is still found', () => {
  const w = {
    runs: { pilot: [run(1, 'pilot'), run(2, 'pilot'), run(3, 'pilot'), run(4, 'pilot')] },
    jobs: {},
    arts: {},
  };
  for (const i of [1, 2, 3]) w.jobs[i] = FREE;
  w.jobs[4] = [job(1, [gen('success')])];
  w.arts[4] = art();
  w.runs.pilot[0].created_at = '2026-01-01T00:00:00Z'; // oldest is the paid one, listed first (page 1)
  w.runs.pilot[0].id = 4;
  w.runs.pilot[3].id = 1;
  w.runs.pilot[3].created_at = '2026-02-01T00:00:00Z';
  ok(ledger(w, { PREV_RUN: '4' }));
});

test('provably free runs are skipped; the previous paid run stays the head', () => {
  const w = merge(spent(10), {
    runs: { remediation: [run(40, 'remediation')] },
    jobs: { 40: FREE },
    arts: {},
  });
  ok(ledger(w, { PREV_RUN: '10' }));
  bad(ledger(w, { PREV_RUN: '40' }), /LATEST run \(10\)/);
});

test('never skip possible spend: cancelled mid-Generate, failed Generate, success, ambiguous steps', () => {
  for (const steps of [
    [gen('cancelled')],
    [gen('failure')],
    [gen('success')],
    [gen(null)],
    [{ name: 'Validate', conclusion: 'failure' }],
    [gen(), gen()],
  ]) {
    const w = merge(spent(10), {
      runs: { pilot: [run(40, 'pilot')] },
      jobs: { 40: [job(1, steps)] },
      arts: {},
    });
    bad(ledger(w, { PREV_RUN: '10' }), /LATEST run \(40\)/);
    bad(ledger(w, { PREV_RUN: '40' }), /non-expired/); // head is run 40, which carries no artifact -> still fails closed
  }
});

test('run with an artifact is a head even when Generate was skipped; conclusion=skipped is never trusted', () => {
  const w = merge(spent(10), {
    runs: { pilot: [run(40, 'pilot', { conclusion: 'skipped' })] },
    jobs: { 40: FREE },
    arts: { 40: art() },
  });
  bad(ledger(w, { PREV_RUN: '10' }), /LATEST run \(40\)/);
  ok(ledger(w, { PREV_RUN: '40' }));
});

test('prior paid attempt followed by skipped rerun: all attempts inspected, run stays the head', () => {
  const w = merge(spent(10), {
    runs: { production: [run(50, 'production', { run_attempt: 2, conclusion: 'skipped' })] },
    jobs: { 50: [job(1, [gen('success')]), job(2, [gen('skipped')])] },
    arts: { 50: art() },
  });
  bad(ledger(w, { PREV_RUN: '50' }), /reruns and possible spend|ambiguous/); // fail closed: owner review
  // missing attempt-1 jobs -> cannot prove -> treated as possible spend
  const w2 = merge(spent(10), {
    runs: { pilot: [run(60, 'pilot', { run_attempt: 2, created_at: '2027-01-01T00:00:00Z' })] },
    jobs: { 60: [job(2, [gen()])] },
    arts: {},
  });
  bad(ledger(w2, { PREV_RUN: '10' }));
});

test('rerun of an old run (attempt>1, spend possible) fails closed instead of choosing a head', () => {
  const w = merge({
    runs: { pilot: [run(5, 'pilot', { run_attempt: 3 })] },
    jobs: { 5: [job(1, [gen('success')]), job(2, [gen()]), job(3, [gen()])] },
    arts: { 5: art() },
  });
  bad(ledger(w, { PREV_RUN: '5' }), /ambiguous/);
});

test('current run_attempt != 1 is rejected before any API call', () => {
  const r = ledger(merge(spent(10)), { PREV_RUN: '10', RUN_ATTEMPT: '2' });
  bad(r, /run_attempt != 1/);
  assert.equal(r.calls, '');
  bad(ledger(merge(spent(10)), { PREV_RUN: '10', RUN_ATTEMPT: '' }));
});

test('missing / expired / duplicate artifact on the head run fails closed', () => {
  const w = merge(spent(10));
  w.arts[10] = art({ expired: true });
  bad(ledger(w, { PREV_RUN: '10' }), /missing\/expired/);
  w.arts[10] = { total_count: 2, artifacts: [art().artifacts[0], art().artifacts[0]] };
  bad(ledger(w, { PREV_RUN: '10' }), /missing\/expired|ambiguous/);
  w.arts[10] = art({ name: 'other' });
  bad(ledger(w, { PREV_RUN: '10' }));
  w.arts[10] = art({ expired: undefined });
  bad(ledger(w, { PREV_RUN: '10' }));
});

test('API errors and malformed responses fail closed', () => {
  const w = merge(spent(10));
  bad(
    ledger({ ...w, fail: ['workflows/mnemonic-art-remediation.yml'] }, { PREV_RUN: '10' }),
    /gh api failed/,
  );
  const w2 = merge(spent(10), {
    runs: { pilot: [run(40, 'pilot', { created_at: '2027-01-01T00:00:00Z' })] },
    jobs: { 40: FREE },
    arts: {},
  });
  ok(ledger(w2, { PREV_RUN: '10' }));
  bad(ledger({ ...w2, fail: ['runs/40/jobs'] }, { PREV_RUN: '10' }), /gh api failed/);
  bad(ledger({ ...w2, fail: ['runs/40/artifacts'] }, { PREV_RUN: '10' }), /gh api failed/);
  bad(ledger({ ...w2, fail: ['runs/10/artifacts'] }, { PREV_RUN: '10' }), /gh api failed/);
  for (const raw of [
    'not json',
    '{}',
    '[]',
    '[1]',
    '[{"workflow_runs":"x"}]',
    '[{"workflow_runs":[1]}]',
    '[{"nope":[]}]',
  ])
    bad(
      ledger({ ...w, raw: { 'mnemonic-art-pilot.yml/runs': raw } }, { PREV_RUN: '10' }),
      /malformed|gh api/,
    );
  const badRun = (o) => merge({ runs: { pilot: [{ ...run(11, 'pilot'), ...o }] } });
  for (const o of [
    { id: '11' },
    { created_at: null },
    { run_attempt: 0 },
    { run_attempt: 'x' },
    { path: '.github/workflows/ci.yml' },
    { path: undefined },
  ])
    bad(ledger(badRun(o), { PREV_RUN: '11' }), /malformed run record|does not belong/);
  bad(
    ledger(merge(spent(10), { arts: { 10: { total_count: 'x' } } }), { PREV_RUN: '10' }),
    /malformed/,
  );
  bad(
    ledger(
      merge(spent(10), {
        jobs: { 10: [{ run_attempt: 1, status: 'completed' }] },
        arts: { 10: NOART },
      }),
      { PREV_RUN: '10' },
    ),
  );
});

test('no previous ledger-bearing run in chain mode fails; in-progress other run blocks (concurrency)', () => {
  bad(
    ledger({ runs: {}, jobs: {}, arts: {} }, { PREV_RUN: '10' }),
    /no previous ledger-bearing run/,
  );
  const w = merge(spent(10));
  w.inprog = { remediation: [run(77, 'remediation')] };
  bad(ledger(w, { PREV_RUN: '10' }), /in progress/);
  w.inprog = { remediation: [run(999, 'remediation')] }; // this run itself is fine
  ok(ledger(w, { PREV_RUN: '10' }));
});

test('first mode: refuses when any prior artwork run exists (no first-run bypass)', () => {
  ok(ledger({ runs: {}, jobs: {}, arts: {} }, { LEDGER_MODE: 'first' }));
  bad(ledger(merge(spent(10, 'remediation')), { LEDGER_MODE: 'first' }), /first_run=true refused/);
  const freeOnly = {
    runs: { pilot: [run(46057258136, 'pilot')] },
    jobs: { 46057258136: FREE },
    arts: {},
  };
  bad(ledger(freeOnly, { LEDGER_MODE: 'first' }), /first_run=true refused/);
});

test('first mode recovery: only when the single failed run is proven free in every attempt', () => {
  const R = '46057258136';
  const single = {
    [R]: {
      id: Number(R),
      status: 'completed',
      conclusion: 'failure',
      run_attempt: 1,
      created_at: '2026-01-01T00:00:00Z',
      path: '.github/workflows/mnemonic-art-pilot.yml',
    },
  };
  const base = {
    runs: { pilot: [run(Number(R), 'pilot')] },
    jobs: { [R]: FREE },
    arts: {},
    single,
  };
  const env = { LEDGER_MODE: 'first', RECOVER_RUN: R };
  ok(ledger(base, env));
  for (const steps of [[gen('success')], [gen('cancelled')], [gen(null)], []].slice(0, 3))
    bad(ledger({ ...base, jobs: { [R]: [job(1, steps)] } }, env), /recovery refused/);
  // paid attempt 1 + skipped rerun attempt 2
  bad(
    ledger(
      {
        ...base,
        single: { [R]: { ...single[R], run_attempt: 2 } },
        jobs: { [R]: [job(1, [gen('success')]), job(2, [gen()])] },
      },
      env,
    ),
    /recovery refused/,
  );
  bad(ledger({ ...base, arts: { [R]: art() } }, env), /recovery refused/);
  bad(
    ledger({ ...base, single: { [R]: { ...single[R], conclusion: 'success' } } }, env),
    /recovery refused/,
  );
  bad(
    ledger({ ...base, single: { [R]: { ...single[R], path: '.github/workflows/ci.yml' } } }, env),
    /recovery refused/,
  );
  // recovery is not a general bypass: another prior run still blocks
  bad(ledger(merge(base, spent(50000000000, 'production')), env), /first_run=true refused/);
});

// ---- manifest provenance ----
function manifest(m, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'man-'));
  writeFileSync(join(dir, 'ledger.py'), canon);
  if (m !== undefined)
    writeFileSync(join(dir, 'm.json'), typeof m === 'string' ? m : JSON.stringify(m));
  const r = spawnSync('python3', ['-I', join(dir, 'ledger.py'), 'manifest'], {
    cwd: dir,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      PREV_RUN: '10',
      THIS_RUN: '999',
      MANIFEST: join(dir, 'm.json'),
      ...env,
    },
  });
  return { ...r, out: r.stdout + r.stderr };
}
const good = () => ({
  spentUsdEstimated: 1.5,
  entries: {},
  runs: [
    { runId: '5', spentUsdEstimatedAfter: 1 },
    { runId: 10, spentUsdEstimatedAfter: 1.5 },
  ],
});
test('manifest provenance: accepts a manifest last written by previous_run_id', () =>
  ok(manifest(good())));
test('manifest provenance: fails closed on missing/malformed/forged/stale manifests', () => {
  bad(manifest(undefined), /missing/);
  bad(manifest('{nope'), /valid JSON/);
  for (const mut of [
    (m) => {
      m.runs = [];
    },
    (m) => {
      delete m.runs;
    },
    (m) => {
      m.entries = [];
    },
    (m) => {
      m.spentUsdEstimated = 0;
    },
    (m) => {
      m.spentUsdEstimated = '1.5';
    },
    (m) => {
      m.spentUsdEstimated = 1;
    }, // below last amount
    (m) => {
      m.runs[1].runId = '11';
    }, // stale / not written by previous_run_id
    (m) => {
      m.runs[0].spentUsdEstimatedAfter = 2;
    }, // not monotonic
    (m) => {
      m.runs[0].runId = '10';
    }, // duplicate
    (m) => {
      m.runs.push({ runId: '999', spentUsdEstimatedAfter: 2 });
      m.spentUsdEstimated = 2;
    }, // contains this run
    (m) => {
      m.runs[0].runId = 'x';
    },
    (m) => {
      m.runs[0] = 7;
    },
  ]) {
    const m = good();
    mut(m);
    bad(manifest(m));
  }
  bad(manifest([]));
});
