import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { encodeRoomDataMessage } from '@/features/live-lessons/lib/room-data';
import { StudentEngagementBar } from './StudentEngagementBar';
import { TeacherModerationPanel } from './TeacherModerationPanel';
import { WhiteboardProvider } from './WhiteboardProvider';

const { connection, listeners, participant, room } = vi.hoisted(() => {
  const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
  const participant = {
    identity: 'student_a',
    name: 'Öğrenci',
    publishData: vi.fn().mockResolvedValue(undefined),
    setMicrophoneEnabled: vi.fn().mockResolvedValue(undefined),
  };
  return {
    connection: { state: 'connected' },
    listeners,
    participant,
    room: {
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
  useConnectionState: () => connection.state,
  useLocalParticipant: () => ({
    isMicrophoneEnabled: false,
    localParticipant: participant,
  }),
  useRemoteParticipants: () => [{ identity: 'student_b', name: 'Öğrenci' }],
  useRoomContext: () => room,
}));

const fetchMock = vi.fn();
const flush = () => act(() => vi.advanceTimersByTimeAsync(0));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const json = (body: unknown, ok = true) => ({ json: async () => body, ok });
const sentPermissions = () =>
  participant.publishData.mock.calls
    .map(([payload]) => JSON.parse(new TextDecoder().decode(payload)))
    .filter((message) => message.kind === 'microphone_permission')
    .map((message) => message.allowed);

function receivePermission(allowed: boolean, sender = 'teacher_1') {
  act(() => {
    listeners.get(RoomEvent.DataReceived)?.forEach((handler) =>
      handler(
        encodeRoomDataMessage({
          allowed,
          fromIdentity: sender,
          kind: 'microphone_permission',
          targetIdentity: 'student_a',
        }),
        { identity: sender, isLocal: false },
      ),
    );
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  listeners.clear();
  connection.state = ConnectionState.Connected;
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('öğrenci mikrofon izni', () => {
  const bar = () => (
    <StudentEngagementBar
      displayName="Test"
      identity="student_a"
      lessonId="lesson-1"
      onLessonUnlocked={() => {}}
      requireStudentApproval={false}
    />
  );

  it('sayfa yenilenince izin geri gelir ama mikrofon kendiliğinden açılmaz', async () => {
    fetchMock.mockResolvedValue(json({ allowed: true }));
    render(bar());
    await flush();
    expect(
      screen.getByRole('button', { name: 'Mikrofonu aç' }),
    ).toBeInTheDocument();
    expect(participant.setMicrophoneEnabled).not.toHaveBeenCalled();
  });

  it('izin mesajı kaybolursa bekleyen öğrenci izni sunucudan öğrenir', async () => {
    fetchMock.mockResolvedValue(json({ allowed: false }));
    render(bar());
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Mikrofon izni iste' }));
    await flush();
    expect(
      screen.getByRole('button', { name: 'İzin bekleniyor' }),
    ).toBeInTheDocument();

    fetchMock.mockResolvedValue(json({ allowed: true }));
    await wait(3000);
    expect(participant.setMicrophoneEnabled).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole('button', { name: 'Mikrofonu aç' }),
    ).toBeInTheDocument();
  });

  it('istek beklemiyorken sunucuyu sürekli sorgulamaz', async () => {
    fetchMock.mockResolvedValue(json({ allowed: false }));
    render(bar());
    await wait(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('bağlantı koptuğunda kaçırılan susturmayı yeniden bağlanınca uygular', async () => {
    fetchMock.mockResolvedValue(json({ allowed: true }));
    const { rerender } = render(bar());
    await flush();
    connection.state = ConnectionState.Reconnecting;
    rerender(bar());
    fetchMock.mockResolvedValue(json({ allowed: false }));
    connection.state = ConnectionState.Connected;
    rerender(bar());
    await flush();
    expect(participant.setMicrophoneEnabled).toHaveBeenCalledWith(false);
    expect(
      screen.getByRole('button', { name: 'Mikrofon izni iste' }),
    ).toBeInTheDocument();
  });

  it('geç gelen eski sunucu yanıtı yeni susturmayı ezmez', async () => {
    let resolve!: (value: unknown) => void;
    fetchMock.mockReturnValueOnce(new Promise((done) => (resolve = done)));
    render(bar());
    receivePermission(false);
    resolve(json({ allowed: true }));
    await flush();
    expect(
      screen.getByRole('button', { name: 'Mikrofon izni iste' }),
    ).toBeInTheDocument();
  });

  it('başka bir öğrencinin gönderdiği sahte izin mikrofonu açmaz', async () => {
    fetchMock.mockResolvedValue(json({ allowed: false }));
    render(bar());
    await flush();
    receivePermission(true, 'student_b');
    await flush();
    expect(participant.setMicrophoneEnabled).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Mikrofon izni iste' }),
    ).toBeInTheDocument();
  });

  it('tarayıcı izni susturmadan sonra onaylanırsa mikrofon yeniden kapatılır', async () => {
    let grantBrowserAccess!: () => void;
    participant.setMicrophoneEnabled.mockReturnValueOnce(
      new Promise<void>((done) => (grantBrowserAccess = done)),
    );
    fetchMock.mockResolvedValue(json({ allowed: false }));
    render(bar());
    await flush();
    receivePermission(true);
    receivePermission(false);
    await flush();
    grantBrowserAccess();
    await flush();
    expect(participant.setMicrophoneEnabled.mock.calls).toEqual([
      [true],
      [false],
      [false],
    ]);
  });

  it('susturmadan hemen sonra sunucudaki eski izni geri yüklemez', async () => {
    fetchMock.mockResolvedValue(json({ allowed: false }));
    render(bar());
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Mikrofon izni iste' }));
    await flush();
    fetchMock.mockResolvedValue(json({ allowed: true }));
    receivePermission(false);
    await wait(10_000);
    expect(
      screen.getByRole('button', { name: 'Mikrofon izni iste' }),
    ).toBeInTheDocument();
  });

  it('susturma kaydedilemediyse yeni istek eski izni geri getirmez, yalnız yeni onay getirir', async () => {
    fetchMock.mockResolvedValue(json({ allowed: true, decidedAt: 't0' }));
    render(bar());
    await flush();
    receivePermission(false);
    await flush();
    participant.setMicrophoneEnabled.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Mikrofon izni iste' }));
    await wait(6000);
    expect(participant.setMicrophoneEnabled).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'İzin bekleniyor' }),
    ).toBeInTheDocument();

    fetchMock.mockResolvedValue(json({ allowed: true, decidedAt: 't1' }));
    await wait(3000);
    expect(participant.setMicrophoneEnabled).toHaveBeenCalledWith(true);
  });

  it('izin okunamazsa yeniden dener ve kaçırılan susturmayı uygular', async () => {
    fetchMock.mockResolvedValue(json({ allowed: true }));
    const { rerender } = render(bar());
    await flush();
    connection.state = ConnectionState.Reconnecting;
    rerender(bar());
    fetchMock.mockResolvedValueOnce(json({}, false));
    fetchMock.mockResolvedValue(json({ allowed: false }));
    connection.state = ConnectionState.Connected;
    rerender(bar());
    await wait(3000);
    expect(participant.setMicrophoneEnabled).toHaveBeenCalledWith(false);
  });

  it('ret mesajı kaybolursa öğrenci beklemede kalmaz', async () => {
    fetchMock.mockResolvedValue(json({ allowed: false, decidedAt: 't0' }));
    render(bar());
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Mikrofon izni iste' }));
    await wait(6000);
    expect(
      screen.getByRole('button', { name: 'İzin bekleniyor' }),
    ).toBeInTheDocument();
    fetchMock.mockResolvedValue(json({ allowed: false, decidedAt: 't1' }));
    await wait(3000);
    expect(
      screen.getByRole('button', { name: 'Mikrofon izni iste' }),
    ).toBeInTheDocument();
  });

  it('sunucu hatası veya ağ kesintisi verilmiş izni geri almaz', async () => {
    fetchMock.mockResolvedValueOnce(json({}, false));
    fetchMock.mockRejectedValue(new Error('ağ yok'));
    const { rerender } = render(bar());
    await flush();
    receivePermission(true);
    connection.state = ConnectionState.Reconnecting;
    rerender(bar());
    connection.state = ConnectionState.Connected;
    rerender(bar());
    await flush();
    expect(
      screen.getByRole('button', { name: 'Mikrofonu aç' }),
    ).toBeInTheDocument();
  });
});

describe('öğretmen mikrofon kararı', () => {
  const panel = () =>
    render(
      <WhiteboardProvider
        {...{ role: 'teacher' as const }}
        identity="teacher_1"
        roomId="room-1"
      >
        <TeacherModerationPanel
          lessonId="lesson-1"
          requireStudentApproval={false}
          teacherIdentity="teacher_1"
        />
      </WhiteboardProvider>,
    );
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));

  it('izni önce sunucuya kaydeder, sonra öğrenciye bildirir', async () => {
    fetchMock.mockImplementation(async () => {
      expect(sentPermissions()).toEqual([]);
      return json({ allowed: true });
    });
    panel();
    click('Ses ver');
    await flush();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/live-lessons/lesson-1/microphone',
      expect.objectContaining({
        body: JSON.stringify({ allowed: true, targetIdentity: 'student_b' }),
        method: 'POST',
      }),
    );
    expect(sentPermissions()).toEqual([true]);
    expect(
      screen.getByRole('button', { name: 'Ses açık' }),
    ).toBeInTheDocument();
  });

  it('izin kaydedilemezse hata gösterir ve izin verilmiş saymaz', async () => {
    fetchMock.mockResolvedValue(json({ error: 'Kaydedilemedi.' }, false));
    panel();
    click('Ses ver');
    await flush();
    expect(screen.getByText('Kaydedilemedi.')).toBeInTheDocument();
    expect(sentPermissions()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Ses ver' })).toBeInTheDocument();
  });

  it('susturma sunucuyu beklemeden öğrenciye gider', async () => {
    fetchMock.mockRejectedValue(new Error('ağ yok'));
    panel();
    click('Sustur');
    await flush();
    expect(sentPermissions()).toEqual([false]);
    expect(screen.getByText(/kaydedilemedi/i)).toBeInTheDocument();
  });

  it('susturma mesajı gönderilemezse karar yine kaydedilir ve öğretmen uyarılır', async () => {
    participant.publishData.mockRejectedValueOnce(new Error('bağlantı yok'));
    fetchMock.mockResolvedValue(json({ allowed: false }));
    panel();
    click('Sustur');
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/öğrenciye iletilemedi/i)).toBeInTheDocument();
  });

  it('hızlı izin ver ve sustur sırasında son söz susturmanındır', async () => {
    const saved: boolean[] = [];
    let releaseGrant!: () => void;
    const grantGate = new Promise<void>((done) => (releaseGrant = done));
    fetchMock.mockImplementation(async (_url, init) => {
      const { allowed } = JSON.parse(init.body);
      if (allowed) await grantGate;
      saved.push(allowed);
      return json({ allowed });
    });
    panel();
    click('Ses ver');
    click('Sustur');
    await flush();
    releaseGrant();
    await flush();
    expect(saved).toEqual([true, false]);
    expect(sentPermissions()).toEqual([false]);
    expect(screen.getByRole('button', { name: 'Ses ver' })).toBeInTheDocument();
  });
});
