import { Suspense } from 'react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { ButtonLink, PageHeader } from '@/components/ui';
import { Hsk1Screen } from '@/hsk/Hsk1Screen';

export const metadata = { title: 'HSK 3.0 · Cấp 1' };

export default function HskLevel1Page() {
  return (
    <>
      <PageHeader
        title="HSK 3.0 · Cấp 1"
        aside={
          <ButtonLink href="/library" variant="secondary" size="sm">
            ‹ Thư viện
          </ButtonLink>
        }
      />
      <RequireAuth>
        <Suspense>
          <Hsk1Screen />
        </Suspense>
      </RequireAuth>
    </>
  );
}
