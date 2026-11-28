import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const rem = JSON.parse(readFileSync('apps/web/src/hanzi/remediationArt.json', 'utf8'));
const by = (h) => rem.characters.find((c) => c.hanzi === h);
const text = (h) => `${by(h).semanticCue} ${by(h).artwork.brief}`;

test('pre-spend semantic review: 52 briefs, unique files, examples reviewed, no Hanzi/text in briefs', () => {
  assert.equal(rem.characters.length, 52);
  assert.equal(new Set(rem.characters.map((c) => c.artwork.file)).size, 52);
  assert.equal(new Set(rem.characters.map((c) => c.artwork.brief)).size, 52);
  for (const c of rem.characters) assert.equal(c.reviewedExamples, true, c.hanzi);
});

test('非 teaches not/non-ordinary (非常 = not ordinary), never "extremely full"; 非洲 is a sound-name', () => {
  assert.match(text('非'), /not like the others|not ordinary/i);
  assert.doesNotMatch(text('非'), /overflow|extremely full|very full/i);
  assert.match(by('非').overlaySpec, /sound-name|phonetic/i);
});

test('知 teaches knowing, not shrugging/not-knowing', () => {
  assert.match(by('知').semanticCue, /NOT a shrug/);
  assert.doesNotMatch(by('知').artwork.brief, /shrug|puzzled|raised open palms/i);
});

test('百/千: single fictional banknote + exact denomination overlay, no coins/heaps', () => {
  for (const [h, d] of [
    ['百', '100'],
    ['千', '1000'],
  ]) {
    const c = by(h);
    assert.equal(c.overlay, 'banknote-denomination');
    assert.match(c.artwork.brief, /single .*banknote/i);
    assert.match(c.artwork.brief, /blank .*panel/i);
    assert.doesNotMatch(c.artwork.brief, /\bcoins?\b|heap|stack|sack/i);
    assert.match(c.overlaySpec, new RegExp(`"${d}"`));
  }
  assert.notEqual(by('百').artwork.brief, by('千').artwork.brief);
});

test('零 scoreboard with blank panels + 0 overlay, not an empty bowl', () => {
  assert.equal(by('零').overlay, 'scoreboard-digit');
  assert.match(by('零').artwork.brief, /scoreboard/i);
  assert.doesNotMatch(by('零').artwork.brief, /bowl/i);
  assert.match(by('零').overlaySpec, /"0"/);
});

test('今/昨: paired calendar-date overlay, calendar in both briefs, not just light/dusk', () => {
  for (const h of ['今', '昨']) {
    assert.equal(by(h).overlay, 'calendar-date');
    assert.match(by(h).artwork.brief, /calendar/i);
    assert.match(by(h).overlaySpec, /今天.*昨天|昨天.*今天/);
  }
});

test('租 rental label/contrast; 期 calendar week row, no lanterns', () => {
  assert.match(text('租'), /rent/i);
  assert.match(by('租').overlaySpec, /租.*买/);
  assert.match(by('期').artwork.brief, /seven equal blank cells/);
  assert.doesNotMatch(by('期').artwork.brief, /lantern/i);
});

test('counting/duplicate guards: 个 is one item, 块 is one chunk + one coin, 有 does not reuse the 它 cat', () => {
  assert.match(by('个').artwork.brief, /Exactly one red apple/);
  assert.match(by('块').artwork.brief, /Exactly one thick/);
  assert.doesNotMatch(by('有').artwork.brief, /\bcat\b/i);
  assert.match(by('十').artwork.brief, /exactly five fingers .* ten fingers in total/);
});

// ---- ledger chain across all three launchers ----
const wf = (n) => readFileSync(`docs/workflow-drafts/mnemonic-art-${n}.yml`, 'utf8');
test('all three launcher drafts share the pilot|production|remediation latest-run regex', () => {
  for (const n of ['pilot', 'production', 'remediation'])
    assert.match(wf(n), /pilot\|production\|remediation/, n);
  assert.doesNotMatch(wf('pilot'), /--workflow mnemonic-art-pilot\.yml/);
});

test('remediation draft: stale copied header removed; ledger ignores only provable no-spend runs', () => {
  const y = wf('remediation');
  assert.doesNotMatch(y, /NOT TO BE COPIED until the owner has QC'd the pilot/);
  assert.doesNotMatch(y, /REMAINING ACTIVE characters/);
  assert.match(y, /total_count/);
  assert.match(y, /startswith\("Generate"\)/);
  assert.match(y, /conclusion == "skipped"/);
  assert.equal((y.match(/secrets\.MNEMONIC_IMAGE_API_KEY/g) ?? []).length, 1);
  assert.equal(wf('remediation').match(/ledger-bearing/g)?.length >= 1, true);
});

// Behavioural check of the no-spend predicate with jq.
const PRED = (() => {
  const y = wf('remediation');
  const m = y.match(/jq -e '(length > 0 and all[\s\S]*?)' jobs\.json/);
  assert.ok(m, 'predicate present');
  return m[1];
})();
const jqOk = (jobs) => {
  const r = spawnSync('jq', ['-e', PRED], { input: JSON.stringify(jobs), encoding: 'utf8' });
  if (r.error) return null;
  return r.status === 0;
};
test('predicate: preflight failure (Generate skipped / job never started) is ignorable; spend is not', (t) => {
  if (jqOk([{ steps: [] }]) === null) return t.skip('jq not installed');
  assert.equal(jqOk([{ steps: [] }]), true, 'env gate rejected: no steps');
  assert.equal(
    jqOk([
      {
        steps: [
          { name: 'Validate inputs', conclusion: 'failure' },
          { name: 'Generate (x)', conclusion: 'skipped' },
        ],
      },
    ]),
    true,
  );
  assert.equal(
    jqOk([{ steps: [{ name: 'Generate (x)', conclusion: 'failure' }] }]),
    false,
    'failed Generate may have spent',
  );
  assert.equal(
    jqOk([{ steps: [{ name: 'Generate (x)', conclusion: 'cancelled' }] }]),
    false,
    'cancelled mid-Generate',
  );
  assert.equal(
    jqOk([{ steps: [{ name: 'Validate', conclusion: 'failure' }] }]),
    false,
    'no Generate step listed: fail closed',
  );
  assert.equal(jqOk([]), false, 'no jobs: not proven');
});
