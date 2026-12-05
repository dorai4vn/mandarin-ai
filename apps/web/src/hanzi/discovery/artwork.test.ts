import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTWORK, ART_BASE } from './artwork';

describe('discovery artwork register', () => {
  it('covers exactly the 12 approved characters; 10 exact + 2 related', () => {
    expect(Object.keys(ARTWORK).sort()).toEqual([...'天地日月人父母子山水火木'].sort());
    const k = Object.values(ARTWORK).map((a) => a.kind);
    expect(k.filter((x) => x === 'exact')).toHaveLength(10);
    expect(k.filter((x) => x === 'related')).toHaveLength(2);
    expect(k.filter((x) => x === 'none')).toHaveLength(0);
  });
  it('every referenced file already exists in the repo (no new/external art)', () => {
    for (const [g, a] of Object.entries(ARTWORK)) {
      if (a.kind === 'none') expect(a.file, g).toBeUndefined();
      else {
        expect(a.file || a.src, g).toBeTruthy();
        expect(a.alt, g).toBeTruthy();
        expect(existsSync(join(process.cwd(), 'public', a.src ?? ART_BASE + a.file!)), g).toBe(
          true,
        );
      }
    }
  });
  it('related art is labelled as not the character itself', () => {
    expect(ARTWORK['父']!.note).toMatch(/không phải chữ 父/);
    expect(ARTWORK['母']!.note).toMatch(/không phải chữ 母/);
  });
});
