import { LibraryTabs } from './library-tabs';
import { PageHeader } from '@/components/ui';

export const metadata = { title: 'Thư viện' };

/** Library — supplementary/personal documents only; curriculum is /library/hsk (no duplicate tab). */
export default function Library() {
  return (
    <>
      <PageHeader
        title="Thư viện"
        lead="Tài liệu bổ trợ và tài liệu PDF bạn nhập. Giáo trình HSK 3.0 nằm ở mục riêng."
      />
      <LibraryTabs />
    </>
  );
}
