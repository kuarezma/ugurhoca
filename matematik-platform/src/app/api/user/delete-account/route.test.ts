import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue(null),
  getClientIp: vi.fn().mockReturnValue('127.0.0.1'),
}));

vi.mock('@/lib/auth-snapshot.server', () => ({
  getServerAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  createLogger: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  }),
}));

type DeleteResult = { error: { message: string } | null };

const calls: string[] = [];
const tableResults = new Map<string, DeleteResult>();
const mockGetUser = vi.fn();
const mockDeleteUser = vi.fn();

const storedFiles = new Map<string, string[]>();
const removedFiles: string[] = [];
let storageError: { message: string } | null = null;

const deleteBuilder = (table: string) => ({
  select: () => ({
    eq: () =>
      Promise.resolve({
        data: [
          { id: 'sub-1', annotated_feedback_url: 'annotations/sub-1_1.png' },
          { id: 'sub-2', annotated_feedback_url: null },
          // Satırdaki yol başka birinin dosyasını gösterse de silinmemeli.
          { id: 'sub-3', annotated_feedback_url: 'user-2/baskasi.pdf' },
          { id: 'sub-4', annotated_feedback_url: 'annotations/sub-9_1.png' },
        ],
        error: null,
      }),
  }),
  delete: () => {
    const run = () => {
      calls.push(table);
      return Promise.resolve(tableResults.get(table) ?? { error: null });
    };
    return {
      eq: (column: string) => (column === 'type' ? { like: run } : run()),
    };
  },
});

const storageBuilder = {
  from: (bucket: string) => ({
    list: (folder: string) =>
      Promise.resolve({
        data: (storedFiles.get(`${bucket}/${folder}`) ?? []).map((name) => ({
          name,
        })),
        error: storageError,
      }),
    remove: (paths: string[]) => {
      removedFiles.push(...paths.map((path) => `${bucket}/${path}`));
      for (const path of paths) {
        const [folder, name] = path.split('/');
        const key = `${bucket}/${folder}`;
        storedFiles.set(
          key,
          (storedFiles.get(key) ?? []).filter((file) => file !== name),
        );
      }
      return Promise.resolve({ data: paths, error: null });
    },
  }),
};

vi.mock('@supabase/supabase-js', () => ({
  createClient: (_url: string, key: string) =>
    key === 'service-key'
      ? {
          from: deleteBuilder,
          storage: storageBuilder,
          auth: {
            admin: {
              deleteUser: (id: string) => {
                calls.push('auth.users');
                return mockDeleteUser(id);
              },
            },
          },
        }
      : { auth: { getUser: mockGetUser }, from: deleteBuilder },
}));

import { POST } from './route';
import { enforceRateLimit } from '@/lib/rate-limit';

const request = () =>
  new Request('https://ugurhoca.com/api/user/delete-account', {
    method: 'POST',
    headers: { authorization: 'Bearer user-token' },
  });

describe('POST /api/user/delete-account', () => {
  beforeEach(() => {
    calls.length = 0;
    tableResults.clear();
    storedFiles.clear();
    removedFiles.length = 0;
    storageError = null;
    vi.clearAllMocks();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key');
    mockGetUser.mockResolvedValue({
      data: { user: { id: 'user-1' } },
      error: null,
    });
    mockDeleteUser.mockResolvedValue({ error: null });
  });

  it('bağımlı tabloları, sonra profili, en son auth hesabını siler', async () => {
    const res = await POST(request());

    expect(res.status).toBe(200);
    expect(calls.at(-2)).toBe('profiles');
    expect(calls.at(-1)).toBe('auth.users');
    expect(calls.indexOf('profiles')).toBe(calls.length - 2);
    expect(calls).toEqual(
      expect.arrayContaining(['user_mistakes', 'student_group_members']),
    );
  });

  it('hesap silinince adı veya mesajı geride kalacak satırları da siler', async () => {
    await POST(request());

    expect(calls).toEqual(
      expect.arrayContaining([
        'shared_documents',
        'assignments',
        'comments',
        'archived_game_scores',
        'live_lesson_participants',
        'live_lesson_events',
        'live_lesson_chat_messages',
      ]),
    );
    // Biri kendi bildirimleri, diğeri öğretmenin gelen kutusundaki kopyalar.
    expect(calls.filter((table) => table === 'notifications')).toHaveLength(2);
  });

  it('kullanıcının dosyalarını bütün kovalardan siler', async () => {
    storedFiles.set('avatars/user-1', ['profile-avatar.jpg']);
    storedFiles.set('submissions/user-1', ['odev-1.webp', 'odev-2.pdf']);
    storedFiles.set('support-attachments/user-1', ['ses.webm']);
    storedFiles.set('submissions/user-2', ['baskasi.pdf']);

    const res = await POST(request());

    expect(res.status).toBe(200);
    expect(removedFiles.sort()).toEqual([
      'avatars/user-1/profile-avatar.jpg',
      'submissions/annotations/sub-1_1.png',
      'submissions/user-1/odev-1.webp',
      'submissions/user-1/odev-2.pdf',
      'support-attachments/user-1/ses.webm',
    ]);
  });

  it('dosyalar silinemezse hiçbir tabloya ve hesaba dokunmaz', async () => {
    storageError = { message: 'storage down' };

    const res = await POST(request());

    expect(res.status).toBe(500);
    expect(calls).toEqual([]);
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it('bağımlı bir tablo başarısız olursa profil ve auth hesabı silinmez', async () => {
    tableResults.set('user_mistakes', {
      error: { message: "Could not find the table 'public.user_mistakes'" },
    });

    const res = await POST(request());

    expect(res.status).toBe(500);
    expect(calls).not.toContain('profiles');
    expect(calls).not.toContain('auth.users');
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it('profil silinemezse auth hesabı silinmez', async () => {
    tableResults.set('profiles', { error: { message: 'permission denied' } });

    const res = await POST(request());

    expect(res.status).toBe(500);
    expect(calls).toContain('profiles');
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it('token yoksa hiçbir şey silmeden 401 döner', async () => {
    const res = await POST(
      new Request('https://ugurhoca.com/api/user/delete-account', {
        method: 'POST',
      }),
    );

    expect(res.status).toBe(401);
    expect(calls).toEqual([]);
  });

  it('enforceRateLimit çağrısını failClosed: true opsiyonuyla yapar', async () => {
    await POST(request());

    expect(enforceRateLimit).toHaveBeenCalledWith(
      'user_delete_account',
      '127.0.0.1',
      expect.objectContaining({
        limit: 3,
        windowSeconds: 60,
        failClosed: true,
      }),
    );
  });

  it('SUPABASE_SERVICE_ROLE_KEY yoksa hiçbir şey silmeden 503 döner', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

    const res = await POST(request());

    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body).toEqual({
      error: 'Hesap silme servisi şu anda yapılandırılmamış.',
    });
    expect(calls).toEqual([]);
  });
});
