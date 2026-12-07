import type { ComponentType, SVGProps } from 'react';
import {
  CurriculumIcon,
  DictionaryIcon,
  HomeIcon,
  LabIcon,
  LibraryIcon,
  PictureIcon,
  PracticeIcon,
  ProfileIcon,
} from '../icons';

/**
 * Navigation model (UI-3, COMPONENT_SPEC_V2 §6–8, RESPONSIVE_V2 §2). Labels are the M0 labels
 * (no rename, no fake destinations: "Thư viện" and a future "Học bài" stay distinct, D-039 IA).
 * Order follows the spec: home · practice · dictionary · library; the phone bottom bar adds
 * "Thêm" (sheet) for the secondary group.
 */
export interface NavItem {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const PRIMARY: NavItem[] = [
  { href: '/', label: 'Trang chủ', Icon: HomeIcon },
  { href: '/practice', label: 'Luyện tập', Icon: PracticeIcon },
  { href: '/dictionary', label: 'Từ điển cá nhân', Icon: DictionaryIcon },
  { href: '/library', label: 'Thư viện', Icon: LibraryIcon },
];

/** Direct entry to the visual mnemonic gallery (post-M3.5 hotfix); a child route of /lab. */
export const VISUAL_MNEMONIC: NavItem = {
  href: '/lab/visual-mnemonic',
  label: 'Hán tự trực quan',
  Icon: PictureIcon,
};

/** Direct entry to the HSK 3.0 L1 curriculum: the existing /library/hsk route (no duplicate screen). */
export const HSK_CURRICULUM: NavItem = {
  href: '/library/hsk',
  label: 'Giáo trình HSK 3.0',
  Icon: CurriculumIcon,
};

/** Sidebar / rail order: home · HSK curriculum · practice · visual Hanzi · dictionary · library. */
export const SIDEBAR_PRIMARY: NavItem[] = [
  PRIMARY[0]!,
  HSK_CURRICULUM,
  PRIMARY[1]!,
  VISUAL_MNEMONIC,
  ...PRIMARY.slice(2),
];

/** Phone "Thêm" sheet (the bottom bar keeps its five items). */
export const SECONDARY: NavItem[] = [
  { href: '/profile', label: 'Hồ sơ', Icon: ProfileIcon },
  HSK_CURRICULUM,
  VISUAL_MNEMONIC,
  { href: '/lab', label: 'Phòng thử M0', Icon: LabIcon },
];

/** Sidebar / rail secondary group: the phone sheet minus entries already in SIDEBAR_PRIMARY (no duplicate links). */
export const SIDEBAR_SECONDARY: NavItem[] = SECONDARY.filter(
  (i) => !SIDEBAR_PRIMARY.some((p) => p.href === i.href),
);

/** Old course-lesson deep links (/library/lesson?id=…) belong to the curriculum module. */
const ALIAS: Record<string, string[]> = { '/library/hsk': ['/library/lesson'] };

const matches = (path: string, href: string) =>
  href === '/'
    ? path === '/'
    : [href, ...(ALIAS[href] ?? [])].some((h) => path === h || path.startsWith(`${h}/`));

/**
 * Most specific route wins: /lab/visual-mnemonic must not also mark /lab (Phòng thử M0) active.
 * `items` is the list shown together; an item is active only if no other item in it matches more
 * specifically.
 */
export const isActive = (path: string, href: string, items: NavItem[] = []) =>
  matches(path, href) &&
  !items.some(
    (o) =>
      o.href !== href && (o.href.length > href.length || o.href in ALIAS) && matches(path, o.href),
  );

/** Phone: bottom bar and "Thêm" sheet compete together, so /library/hsk never also marks Thư viện. */
export const PHONE_ALL: NavItem[] = [...PRIMARY, ...SECONDARY];
