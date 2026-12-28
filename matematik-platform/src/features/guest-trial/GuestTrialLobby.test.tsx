import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GuestTrialLobby } from './components/GuestTrialLobby';
import { GUEST_QUESTIONS } from './data/guestQuestions';
import { GuestQuestionCard } from './components/GuestQuestionCard';

describe('GuestTrialLobby (/deneme-salonu)', () => {
  it('contains 3 unique MEB-aligned questions per grade (5, 6, 7, 8) including open-ended/short-answer', () => {
    for (const grade of [5, 6, 7, 8]) {
      const items = GUEST_QUESTIONS[grade];
      expect(items).toHaveLength(3);
      expect(items?.some((q) => q.question_type !== 'multiple_choice')).toBe(
        true,
      );
    }
  });

  it('switches grades interactively and renders free registration call to action', () => {
    render(<GuestTrialLobby />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Uğur Hoca Matematik Dünyasını Keşfet/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /8\. Sınıf Örnekleri/i }),
    );
    expect(
      screen.getByText(/8\. SINIF MEB KAZANIMLI 3 ÖZEL ÖRNEK/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Denemeye Başla/i }),
    ).toHaveAttribute(
      'href',
      '/test-coz/64fdcd27-ac48-40ba-9eeb-8f6faff5267c',
    );

    expect(
      screen.getByRole('link', { name: /Hemen Ücretsiz Kayıt Ol/i }),
    ).toHaveAttribute('href', '/kayit');
  });

  it('explains an empty short answer instead of silently ignoring it', () => {
    const question = GUEST_QUESTIONS[5]!.find(
      (item) => item.question_type !== 'multiple_choice',
    )!;
    render(<GuestQuestionCard question={question} index={2} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cevabı Kontrol Et' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Önce cevabını yaz.');
    const answer = screen.getByLabelText('Cevabın');
    expect(answer).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(answer, {
      target: { value: question.expected_answer!.split('|')[0] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cevabı Kontrol Et' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Doğru sonuca');
  });

  it.each([
    { grade: 5, answer: '224 kitap', correct: true },
    { grade: 5, answer: '224 kg', correct: false },
    { grade: 5, answer: '225 kitap', correct: false },
    { grade: 6, answer: '36 cm', correct: true },
    { grade: 6, answer: '36 m', correct: false },
    { grade: 7, answer: '30 öğrenci', correct: true },
    { grade: 8, answer: '40√3 cm', correct: true },
    { grade: 8, answer: '40 kök 3 cm', correct: true },
    { grade: 8, answer: '40√3 m', correct: false },
  ])(
    'evaluates grade $grade answer "$answer" with its unit',
    ({ grade, answer, correct }) => {
      const question = GUEST_QUESTIONS[grade]!.find(
        (item) => item.question_type !== 'multiple_choice',
      )!;
      render(<GuestQuestionCard question={question} index={2} />);

      fireEvent.change(screen.getByLabelText('Cevabın'), {
        target: { value: answer },
      });
      fireEvent.click(
        screen.getByRole('button', { name: 'Cevabı Kontrol Et' }),
      );

      expect(screen.getByRole('status')).toHaveTextContent(
        correct ? 'Doğru sonuca' : 'Farklı bir sonuç bulundu',
      );
      expect(screen.getByText('Uğur Hoca Adım Adım Çözümü:')).toBeVisible();
    },
  );

  it('announces the chosen answer and prevents changing it after seeing the solution', () => {
    const question = GUEST_QUESTIONS[5]!.find(
      (item) => item.question_type === 'multiple_choice',
    )!;
    render(<GuestQuestionCard question={question} index={0} />);
    const choices = screen.getAllByRole('button', { pressed: false });
    fireEvent.click(choices[question.correct_index!]!);
    expect(screen.getByRole('status')).toHaveTextContent('Doğru cevap!');
    expect(screen.getByRole('button', { pressed: true })).toBeDisabled();
    expect(choices.every((choice) => choice.hasAttribute('disabled'))).toBe(
      true,
    );
  });
});
