import { DiscoveryPreview } from '@/hanzi/discovery/DiscoveryPreview';
import { CHAPTER_02 } from '@/hanzi/discovery/chapter02';

export const metadata = { title: 'Lab: Khám phá lịch sử Hán tự (xem trước)' };

/**
 * R1-B visual preview (lab, owner review only; same auth-free lab pattern as /lab/hanzi-history).
 * Default = chương 01. `?chapter=02` = chương 02 (人 父), whose glyph files are PRIVATE review artifacts.
 */
export default async function HanziDiscoveryLab({
  searchParams,
}: {
  searchParams: Promise<{ chapter?: string }>;
}) {
  const { chapter } = await searchParams;
  if (chapter === '02') return <DiscoveryPreview chapter={CHAPTER_02} num="02" />;
  return <DiscoveryPreview />;
}
