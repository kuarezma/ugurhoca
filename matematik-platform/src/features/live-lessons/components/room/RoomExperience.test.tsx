import {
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
  LiveKitRoom: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  RoomAudioRenderer: () => null,
}));
vi.mock('@/features/live-lessons/hooks/useParticipantNames', () => ({
  useParticipantNames: () => ({}),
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
  RemoteScreenShareView: () => null,
}));
vi.mock('./TeacherCameraView', () => ({ TeacherCameraView: () => null }));
vi.mock('./TeacherToolbar', () => ({ TeacherToolbar: () => null }));
vi.mock('../quiz/QuizPanel', () => ({ QuizPanel: () => null }));
vi.mock('./RoomLobbyPreview', () => ({
  RoomLobbyPreview: ({ onJoin }: { onJoin: () => void }) => (
    <button onClick={onJoin}>Katıl</button>
  ),
}));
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
    fireEvent.click(screen.getByRole('button', { name: 'Katıl' }));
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
});
