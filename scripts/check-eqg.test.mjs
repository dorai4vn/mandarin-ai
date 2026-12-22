import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, parseNameStatusZ, sqlAdvisory } from './check-eqg.mjs';

test('docs only is T1', () => assert.equal(classify(['docs/X.md']).tier, 1));
test('migration is T3 + design-first', () => {
  const r = classify(['supabase/migrations/1.sql', 'docs/X.md']);
  assert.equal(r.tier, 3);
  assert.ok(r.designFirst && r.flags.includes('T3:schema migration'));
});
test('workflow and lockfile are T3', () => {
  assert.equal(classify(['.github/workflows/ci.yml']).tier, 3);
  assert.equal(classify(['pnpm-lock.yaml']).tier, 3);
});
test('api source is T2', () => assert.equal(classify(['apps/api/src/app.ts']).tier, 2));
test('NUL-safe parse handles newline in name and renames', () => {
  const out = 'M\0a\nb.md\0R100\0old.sql\0new.sql\0';
  assert.deepEqual(parseNameStatusZ(out), ['a\nb.md', 'old.sql', 'new.sql']);
});
test('over bound throws, no truncation', () => {
  assert.throws(() => parseNameStatusZ('A\0a\0A\0b\0A\0c\0', 2), /refusing to truncate/);
});
test('sql keywords are advisory counts only', () => {
  assert.equal(sqlAdvisory(['create policy x', 'select 1']), 1);
});
