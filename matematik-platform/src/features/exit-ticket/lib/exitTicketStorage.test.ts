import { describe, it, expect, beforeEach } from 'vitest';
import {
  createExitTicketSession,
  generateTicketCode,
  submitExitTicketResponse,
  calculateDistribution,
  getSessionByCode,
} from './exitTicketStorage';
import { EXIT_TICKET_TEMPLATES } from './exitTicketTemplates';

describe('exitTicketStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('generates a 6-digit numeric ticket code', () => {
    const code = generateTicketCode();
    expect(code).toMatch(/^\d{6}$/);
  });

  it('creates an exit ticket session and retrieves it by code', () => {
    const template = EXIT_TICKET_TEMPLATES[0];
    const session = createExitTicketSession(
      template.title,
      template.grade,
      template.questions,
    );

    expect(session.id).toBeDefined();
    expect(session.code).toHaveLength(6);
    expect(session.questions).toHaveLength(3);

    const found = getSessionByCode(session.code);
    expect(found).not.toBeNull();
    expect(found?.id).toBe(session.id);
  });

  it('records student responses and updates distribution percentages accurately', () => {
    const template = EXIT_TICKET_TEMPLATES[0]; // Soru 0: correctIndex = 1 (B)
    const session = createExitTicketSession(
      'Test Oturumu',
      6,
      template.questions,
    );

    // 4 öğrenci cevap veriyor: 3 kişi B (doğru), 1 kişi A (yanlış)
    submitExitTicketResponse(session.id, 0, 'Ahmet', 1);
    submitExitTicketResponse(session.id, 0, 'Ayşe', 1);
    submitExitTicketResponse(session.id, 0, 'Mehmet', 1);
    const updated = submitExitTicketResponse(session.id, 0, 'Fatma', 0);

    expect(updated).not.toBeNull();
    if (!updated) return;

    const dist = calculateDistribution(updated, 0);
    expect(dist.totalResponses).toBe(4);
    expect(dist.counts[0]).toBe(1); // A şıkkı: 1 kişi
    expect(dist.counts[1]).toBe(3); // B şıkkı: 3 kişi
    expect(dist.percentages[0]).toBe(25); // %25
    expect(dist.percentages[1]).toBe(75); // %75
    expect(dist.correctCount).toBe(3);
    expect(dist.correctPercentage).toBe(75);
  });

  it('scores only the mathematically valid EBOB-EKOK option in a new grade 8 session', () => {
    const template = EXIT_TICKET_TEMPLATES.find(
      (item) => item.id === 'lgs-exponents-roots',
    )!;
    const session = createExitTicketSession(
      template.title,
      template.grade,
      template.questions,
    );
    const question = getSessionByCode(session.code)!.questions[2];
    expect(question.id).toBe('ebob-q3');

    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const correctOptions = question.options.flatMap((option, index) => {
      const [a, b] = (option.match(/\d+/g) ?? []).map(Number);
      return a > 0 && b > 0 && gcd(a, b) === 1 && a * b === 60 ? [index] : [];
    });
    expect(correctOptions).toEqual([question.correctIndex]);
    expect(question.correctIndex).toBe(0);
    expect(question.distractorExplanations?.[3]).toContain('65');

    question.options.forEach((_, index) =>
      submitExitTicketResponse(session.id, 2, `Test ${index}`, index),
    );
    const distribution = calculateDistribution(
      getSessionByCode(session.code)!,
      2,
    );
    expect(distribution.counts).toEqual([1, 1, 1, 1]);
    expect(distribution.correctCount).toBe(1);
    expect(distribution.correctPercentage).toBe(25);
  });

  it('does not return fake demo session for hardcoded PINs like 123456 or 888888 when no session exists', () => {
    expect(getSessionByCode('123456')).toBeNull();
    expect(getSessionByCode('888888')).toBeNull();
  });
});
