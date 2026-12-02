import { DiscoveryPreview } from '@/hanzi/discovery/DiscoveryPreview';

export const metadata = { title: 'Lab: Khám phá lịch sử Hán tự — chương 01 (xem trước)' };

/** R1-B visual preview (lab, owner review only; same auth-free lab pattern as /lab/hanzi-history). */
export default function HanziDiscoveryLab() {
  return <DiscoveryPreview />;
}
