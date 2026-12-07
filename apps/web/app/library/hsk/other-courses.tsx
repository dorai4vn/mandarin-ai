'use client';
import { useSearchParams } from 'next/navigation';
import { CourseList } from '@/learning/CourseList';

/**
 * Existing shared courses (e.g. "Khởi động tiếng Trung") stay reachable from the curriculum
 * module, in their own clearly separate section: they are not HSK 3.0 content.
 */
export function OtherCourses() {
  if (useSearchParams().get('lesson')) return null;
  return (
    <section aria-labelledby="other-courses-h" className="mt-8" data-testid="other-courses">
      <h2 id="other-courses-h" className="mb-1 text-lg font-semibold">
        Khóa học khởi động (ngoài HSK 3.0)
      </h2>
      <p className="mb-4 text-sm text-fg-muted">
        Khóa học có sẵn từ trước, tách riêng khỏi giáo trình HSK 3.0.
      </p>
      <CourseList />
    </section>
  );
}
