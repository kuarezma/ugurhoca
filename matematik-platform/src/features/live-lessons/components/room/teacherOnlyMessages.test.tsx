import { act, cleanup, render, screen } from '@testing-library/react';
import { RoomEvent } from 'livekit-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { encodeQuizMessage } from '@/features/live-lessons/lib/quiz-messages';
import {
  encodeRoomDataMessage,
  type LiveLessonDisplaySettings,
} from '@/features/live-lessons/lib/room-data';
import { LiveQuizProvider } from '../quiz/LiveQuizProvider';
import { QuizPanel } from '../quiz/QuizPanel';
import { DisplaySettingsBridge } from './DisplaySettingsBridge';
import { WhiteboardProvider } from './WhiteboardProvider';
import { LivePollStudentOverlay } from './LivePollStudentOverlay';

const { listeners, participant, room } = vi.hoisted(() => {
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const participant = { identity: 'student_a', publishData: vi.fn() };
  return {
    listeners,
    participant,
    room: {
      remoteParticipants: new Map(),
      localParticipant: participant,
      off: (event: string, handler: (...args: unknown[]) => void) =>
        listeners.get(event)?.delete(handler),
      on: (event: string, handler: (...args: unknown[]) => void) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(handler);
      },
    },
  };
});

vi.mock('@livekit/components-react', () => ({
  useConnectionState: () => 'connected',
  useLocalParticipant: () => ({ localParticipant: participant }),
  useRoomContext: () => room,
}));

// LiveKit göndereni henüz tanımıyorsa participant boş gelir, doğrulanmış kimlik
// yalnız son parametrede bulunur.
function receive(
  payload: Uint8Array,
  sender: string | undefined,
  known = true,
) {
  act(() => {
    listeners.get(RoomEvent.DataReceived)?.forEach((handler) => {
      handler(
        payload,
        sender && known ? { identity: sender, isLocal: false } : undefined,
        undefined,
        undefined,
        undefined,
        sender,
      );
    });
  });
}

const question = (fromIdentity: string) =>
  encodeQuizMessage({
    correctIndex: 0,
    fromIdentity,
    kind: 'question',
    options: ['Bir', 'İki'],
    prompt: 'Örnek soru',
    questionId: 'q1',
  });
const clear = (fromIdentity: string) =>
  encodeQuizMessage({ fromIdentity, kind: 'clear_question' });

const studentRole = { role: 'student' as const };

const inQuiz = (children: React.ReactNode) => (
  <WhiteboardProvider {...studentRole} identity="student_a" roomId="room-1">
    <LiveQuizProvider
      {...studentRole}
      identity="student_a"
      persistToken={null}
      roomId="room-1"
    >
      {children}
    </LiveQuizProvider>
  </WhiteboardProvider>
);

beforeEach(() => listeners.clear());
afterEach(cleanup);

describe.each([
  ['quiz paneli', <QuizPanel key="panel" {...studentRole} />],
  ['yüzen soru penceresi', <LivePollStudentOverlay key="overlay" />],
])('%s', (_name, element) => {
  it('öğretmenin sorusunu gösterir ve kaldırır', () => {
    render(inQuiz(element));
    receive(question('teacher_1'), 'teacher_1');
    expect(screen.getByText('Örnek soru')).toBeInTheDocument();
    receive(clear('teacher_1'), 'teacher_1');
    expect(screen.queryByText('Örnek soru')).not.toBeInTheDocument();
  });

  it.each(['student_b', undefined])(
    'öğretmen adına gönderilmiş sahte soruyu göstermez (gönderen: %s)',
    (sender) => {
      render(inQuiz(element));
      receive(question('teacher_1'), sender);
      expect(screen.queryByText('Örnek soru')).not.toBeInTheDocument();
    },
  );

  it('henüz tanınmayan gönderende de öğretmeni kabul eder, öğrenciyi reddeder', () => {
    render(inQuiz(element));
    receive(question('teacher_1'), 'student_b', false);
    expect(screen.queryByText('Örnek soru')).not.toBeInTheDocument();
    receive(question('teacher_1'), 'teacher_1', false);
    expect(screen.getByText('Örnek soru')).toBeInTheDocument();
  });

  it('öğrencinin kendi kimliğiyle soru açmasına veya silmesine izin vermez', () => {
    render(inQuiz(element));
    receive(question('student_b'), 'student_b');
    expect(screen.queryByText('Örnek soru')).not.toBeInTheDocument();
    receive(question('teacher_1'), 'teacher_1');
    receive(clear('student_b'), 'student_b');
    expect(screen.getByText('Örnek soru')).toBeInTheDocument();
  });

  it('öğrencinin soruyu herkesin ekranından silmesine izin vermez', () => {
    render(inQuiz(element));
    receive(question('teacher_1'), 'teacher_1');
    receive(clear('teacher_1'), 'student_b');
    expect(screen.getByText('Örnek soru')).toBeInTheDocument();
  });
});

describe('görünüm ayarları', () => {
  const settings: LiveLessonDisplaySettings = {
    cameraPlacement: 'hidden',
    cameraSize: 'small',
    panelWidth: 'wide',
    screenFit: 'cover',
  };
  const message = (fromIdentity: string) =>
    encodeRoomDataMessage({ fromIdentity, kind: 'display_settings', settings });

  it('yalnız öğretmenden kabul edilir', () => {
    const onSettingsChange = vi.fn();
    render(
      inQuiz(
        <DisplaySettingsBridge
          {...studentRole}
          identity="student_a"
          onSettingsChange={onSettingsChange}
          settings={settings}
        />,
      ),
    );
    receive(message('student_b'), 'student_b');
    expect(onSettingsChange).not.toHaveBeenCalled();
    receive(message('teacher_1'), 'teacher_1');
    expect(onSettingsChange).toHaveBeenCalledWith(settings);
  });
});
