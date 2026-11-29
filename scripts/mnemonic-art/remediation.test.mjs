import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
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
  IMAGE_WIDTH,
  IMAGE_HEIGHT,
  sha256,
} from './lib.mjs';

const BASE = 'apps/web/src/hanzi/beginner200.json';
const REM = 'apps/web/src/hanzi/remediationArt.json';
const base = loadDataset(BASE);

test('real remediation set: exactly the 52 non-retained entries, new files, valid briefs', () => {
  const { chars, merged } = loadRemediationDataset(REM, base);
  const approval = JSON.parse(readFileSync('apps/web/src/hanzi/artworkRemediation.json', 'utf8'));
  const expected = approval.filter((r) => r.action !== 'retain-with-caption').map((r) => r.hanzi);
  assert.equal(chars.length, 52);
  assert.deepEqual([...chars.map((c) => c.hanzi)].sort(), [...expected].sort());
  assert.ok(!chars.some((c) => c.hanzi === '说'), '说 is retained, never regenerated');
  const kinds = (k) => chars.filter((c) => c.artwork && c.kind === k).length;
  assert.equal(kinds('counting'), 7);
  assert.equal(kinds('contrast'), 3);
  assert.equal(kinds('grammar-particle') + kinds('lexical'), 42);
  assert.equal(merged.characters.length, base.characters.length + 52);
  assert.equal(
    reviewDataset({ characters: chars }).filter((i) => i.severity === 'error').length,
    0,
  );
  for (const c of chars)
    assert.match(buildPrompt(c, base.meta), /no text, letters, Chinese characters/);
});

test('budget: 52 x 0.0195 stays within the 6 USD ceiling from the 4.9335 ledger', () => {
  assert.ok(4.9335 + 52 * 0.0195 <= 6);
});

test('mock run: writes only new r2 files, leaves existing entries untouched, second batch continues', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'rem-'));
  const mp = join(dir, 'manifest.json');
  const storage = localStorage(join(dir, 'store'));
  const old = {
    status: 'stored',
    hanzi: '吧',
    path: 'mnemonic/ba-suggest.webp',
    sha256: sha256(Buffer.from('x')),
  };
  saveManifest(mp, { version: 1, spentUsdEstimated: 4.9335, entries: { 'ba-suggest.webp': old } });
  const syn = {
    meta: { artworkStyle: 'style' },
    characters: [
      { id: 1, hanzi: '吧', artwork: { file: 'ba-suggest.webp', brief: 'x'.repeat(80) } },
      { id: 1, hanzi: '吧', artwork: { file: 'ba-suggest-r2.webp', brief: 'y'.repeat(80) } },
      { id: 2, hanzi: '五', artwork: { file: 'wu-five-r2.webp', brief: 'z'.repeat(80) } },
    ],
  };
  const sel = syn.characters.slice(1);
  const common = {
    data: syn,
    selection: sel,
    manifestPath: mp,
    storage,
    live: true,
    maxSpendUsd: 6,
    unitPriceUsd: 0.0195,
    maxRetries: 0,
    production: true,
    provider: { name: 'mock', model: 'mock', generate: async () => Buffer.from('raw') },
    optimize: async (b) => ({
      body: Buffer.concat([Buffer.from('RIFF....WEBP'), b]),
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
    }),
  };
  // production needs >=10 stored; synthetic: pad the carried manifest
  const m = loadManifest(mp);
  for (let i = 0; i < 9; i++) m.entries[`pad${i}.webp`] = { status: 'stored' };
  saveManifest(mp, m);
  const r1 = await run({ ...common, maxImages: 1 });
  assert.equal(r1.summary.generated, 1);
  const r2 = await run({ ...common, maxImages: 5 });
  assert.equal(r2.summary.generated, 1);
  assert.equal(r2.summary.skipped, 1);
  const out = loadManifest(mp);
  assert.deepEqual(out.entries['ba-suggest.webp'], old);
  assert.ok(out.entries['ba-suggest-r2.webp'].path.endsWith('-r2.webp'));
  assert.ok(Math.abs(out.spentUsdEstimated - (4.9335 + 2 * 0.0195)) < 1e-9);
  const r3 = await run({ ...common, maxImages: 5 });
  assert.equal(r3.summary.generated, 0);
  assert.ok(Math.abs(loadManifest(mp).spentUsdEstimated - (4.9335 + 2 * 0.0195)) < 1e-9);
});

test('collision with an existing file is rejected', () => {
  const dir = mkdtempSync(join(tmpdir(), 'rem2-'));
  const p = join(dir, 'r.json');
  const c = JSON.parse(readFileSync(REM, 'utf8'));
  c.characters[0].artwork.file = base.characters.find(
    (x) => x.hanzi === c.characters[0].hanzi,
  ).artwork.file;
  writeFileSync(p, JSON.stringify(c));
  assert.throws(() => loadRemediationDataset(p, base), /bad file|collision/);
});

test('remediation workflow draft: structure and safety', () => {
  const y = readFileSync('docs/workflow-drafts/mnemonic-art-remediation.yml', 'utf8');
  assert.match(y, /^name: Mnemonic artwork remediation \(manual\)$/m);
  assert.match(y, /github\.actor == 'dorai4vn'/);
  assert.match(y, /environment: mnemonic-art-pilot/);
  assert.match(y, /group: mnemonic-art-pilot/);
  assert.match(y, /pilot\|production\|remediation/);
  assert.doesNotMatch(y, /recover/i);
  assert.equal((y.match(/secrets\.MNEMONIC_IMAGE_API_KEY/g) ?? []).length, 1);
  assert.match(y, /--max-retries 0/);
  assert.equal(
    (y.match(/--remediation apps\/web\/src\/hanzi\/remediationArt\.json/g) ?? []).length,
    2,
  );
  assert.match(y, /options: \['4', '12', '24', '52'\]/);
  assert.ok(!/--force|--revise/.test(y));
});
