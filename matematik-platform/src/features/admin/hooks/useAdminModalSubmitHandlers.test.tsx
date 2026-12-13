import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState, type FormEvent } from 'react';
import AdminMainModal from '@/features/admin/components/AdminMainModal';
import { useAdminModalSubmitHandlers } from './useAdminModalSubmitHandlers';
import type { AdminFormState, AdminUser } from '@/features/admin/types';

const {
  mockCleanupSupportAttachments,
  mockGetClientSession,
  mockShowToast,
  mockUploadSupportFiles,
} = vi.hoisted(() => ({
  mockCleanupSupportAttachments: vi.fn().mockResolvedValue(undefined),
  mockGetClientSession: vi.fn(),
  mockShowToast: vi.fn(),
  mockUploadSupportFiles: vi.fn(),
}));

vi.mock('@/components/Toast', () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

vi.mock('@/lib/auth-client', () => ({
  getClientSession: () => mockGetClientSession(),
}));

vi.mock('@/features/home/queries', () => ({
  cleanupSupportAttachments: (...args: unknown[]) =>
    mockCleanupSupportAttachments(...args),
  uploadSupportFiles: (...args: unknown[]) => mockUploadSupportFiles(...args),
}));

vi.mock('@/features/admin/queries', () => ({
  createAdminAnnouncement: vi.fn(),
  createAdminAssignment: vi.fn(),
  createAdminDocument: vi.fn(),
  createAdminQuiz: vi.fn(),
  createAdminQuizQuestion: vi.fn(),
  createAdminSharedDocument: vi.fn(),
  updateAdminAnnouncement: vi.fn(),
  updateAdminDocument: vi.fn(),
  updateAdminQuiz: vi.fn(),
  updateAdminUser: vi.fn(),
}));

const recipient: AdminUser = {
  email: 'ogrenci@example.invalid',
  grade: 7,
  id: 'student-42',
  name: 'Öğrenci A',
};

function createSubmitEvent(): FormEvent {
  return { preventDefault: vi.fn() } as unknown as FormEvent;
}

const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;

describe('useAdminModalSubmitHandlers — handleAdminMessageSubmit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetClientSession.mockResolvedValue({ access_token: 'test-token' });
    vi.stubGlobal('fetch', vi.fn());
    URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectUrl;
    URL.revokeObjectURL = originalRevokeObjectUrl;
    vi.unstubAllGlobals();
  });

  it('HTTP 4xx/5xx hatasında yüklenen görseli siler, yerel yol/önizlemeyi sıfırlar ve metni korur', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        json: async () => ({ error: 'Sunucu geçici hatası' }),
        ok: false,
        status: 500,
      })
      .mockResolvedValueOnce({
        json: async () => ({ ok: true }),
        ok: true,
        status: 200,
      });
    vi.stubGlobal('fetch', fetchMock);

    const resetModalState = vi.fn();
    const { result } = renderHook(() => {
      const [adminMsgImageUrl, setAdminMsgImageUrl] = useState(
        'student-42/11111111-1111-4111-8111-111111111111.png',
      );
      const [adminMsgImagePreview, setAdminMsgImagePreview] = useState<
        string | null
      >('blob:onceki-onizleme');
      const [adminMsgText] = useState('Soru çözümünü ekledim.');
      const [adminMsgTitle] = useState('Ödev Geri Bildirimi');
      const [isSubmitting, setIsSubmitting] = useState(false);
      const [success, setSuccess] = useState(false);

      const handlers = useAdminModalSubmitHandlers({
        adminMsgImageUrl,
        adminMsgRecipient: recipient,
        adminMsgText,
        adminMsgTitle,
        allUsers: [recipient],
        announcements: [],
        assignments: [],
        documents: [],
        editingAnnouncement: null,
        editingDoc: null,
        editingUser: null,
        formData: {} as AdminFormState,
        loadData: vi.fn().mockResolvedValue(undefined),
        modalType: 'adminMessage',
        quizQuestions: [],
        quizzes: [],
        resetModalState,
        selectedDoc: null,
        selectedQuiz: null,
        setAdminMsgImagePreview,
        setAdminMsgImageUrl,
        setAnnouncements: vi.fn(),
        setAssignments: vi.fn(),
        setDocuments: vi.fn(),
        setIsSubmitting,
        setQuizQuestions: vi.fn(),
        setQuizzes: vi.fn(),
        setSharedDocs: vi.fn(),
        setSuccess,
        sharedDocs: [],
        studentUsers: [recipient],
      });

      return {
        adminMsgImagePreview,
        adminMsgImageUrl,
        adminMsgText,
        adminMsgTitle,
        handlers,
        isSubmitting,
        success,
      };
    });

    await act(async () => {
      await result.current.handlers.handleAdminMessageSubmit(
        createSubmitEvent(),
      );
    });

    expect(mockCleanupSupportAttachments).toHaveBeenCalledTimes(1);
    expect(mockCleanupSupportAttachments).toHaveBeenCalledWith([
      'student-42/11111111-1111-4111-8111-111111111111.png',
    ]);
    expect(result.current.adminMsgImageUrl).toBe('');
    expect(result.current.adminMsgImagePreview).toBeNull();
    expect(result.current.adminMsgText).toBe('Soru çözümünü ekledim.');
    expect(result.current.adminMsgTitle).toBe('Ödev Geri Bildirimi');
    expect(result.current.isSubmitting).toBe(false);
    expect(resetModalState).not.toHaveBeenCalled();
    expect(mockShowToast).toHaveBeenCalledWith(
      'error',
      expect.stringContaining('Sunucu geçici hatası'),
    );

    // Yeniden gönderimde silinmiş yola işaret etmemelidir.
    await act(async () => {
      await result.current.handlers.handleAdminMessageSubmit(
        createSubmitEvent(),
      );
    });

    const secondCallBody = JSON.parse(
      (fetchMock.mock.calls[1]?.[1] as { body: string }).body,
    ) as { image_url: string | null; message: string };
    expect(secondCallBody.image_url).toBeNull();
    expect(secondCallBody.message).toBe('Soru çözümünü ekledim.');
  });

  it('yanıt alınamadığında (ağ kopması/zaman aşımı) yüklenen görseli SİLMEZ ve durumu korur', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => {
      const [adminMsgImageUrl, setAdminMsgImageUrl] = useState(
        'student-42/22222222-2222-4222-8222-222222222222.png',
      );
      const [adminMsgImagePreview, setAdminMsgImagePreview] = useState<
        string | null
      >('blob:ag-hatasi-onizleme');
      const [adminMsgText] = useState('Ağ kopsa da metin korunmalı');
      const [isSubmitting, setIsSubmitting] = useState(false);

      const handlers = useAdminModalSubmitHandlers({
        adminMsgImageUrl,
        adminMsgRecipient: recipient,
        adminMsgText,
        adminMsgTitle: 'Başlık',
        allUsers: [recipient],
        announcements: [],
        assignments: [],
        documents: [],
        editingAnnouncement: null,
        editingDoc: null,
        editingUser: null,
        formData: {} as AdminFormState,
        loadData: vi.fn().mockResolvedValue(undefined),
        modalType: 'adminMessage',
        quizQuestions: [],
        quizzes: [],
        resetModalState: vi.fn(),
        selectedDoc: null,
        selectedQuiz: null,
        setAdminMsgImagePreview,
        setAdminMsgImageUrl,
        setAnnouncements: vi.fn(),
        setAssignments: vi.fn(),
        setDocuments: vi.fn(),
        setIsSubmitting,
        setQuizQuestions: vi.fn(),
        setQuizzes: vi.fn(),
        setSharedDocs: vi.fn(),
        setSuccess: vi.fn(),
        sharedDocs: [],
        studentUsers: [recipient],
      });

      return {
        adminMsgImagePreview,
        adminMsgImageUrl,
        adminMsgText,
        handlers,
        isSubmitting,
      };
    });

    await act(async () => {
      await result.current.handlers.handleAdminMessageSubmit(
        createSubmitEvent(),
      );
    });

    expect(mockCleanupSupportAttachments).not.toHaveBeenCalled();
    expect(result.current.adminMsgImageUrl).toBe(
      'student-42/22222222-2222-4222-8222-222222222222.png',
    );
    expect(result.current.adminMsgImagePreview).toBe('blob:ag-hatasi-onizleme');
    expect(result.current.adminMsgText).toBe('Ağ kopsa da metin korunmalı');
    expect(result.current.isSubmitting).toBe(false);
  });

  it('gönderim hatası sonrası aynı görsel dosyası yeniden seçilip yüklenebilir', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: async () => ({ error: 'Kayıt hatası' }),
      ok: false,
      status: 500,
    });
    vi.stubGlobal('fetch', fetchMock);

    mockUploadSupportFiles
      .mockResolvedValueOnce([
        {
          kind: 'image',
          name: 'soru.png',
          path: 'student-42/33333333-3333-4333-8333-333333333333.png',
        },
      ])
      .mockResolvedValueOnce([
        {
          kind: 'image',
          name: 'soru.png',
          path: 'student-42/44444444-4444-4444-8444-444444444444.png',
        },
      ]);

    function TestModalHarness() {
      const [adminMsgImageUrl, setAdminMsgImageUrl] = useState('');
      const [adminMsgImagePreview, setAdminMsgImagePreview] = useState<
        string | null
      >(null);
      const [adminMsgText, setAdminMsgText] = useState('İlk mesaj');
      const [adminMsgTitle, setAdminMsgTitle] = useState('Başlık');
      const [isSubmitting, setIsSubmitting] = useState(false);
      const [success, setSuccess] = useState(false);
      const [formData, setFormData] = useState<AdminFormState>({});

      const { handleAdminMessageSubmit } = useAdminModalSubmitHandlers({
        adminMsgImageUrl,
        adminMsgRecipient: recipient,
        adminMsgText,
        adminMsgTitle,
        allUsers: [recipient],
        announcements: [],
        assignments: [],
        documents: [],
        editingAnnouncement: null,
        editingDoc: null,
        editingUser: null,
        formData,
        loadData: vi.fn().mockResolvedValue(undefined),
        modalType: 'adminMessage',
        quizQuestions: [],
        quizzes: [],
        resetModalState: vi.fn(),
        selectedDoc: null,
        selectedQuiz: null,
        setAdminMsgImagePreview,
        setAdminMsgImageUrl,
        setAnnouncements: vi.fn(),
        setAssignments: vi.fn(),
        setDocuments: vi.fn(),
        setIsSubmitting,
        setQuizQuestions: vi.fn(),
        setQuizzes: vi.fn(),
        setSharedDocs: vi.fn(),
        setSuccess,
        sharedDocs: [],
        studentUsers: [recipient],
      });

      return (
        <AdminMainModal
          adminMsgImagePreview={adminMsgImagePreview}
          adminMsgRecipient={recipient}
          adminMsgText={adminMsgText}
          adminMsgTitle={adminMsgTitle}
          documents={[]}
          editingDoc={null}
          editingUser={null}
          formData={formData}
          isSubmitting={isSubmitting}
          modalType="adminMessage"
          onAdminMessageSubmit={handleAdminMessageSubmit}
          onClose={vi.fn()}
          onEditDocumentSubmit={vi.fn()}
          onEditUserSubmit={vi.fn()}
          onGenericSubmit={vi.fn()}
          onSendDocSubmit={vi.fn()}
          selectedDoc={null}
          setAdminMsgImagePreview={setAdminMsgImagePreview}
          setAdminMsgImageUrl={setAdminMsgImageUrl}
          setAdminMsgText={setAdminMsgText}
          setAdminMsgTitle={setAdminMsgTitle}
          setFormData={setFormData}
          setIsSubmitting={setIsSubmitting}
          setSelectedDoc={vi.fn()}
          studentUsers={[recipient]}
          success={success}
        />
      );
    }

    const { container } = render(<TestModalHarness />);
    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(['png-bytes'], 'soru.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(() => {
      expect(screen.getByAltText('Önizleme')).toBeInTheDocument();
    });
    expect(fileInput.value).toBe('');

    fireEvent.click(screen.getByRole('button', { name: /Gönder/i }));

    await waitFor(() => {
      expect(mockCleanupSupportAttachments).toHaveBeenCalledWith([
        'student-42/33333333-3333-4333-8333-333333333333.png',
      ]);
    });
    await waitFor(() => {
      expect(screen.queryByAltText('Önizleme')).not.toBeInTheDocument();
    });
    expect(
      (
        screen.getByPlaceholderText(
          /Öğrenciye mesajınızı yazın/i,
        ) as HTMLTextAreaElement
      ).value,
    ).toBe('İlk mesaj');

    // Aynı dosya yeniden seçilebilmeli
    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(() => {
      expect(mockUploadSupportFiles).toHaveBeenCalledTimes(2);
      expect(screen.getByAltText('Önizleme')).toBeInTheDocument();
    });
  });
});
