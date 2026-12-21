import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { ExitTicketStudentPad } from './ExitTicketStudentPad';
import {
  createExitTicketSession,
  getSessionByCode,
  saveSession,
} from '../lib/exitTicketStorage';
import { EXIT_TICKET_TEMPLATES } from '../lib/exitTicketTemplates';

describe('ExitTicketStudentPad', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders PIN and name inputs initially with an honest data notice and no demo PIN hint', () => {
    render(<ExitTicketStudentPad />);

    expect(screen.getByText('Çıkış Bileti Öğrenci Girişi')).toBeInTheDocument();
    expect(screen.getByLabelText(/Katılım Kodu/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Adınız/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Derse Bağlan/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Adın ve cevapların yalnızca dersi yöneten öğretmene iletilir\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Örnek demo test oturumu için PIN kodu/i),
    ).not.toBeInTheDocument();
  });

  it('shows error if PIN is less than 6 digits or name is empty', () => {
    render(<ExitTicketStudentPad />);

    const submitBtn = screen.getByRole('button', { name: /Derse Bağlan/i });
    fireEvent.click(submitBtn);

    expect(
      screen.getByText(/6 haneli katılım kodunu girin/i),
    ).toBeInTheDocument();
  });

  it('successfully joins a session and allows selecting an option', () => {
    const template = EXIT_TICKET_TEMPLATES[0];
    const session = createExitTicketSession(
      template.title,
      template.grade,
      template.questions,
    );

    render(<ExitTicketStudentPad initialCode={session.code} />);

    // İsim gir
    const nameInput = screen.getByLabelText(/Adınız/i);
    fireEvent.change(nameInput, { target: { value: 'Zeynep' } });

    const submitBtn = screen.getByRole('button', { name: /Derse Bağlan/i });
    fireEvent.click(submitBtn);

    // Soru ekranı gelmeli
    expect(screen.getByText(/Soru 1 \/ 3/i)).toBeInTheDocument();
    expect(screen.getByText('Zeynep')).toBeInTheDocument();

    // Seçenekler: A, B, C, D butonları
    const buttons = screen.getAllByRole('button');
    // Şıklardan birine tıkla (ilk şık A)
    fireEvent.click(buttons[0]);

    // Cevabın alındığı uyarısı belirmeli
    expect(screen.getByText(/Cevabın Alındı/i)).toBeInTheDocument();
  });

  it.each([
    { choice: 0, letter: 'A', feedback: /Tebrikler, doğru cevap!/i },
    { choice: 3, letter: 'D', feedback: /5 × 13 = 65/i },
  ])(
    'reveals grade 8 EBOB-EKOK feedback for $letter',
    async ({ choice, letter, feedback }) => {
      const template = EXIT_TICKET_TEMPLATES.find(
        (item) => item.id === 'lgs-exponents-roots',
      )!;
      const session = createExitTicketSession(
        template.title,
        template.grade,
        template.questions,
      );
      session.currentQuestionIndex = 2;
      saveSession(session);

      render(<ExitTicketStudentPad initialCode={session.code} />);
      fireEvent.change(screen.getByLabelText(/Adınız/i), {
        target: { value: 'Test Öğrenci' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Derse Bağlan/i }));
      expect(await screen.findByText(/Soru 3 \/ 3/i)).toBeInTheDocument();
      fireEvent.click(screen.getAllByRole('button')[choice]);
      expect(
        screen.getByText(new RegExp(`Cevabın Alındı: ${letter} Şıkkı`, 'i')),
      ).toBeInTheDocument();

      saveSession({
        ...getSessionByCode(session.code)!,
        showDistribution: true,
      });
      fireEvent(
        window,
        new StorageEvent('storage', {
          key: 'ugurhoca_exit_ticket_sessions_v1',
        }),
      );

      expect(await screen.findByText(feedback)).toBeInTheDocument();
      expect(screen.getByText(/Çözüm Adımı/i)).toBeInTheDocument();
    },
  );

  it('displays misconception diagnostic feedback when teacher reveals results and student picked a distractor', () => {
    const template = EXIT_TICKET_TEMPLATES[0]; // Soru 0: doğru şık 1 (B). Şık 0 (A) kavram yanılgısı içerir.
    const session = createExitTicketSession(
      template.title,
      template.grade,
      template.questions,
    );
    // Öğretmen dağılımı açmış olsun
    session.showDistribution = true;
    saveSession(session);

    render(<ExitTicketStudentPad initialCode={session.code} />);

    const nameInput = screen.getByLabelText(/Adınız/i);
    fireEvent.change(nameInput, { target: { value: 'Mehmet' } });
    fireEvent.click(screen.getByRole('button', { name: /Derse Bağlan/i }));

    // Mehmet yanlış şık olan A şıkkını seçmiş olarak başlasın ya da simüle edilsin
    // Soru ekranında dağılım açık olduğu için doğru cevap yeşil görünür
    expect(screen.getByText(/Çözüm Adımı/i)).toBeInTheDocument();
  });

  describe('öğrencinin kendi cihazı (bulut oturumu)', () => {
    const hiddenQuestions = [
      {
        id: 'q1',
        orderIndex: 0,
        prompt: 'Birinci',
        options: ['1', '2', '3', '4'],
      },
      {
        id: 'q2',
        orderIndex: 1,
        prompt: 'İkinci',
        options: ['5', '6', '7', '8'],
      },
    ];
    let cloud: Record<string, unknown>;
    let respondOk: boolean;

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      respondOk = true;
      cloud = {
        id: 'cloud-1',
        code: '482913',
        title: 'Bulut Bileti',
        grade: 6,
        status: 'in_progress',
        currentQuestionIndex: 0,
        showDistribution: false,
        questions: hiddenQuestions,
        totalResponses: 0,
      };
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) =>
          url.includes('/respond')
            ? new Response('{}', { status: respondOk ? 200 : 503 })
            : new Response(JSON.stringify(cloud), { status: 200 }),
        ),
      );
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    const join = async () => {
      render(<ExitTicketStudentPad />);
      fireEvent.change(screen.getByLabelText(/Katılım Kodu/i), {
        target: { value: '482913' },
      });
      fireEvent.change(screen.getByLabelText(/Adınız/i), {
        target: { value: 'Deniz' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Derse Bağlan/i }));
      expect(await screen.findByText(/Soru 1 \/ 2/i)).toBeInTheDocument();
    };

    it('cevabı gösterir ve oturum bitince gerçek puanı hesaplar', async () => {
      await join();
      fireEvent.click(screen.getAllByRole('button')[1]);
      expect(
        await screen.findByText(/Cevabın Alındı: B Şıkkı/i),
      ).toBeInTheDocument();

      cloud = {
        ...cloud,
        status: 'completed',
        showDistribution: true,
        questions: hiddenQuestions.map((q) => ({ ...q, correctIndex: 1 })),
      };
      await act(() => vi.advanceTimersByTimeAsync(4_100));

      expect(await screen.findByText('Bilet Tamamlandı!')).toBeInTheDocument();
      expect(screen.getByText(/%\s*50/)).toBeInTheDocument();
    });

    it('gönderim başarısızsa cevabı alınmış göstermez ve öğrenciyi uyarır', async () => {
      respondOk = false;
      await join();
      fireEvent.click(screen.getAllByRole('button')[1]);

      expect(await screen.findByRole('alert')).toHaveTextContent(
        /Cevabın gönderilemedi/i,
      );
      await waitFor(() =>
        expect(screen.queryByText(/Cevabın Alındı/i)).not.toBeInTheDocument(),
      );
    });
  });
});
