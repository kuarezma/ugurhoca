import { act, fireEvent, render, screen } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { clearPrivateFileUrlCache } from '@/lib/storage/private-files';
import { supabase } from '@/lib/supabase/client';
import type { AppUser, Submission } from '@/types';
import AssignmentsPage from './AssignmentsPage';

const { router } = vi.hoisted(() => ({ router: { push: vi.fn() } }));
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/odevler',
}));
vi.mock('next/dynamic', async () => {
  const { AssignmentSubmissionModal } =
    await import('../components/AssignmentSubmissionModal');
  return {
    default: vi
      .fn()
      .mockReturnValueOnce(AssignmentSubmissionModal)
      .mockReturnValueOnce(() => null)
      .mockReturnValue(
        ({ children }: { children?: unknown }) => children ?? null,
      ),
  };
});
vi.mock('@/components/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }),
}));
vi.mock('@/lib/auth-client', () => ({
  getClientSession: vi.fn().mockResolvedValue({
    user: { id: 'student', email: 'student@example.com' },
  }),
  requireClientSession: vi.fn().mockResolvedValue({
    user: { id: 'student', email: 'student@example.com' },
  }),
}));
vi.mock('@/lib/supabase/client', () => ({
  supabase: { from: vi.fn(), storage: { from: vi.fn() } },
}));

const user: AppUser = {
  id: 'student',
  name: 'Öğrenci',
  email: 'student@example.com',
  grade: 8,
};
let rows: Submission[];
let payloads: Record<string, unknown>[];
let migrated: boolean;
let insertError: { code: string; message: string } | null;
let lookupError: { message: string } | null;
let profileData: Record<string, unknown>;
let assignmentScopeCalls: Array<{ method: string; args: unknown[] }>;
const storage = {
  createSignedUploadUrl: vi.fn(),
  createSignedUrl: vi.fn(),
  remove: vi.fn(),
  upload: vi.fn(),
};
let xhrFailStatus: number | null;
let xhrHangUntilAbort: boolean;
let lastUploadedFile: File | null;
let onXhrSendHook: ((path: string) => void) | null;
const originalXhr = globalThis.XMLHttpRequest;

beforeEach(() => {
  vi.clearAllMocks();
  clearPrivateFileUrlCache();
  vi.useFakeTimers({
    toFake: [
      'Date',
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
    ],
  });
  vi.setSystemTime(new Date('2026-10-04T12:00:00Z'));
  rows = [];
  payloads = [];
  migrated = false;
  insertError = null;
  lookupError = null;
  xhrFailStatus = null;
  xhrHangUntilAbort = false;
  lastUploadedFile = null;
  onXhrSendHook = null;
  profileData = user as unknown as Record<string, unknown>;
  assignmentScopeCalls = [];
  storage.upload.mockResolvedValue({ error: null });
  storage.remove.mockResolvedValue({ error: null });
  storage.createSignedUploadUrl.mockImplementation(async (path: string) => ({
    data: {
      path,
      signedUrl: `https://demo.supabase.co/storage/v1/object/upload/sign/submissions/${path}?token=up`,
      token: 'up',
    },
    error: null,
  }));
  storage.createSignedUrl.mockImplementation(async (path: string) => ({
    data: {
      signedUrl: `https://demo.supabase.co/storage/v1/object/sign/submissions/${path}?token=read`,
    },
    error: null,
  }));

  class MockXMLHttpRequest {
    status = 200;
    statusText = 'OK';
    responseText = '{}';
    private targetUrl = '';
    upload: { onprogress: ((e: ProgressEvent) => void) | null } = {
      onprogress: null,
    };
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    ontimeout: (() => void) | null = null;
    onabort: (() => void) | null = null;
    timeout = 0;
    open = vi.fn((_method: string, url: string) => {
      this.targetUrl = url;
    });
    setRequestHeader = vi.fn();
    abort = vi.fn(() => {
      this.onabort?.();
    });
    send = vi.fn((body?: FormData) => {
      const formFile = body?.get('');
      if (formFile instanceof File) {
        lastUploadedFile = formFile;
      }
      const pathMatch = /\/submissions\/([^?]+)/.exec(this.targetUrl);
      const uploadedPath = pathMatch?.[1] ?? '';
      onXhrSendHook?.(uploadedPath);
      if (xhrHangUntilAbort) {
        this.upload.onprogress?.({
          lengthComputable: true,
          loaded: 30,
          total: 100,
        } as ProgressEvent);
        return;
      }
      if (xhrFailStatus !== null) {
        this.status = xhrFailStatus;
        this.statusText = 'Upload Failed';
        this.responseText = JSON.stringify({ message: 'Yükleme reddedildi' });
        this.onload?.();
        return;
      }
      this.upload.onprogress?.({
        lengthComputable: true,
        loaded: 50,
        total: 100,
      } as ProgressEvent);
      this.upload.onprogress?.({
        lengthComputable: true,
        loaded: 100,
        total: 100,
      } as ProgressEvent);
      this.onload?.();
    });
  }
  globalThis.XMLHttpRequest =
    MockXMLHttpRequest as unknown as typeof XMLHttpRequest;

  vi.mocked(supabase.storage.from).mockReturnValue(storage as never);
  vi.mocked(supabase.from).mockImplementation((table) => {
    if (table === 'profiles')
      return {
        select: () => ({
          eq: () => ({
            single: async () => ({ data: profileData, error: null }),
          }),
        }),
      } as never;
    const write = (values: Record<string, unknown>[]) => {
      const value = values[0];
      payloads.push(value);
      const existing = rows.find(
        (row) =>
          row.assignment_id === value.assignment_id &&
          row.student_id === value.student_id,
      );
      const error =
        insertError ??
        (!migrated && 'late' in value
          ? { code: '42703', message: 'late column is missing' }
          : migrated && existing
            ? { code: '23505', message: 'duplicate delivery' }
            : null);
      const data = error
        ? null
        : ({ id: `submission-${rows.length + 1}`, ...value } as Submission);
      if (data) rows.push(data);
      return { select: () => ({ single: async () => ({ data, error }) }) };
    };
    const filters: Record<string, string> = {};
    const reader = {
      eq: vi.fn((column: string, value: string) => {
        filters[column] = value;
        if (table === 'assignments') {
          assignmentScopeCalls.push({ method: 'eq', args: [column, value] });
        }
        return reader;
      }),
      or: vi.fn((clause: string) => {
        if (table === 'assignments') {
          assignmentScopeCalls.push({ method: 'or', args: [clause] });
        }
        return reader;
      }),
      order: vi.fn(() => Promise.resolve({ data: [], error: null })),
      limit: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({
        data:
          rows.find(
            (row) =>
              row.assignment_id === filters.assignment_id &&
              row.student_id === filters.student_id,
          ) ?? null,
        error: lookupError,
      })),
      then: (resolve: (value: { data: unknown[]; error: null }) => void) =>
        resolve({ data: [], error: null }),
    };
    return {
      insert: write,
      upsert: () => {
        throw new Error('upsert requires a UNIQUE constraint (42P10)');
      },
      select: () => reader,
    } as never;
  });
});
afterEach(() => {
  globalThis.XMLHttpRequest = originalXhr;
  vi.clearAllTimers();
  vi.useRealTimers();
});

async function openUpload(dueDate: string | null) {
  const view = render(
    <AssignmentsPage
      initialUser={user}
      isHydrated
      initialAssignments={[
        { id: 'assignment', title: 'Matematik ödevi', due_date: dueDate },
      ]}
    />,
    { wrapper: ToastProvider },
  );
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Ödev teslim et' }));
  const input = view.container.querySelector('input[type="file"]')!;
  const upload = async () => {
    await act(async () => {
      fireEvent.change(input, {
        target: {
          files: [
            new File(['pdf'], 'homework.pdf', { type: 'application/pdf' }),
          ],
        },
      });
    });
  };
  return { upload };
}

it('profile.grade null olduğunda sonsuz yüklemede kalmaz ve yalnızca student_id ile sorgular', async () => {
  profileData = {
    id: 'student',
    name: 'Sınıfsız Öğrenci',
    email: 'student@example.com',
    grade: null,
  };

  render(<AssignmentsPage isHydrated={false} />, { wrapper: ToastProvider });

  await act(async () => {});

  expect(document.querySelector('[aria-busy="true"]')).not.toBeInTheDocument();
  expect(screen.getByText('Henüz ödev yok')).toBeInTheDocument();
  expect(assignmentScopeCalls).toContainEqual({
    method: 'eq',
    args: ['student_id', 'student'],
  });
  expect(assignmentScopeCalls.some((call) => call.method === 'or')).toBe(false);
});

it.each([false, true])(
  'inserts without client late before/after migration and saves object path in file_url (migrated=%s)',
  async (schemaMigrated) => {
    migrated = schemaMigrated;
    const { upload } = await openUpload('2026-10-04T11:59:59Z');
    await upload();
    expect(rows).toHaveLength(1);
    expect(payloads[0]).not.toHaveProperty('late');
    expect(payloads[0].submitted_at).toBe('2026-10-04T12:00:00.000Z');
    expect(payloads[0].file_url).toMatch(
      /^student\/assignment_[\da-f-]+\.pdf$/,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(screen.getByText('Ödev başarıyla yüklendi.')).toBeInTheDocument();
  },
);

it.each([false, true])(
  'blocks a second delivery before uploading and preserves review (migrated=%s)',
  async (schemaMigrated) => {
    migrated = schemaMigrated;
    const { upload } = await openUpload(null);
    await upload();
    rows[0].status = 'reviewed';
    rows[0].grade = 90;
    await upload();
    expect(rows).toHaveLength(1);
    expect(payloads).toHaveLength(1);
    expect(storage.createSignedUploadUrl).toHaveBeenCalledTimes(1);
    expect(rows[0]).toMatchObject({ status: 'reviewed', grade: 90 });
    expect(
      screen.getByText('Bu ödevi zaten teslim ettin.'),
    ).toBeInTheDocument();
  },
);

it('finds an existing legacy delivery even with duplicate rows and skips all writes', async () => {
  rows = [1, 2].map(
    (id) =>
      ({
        id: `legacy-${id}`,
        assignment_id: 'assignment',
        student_id: user.id,
      }) as Submission,
  );
  const { upload } = await openUpload(null);
  await upload();
  expect(payloads).toHaveLength(0);
  expect(storage.createSignedUploadUrl).not.toHaveBeenCalled();
  expect(screen.getByText('Bu ödevi zaten teslim ettin.')).toBeInTheDocument();
});

it('handles a concurrent 23505 as already submitted and removes only the losing upload', async () => {
  migrated = true;
  onXhrSendHook = () => {
    rows.push({
      id: 'winner',
      assignment_id: 'assignment',
      student_id: user.id,
      status: 'reviewed',
      grade: 90,
    } as Submission);
  };
  const { upload } = await openUpload(null);
  await upload();
  expect(rows).toHaveLength(1);
  expect(storage.remove).toHaveBeenCalledWith([
    storage.createSignedUploadUrl.mock.calls[0][0],
  ]);
  expect(storage.createSignedUploadUrl.mock.calls[0][0]).toMatch(
    /^student\/assignment_[\da-f-]+\.pdf$/,
  );
  expect(screen.getByText('Bu ödevi zaten teslim ettin.')).toBeInTheDocument();
  expect(
    screen.queryByText('Ödev başarıyla yüklendi.'),
  ).not.toBeInTheDocument();
});

it('does not upload when the preflight lookup fails', async () => {
  lookupError = { message: 'Teslim okunamadı' };
  const { upload } = await openUpload(null);
  await upload();
  expect(storage.createSignedUploadUrl).not.toHaveBeenCalled();
  expect(payloads).toHaveLength(0);
  expect(
    screen.getByText(/Ödev yüklenirken bir hata oluştu/),
  ).toBeInTheDocument();
});

it('reports an upload error without writing a DB record', async () => {
  xhrFailStatus = 500;
  const { upload } = await openUpload(null);
  await upload();
  expect(rows).toHaveLength(0);
  expect(payloads).toHaveLength(0);
  expect(
    screen.getByText(/Ödev yüklenirken bir hata oluştu/),
  ).toBeInTheDocument();
});

it('opens an existing submission using a signed URL instead of raw path or public URL', async () => {
  render(
    <AssignmentsPage
      initialUser={user}
      isHydrated
      initialAssignments={[
        { id: 'assignment', title: 'Matematik ödevi', due_date: null },
      ]}
      initialSubmissions={{
        assignment: {
          id: 'sub-1',
          assignment_id: 'assignment',
          student_id: user.id,
          file_url: 'student/assignment_existing.pdf',
          status: 'pending',
          submitted_at: '2026-10-04T11:00:00Z',
        },
      }}
    />,
    { wrapper: ToastProvider },
  );
  await act(async () => {});
  fireEvent.click(
    screen.getByRole('button', { name: 'Teslim detaylarını gör' }),
  );
  await act(async () => {
    await Promise.resolve();
  });

  expect(storage.createSignedUrl).toHaveBeenCalledWith(
    'student/assignment_existing.pdf',
    600,
  );
  const link = screen.getByRole('link', { name: /Dosyayı Görüntüle/i });
  expect(link).toHaveAttribute(
    'href',
    'https://demo.supabase.co/storage/v1/object/sign/submissions/student/assignment_existing.pdf?token=read',
  );
});

it('reports a non-duplicate insert error, cleans up uploaded file, and does not mask original error if cleanup fails', async () => {
  insertError = { code: '42501', message: 'İzin yok' };
  storage.remove.mockRejectedValueOnce(new Error('Temizlik ağı koptu'));
  const { upload } = await openUpload(null);
  await upload();
  expect(rows).toHaveLength(0);
  expect(storage.remove).toHaveBeenCalledWith([
    storage.createSignedUploadUrl.mock.calls[0][0],
  ]);
  expect(
    screen.getByText(/Ödev yüklenirken bir hata oluştu: İzin yok/),
  ).toBeInTheDocument();
  expect(
    screen.queryByText('Bu ödevi zaten teslim ettin.'),
  ).not.toBeInTheDocument();
});

it('cancels an in-flight upload via İptal button and resets state so next upload succeeds', async () => {
  xhrHangUntilAbort = true;
  const view = render(
    <AssignmentsPage
      initialUser={user}
      isHydrated
      initialAssignments={[
        { id: 'assignment', title: 'Matematik ödevi', due_date: null },
      ]}
    />,
    { wrapper: ToastProvider },
  );
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Ödev teslim et' }));
  const input = view.container.querySelector('input[type="file"]')!;

  await act(async () => {
    fireEvent.change(input, {
      target: {
        files: [new File(['pdf'], 'homework.pdf', { type: 'application/pdf' })],
      },
    });
    await Promise.resolve();
    await Promise.resolve();
  });

  const cancelBtn = screen.getByRole('button', { name: 'İptal' });
  expect(cancelBtn).toBeInTheDocument();

  await act(async () => {
    fireEvent.click(cancelBtn);
    await Promise.resolve();
    await Promise.resolve();
  });

  expect(screen.getByText('Yükleme iptal edildi.')).toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: 'İptal' }),
  ).not.toBeInTheDocument();

  // İptal sonrası uploadInFlight sıfırlandığı için yeni yükleme başarıyla tamamlanır
  xhrHangUntilAbort = false;
  await act(async () => {
    fireEvent.change(input, {
      target: {
        files: [
          new File(['pdf'], 'homework2.pdf', { type: 'application/pdf' }),
        ],
      },
    });
  });
  expect(rows).toHaveLength(1);
});

it('normalizes image/jpg submission file to image/jpeg before uploading', async () => {
  const view = render(
    <AssignmentsPage
      initialUser={user}
      isHydrated
      initialAssignments={[
        { id: 'assignment', title: 'Matematik ödevi', due_date: null },
      ]}
    />,
    { wrapper: ToastProvider },
  );
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Ödev teslim et' }));
  const input = view.container.querySelector('input[type="file"]')!;

  await act(async () => {
    fireEvent.change(input, {
      target: {
        files: [new File(['img'], 'cozum.jpg', { type: 'image/jpg' })],
      },
    });
  });

  expect(lastUploadedFile?.type).toBe('image/jpeg');
});

it('prevents simultaneous local upload callbacks before React updates', async () => {
  const { upload } = await openUpload(null);
  await Promise.all([upload(), upload()]);
  expect(storage.createSignedUploadUrl).toHaveBeenCalledTimes(1);
  expect(payloads).toHaveLength(1);
});
