import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HomeExamCountdownSection } from './HomeExamCountdownSection';

vi.mock('@/components/ExamCountdown', () => ({
  ExamCountdown: ({ exam }: { exam: { title: string } }) => (
    <div data-testid={`exam-card-${exam.title}`}>{exam.title}</div>
  ),
}));

vi.mock('@/lib/examDates', () => ({
  featuredExams: [
    { id: 'lgs-2027', title: '2027 LGS', featured: true },
    { id: 'yks-2027', title: '2027 YKS', featured: true },
    { id: 'lgs-2026', title: '2026 LGS', featured: false },
  ],
}));

describe('HomeExamCountdownSection', () => {
  it('renders mobile accordion button and desktop exam grid', () => {
    render(<HomeExamCountdownSection />);

    const accordionBtn = screen.getByRole('button', {
      name: /Sınav Sayaçları \(LGS & YKS\)/i,
    });
    expect(accordionBtn).toBeInTheDocument();
    expect(accordionBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByTestId('exam-card-2027 LGS')).toBeInTheDocument();
    expect(screen.getByTestId('exam-card-2027 YKS')).toBeInTheDocument();
    expect(screen.queryByTestId('exam-card-2026 LGS')).not.toBeInTheDocument();

    // Mobilde başlangıçta kapalıdır, tıklandığında açılır
    fireEvent.click(accordionBtn);
    expect(accordionBtn).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText('Sayaçları gizlemek için dokunun'),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('exam-card-2027 LGS')).toHaveLength(2);
    expect(screen.getAllByTestId('exam-card-2027 YKS')).toHaveLength(2);

    // Tekrar tıklandığında kapanır
    fireEvent.click(accordionBtn);
    expect(accordionBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([
    { grade: 5, exam: 'LGS', otherExam: 'YKS' },
    { grade: '6', exam: 'LGS', otherExam: 'YKS' },
    { grade: 7, exam: 'LGS', otherExam: 'YKS' },
    { grade: 8, exam: 'LGS', otherExam: 'YKS' },
    { grade: 9, exam: 'YKS', otherExam: 'LGS' },
    { grade: 10, exam: 'YKS', otherExam: 'LGS' },
    { grade: 11, exam: 'YKS', otherExam: 'LGS' },
    { grade: 'Mezun', exam: 'YKS', otherExam: 'LGS' },
    { grade: '12', exam: 'YKS', otherExam: 'LGS' },
  ])(
    '$grade. sınıfta yalnızca $exam sayacını gösterir',
    ({ grade, exam, otherExam }) => {
      render(<HomeExamCountdownSection userGrade={grade} />);

      const accordionButton = screen.getByRole('button', {
        name: new RegExp(`${exam} Sayacı`, 'i'),
      });
      expect(screen.getByTestId(`exam-card-2027 ${exam}`)).toBeInTheDocument();
      expect(
        screen.queryByTestId(`exam-card-2027 ${otherExam}`),
      ).not.toBeInTheDocument();

      fireEvent.click(accordionButton);

      expect(
        screen.getByText('Sayacı gizlemek için dokunun'),
      ).toBeInTheDocument();
      expect(screen.getAllByTestId(`exam-card-2027 ${exam}`)).toHaveLength(2);
      expect(
        screen.queryByTestId(`exam-card-2027 ${otherExam}`),
      ).not.toBeInTheDocument();
    },
  );

  it('ziyaretçinin seçebildiği ortaokul sınıflarında yalnız LGS gösterir', () => {
    render(<HomeExamCountdownSection middleSchoolOnly />);
    expect(screen.getByTestId('exam-card-2027 LGS')).toBeInTheDocument();
    expect(screen.queryByTestId('exam-card-2027 YKS')).not.toBeInTheDocument();
  });

  it.each([null, '', 'bilinmiyor', 4, 13])(
    'sınıf değeri %s olduğunda iki sayacı da gösterir',
    (grade) => {
      render(<HomeExamCountdownSection userGrade={grade} />);

      expect(
        screen.getByRole('button', { name: /Sınav Sayaçları \(LGS & YKS\)/i }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('exam-card-2027 LGS')).toBeInTheDocument();
      expect(screen.getByTestId('exam-card-2027 YKS')).toBeInTheDocument();
    },
  );
});
