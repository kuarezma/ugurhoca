import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { StudentEngagementBar } from './StudentEngagementBar';
import { LivePollStudentOverlay } from './LivePollStudentOverlay';
import { TeacherModerationPanel } from './TeacherModerationPanel';
import { WhiteboardProvider } from './WhiteboardProvider';
import { LiveQuizProvider } from '../quiz/LiveQuizProvider';
import { QuizPanel } from '../quiz/QuizPanel';
import { encodeQuizMessage } from '@/features/live-lessons/lib/quiz-messages';

const { room, participant, listeners } = vi.hoisted(() => {
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const participant = {
    identity: 'student_a',
    name: 'Öğrenci',
    publishData: vi.fn().mockResolvedValue(undefined),
    setMicrophoneEnabled: vi.fn(),
  };
  const room = {
    localParticipant: participant,
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(handler);
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) =>
      listeners.get(event)?.delete(handler),
    ),
  };
  return { room, participant, listeners };
});
vi.mock('@livekit/components-react', () => ({
  useRoomContext: () => room,
  useConnectionState: () => ConnectionState.Connected,
  useLocalParticipant: () => ({
    localParticipant: participant,
    isMicrophoneEnabled: false,
  }),
  useRemoteParticipants: () => [{ identity: 'student_b', name: 'Öğrenci' }],
}));
const question = encodeQuizMessage({
  kind: 'question',
  questionId: 'q1',
  prompt: 'Gizlilik test sorusu',
  options: ['Birinci seçenek', 'İkinci seçenek'],
  correctIndex: 0,
  fromIdentity: 'teacher_1',
});
function receive(payload: Uint8Array, identity = 'teacher_1') {
  act(() => {
    listeners
      .get(RoomEvent.DataReceived)
      ?.forEach((handler) => handler(payload, { identity }));
  });
}
const packets = () =>
  participant.publishData.mock.calls.map(([payload]) =>
    JSON.parse(new TextDecoder().decode(payload)),
  );
beforeEach(() => {
  vi.clearAllMocks();
  listeners.clear();
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ approved: false }) }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Canlı ders istemcisi ad gizliliği', () => {
  it('el kaldırma ve mikrofon isteğinde gerçek ad yayınlamaz', async () => {
    render(
      <StudentEngagementBar
        identity="student_a"
        displayName="Ada Gerçek"
        lessonId="lesson"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'El kaldır' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mikrofon izni iste' }));
    await waitFor(() => expect(packets()).toHaveLength(2));
    expect(packets().map((p) => p.kind)).toEqual([
      'raise_hand',
      'microphone_request',
    ]);
    for (const packet of packets()) expect(packet.displayName).toBe('Öğrenci');
    expect(JSON.stringify(packets())).not.toContain('Ada Gerçek');
  });
  it.each(['panel', 'overlay'])(
    '%s soru cevabında gerçek ad yayınlamaz',
    async (variant) => {
      const studentRole = { role: 'student' as const };
      render(
        <LiveQuizProvider
          {...studentRole}
          identity="student_a"
          persistToken={null}
          roomId="room1"
        >
          {variant === 'panel' ? (
            <QuizPanel {...studentRole} />
          ) : (
            <LivePollStudentOverlay />
          )}
        </LiveQuizProvider>,
      );
      receive(question);
      fireEvent.click(screen.getByRole('button', { name: /Birinci seçenek/ }));
      await waitFor(() =>
        expect(packets()).toContainEqual(
          expect.objectContaining({ kind: 'answer', displayName: 'Öğrenci' }),
        ),
      );
      expect(JSON.stringify(packets())).not.toContain('Ada Gerçek');
    },
  );
  it('öğretmen cevap listesi sonradan gelen yetkili ad haritasını kullanır', () => {
    const teacherRole = { role: 'teacher' as const };
    const panel = (participantNames?: Record<string, string>) => (
      <LiveQuizProvider
        {...teacherRole}
        identity="teacher_1"
        persistToken={null}
        roomId="room1"
      >
        <QuizPanel {...teacherRole} participantNames={participantNames} />
      </LiveQuizProvider>
    );
    const { rerender } = render(panel());
    receive(question);
    receive(
      encodeQuizMessage({
        kind: 'answer',
        questionId: 'q1',
        choiceIndex: 0,
        fromIdentity: 'student_b',
        displayName: 'Öğrenci',
      }),
      'student_b',
    );
    rerender(panel({ student_b: 'Bora Gerçek' }));
    expect(screen.getByText('Bora Gerçek: şık 1')).toBeInTheDocument();
  });
  it('öğretmen katılımcı ve onay listelerinde gerçek adları görür', () => {
    render(
      <WhiteboardProvider
        {...{ role: 'teacher' as const }}
        identity="teacher_1"
        roomId="room-1"
      >
        <TeacherModerationPanel
          lessonId="lesson"
          teacherIdentity="teacher_1"
          pendingIdentities={['student_b']}
          participantNames={{ student_b: 'Bora Gerçek' }}
        />
      </WhiteboardProvider>,
    );
    expect(screen.getAllByText('Bora Gerçek')).toHaveLength(2);
  });
  it('onaylanan öğrenci bekleyenler listesinden hemen düşer', async () => {
    render(
      <WhiteboardProvider
        {...{ role: 'teacher' as const }}
        identity="teacher_1"
        roomId="room-1"
      >
        <TeacherModerationPanel
          lessonId="lesson"
          teacherIdentity="teacher_1"
          pendingIdentities={['student_c']}
          participantNames={{ student_c: 'Can Gerçek' }}
        />
      </WhiteboardProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Onayla' }));
    await waitFor(() =>
      expect(screen.queryByText('Can Gerçek')).not.toBeInTheDocument(),
    );
    expect(fetch).toHaveBeenCalledWith(
      '/api/live-lessons/lesson/approval',
      expect.objectContaining({
        body: JSON.stringify({ targetIdentity: 'student_c' }),
      }),
    );
  });
});
