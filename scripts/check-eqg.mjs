#!/usr/bin/env node
// EQG risk-tier classifier (docs/ENGINEERING_QUALITY_GATE.md). Advisory: prints tier + flags for
// the diff base...HEAD. Exit 0 = classified, 1 = could not classify (never a false PASS), 2 = usage.
// SQL keyword hits are advisory text only, never a failure.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const MAX_PATHS = 2000; // over this we fail loudly instead of truncating

const T3 = [
  [/^supabase\/migrations\//, 'schema migration'],
  [/^\.github\/workflows\//, 'CI workflow'],
  [
    /^scripts\/(check-secrets|check-bundle-secrets|test-auth-invite-only|test-data-isolation)\.mjs$/,
    'security check script',
  ],
  [/^supabase\/config\.toml$/, 'supabase auth/config'],
  [/(^|\/)(package\.json|pnpm-lock\.yaml|\.npmrc|\.nvmrc)$/, 'dependency/runtime'],
  [/^apps\/api\/src\/.*(auth|token|rls|secret)/i, 'API auth path'],
  [/^CLAUDE\.md$|^AGENTS\.md$/, 'agent rules'],
];
const T2 = [
  [/^supabase\/tests\//, 'pgTAP test'],
  [/^(apps\/api|packages)\//, 'api/shared package'],
  [/^apps\/web\/e2e\//, 'e2e'],
];

/** @param {string[]} paths */
export function classify(paths) {
  const flags = new Set();
  let tier = 1;
  for (const p of paths) {
    const hit3 = T3.find(([re]) => re.test(p));
    const hit2 = T2.find(([re]) => re.test(p));
    if (hit3) ((tier = 3), flags.add(`T3:${hit3[1]}`));
    else if (hit2) ((tier = Math.max(tier, 2)), flags.add(`T2:${hit2[1]}`));
  }
  return { tier, flags: [...flags].sort(), designFirst: tier >= 2 };
}

/** NUL-safe path list; renames/copies yield both paths. Throws if over the bound. */
export function parseNameStatusZ(out, max = MAX_PATHS) {
  const t = out.split('\0').filter(Boolean);
  const paths = [];
  for (let i = 0; i < t.length;) {
    const s = t[i++];
    const n = /^[RC]/.test(s) ? 2 : 1;
    paths.push(...t.slice(i, i + n));
    i += n;
    if (paths.length > max)
      throw new Error(`diff has more than ${max} paths; refusing to truncate`);
  }
  return paths;
}

const SQL_ADVISORY =
  /\b(policy|grant|revoke|row level security|security definer|constraint|check\s*\()/i;
export function sqlAdvisory(added) {
  return added.filter((l) => SQL_ADVISORY.test(l)).length;
}

function main() {
  const base = process.argv[2] ?? 'origin/main';
  if (!/^[\w./-]+$/.test(base)) return (console.error('usage: check-eqg [base-ref]'), 2);
  try {
    const out = execFileSync('git', ['diff', '--name-status', '-z', `${base}...HEAD`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    const r = classify(parseNameStatusZ(out));
    console.log(`EQG tier: T${r.tier}${r.designFirst ? ' (design-first required)' : ''}`);
    for (const f of r.flags) console.log(`  flag ${f}`);
    return 0;
  } catch (e) {
    console.error(`check:eqg UNCLASSIFIED: ${e.message}`);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(main());
