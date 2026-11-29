// Offline tests for the r3 round: exactly 3 held replacements (租 昨 宜), raised ceiling 6.10 for those only. No network, no paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  loadDataset,
  loadRemediationDataset,
  reviewDataset,
  buildPrompt,
  run,
  localStorage,
  loadManifest,
  saveManifest,
  R3_ALLOWLIST,
  R3_SANITY_MAX_USD,
  PRODUCTION_SANITY_MAX_USD,
  IMAGE_WIDTH,
  IMAGE_HEIGHT,
  sha256,
} from './lib.mjs';

const BASE = 'apps/web/src/hanzi/beginner200.json';
const R2 = 'apps/web/src/hanzi/remediationArt.json';
const R3 = 'apps/web/src/hanzi/remediationArtR3.json';
const base = loadDataset(BASE);
const r2 = loadRemediationDataset(R2, base);
const r3 = loadRemediationDataset(R3, r2.merged);
const tmpJson = (o) => {
  const p = join(mkdtempSync(join(tmpdir(), 'r3-')), 'r.json');
  writeFileSync(p, JSON.stringify(o));
  return p;
};
const raw = () => JSON.parse(readFileSync(R3, 'utf8'));

test('r3 dataset: exactly 租 昨 宜, new *-r3.webp files, allowlist, no collisions with originals or r2', () => {
  assert.equal(r3.round, 'r3');
  assert.deepEqual(r3.chars.map((c) => c.hanzi).sort(), ['宜', '昨', '租'].sort());
  assert.deepEqual(
    Object.fromEntries(r3.chars.map((c) => [c.hanzi, c.artwork.file])),
    R3_ALLOWLIST,
  );
  const used = new Set([...base.characters, ...r2.chars].map((c) => c.artwork.file));
  for (const c of r3.chars) assert.ok(!used.has(c.artwork.file), c.artwork.file);
  assert.equal(r3.merged.characters.length, base.characters.length + 52 + 3);
  assert.equal(
    reviewDataset({ characters: r3.chars }).filter((i) => i.severity === 'error').length,
    0,
  );
  for (const c of r3.chars)
    assert.match(buildPrompt(c, base.meta), /no text, letters, Chinese characters/);
});

test('r3 briefs match the owner semantics; text-free source; overlays specified', () => {
  const by = Object.fromEntries(r3.chars.map((c) => [c.hanzi, c]));
  assert.match(by['租'].artwork.brief, /house/i);
  assert.match(by['租'].artwork.brief, /prominent[^.]*blank[^.]*sign|blank[^.]*signboard/i);
  assert.match(by['租'].overlaySpec, /FOR RENT/);
  assert.match(by['昨'].artwork.brief, /two[^.]*calendar[^.]*side by side/i);
  assert.match(by['昨'].artwork.brief, /blank/i);
  assert.match(by['昨'].overlaySpec, /YESTERDAY/);
  assert.match(by['昨'].overlaySpec, /TODAY/);
  assert.match(by['宜'].artwork.brief, /shaking hands/i);
  assert.match(by['宜'].overlaySpec, /适宜/);
  assert.match(by['宜'].overlaySpec, /便宜/);
  for (const c of r3.chars)
    assert.doesNotMatch(c.artwork.brief, /\d/, `${c.hanzi}: no digits in the brief`);
});

test('loader fails closed: extra/missing character, wrong file, r2 file, unknown round', () => {
  const d = raw();
  assert.throws(
    () =>
      loadRemediationDataset(tmpJson({ ...d, characters: d.characters.slice(0, 2) }), r2.merged),
    /exactly the 3/,
  );
  const extra = {
    ...d.characters[0],
    hanzi: '吧',
    id: 201,
    batchOrder: 4,
    artwork: { ...d.characters[0].artwork, file: 'ba-suggest-r3.webp' },
  };
  assert.throws(
    () =>
      loadRemediationDataset(tmpJson({ ...d, characters: [...d.characters, extra] }), r2.merged),
    /exactly the 3/,
  );
  const wrong = structuredClone(d);
  wrong.characters[0].artwork.file = 'zu-rent-r4.webp';
  assert.throws(() => loadRemediationDataset(tmpJson(wrong), r2.merged), /bad file/);
  const swap = structuredClone(d);
  swap.characters[0].artwork.file = 'zuo-yesterday-r3.webp';
  assert.throws(() => loadRemediationDataset(tmpJson(swap), r2.merged), /allowlist|collision/);
  const r2file = structuredClone(d);
  r2file.characters[0].artwork.file = 'zu-rent-r2.webp';
  assert.throws(() => loadRemediationDataset(tmpJson(r2file), r2.merged), /bad file/);
  assert.throws(
    () => loadRemediationDataset(tmpJson({ ...d, round: 'r9' }), r2.merged),
    /unknown round/,
  );
  // r3 files collide when the r2-merged base already contains them
  assert.throws(() => loadRemediationDataset(R3, r3.merged), /collision/);
});

test('budget arithmetic: 6.006 needs the raised ceiling; ceiling constants', () => {
  const projected = Math.round((5.9475 + 3 * 0.0195) * 1e6) / 1e6;
  assert.equal(projected, 6.006);
  assert.ok(projected > PRODUCTION_SANITY_MAX_USD && projected <= R3_SANITY_MAX_USD);
  assert.equal(R3_SANITY_MAX_USD, 6.1);
  assert.equal(PRODUCTION_SANITY_MAX_USD, 6);
});

// ---- mock runs on a synthetic ledger shaped like the real one (49 accepted + 3 held r2 stored, spent 5.9475) ----
function setup(spent = 5.9475) {
  const dir = mkdtempSync(join(tmpdir(), 'r3run-'));
  const mp = join(dir, 'manifest.json');
  const storage = localStorage(join(dir, 'store'));
  const entries = {};
  for (let i = 0; i < 10; i++) entries[`pad${i}.webp`] = { status: 'stored', hanzi: 'x' };
  for (const f of [
    'zu-rent.webp',
    'zuo-yesterday.webp',
    'yi-suitable.webp',
    'zu-rent-r2.webp',
    'zuo-yesterday-r2.webp',
    'yi-suitable-r2.webp',
  ])
    entries[f] = {
      status: 'stored',
      hanzi: 'y',
      path: `mnemonic/${f}`,
      sha256: sha256(Buffer.from(f)),
      priceUsdEstimated: 0.0195,
      promptHash: 'h',
    };
  saveManifest(mp, {
    version: 1,
    spentUsdEstimated: spent,
    entries,
    runs: [{ runId: '46235425241', spentUsdEstimatedAfter: spent }],
  });
  const data = { meta: { artworkStyle: 'style' }, characters: r3.chars };
  const common = {
    data,
    selection: r3.chars,
    manifestPath: mp,
    storage,
    live: true,
    maxSpendUsd: 6.1,
    sanityMaxUsd: R3_SANITY_MAX_USD,
    unitPriceUsd: 0.0195,
    maxRetries: 0,
    production: true,
    maxImages: 3,
    provider: { name: 'mock', model: 'mock', generate: async () => Buffer.from('raw') },
    optimize: async (b) => ({
      body: Buffer.concat([Buffer.from('RIFF....WEBP'), b]),
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
    }),
  };
  return { mp, common, before: JSON.parse(JSON.stringify(loadManifest(mp))) };
}

test('mock run: exactly 3 r3 files, prior ledger entries byte-identical, spend 6.006, rerun skips (no second spend)', async () => {
  const { mp, common, before } = setup();
  const r = await run(common);
  assert.equal(r.summary.generated, 3);
  const out = loadManifest(mp);
  assert.ok(Math.abs(out.spentUsdEstimated - 6.006) < 1e-9);
  for (const [f, e] of Object.entries(before.entries))
    assert.deepEqual(out.entries[f], e, `${f} unchanged`);
  assert.deepEqual(
    Object.keys(out.entries)
      .filter((f) => f.endsWith('-r3.webp'))
      .sort(),
    Object.values(R3_ALLOWLIST).sort(),
  );
  assert.equal(Object.keys(out.entries).length, Object.keys(before.entries).length + 3);
  const again = await run(common);
  assert.equal(again.summary.generated, 0);
  assert.equal(again.summary.skipped, 3);
  assert.ok(Math.abs(loadManifest(mp).spentUsdEstimated - 6.006) < 1e-9);
});

test('budget rejection: above 6.10, and 6.006 under the default 6 ceiling', async () => {
  const a = setup();
  await assert.rejects(run({ ...a.common, maxSpendUsd: 6.11 }), /above sanity ceiling/);
  await assert.rejects(run({ ...a.common, maxSpendUsd: 6.0 }), /projected budget/);
  const b = setup();
  await assert.rejects(
    run({ ...b.common, sanityMaxUsd: undefined, maxSpendUsd: 6.1 }),
    /above sanity ceiling 6/,
  );
  const c = setup(6.05); // already above: 6.05 + 0.0585 > 6.10
  await assert.rejects(run(c.common), /projected budget|spend guard/);
  // dry run validates the same budget
  const d = setup();
  await assert.rejects(run({ ...d.common, live: false, maxSpendUsd: 6.2 }), /above sanity ceiling/);
});

test('raised ceiling is unusable beyond the allowlist: cap 3, batch<=3, no force/revise/recover, retries 0, other ceiling values', async () => {
  const { common } = setup();
  const other = {
    ...r3.chars[0],
    hanzi: '吧',
    artwork: { ...r3.chars[0].artwork, file: 'ba-suggest-r3.webp' },
  };
  await assert.rejects(
    run({
      ...common,
      selection: [...r3.chars, other],
      data: { ...common.data, characters: [...r3.chars, other] },
    }),
    /at most 3|allowlist/,
  );
  await assert.rejects(run({ ...common, selection: [other] }), /allowlist/);
  await assert.rejects(run({ ...common, maxImages: 4 }), /at most 3/);
  await assert.rejects(run({ ...common, force: true }), /forbids force/);
  await assert.rejects(run({ ...common, revise: true }), /revise|forbids/);
  await assert.rejects(run({ ...common, maxRetries: 1 }), /retries/);
  await assert.rejects(run({ ...common, sanityMaxUsd: 7 }), /must be exactly 6.1/);
  await assert.rejects(run({ ...common, production: false }), /requires production/);
});

test('fail closed: r2 entries must be stored; a failed r3 entry is never retried; prior ledger untouched on provider failure', async () => {
  const a = setup();
  const m = loadManifest(a.mp);
  delete m.entries['zu-rent-r2.webp'];
  saveManifest(a.mp, m);
  await assert.rejects(run(a.common), /prior r2 entry/);

  const b = setup();
  const seen = [];
  const failing = {
    name: 'mock',
    model: 'mock',
    generate: async (prompt) => {
      seen.push(prompt);
      throw Object.assign(new Error('boom'), { fatal: true });
    },
  };
  const r = await run({ ...b.common, provider: failing });
  assert.equal(r.summary.failed, 1);
  assert.equal(r.summary.stoppedEarly, true);
  assert.equal(seen.length, 1, 'one attempt, stop on first error');
  for (const [f, e] of Object.entries(b.before.entries))
    assert.deepEqual(loadManifest(b.mp).entries[f], e);
  const again = await run({ ...b.common, provider: failing });
  assert.equal(again.summary.blocked, 1, 'the failed file is blocked, needs owner action');
  assert.equal(
    seen.filter((p) => p === seen[0]).length,
    1,
    'failed file is never called a second time',
  );
});

test('r3 integration (owner GO): exactly the 3 allowlisted r3 files referenced, with held r2 provenance', () => {
  const approval = readFileSync('apps/web/src/hanzi/learningApproval.json', 'utf8');
  const refs = new Set(approval.match(/[a-z0-9-]+-r3\.webp/g) ?? []);
  assert.deepEqual([...refs].sort(), Object.values(R3_ALLOWLIST).sort());
  for (const f of Object.values(R3_ALLOWLIST))
    assert.ok(existsSync(`apps/web/public/mnemonic-candidates/${f}`), f);
  const rows = JSON.parse(approval).entries;
  for (const h of ['租', '昨', '宜']) {
    const e = rows.find((x) => x.hanzi === h);
    assert.ok(e, h);
    assert.equal(e.image, null);
    assert.equal(e.replacement.qc, 'candidate-pass');
    assert.equal(e.replacement.supersedes.qc, 'held');
    assert.ok(existsSync(`apps/web/public/mnemonic-candidates/${e.replacement.supersedes.file}`));
  }
});

test('activation patch: r3 workflow draft keeps every gate, adds only round/batch 3/budget 6.10', () => {
  const y = readFileSync('docs/workflow-drafts/mnemonic-art-remediation-r3.yml', 'utf8');
  const act = readFileSync('.github/workflows/mnemonic-art-remediation.yml', 'utf8');
  assert.match(y, /github\.actor == 'dorai4vn'/);
  assert.match(y, /environment: mnemonic-art-pilot/);
  assert.match(y, /group: mnemonic-art-pilot/);
  assert.match(y, /pilot\.yml.*production\.yml.*remediation\.yml|mnemonic-art-pilot\.yml/s);
  assert.equal((y.match(/secrets\.MNEMONIC_IMAGE_API_KEY/g) ?? []).length, 1);
  assert.match(y, /--max-retries 0/);
  assert.ok(!/--force|--revise|recover-file/.test(y));
  assert.match(y, /remediationArtR3\.json/);
  assert.equal((y.match(/--remediation "\$DATASET"/g) ?? []).length, 2);
  assert.match(y, /round r3 requires batch_size 3/);
  assert.match(y, /cap = 6\.1 if rnd == "r3" else 6\.0/);
  assert.match(y, /Reject reruns/);
  // ledger discovery block and every other step are byte-identical to the active file
  const block = (t) =>
    t.slice(t.indexOf('python3 -I - ledger'), t.indexOf('- uses: actions/checkout'));
  assert.equal(block(y), block(act));
  const patch = readFileSync('docs/workflow-drafts/mnemonic-art-remediation-r3.patch', 'utf8');
  assert.doesNotMatch(patch, /^[-+].*(secrets\.|environment:|github\.actor|concurrency)/m);
});
