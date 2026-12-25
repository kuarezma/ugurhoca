import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LiveLesson } from '@/features/live-lessons/types';

vi.stubEnv('NEXT_PUBLIC_LIVEKIT_URL', 'wss://livekit.example.com');

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@livekit/components-styles', () => ({}));
vi.mock('@livekit/components-react', () => ({
  LiveKitRoom: ({
    audio,
    children,
  }: {
    audio: boolean;
    children: React.ReactNode;
  }) => (
    <div data-testid="oda" data-audio={String(audio)}>
      {children}
    </div>
  ),
  RoomAudioRenderer: () => null,
}));
vi.mock('@/features/live-lessons/hooks/useParticipantNames', () => ({
  useParticipantNames: () => ({
    participantNames: {},
    pendingIdentities: [],
  }),
}));
vi.mock('./DisplaySettingsBridge', () => ({
  DisplaySettingsBridge: () => null,
}));
vi.mock('./DisplaySettingsPanel', () => ({ DisplaySettingsPanel: () => null }));
vi.mock('./LiveLessonChatPanel', () => ({
  LiveLessonChatPanel: () => <p>Sohbet içeriği</p>,
}));
vi.mock('./LivePollStudentOverlay', () => ({
  LivePollStudentOverlay: ({ hidden }: { hidden?: boolean }) =>
    hidden ? null : <p>Yüzen anket</p>,
}));
vi.mock('../quiz/LiveQuizProvider', () => ({
  LiveQuizProvider: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('./RemoteScreenShareView', () => ({
  RemoteScreenShareView: () => <p>Ekran paylaşımı alanı</p>,
}));
vi.mock('./WhiteboardProvider', () => ({
  WhiteboardProvider: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('./WhiteboardCanvas', () => ({
  WhiteboardCanvas: () => <p>Ortak tahta alanı</p>,
}));
vi.mock('./TeacherCameraView', () => ({ TeacherCameraView: () => null }));
vi.mock('./TeacherToolbar', () => ({
  TeacherToolbar: ({
    onScreenShareStart,
  }: {
    onScreenShareStart: () => void;
  }) => <button onClick={onScreenShareStart}>Ekranı paylaş</button>,
}));
vi.mock('../quiz/QuizPanel', () => ({ QuizPanel: () => null }));
vi.mock('./StudentEngagementBar', () => ({ StudentEngagementBar: () => null }));
// Gelen istekleri kendi state'inde tutan gerçek panelin yerine geçer.
vi.mock('./TeacherModerationPanel', () => ({
  TeacherModerationPanel: function Panel() {
    const [requests, setRequests] = useState(0);
    return (
      <button onClick={() => setRequests((count) => count + 1)}>
        Bekleyen istek: {requests}
      </button>
    );
  },
}));

import { RoomExperience } from './RoomExperience';

const lesson = {
  id: 'lesson-1',
  room_id: 'room-1',
  status: 'active',
  title: 'Ders',
} as unknown as LiveLesson;

const teacherRole = { role: 'teacher' as const };

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      json: async () => ({ persistToken: 'p', token: 't' }),
      ok: true,
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('RoomExperience', () => {
  it('öğretmen başka sekmedeyken de öğrenci isteklerini dinler ve sekme değişince kaybetmez', async () => {
    render(
      <RoomExperience
        displayName="Öğretmen"
        lesson={lesson}
        {...teacherRole}
        userId="1"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Derse Katıl/ }));
    await waitFor(() =>
      expect(screen.getByText('Sohbet içeriği')).toBeInTheDocument(),
    );

    // Sohbet sekmesi açık: panel görünmez ama çalışır durumda.
    const panel = screen.getByText(/bekleyen istek/i);
    expect(panel.closest('.hidden')).not.toBeNull();
    fireEvent.click(panel);

    fireEvent.click(screen.getByText('Katılımcılar'));
    expect(screen.getByText('Bekleyen istek: 1')).toBe(panel);
    expect(panel.closest('.hidden')).toBeNull();
    expect(screen.getByText('Yüzen anket')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Quiz'));
    expect(screen.queryByText('Yüzen anket')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Katılımcılar'));
    expect(screen.getByText('Bekleyen istek: 1')).toBeInTheDocument();
  });

  it('öğretmen ortak tahtayı açar, kapatır; ekran paylaşınca paylaşım görünür', async () => {
    render(
      <RoomExperience
        displayName="Öğretmen"
        lesson={lesson}
        {...teacherRole}
        userId="1"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Derse Katıl/ }));
    const open = await screen.findByRole('button', { name: 'Ortak tahta' });
    expect(screen.getByText('Ekran paylaşımı alanı')).toBeInTheDocument();

    fireEvent.click(open);
    expect(screen.getByText('Ortak tahta alanı')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tahtayı kapat' }));
    expect(screen.getByText('Ekran paylaşımı alanı')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ortak tahta' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ekranı paylaş' }));
    expect(screen.getByText('Ekran paylaşımı alanı')).toBeInTheDocument();
  });
});

describe('öğretmen onayı bekleyen öğrenci', () => {
  let access: { body: unknown; status: number };
  const calls = (path: string) =>
    vi.mocked(fetch).mock.calls.filter(([url]) => String(url).includes(path));
  const wait = (ms: number) =>
    act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  const studentRole = { role: 'student' as const };

  const join = async () => {
    render(
      <RoomExperience
        displayName="Ada"
        lesson={lesson}
        {...studentRole}
        userId="1"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Derse Katıl/ }));
    await wait(0);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    access = { body: { pending: true }, status: 202 };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        String(url).includes('/api/livekit/token')
          ? Response.json(access.body, { status: access.status })
          : Response.json({}),
      ),
    );
  });
  afterEach(() => vi.useRealTimers());

  it('odaya bağlanmadan bekler, onaylanınca kendiliğinden girer', async () => {
    await join();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Öğretmen onayı bekleniyor',
    );
    await wait(7000);
    expect(screen.queryByTestId('oda')).not.toBeInTheDocument();

    access = { body: { persistToken: 'p', token: 't' }, status: 200 };
    await wait(3000);
    expect(screen.getByTestId('oda')).toHaveAttribute('data-audio', 'false');
    expect(calls('/join')).toHaveLength(1);
    const asked = calls('/api/livekit/token').length;
    await wait(10_000);
    expect(calls('/api/livekit/token')).toHaveLength(asked);
  });

  it('beklerken geçici hatada vazgeçmez', async () => {
    await join();
    access = { body: { error: 'Çok fazla istek.' }, status: 429 };
    await wait(3000);
    expect(screen.getByRole('status')).toBeInTheDocument();
    access = { body: { persistToken: 'p', token: 't' }, status: 200 };
    await wait(3000);
    expect(screen.getByTestId('oda')).toBeInTheDocument();
  });

  it('ders biterse beklemeyi bırakır ve nedenini gösterir', async () => {
    await join();
    access = { body: { error: 'Ders aktif değil.' }, status: 404 };
    await wait(3000);
    expect(screen.getByText('Ders aktif değil.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('vazgeçen öğrenci dersten ayrılır ve artık sormaz', async () => {
    await join();
    fireEvent.click(screen.getByRole('button', { name: 'Vazgeç' }));
    await wait(0);
    const asked = calls('/api/livekit/token').length;
    await wait(10_000);
    expect(calls('/leave')).toHaveLength(1);
    expect(calls('/api/livekit/token')).toHaveLength(asked);
  });

  it('beklerken ders listesine dönen öğrenci bekleyenlerden düşer', async () => {
    await join();
    fireEvent.click(screen.getByRole('link', { name: /Ders Listesine Dön/ }));
    await wait(0);
    expect(calls('/leave')).toHaveLength(1);
  });

  it('mikrofon testi izni derse girdikten sonra verilirse mikrofonu kapatır', async () => {
    let allow!: (stream: MediaStream) => void;
    const stop = vi.fn();
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: () =>
          new Promise<MediaStream>((resolve) => (allow = resolve)),
      },
    });
    await join();
    fireEvent.click(screen.getByRole('button', { name: /Mikrofonunu Test/ }));
    access = { body: { persistToken: 'p', token: 't' }, status: 200 };
    await wait(3000);
    expect(screen.getByTestId('oda')).toBeInTheDocument();
    await act(async () =>
      allow({ getTracks: () => [{ stop }] } as unknown as MediaStream),
    );
    expect(stop).toHaveBeenCalled();
  });

  it('katılım kaydı yazılamazsa beklemeye geçmez', async () => {
    vi.mocked(fetch).mockImplementation(async (url) =>
      String(url).includes('/join')
        ? Response.json({ error: 'Katılım kaydedilemedi.' }, { status: 500 })
        : Response.json({ pending: true }, { status: 202 }),
    );
    await join();
    expect(screen.getByText('Katılım kaydedilemedi.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
