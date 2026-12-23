import { act, cleanup, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExitTicketTeacherPresenter } from './ExitTicketTeacherPresenter';
import type { ExitTicketSession } from '../types';
import { getSessionByCode, saveSession } from '../lib/exitTicketStorage';
import { EXIT_TICKET_TEMPLATES } from '../lib/exitTicketTemplates';

const initial: ExitTicketSession = {
  id: 'synthetic-session',
  code: '912345',
  title: 'Synthetic exit ticket',
  grade: 6,
  status: 'in_progress',
  currentQuestionIndex: 0,
  showDistribution: true,
  questions: EXIT_TICKET_TEMPLATES[0].questions,
  responses: [
    {
      id: 'synthetic-response',
      sessionId: 'synthetic-session',
      studentName: 'Test Student',
      questionIndex: 0,
      selectedIndex: 0,
      submittedAt: '2026-12-23T00:00:00Z',
    },
  ],
  createdAt: '2026-12-23T00:00:00Z',
  isCloudSession: true,
};

function optionCount(letter: string) {
  const card = screen.getByText(letter, { exact: true }).parentElement!
    .parentElement!.parentElement!;
  return within(card).getByText(/^[01] Öğrenci$/);
}

describe('ExitTicketTeacherPresenter cloud polling', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('updates a changed answer with the same response ID and preserves the tally across reload', async () => {
    saveSession(initial);
    const latest: ExitTicketSession = {
      ...initial,
      responses: [
        {
          ...initial.responses[0],
          selectedIndex: 1,
          submittedAt: '2026-12-23T00:00:05Z',
        },
      ],
    };
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(JSON.stringify({ session: latest }), { status: 200 }),
    );

    function Board() {
      const [session, setSession] = useState(() =>
        getSessionByCode(initial.code)!,
      );
      return (
        <ExitTicketTeacherPresenter
          session={session}
          onUpdateSession={setSession}
        />
      );
    }

    const view = render(<Board />);
    expect(optionCount('A')).toHaveTextContent('1 Öğrenci');
    expect(optionCount('B')).toHaveTextContent('0 Öğrenci');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(optionCount('A')).toHaveTextContent('0 Öğrenci');
    expect(optionCount('B')).toHaveTextContent('1 Öğrenci');
    expect(screen.getByText('1 Cevap')).toBeInTheDocument();

    view.unmount();
    render(<Board />);
    expect(optionCount('B')).toHaveTextContent('1 Öğrenci');
    expect(getSessionByCode(initial.code)?.responses).toEqual(latest.responses);
  });

  it('does not trigger an update for an unchanged cloud response', async () => {
    const onUpdate = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(JSON.stringify({ session: initial }), { status: 200 }),
    );
    render(
      <ExitTicketTeacherPresenter
        session={initial}
        onUpdateSession={onUpdate}
      />,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(onUpdate).not.toHaveBeenCalled();
  });
});
