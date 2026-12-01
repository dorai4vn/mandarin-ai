import Link from 'next/link';
import { LearningGallery } from '@/hanzi/LearningGallery';
import { PageHeader } from '@/components/ui';

export const metadata = { title: 'Hình gợi nhớ Hán tự' };

/** Learner view: accepted representation only. Originals/ledger live on the separate audit route. */
export default function VisualMnemonicPage() {
  return (
    <>
      <PageHeader
        title="Hình gợi nhớ Hán tự"
        lead="Hình, câu ví dụ và sơ đồ giúp ghi nhớ chữ Hán theo cấp HSK 3.0."
      />
      <LearningGallery />
      <p className="mt-6 text-xs text-fg-muted">
        <Link className="text-link underline" href="/lab/visual-mnemonic/audit">
          Kiểm tra của chủ dự án (audit)
        </Link>
      </p>
    </>
  );
}
