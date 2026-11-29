import type { ComponentType, SVGProps } from 'react';
import {
  DictionaryIcon,
  HomeIcon,
  LabIcon,
  LibraryIcon,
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
  Icon: LibraryIcon,
};

/** Sidebar / rail: "Hán tự trực quan" sits right below "Luyện tập". */
export const SIDEBAR_PRIMARY: NavItem[] = [
  PRIMARY[0]!,
  PRIMARY[1]!,
  VISUAL_MNEMONIC,
  ...PRIMARY.slice(2),
];

/** Phone "Thêm" sheet (the bottom bar keeps its five items). */
export const SECONDARY: NavItem[] = [
  { href: '/profile', label: 'Hồ sơ', Icon: ProfileIcon },
  VISUAL_MNEMONIC,
  { href: '/lab', label: 'Phòng thử M0', Icon: LabIcon },
];

const matches = (path: string, href: string) =>
  href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);

/**
 * Most specific route wins: /lab/visual-mnemonic must not also mark /lab (Phòng thử M0) active.
 * `items` is the list shown together; an item is active only if no other item in it matches more
 * specifically.
 */
export const isActive = (path: string, href: string, items: NavItem[] = []) =>
  matches(path, href) && !items.some((o) => o.href.length > href.length && matches(path, o.href));
