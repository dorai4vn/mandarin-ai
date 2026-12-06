import { Suspense } from 'react';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { PageHeader } from '@/components/ui';
import { Hsk1Screen } from '@/hsk/Hsk1Screen';
import { OtherCourses } from './other-courses';

export const metadata = { title: 'Giáo trình HSK 3.0' };

/** Dedicated curriculum module (URL kept for deep-link compatibility). */
export default function HskLevel1Page() {
  return (
    <>
      <PageHeader title="HSK 3.0 · Cấp 1" />
      <RequireAuth>
        <Suspense>
          <Hsk1Screen />
          <OtherCourses />
        </Suspense>
      </RequireAuth>
    </>
  );
}
