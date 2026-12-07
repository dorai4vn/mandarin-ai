'use client';
import { ButtonLink, EmptyState } from '@/components/ui';

/**
 * Thư viện = supplementary / personal documents only (future M4 PDF ingestion). The HSK 3.0
 * curriculum and the starter course live under /library/hsk; nothing curricular is duplicated here.
 */
export function LibraryTabs() {
  return (
    <div className="flex flex-col items-center" data-testid="library-documents">
      <EmptyState
        variant="coming-soon"
        hanzi="文"
        title="Tài liệu của tôi"
        description="Nơi dành cho tài liệu bổ trợ của riêng bạn. Tải PDF lên, hệ thống trích xuất bài để bạn duyệt và sửa."
        milestone="M4"
      />
      <div className="-mt-4 mb-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/lab/upload" variant="secondary">
          Thử tải PDF (Phòng thử)
        </ButtonLink>
        <ButtonLink href="/library/hsk" variant="secondary">
          Mở Giáo trình HSK 3.0
        </ButtonLink>
      </div>
    </div>
  );
}
