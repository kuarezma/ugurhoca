import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  useProfileDashboardData: vi.fn(),
  retryLoad: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock('@/components/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'light' }),
}));
vi.mock('@/lib/auth-client', () => ({
  signOutClient: vi.fn(),
}));
vi.mock('@/features/quizzes/lib/mistakeStorage', () => ({
  getSavedMistakes: () => [],
  getDueMistakes: () => [],
}));
vi.mock('@/features/quizzes/lib/mistakeSync', () => ({
  syncMistakesWithCloud: () => Promise.resolve({ success: false }),
}));
vi.mock('@/features/profile/hooks/useDailyStreakTouch', () => ({
  useDailyStreakTouch: vi.fn(),
}));
vi.mock('@/features/profile/hooks/useProfileDashboardData', () => ({
  useProfileDashboardData: mocks.useProfileDashboardData,
}));
vi.mock('@/features/auth/components/ConsentGate', () => ({
  ConsentGate: ({ userId }: { userId: string }) => (
    <div data-testid="consent-gate">{userId}</div>
  ),
}));
vi.mock('@/components/dashboard/DashboardHero', () => ({
  default: () => <div data-testid="dashboard-hero" />,
}));
vi.mock('./ProfilePage/ProfileNav', () => ({
  ProfileNav: () => <nav data-testid="profile-nav" />,
}));
vi.mock('./ProfilePage/AdminProfileHero', () => ({
  AdminProfileHero: () => <div data-testid="admin-hero" />,
}));
vi.mock('./ProfilePage/ProfileTabButtons', () => ({
  ProfileTabButtons: () => <div data-testid="profile-tabs" />,
}));
vi.mock('./ProfilePage/ProfileOverviewTab', () => ({
  ProfileOverviewTab: () => <div data-testid="profile-overview" />,
}));
vi.mock('./ProfilePage/ProfileFeatureModals', () => ({
  ProfileFeatureModals: ({
    selectedAssignment,
  }: {
    selectedAssignment?: { id: string } | null;
  }) => (
    <div
      data-testid="profile-modals"
      data-selected-assignment={selectedAssignment?.id ?? ''}
    />
  ),
}));

import ProfilePage from './ProfilePage';

const baseHookState = () => ({
  assignments: [],
  availableQuizzes: [],
  badges: [],
  goal: null,
  loading: false,
  markAllAsRead: vi.fn(),
  markAsRead: vi.fn(),
  notifications: [],
  progressRows: [],
  quizResults: [],
  retryLoad: mocks.retryLoad,
  sessionError: null,
  setWeeklyPlans: vi.fn(),
  setUser: vi.fn(),
  sharedDocs: [],
  studySessions: [],
  submissions: [],
  user: null,
  weeklyPlans: [],
  weeklyWorksheet: null,
});

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('oturum doğrulanamadığında erişilebilir kurtarma kartını ve tekrar dene düğmesini gösterir', () => {
    mocks.useProfileDashboardData.mockReturnValue({
      ...baseHookState(),
      sessionError: 'Oturumunu şu anda doğrulayamadık.',
    });

    render(<ProfilePage />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Oturumunu doğrulayamadık' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Oturumunu şu anda doğrulayamadık.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Giriş sayfasına git' }),
    ).toHaveAttribute('href', '/giris');

    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    expect(mocks.retryLoad).toHaveBeenCalledTimes(1);
  });

  it('öğrenci oturumunda ConsentGate bileşenini bağlar', () => {
    mocks.useProfileDashboardData.mockReturnValue({
      ...baseHookState(),
      user: {
        id: 'student-42',
        name: 'Ali',
        email: 'ali@example.com',
        grade: 8,
        isAdmin: false,
      },
    });

    render(<ProfilePage />);
    expect(screen.getByTestId('consent-gate')).toHaveTextContent('student-42');
  });

  it('yönetici oturumunda ConsentGate bileşenini göstermez', () => {
    mocks.useProfileDashboardData.mockReturnValue({
      ...baseHookState(),
      user: {
        id: 'admin-1',
        name: 'Uğur',
        email: 'admin@example.com',
        grade: 0,
        isAdmin: true,
      },
    });

    render(<ProfilePage />);
    expect(screen.queryByTestId('consent-gate')).not.toBeInTheDocument();
  });

  it('kullanıcı yüklüyken sessionError varsa uyarı bandını ve Tekrar dene düğmesini gösterir', () => {
    mocks.useProfileDashboardData.mockReturnValue({
      ...baseHookState(),
      user: {
        id: 'student-42',
        name: 'Ali',
        email: 'ali@example.com',
        grade: 8,
        isAdmin: false,
      },
      sessionError: 'Pano verileri yüklenemedi.',
    });

    render(<ProfilePage />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Pano verileri yüklenemedi.');
    expect(alert).toHaveClass(
      'border-tone-warn-border',
      'bg-tone-warn-bg',
      'text-tone-warn-fg',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    expect(mocks.retryLoad).toHaveBeenCalledTimes(1);
  });

  it('URL deki assignmentId ile eşleşen ödev detayını açar', () => {
    window.history.replaceState({}, '', '/profil?assignmentId=asgn-99');
    mocks.useProfileDashboardData.mockReturnValue({
      ...baseHookState(),
      user: {
        id: 'student-42',
        name: 'Ali',
        email: 'ali@example.com',
        grade: 8,
        isAdmin: false,
      },
      assignments: [
        { id: 'asgn-99', title: 'Üslü ifadeler ödevi' },
      ],
    });

    render(<ProfilePage />);
    expect(screen.getByTestId('profile-modals')).toHaveAttribute(
      'data-selected-assignment',
      'asgn-99',
    );
    window.history.replaceState({}, '', '/');
  });
});
