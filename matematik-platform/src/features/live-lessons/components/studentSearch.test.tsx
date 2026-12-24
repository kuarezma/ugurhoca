import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LiveLesson } from '@/features/live-lessons/types';
import type { AppUser } from '@/types';
import { LiveLessonEditModal } from './LiveLessonEditModal';
import { LiveLessonPlanForm } from './LiveLessonsPage/LiveLessonPlanForm';

const students = [
  { id: 's1', name: 'Çağrı Deneme', email: 'bir@example.com' },
  { id: 's2', name: 'Işık Örnek', email: 'iki@example.com' },
] as unknown as AppUser[];

const lesson = {
  id: 'lesson-1',
  title: 'Ders',
  description: '',
  duration_minutes: 40,
  starts_at: '2026-12-25T10:00:00.000Z',
  status: 'scheduled',
  target_grade: 'selected',
  target_student_ids: [],
} as unknown as LiveLesson;

afterEach(cleanup);

function expectOnlyMatch(query: string, match: string, other: string) {
  fireEvent.change(screen.getByPlaceholderText(/öğrenci.*ara/i), {
    target: { value: query },
  });
  expect(screen.getByText(match)).toBeInTheDocument();
  expect(screen.queryByText(other)).not.toBeInTheDocument();
}

describe('canlı ders öğrenci araması', () => {
  it('düzenleme penceresi Türkçe karaktersiz yazımı bulur', () => {
    render(
      <LiveLessonEditModal
        isOpen
        lesson={lesson}
        students={students}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );
    expectOnlyMatch('cagri', 'Çağrı Deneme', 'Işık Örnek');
  });

  it('planlama formu Türkçe karaktersiz yazımı bulur', () => {
    render(
      <LiveLessonPlanForm
        userGrade={8}
        students={students}
        onClose={vi.fn()}
        onLessonsCreated={vi.fn()}
      />,
    );
    const option = screen.getByRole('option', { name: 'Seçili Öğrenciler' });
    fireEvent.change(option.closest('select')!, {
      target: { value: 'selected' },
    });
    expectOnlyMatch('isik', 'Işık Örnek', 'Çağrı Deneme');
  });
});
