import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import ChatBubble from './ChatBubble';

const mockGetClientSession = vi.fn();
const mockSendSupportMessage = vi.fn();
const mockCleanupSupportAttachments = vi.fn().mockResolvedValue(undefined);
const mockUploadSupportFiles = vi.fn().mockResolvedValue([]);

vi.mock('@/lib/auth-client', () => ({
  getClientSession: () => mockGetClientSession(),
}));

vi.mock('@/lib/admin', () => ({
  isAdminEmail: (email?: string) => email === 'admin@ugurhoca.com',
}));

vi.mock('@/features/home/queries', () => ({
  cleanupSupportAttachments: (...args: unknown[]) =>
    mockCleanupSupportAttachments(...args),
  sendSupportMessage: (...args: unknown[]) => mockSendSupportMessage(...args),
  uploadSupportFiles: (...args: unknown[]) => mockUploadSupportFiles(...args),
  validateSupportImageFile: vi.fn(),
}));

vi.mock('@/lib/supabase/client', () => {
  const adminInboxRows = [
    {
      id: 'admin-msg-1',
      user_id: 'admin-id',
      type: 'message',
      title: 'Öğrenci Mesajı',
      message: JSON.stringify({
        sender_id: 'student-99',
        sender_name: 'Zeynep Kaya',
        text: 'Hocam 5. soruyu anlamadım',
      }),
      is_read: false,
      created_at: new Date().toISOString(),
    },
  ];
  const makeChannel = () => {
    const channel = {
      on: () => channel,
      subscribe: vi.fn(),
    };
    return channel;
  };
  return {
    supabase: {
      auth: {
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe: vi.fn() } },
        }),
        getSession: vi.fn().mockResolvedValue({
          data: { session: { access_token: 'fake-token' } },
        }),
      },
      channel: makeChannel,
      removeChannel: vi.fn(),
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              eq: vi.fn().mockResolvedValue({ data: [] }),
              order: () => ({
                limit: vi.fn().mockResolvedValue({
                  data: adminInboxRows,
                }),
              }),
            }),
          }),
        }),
      }),
    },
  };
});

vi.mock('@/features/home/hooks/useNavbarMessages', () => ({
  useNavbarMessages: () => ({
    appendMessage: vi.fn(),
    markAllAsRead: vi.fn(),
    messages: [
      {
        id: 'msg-1',
        title: "Uğur Hoca'dan Mesaj",
        message: 'Bugünkü ödevini tamamlamayı unutma!',
        type: 'admin-message',
        is_read: false,
        created_at: new Date().toISOString(),
      },
    ],
    refetch: vi.fn(),
    unreadCount: 1,
  }),
}));

const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;

describe('ChatBubble Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCleanupSupportAttachments.mockReset().mockResolvedValue(undefined);
    mockUploadSupportFiles.mockReset().mockResolvedValue([]);
    mockSendSupportMessage.mockReset();
    URL.createObjectURL = vi.fn(() => 'blob:mock-chat-preview');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectUrl;
    URL.revokeObjectURL = originalRevokeObjectUrl;
    vi.unstubAllGlobals();
  });

  it('giriş yapmış öğrenci için Uğur Hoca sohbet butonunu ve okunmamış rozetini gösterir', async () => {
    mockGetClientSession.mockResolvedValue({
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });

    render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    expect(triggerBtn).toBeInTheDocument();

    expect(screen.getByText('1')).toBeInTheDocument();

    fireEvent.click(triggerBtn);

    expect(await screen.findByText('Uğur Hoca')).toBeInTheDocument();
    expect(screen.getByText(/Çevrim içi/i)).toBeInTheDocument();
    expect(screen.getByText('√x')).toBeInTheDocument();
  });

  it('öğrenci mesaj yazıp gönderdiğinde sendSupportMessage servisini tetikler', async () => {
    mockGetClientSession.mockResolvedValue({
      access_token: 'fake-student-token',
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });
    mockSendSupportMessage.mockResolvedValue({
      id: 'sent-1',
      type: 'sent-message',
      created_at: new Date().toISOString(),
    });

    render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    fireEvent.click(triggerBtn);

    const textarea = await screen.findByPlaceholderText(
      /Uğur Hoca'ya mesaj yaz/i,
    );
    fireEvent.change(textarea, { target: { value: 'Merhaba hocam' } });

    const submitBtn = screen.getByRole('button', { name: 'Gönder' });
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockSendSupportMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          text: 'Merhaba hocam',
          sender_id: 'student-123',
        }),
        'fake-student-token',
      );
    });
  });

  it('admin girişi yapıldığında öğrenci sohbetleri panelini açar', async () => {
    mockGetClientSession.mockResolvedValue({
      user: {
        id: 'admin-1',
        email: 'admin@ugurhoca.com',
        user_metadata: { name: 'Uğur Hoca' },
      },
    });

    render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Öğrenci mesajları/i,
    });
    fireEvent.click(triggerBtn);

    expect(await screen.findByText('Öğrenci Sohbetleri')).toBeInTheDocument();
    expect(await screen.findByText('Zeynep Kaya')).toBeInTheDocument();
  });

  it('giriş yapmamış misafir kullanıcı tıkladığında giriş/kayıt yönlendirmesi sunar', async () => {
    mockGetClientSession.mockResolvedValue(null);

    render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    fireEvent.click(triggerBtn);

    expect(
      await screen.findByText(/Uğur Hoca ile Sohbet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Giriş Yap/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Ücretsiz Hesap Oluştur/i }),
    ).toBeInTheDocument();
  });

  it('open-teacher-chat-with-question eventi fırlatıldığında balonu açıp taslağı doldurur', async () => {
    mockGetClientSession.mockResolvedValue({
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });

    render(<ChatBubble />);

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('open-teacher-chat-with-question', {
          detail: {
            questionIndex: 2,
            questionText: '2^5 işleminin sonucu kaçtır?',
            quizTitle: 'Üslü İfadeler',
          },
        }),
      );
    });

    expect(await screen.findByText('Uğur Hoca')).toBeInTheDocument();
    const textarea = screen.getByPlaceholderText(
      /Uğur Hoca'ya mesaj yaz/i,
    ) as HTMLTextAreaElement;
    expect(textarea.value).toContain('Üslü İfadeler');
    expect(textarea.value).toContain('Soru #3');
  });

  it('sohbete PDF dosyası seçildiğinde reddedip hata mesajı gösterir', async () => {
    mockGetClientSession.mockResolvedValue({
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });

    const { container } = render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    fireEvent.click(triggerBtn);

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const pdfFile = new File(['%PDF-1.4'], 'odev.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    expect(
      await screen.findByText('Sadece JPG, PNG veya WebP görsel eklenebilir.'),
    ).toBeInTheDocument();
  });

  it('öğrenci gönderiminde HTTP 500 hatasında yüklenen eki siler, ek listesini sıfırlar, metni korur ve yeniden seçime izin verir', async () => {
    mockGetClientSession.mockResolvedValue({
      access_token: 'fake-student-token',
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });
    mockUploadSupportFiles.mockResolvedValueOnce([
      {
        kind: 'image',
        name: 'soru.png',
        path: 'student-123/11111111-1111-4111-8111-111111111111.png',
      },
    ]);
    mockSendSupportMessage
      .mockRejectedValueOnce(
        Object.assign(new Error('Sunucu hatası (500).'), { status: 500 }),
      )
      .mockResolvedValueOnce({
        id: 'sent-2',
        type: 'sent-message',
        created_at: new Date().toISOString(),
      });

    const { container } = render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    fireEvent.click(triggerBtn);

    const textarea = (await screen.findByPlaceholderText(
      /Uğur Hoca'ya mesaj yaz/i,
    )) as HTMLTextAreaElement;
    fireEvent.change(textarea, {
      target: { value: 'Bu soruya bakar mısınız?' },
    });

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const imgFile = new File(['png'], 'soru.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [imgFile] } });

    expect(
      await screen.findByRole('button', { name: 'Eki kaldır' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(mockCleanupSupportAttachments).toHaveBeenCalledWith([
        'student-123/11111111-1111-4111-8111-111111111111.png',
      ]);
    });

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Eki kaldır' }),
      ).not.toBeInTheDocument();
    });
    expect(textarea.value).toBe('Bu soruya bakar mısınız?');

    // Yeniden gönderimde silinmiş yola işaret edilmez.
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));
    await waitFor(() => {
      expect(mockSendSupportMessage).toHaveBeenCalledTimes(2);
    });
    expect(mockSendSupportMessage.mock.calls[1]?.[0]).toMatchObject({
      attachments: [],
      text: 'Bu soruya bakar mısınız?',
    });

    // Dosya yeniden seçilebilir.
    fireEvent.change(fileInput, { target: { files: [imgFile] } });
    expect(
      await screen.findByRole('button', { name: 'Eki kaldır' }),
    ).toBeInTheDocument();
  });

  it('öğrenci gönderiminde yanıt alınamadığında (ağ kopması) yüklenen eki SİLMEZ ve metni korur', async () => {
    mockGetClientSession.mockResolvedValue({
      access_token: 'fake-student-token',
      user: {
        id: 'student-123',
        email: 'ogrenci@ugurhoca.local',
        user_metadata: { name: 'Ahmet Yılmaz' },
      },
    });
    mockUploadSupportFiles.mockResolvedValueOnce([
      {
        kind: 'image',
        name: 'soru.png',
        path: 'student-123/22222222-2222-4222-8222-222222222222.png',
      },
    ]);
    mockSendSupportMessage.mockRejectedValueOnce(
      new TypeError('Failed to fetch'),
    );

    const { container } = render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Uğur Hoca'ya mesaj yaz/i,
    });
    fireEvent.click(triggerBtn);

    const textarea = (await screen.findByPlaceholderText(
      /Uğur Hoca'ya mesaj yaz/i,
    )) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'Ağ koptu metni' } });

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const imgFile = new File(['png'], 'soru.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [imgFile] } });

    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    expect(await screen.findByText('Failed to fetch')).toBeInTheDocument();
    expect(mockCleanupSupportAttachments).not.toHaveBeenCalled();
    expect(textarea.value).toBe('Ağ koptu metni');
    expect(
      screen.getByRole('button', { name: 'Eki kaldır' }),
    ).toBeInTheDocument();
  });

  it('admin sohbet gönderiminde HTTP 4xx hatasında eki silip sıfırlar, ağ hatasında ise silmez', async () => {
    mockGetClientSession.mockResolvedValue({
      access_token: 'fake-admin-token',
      user: {
        id: 'admin-1',
        email: 'admin@ugurhoca.com',
        user_metadata: { name: 'Uğur Hoca' },
      },
    });

    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).startsWith('/api/admin-conversation-thread')) {
        return {
          json: async () => ({ data: { messages: [] } }),
          ok: true,
          status: 200,
        };
      }
      if (
        fetchMock.mock.calls.filter((c) => c[0] === '/api/admin-message')
          .length === 1
      ) {
        return {
          json: async () => ({ error: 'Geçersiz istek' }),
          ok: false,
          status: 400,
        };
      }
      throw new TypeError('Network timeout');
    });
    vi.stubGlobal('fetch', fetchMock);

    mockUploadSupportFiles
      .mockResolvedValueOnce([
        {
          kind: 'image',
          name: 'cozum1.png',
          path: 'student-99/33333333-3333-4333-8333-333333333333.png',
        },
      ])
      .mockResolvedValueOnce([
        {
          kind: 'image',
          name: 'cozum2.png',
          path: 'student-99/44444444-4444-4444-8444-444444444444.png',
        },
      ]);

    const { container } = render(<ChatBubble />);

    const triggerBtn = await screen.findByRole('button', {
      name: /Öğrenci mesajları/i,
    });
    fireEvent.click(triggerBtn);

    const studentItem = await screen.findByText('Zeynep Kaya');
    fireEvent.click(studentItem);

    const textarea = (await screen.findByPlaceholderText(
      /Öğrenciye yanıt yaz/i,
    )) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'Çözüm notu' } });

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const imgFile = new File(['png'], 'cozum.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [imgFile] } });

    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(mockCleanupSupportAttachments).toHaveBeenCalledWith([
        'student-99/33333333-3333-4333-8333-333333333333.png',
      ]);
    });
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Eki kaldır' }),
      ).not.toBeInTheDocument();
    });
    expect(textarea.value).toBe('Çözüm notu');

    // İkinci denemede ağ hatası -> silinmemeli
    fireEvent.change(fileInput, { target: { files: [imgFile] } });
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    expect(await screen.findByText('Network timeout')).toBeInTheDocument();
    expect(mockCleanupSupportAttachments).toHaveBeenCalledTimes(1);
    expect(textarea.value).toBe('Çözüm notu');
  });
});
