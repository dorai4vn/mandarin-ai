import { CURRICULUM } from './curriculum';

/**
 * Presentation-only roadmap (R2.1): every lesson appears in exactly one group. A lesson mapped to
 * several curriculum units is shown under the FIRST unit (in CURRICULUM order) that teaches it;
 * lessons no unit maps to go to a trailing "supplementary" group. Order inside a group follows the
 * lesson order of level1.ts, so the result is stable and has no duplicate links.
 */
export interface RoadmapGroup<L extends { id: string }> {
  id: string;
  title: string;
  /** true for the trailing group of lessons outside the four textbook units */
  supplementary: boolean;
  lessons: L[];
}

export function buildRoadmap<L extends { id: string }>(lessons: readonly L[]): RoadmapGroup<L>[] {
  const owner = new Map<string, string>();
  for (const u of CURRICULUM)
    for (const ob of u.objectives)
      for (const id of ob.lessons) if (!owner.has(id)) owner.set(id, u.id);
  const groups: RoadmapGroup<L>[] = CURRICULUM.map((u) => ({
    id: u.id,
    title: u.title,
    supplementary: false,
    lessons: lessons.filter((l) => owner.get(l.id) === u.id),
  }));
  groups.push({
    id: 'extra',
    title: 'Bài bổ sung',
    supplementary: true,
    lessons: lessons.filter((l) => !owner.has(l.id)),
  });
  return groups.filter((g) => g.lessons.length > 0);
}
