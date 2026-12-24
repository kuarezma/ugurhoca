import {
  act,
  cleanup,
  fireEvent,
  render,
  within,
} from '@testing-library/react';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LiveLessonDisplaySettings } from '@/features/live-lessons/lib/room-data';
import { DisplaySettingsBridge } from '../room/DisplaySettingsBridge';
import { LivePollStudentOverlay } from '../room/LivePollStudentOverlay';
import { TeacherToolbar } from '../room/TeacherToolbar';
import { LiveQuizProvider } from './LiveQuizProvider';
import { QuizPanel } from './QuizPanel';

type Handler = (...args: unknown[]) => void;
type FakeRoom = ReturnType<typeof createRoom>;

const { RoomContext, showToast } = await vi.hoisted(async () => {
  const { createContext } = await import('react');
  return { RoomContext: createContext<unknown>(null), showToast: vi.fn() };
});

vi.mock('@livekit/components-react', async () => {
  const { useContext } = await import('react');
  const useRoom = () => useContext(RoomContext) as FakeRoom;
  return {
    useConnectionState: () => useRoom().state,
    useLocalParticipant: () => ({
      isCameraEnabled: false,
      isMicrophoneEnabled: false,
      localParticipant: useRoom().localParticipant,
    }),
    useRoomContext: useRoom,
  };
});
vi.mock('@/components/Toast', () => ({ useToast: () => ({ showToast }) }));
vi.mock('@/features/live-lessons/components/TeacherQuestionPoolModal', () => ({
  TeacherQuestionPoolModal: () => null,
}));

// Odadaki herkesi birbirine bağlayan küçük bir LiveKit taklidi: mesaj
// gönderene geri dönmez, hedef verilmişse yalnız hedefe gider.
const network = new Map<string, FakeRoom>();
let packets: { from: string; message: Record<string, unknown> }[] = [];
let dropNext: string | null = null;

function createRoom(identity: string) {
  const handlers = new Set<Handler>();
  return {
    handlers,
    localParticipant: {
      identity,
      isScreenShareEnabled: false,
      publishData: vi.fn(
        async (
          payload: Uint8Array,
          options?: { destinationIdentities?: string[] },
        ) => {
          const message = JSON.parse(new TextDecoder().decode(payload));
          packets.push({ from: identity, message });
          if (dropNext === message.kind) {
            dropNext = null;
            return;
          }
          const targets = options?.destinationIdentities;
          network.forEach((room, target) => {
            if (target === identity) return;
            if (targets && !targets.includes(target)) return;
            if (room.state !== ConnectionState.Connected) return;
            room.handlers.forEach((handler) =>
              handler(
                payload,
                { identity, isLocal: false },
                undefined,
                undefined,
                undefined,
                identity,
              ),
            );
          });
        },
      ),
    },
    off: (event: string, handler: Handler) => {
      if (event === RoomEvent.DataReceived) handlers.delete(handler);
    },
    on: (event: string, handler: Handler) => {
      if (event === RoomEvent.DataReceived) handlers.add(handler);
    },
    get remoteParticipants() {
      return new Map(
        [...network.keys()]
          .filter((key) => key !== identity)
          .map((key) => [key, { identity: key }]),
      );
    },
    state: ConnectionState.Connected as ConnectionState,
  };
}

const defaults: LiveLessonDisplaySettings = {
  cameraPlacement: 'side',
  cameraSize: 'medium',
  panelWidth: 'normal',
  screenFit: 'contain',
};

function Client({
  identity,
  initialSettings = defaults,
  showPanel = false,
}: {
  identity: string;
  initialSettings?: LiveLessonDisplaySettings;
  showPanel?: boolean;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const role = identity.startsWith('teacher_') ? 'teacher' : 'student';
  return (
    <RoomContext.Provider value={network.get(identity)}>
      <LiveQuizProvider
        identity={identity}
        persistToken={`token-${identity}`}
        role={role}
        roomId="room-1"
      >
        <DisplaySettingsBridge
          identity={identity}
          onSettingsChange={setSettings}
          role={role}
          settings={settings}
        />
        <output>{settings.cameraSize}</output>
        {role === 'teacher' && <TeacherToolbar />}
        {showPanel && <QuizPanel role={role} />}
        <LivePollStudentOverlay isTeacher={role === 'teacher'} />
      </LiveQuizProvider>
    </RoomContext.Provider>
  );
}

const flush = () => act(async () => vi.advanceTimersByTimeAsync(0));
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

async function join(
  identity: string,
  props: Partial<Parameters<typeof Client>[0]> = {},
) {
  network.set(identity, createRoom(identity));
  const view = render(<Client identity={identity} {...props} />);
  await flush();
  return {
    leave: () => {
      view.unmount();
      network.delete(identity);
    },
    room: network.get(identity)!,
    ui: within(view.container),
    update: async (next: Partial<Parameters<typeof Client>[0]> = {}) => {
      view.rerender(<Client identity={identity} {...props} {...next} />);
      await flush();
    },
  };
}

type Joined = Awaited<ReturnType<typeof join>>;
const click = async (client: Joined, name: string | RegExp) => {
  fireEvent.click(client.ui.getByRole('button', { name }));
  await flush();
};
const send = async (from: string, message: Record<string, unknown>) => {
  await act(async () => {
    await network
      .get(from)!
      .localParticipant.publishData(
        new TextEncoder().encode(JSON.stringify(message)),
      );
  });
};
const answer = (from: string, questionId: string, choiceIndex = 0) =>
  send(from, {
    choiceIndex,
    displayName: 'Öğrenci',
    fromIdentity: from,
    kind: 'answer',
    questionId,
  });
const questionIds = () =>
  packets
    .filter(({ message }) => message.kind === 'question')
    .map(({ message }) => message.questionId as string);
const persisted = () =>
  vi.mocked(fetch).mock.calls.map(([, init]) => JSON.parse(String(init?.body)));

const quickPoll = /hızlı anket/i;
const pollText = /doğru seçeneği işaretleyin/i;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
  showToast.mockClear();
  network.clear();
  packets = [];
  dropNext = null;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('hızlı anket', () => {
  it('öğretmenin ekranında sonuçları gösterir ve oradan bitirilir', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    expect(teacher.ui.getByText('Canlı Anket Yönetimi')).toBeInTheDocument();

    await click(student, 'B');
    expect(teacher.ui.getByText(/Katılım: 1 Öğrenci/)).toBeInTheDocument();

    await click(teacher, 'Anketi Bitir');
    expect(teacher.ui.queryByText(pollText)).not.toBeInTheDocument();
    expect(student.ui.queryByText(pollText)).not.toBeInTheDocument();
  });

  it('gönderilemezse öğretmende açık kalmaz, önceki soru ve cevapları durur', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await click(student, 'A');
    teacher.room.localParticipant.publishData.mockRejectedValueOnce(
      new Error('kopuk'),
    );
    await wait(5);
    await click(teacher, quickPoll);
    expect(showToast).toHaveBeenLastCalledWith('error', 'Anket gönderilemedi.');
    expect(teacher.ui.getByText(/Katılım: 1 Öğrenci/)).toBeInTheDocument();
  });

  it('soru ve cevap birer kez kaydedilir', async () => {
    const teacher = await join('teacher_1', { showPanel: true });
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await click(student, 'C');
    const [questionId] = questionIds();
    // Hemen sayfayı yenileyen öğrencinin kaydı yarıda kalmasın.
    expect(vi.mocked(fetch).mock.lastCall?.[1]?.keepalive).toBe(true);
    expect(persisted()).toEqual([
      expect.objectContaining({ event: 'question' }),
      {
        event: 'answer',
        payload: { choiceIndex: 2, questionId },
        roomId: 'room-1',
      },
    ]);
  });
});

describe('cevap sayımı', () => {
  it('önceki soruya geç gelen cevabı yeni soruya saymaz', async () => {
    const teacher = await join('teacher_1', { showPanel: true });
    await join('student_a');
    await click(teacher, quickPoll);
    await wait(5);
    await click(teacher, quickPoll);
    const [first, second] = questionIds();
    expect(first).not.toBe(second);

    await answer('student_a', first);
    expect(teacher.ui.getByText('0 Yanıt')).toBeInTheDocument();
    expect(teacher.ui.getByText(/Katılım: 0 Öğrenci/)).toBeInTheDocument();
    await answer('student_a', second);
    expect(teacher.ui.getByText('1 Yanıt')).toBeInTheDocument();
  });

  it('geçersiz şıkkı saymaz, ilk cevabı sonradan değiştirmez', async () => {
    const teacher = await join('teacher_1', { showPanel: true });
    await join('student_a');
    await click(teacher, quickPoll);
    const [questionId] = questionIds();
    for (const choice of [-1, 4, 1.5]) {
      await answer('student_a', questionId, choice);
    }
    expect(teacher.ui.getByText('0 Yanıt')).toBeInTheDocument();
    await answer('student_a', questionId, 1);
    await answer('student_a', questionId, 2);
    expect(teacher.ui.getByText('Öğrenci: şık 2')).toBeInTheDocument();
  });

  it('öğrenci başkası adına cevap veremez', async () => {
    const teacher = await join('teacher_1');
    await join('student_a');
    await click(teacher, quickPoll);
    await send('student_a', {
      choiceIndex: 0,
      displayName: 'Öğrenci',
      fromIdentity: 'student_b',
      kind: 'answer',
      questionId: questionIds()[0],
    });
    expect(teacher.ui.getByText(/Katılım: 0 Öğrenci/)).toBeInTheDocument();
  });

  it('öğretmen sekme değiştirince sonuçlar kaybolmaz', async () => {
    const teacher = await join('teacher_1', { showPanel: true });
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await teacher.update({ showPanel: false });
    await click(student, 'A');
    await teacher.update({ showPanel: true });
    expect(teacher.ui.getByText('1 Yanıt')).toBeInTheDocument();
  });
});

describe('zamanlama', () => {
  it('ekranda eski soru dururken yapılan tıklama yeni soruya sayılmaz', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    const option = student.ui.getByRole('button', { name: 'B' });
    // Yeni soru ulaştı ama ekran henüz yeniden çizilmedi.
    await act(async () => {
      void send('teacher_1', {
        correctIndex: 0,
        fromIdentity: 'teacher_1',
        kind: 'question',
        options: ['Bir', 'İki'],
        prompt: 'Yeni soru',
        questionId: 'yeni',
      });
      option.click();
    });
    expect(student.ui.getByText('Yeni soru')).toBeInTheDocument();
    expect(packets.some(({ message }) => message.kind === 'answer')).toBe(
      false,
    );
  });

  it('bitirme mesajı yoldayken katılan öğrenciye kapanan soru gönderilmez', async () => {
    const teacher = await join('teacher_1');
    await click(teacher, quickPoll);
    teacher.room.localParticipant.publishData.mockImplementationOnce(
      () => new Promise(() => {}),
    );
    await click(teacher, 'Anketi Bitir');
    const student = await join('student_a');
    expect(student.ui.queryByText(pollText)).not.toBeInTheDocument();
  });

  it('soru kaldırılamazsa öğretmende sonuçlarıyla açık kalır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await click(student, 'A');
    teacher.room.localParticipant.publishData.mockRejectedValueOnce(
      new Error('kopuk'),
    );
    await click(teacher, 'Anketi Bitir');
    expect(teacher.ui.getByText(/Katılım: 1 Öğrenci/)).toBeInTheDocument();
  });

  it('cevaptan önce hazırlanmış oda durumu öğrencinin cevabını silmez', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    const {
      fromIdentity: _from,
      kind: _kind,
      ...question
    } = packets.find(({ message }) => message.kind === 'question')!.message;
    await click(student, 'A');
    await send('teacher_1', {
      answers: { student_b: 1 },
      fromIdentity: 'teacher_1',
      kind: 'room_state',
      question,
      settings: defaults,
    });
    expect(student.ui.getByText('Cevabınız iletildi')).toBeInTheDocument();
    expect(student.ui.getByText(/Katılım: 2 Öğrenci/)).toBeInTheDocument();
  });

  it('art arda gelen durum isteklerine tek yanıt verir', async () => {
    await join('teacher_1');
    await join('student_a');
    await wait(5000);
    packets = [];
    for (let i = 0; i < 5; i += 1) {
      await send('student_a', {
        fromIdentity: 'student_a',
        kind: 'room_state_request',
      });
    }
    expect(
      packets.filter(({ message }) => message.kind === 'room_state'),
    ).toHaveLength(1);
  });
});

describe('derse sonradan giren öğrenci', () => {
  const large = { ...defaults, cameraSize: 'large' as const };

  it('açık soruyu, cevap sayısını ve ekran düzenini görür', async () => {
    const teacher = await join('teacher_1', { initialSettings: large });
    const early = await join('student_a');
    await click(teacher, quickPoll);
    await click(early, 'A');

    const late = await join('student_b');
    expect(late.ui.getByText(pollText)).toBeInTheDocument();
    expect(late.ui.getByText(/Katılım: 1 Öğrenci/)).toBeInTheDocument();
    expect(late.ui.getByText('large')).toBeInTheDocument();
  });

  it('sayfayı yenileyince verdiği cevap durur', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await click(student, 'A');
    student.leave();
    await wait(1000);
    const again = await join('student_a');
    expect(again.ui.getByText('Cevabınız iletildi')).toBeInTheDocument();
    expect(again.ui.getByRole('button', { name: /^B/ })).toBeDisabled();
  });

  it('bağlantısı kopukken kapatılan soru ekranında kalmaz', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    student.room.state = ConnectionState.Reconnecting;
    await student.update();
    await click(teacher, 'Anketi Bitir');
    expect(student.ui.getByText(pollText)).toBeInTheDocument();
    await wait(1000);
    student.room.state = ConnectionState.Connected;
    await student.update();
    expect(student.ui.queryByText(pollText)).not.toBeInTheDocument();
  });

  it.each(['room_state_request', 'room_state'])(
    '%s kaybolursa yeniden ister, yanıt gelince durur',
    async (kind) => {
      const teacher = await join('teacher_1');
      await click(teacher, quickPoll);
      dropNext = kind;
      const student = await join('student_a');
      expect(student.ui.queryByText(pollText)).not.toBeInTheDocument();
      await wait(3000);
      expect(student.ui.getByText(pollText)).toBeInTheDocument();
      const count = packets.length;
      await wait(60_000);
      expect(packets).toHaveLength(count);
    },
  );

  it('öğretmenden önce gelirse bekler, öğretmen gelince ister', async () => {
    const student = await join('student_a');
    await wait(60_000);
    expect(packets).toHaveLength(0);
    dropNext = 'display_settings';
    await join('teacher_1', { initialSettings: large });
    await wait(3000);
    expect(student.ui.getByText('large')).toBeInTheDocument();
  });

  it('durumu yalnız öğretmen bildirir ve yalnız isteyene gönderir', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await click(teacher, quickPoll);
    await join('student_b');
    const replies = teacher.room.localParticipant.publishData.mock.calls.filter(
      ([payload]) => new TextDecoder().decode(payload).includes('room_state'),
    );
    expect(
      replies.map(([, options]) => options?.destinationIdentities),
    ).toEqual([['student_a'], ['student_b']]);
    expect(
      packets.filter(
        ({ from, message }) =>
          from !== 'teacher_1' && message.kind === 'room_state',
      ),
    ).toHaveLength(0);

    await send('student_b', {
      answers: {},
      fromIdentity: 'teacher_1',
      kind: 'room_state',
      question: null,
      settings: large,
    });
    expect(student.ui.getByText(pollText)).toBeInTheDocument();
    expect(student.ui.getByText('medium')).toBeInTheDocument();
  });
});
