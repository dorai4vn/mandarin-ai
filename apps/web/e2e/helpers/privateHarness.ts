import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PRIVATE_FILE as P2 } from '../../src/hanzi/discovery/chapter02';
import { PRIVATE3_FILE as P3 } from '../../src/hanzi/discovery/chapter03.staged';
import { deriveReviewSvg } from '../../src/hanzi/discovery/privateAssets';

const A = join(process.cwd(), '../../docs/artifacts');

/** local private name -> staged file path (original bytes). Chapter 01 local names equal their staged names. */
function index(): Record<string, string> {
  const m: Record<string, string> = {};
  for (const [commons, local] of Object.entries(P2)) m[local] = join(A, 'r1a2-staging', commons);
  for (const [commons, local] of Object.entries(P3)) m[local] = join(A, 'r1a3-staging', commons);
  return m;
}

/**
 * Review harness ONLY: fulfils /hanzi-discovery-private/<name>.svg with a strictly derived (allow-listed) copy of the
 * staged bytes. The app itself never serves these files; without this harness the tiles show the honest "private" state.
 */
export async function servePrivateGlyphs(page: Page): Promise<void> {
  const idx = index();
  await page.route('**/hanzi-discovery-private/*.svg', async (route) => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop()!);
    const file = name.endsWith('-zdic.svg')
      ? join(A, 'r1a9-upstream', name.replace(/-zdic\.svg$/, '.svg'))
      : (idx[name] ?? join(A, 'r1a1-staging', name));
    try {
      return await route.fulfill({
        status: 200,
        contentType: 'image/svg+xml',
        body: deriveReviewSvg(readFileSync(file, 'utf8')),
      });
    } catch {
      return route.fulfill({ status: 404 });
    }
  });
}
