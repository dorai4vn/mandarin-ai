import Link from 'next/link';
import { ArtworkQcGallery } from '@/hanzi/ArtworkQcGallery';
import { PageHeader } from '@/components/ui';

export const metadata = { title: 'Lab: Visual Mnemonic audit (M3.5)' };

/** Owner audit route: immutable original candidates + ledger. Not part of the learning flow. */
export default function VisualMnemonicAudit() {
  return (
    <>
      <PageHeader
        title="Visual Mnemonic — Audit"
        lead="Chế độ kiểm tra riêng của chủ dự án: ảnh gốc bất biến và sổ rà soát. Không dùng để học."
      />
      <p className="mb-3 text-sm">
        <Link className="text-link underline" href="/lab/visual-mnemonic">
          ← Về giao diện học
        </Link>
      </p>
      <ArtworkQcGallery />
    </>
  );
}
