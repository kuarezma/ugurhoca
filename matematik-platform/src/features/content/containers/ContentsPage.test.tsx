import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ContentsPage from './ContentsPage';
import { buildWorksheetTopicPlan } from '@/features/content/worksheet-topic-plan';
import {
  loadContentDocuments,
  loadWorksheetDocumentsByGrade,
  resolveContentUser,
  seedContentDocumentCache,
  updateDocumentMetric,
} from '@/features/content/queries';

const navigation = vi.hoisted(() => ({
  params: new URLSearchParams(),
  suspend: false,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/icerikler',
  useSearchParams: () => {
    if (navigation.suspend) throw new Promise(() => {});
    return navigation.params;
  },
}));
vi.mock('@/components/Toast', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock('@/components/ThemeToggle', () => ({ ThemeToggle: () => null }));
vi.mock('@/components/ThemeSelectorDropdown', () => ({
  ThemeSelectorDropdown: () => null,
}));
vi.mock('@/features/content/queries', () => ({
  resolveContentUser: vi.fn(),
  loadContentDocuments: vi.fn(),
  loadWorksheetDocumentsByGrade: vi.fn(),
  seedContentDocumentCache: vi.fn(),
  updateDocumentMetric: vi.fn(),
}));
vi.mock('@/features/analytics/trackActivity', () => ({
  trackStudentActivityEvent: vi.fn(),
}));
vi.mock('@/features/content/hooks/useCloudFavorites', () => ({
  useCloudFavorites: () => ({
    isFavorite: () => false,
    toggleFavorite: vi.fn(),
  }),
}));
vi.mock('@/features/content/hooks/useContentCompletion', () => ({
  useContentCompletion: () => ({
    isCompleted: () => false,
    toggleCompleted: vi.fn(),
  }),
}));

const openAllTypes = () => {
  navigation.params = new URLSearchParams('type=all');
  window.history.replaceState({}, '', '/icerikler?type=all');
};

describe('ContentsPage static feed and client filters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/icerikler');
    navigation.params = new URLSearchParams();
    navigation.suspend = false;
    vi.mocked(resolveContentUser).mockResolvedValue(null);
    vi.mocked(loadWorksheetDocumentsByGrade).mockResolvedValue([]);
    vi.mocked(loadContentDocuments).mockResolvedValue({
      count: 0,
      documents: [],
    });
  });

  it('applies a note topic q from the URL to the editable search and query', async () => {
    navigation.params = new URLSearchParams({
      type: 'ders-notlari',
      grade: '8',
      q: 'Kareköklü İfadeler',
    });
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    render(<ContentsPage />);
    await waitFor(() =>
      expect(screen.getByPlaceholderText('İçerik ara...')).toHaveValue(
        'Kareköklü İfadeler',
      ),
    );
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenCalledWith(
        1,
        5,
        8,
        'ders-notlari',
        expect.objectContaining({ searchTerm: 'Kareköklü İfadeler' }),
      ),
    );
  });

  it('uses topic metadata for worksheet q and keeps matching tests visible inside outcomes', async () => {
    navigation.params = new URLSearchParams({
      type: 'yaprak-test',
      grade: '8',
      q: 'Kareköklü İfadeler',
    });
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    vi.mocked(loadWorksheetDocumentsByGrade).mockResolvedValue([
      {
        id: 'root',
        title: 'Test - 1',
        type: 'yaprak-test',
        grade: [8],
        description:
          '__WS_META__{"outcome":"Kareköklü İfadeler","order":1}\nAlıştırmalar',
      },
      {
        id: 'other',
        title: 'Test - 2',
        type: 'yaprak-test',
        grade: [8],
        description: 'Üslü İfadeler',
      },
    ]);
    render(<ContentsPage />);
    const outcome = await screen.findByRole(
      'button',
      { name: /Kareköklü İfadeler/ },
      { timeout: 10000 },
    );
    expect(
      screen.queryByRole('button', { name: /Üslü İfadeler/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(outcome);
    expect(await screen.findByText('Test - 1')).toBeInTheDocument();
  });

  it('URL okuması askıya alınsa bile anonim içerikleri HTML içinde tutar', () => {
    navigation.suspend = true;
    const html = renderToString(
      <ContentsPage
        initialDocuments={[
          {
            id: 'doc-1',
            title: 'Anonim içerik',
            type: 'kitaplar',
            grade: [7],
          },
        ]}
        initialTotalCount={1}
      />,
    );
    expect(html).toContain('Anonim içerik');
    expect(html).toContain('Tüm sınıflar için içerikler');
  });

  it.each([
    [5, 'grade-5-math.webp'],
    [6, 'grade-6-math.webp'],
    [7, 'grade-7-math.webp'],
    [8, 'grade-8-lgs.webp'],
    ['all', 'hero-math-studio.webp'],
    ['Mezun', 'hero-math-studio.webp'],
  ] as const)(
    '%s sınıf filtresinin önizleme görselini sunucu HTML çıktısına ekler',
    (grade, filename) => {
      navigation.suspend = true;
      const html = renderToString(<ContentsPage initialGrade={grade} />);

      expect(html).toContain(filename);
    },
  );

  it('seçili yaprak test sınıfını sunucu HTML çıktısında korur', () => {
    navigation.suspend = true;
    const html = renderToString(
      <ContentsPage
        initialType="yaprak-test"
        initialGrade={5}
        initialSearchParams="type=yaprak-test&grade=5"
        initialWorksheetDocuments={[
          {
            id: 'seed',
            title: 'Sunucudan gelen yaprak test',
            type: 'yaprak-test',
            grade: [5],
          },
        ]}
        initialWorksheetLoadSucceeded
      />,
    );
    expect(html).toContain('Sunucudan gelen yaprak test');
    expect(html).toContain('5. Sınıf');
  });

  it('başarılı yaprak test sınıf seedini hidrasyonda tekrar istemez', async () => {
    navigation.params = new URLSearchParams('type=yaprak-test&grade=5');
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    render(
      <ContentsPage
        initialType="yaprak-test"
        initialGrade={5}
        initialSearchParams={navigation.params.toString()}
        initialWorksheetDocuments={[
          {
            id: 'seed',
            title: 'Hazır yaprak test',
            type: 'yaprak-test',
            grade: [5],
          },
        ]}
        initialWorksheetLoadSucceeded
      />,
    );
    expect(
      await screen.findByRole('heading', { name: 'Hazır yaprak test' }),
    ).toBeInTheDocument();
    await waitFor(() => expect(resolveContentUser).toHaveBeenCalledOnce());
    expect(loadWorksheetDocumentsByGrade).not.toHaveBeenCalled();
    expect(loadContentDocuments).not.toHaveBeenCalled();
  });

  it.each([
    [null, 'Tüm sınıflar için içerikler', 'all'],
    [
      { id: 'student', grade: 7, isAdmin: false },
      'Tüm sınıflar için içerikler',
      'all',
    ],
    [
      { id: 'admin', grade: 7, isAdmin: true },
      'Tüm sınıflar için içerikler',
      'all',
    ],
  ] as const)(
    '"Tüm Türler" adresi tüm kullanıcılara tüm içerikleri gösterir: %j',
    async (user, text, grade) => {
      openAllTypes();
      vi.mocked(resolveContentUser).mockResolvedValue(user as never);
      render(<ContentsPage />);
      expect(await screen.findByText(text)).toBeInTheDocument();
      await waitFor(() => expect(resolveContentUser).toHaveBeenCalledOnce());
      if (grade === 'all') expect(loadContentDocuments).not.toHaveBeenCalled();
      else
        expect(loadContentDocuments).toHaveBeenCalledWith(
          1,
          expect.any(Number),
          grade,
          'all',
          expect.any(Object),
        );
    },
  );

  it('açık URL sınıfı ve kategorisini öğrenci varsayılanıyla ezmez', async () => {
    window.history.replaceState({}, '', '/icerikler?grade=8&type=kitaplar');
    navigation.params = new URLSearchParams('grade=8&type=kitaplar');
    vi.mocked(resolveContentUser).mockResolvedValue({
      id: 'student',
      grade: 7,
      isAdmin: false,
    } as never);
    render(<ContentsPage />);
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenCalledWith(
        1,
        expect.any(Number),
        8,
        'kitaplar',
        expect.any(Object),
      ),
    );
    expect(
      screen.queryByText('7. sınıf için tüm içerikler'),
    ).not.toBeInTheDocument();
  });

  it.each([0, 1])(
    'aynı sınıf ve kategori için geçerli SSR seedini tekrar çekmez (count=%i)',
    async (count) => {
      window.history.replaceState({}, '', '/icerikler?type=kitaplar&grade=7');
      navigation.params = new URLSearchParams('type=kitaplar&grade=7');
      vi.mocked(resolveContentUser).mockResolvedValue({
        id: 'student',
        grade: 7,
        isAdmin: false,
      } as never);
      render(
        <ContentsPage
          initialGrade={7}
          initialType="kitaplar"
          initialTotalCount={count}
          initialDocuments={
            count
              ? [
                  {
                    id: 'seed',
                    title: 'SSR kitap',
                    grade: [7],
                    type: 'kitaplar',
                  },
                ]
              : []
          }
        />,
      );
      await act(async () => {
        await Promise.resolve();
      });
      expect(
        screen.getByText('7. sınıf için seçili kategorideki içerikler'),
      ).toBeInTheDocument();
      await waitFor(() => expect(resolveContentUser).toHaveBeenCalledOnce());
      expect(loadContentDocuments).not.toHaveBeenCalled();
    },
  );

  it('beğeniyi geri almak sayaç rotasına ikinci bir +1 göndermez', async () => {
    openAllTypes();
    vi.mocked(updateDocumentMetric).mockResolvedValue(undefined);
    render(
      <ContentsPage
        initialDocuments={[
          {
            id: 'doc-1',
            title: 'Beğenilen içerik',
            type: 'kitaplar',
            grade: [7],
            likes: 2,
          },
        ]}
        initialTotalCount={1}
      />,
    );

    const likeButton = await screen.findByTitle('Beğen');
    fireEvent.click(likeButton);
    await waitFor(() => expect(likeButton).toHaveTextContent('3'));
    fireEvent.click(likeButton);
    await waitFor(() => expect(likeButton).toHaveTextContent('2'));

    expect(updateDocumentMetric).toHaveBeenCalledTimes(1);
    expect(updateDocumentMetric).toHaveBeenCalledWith('doc-1', { likes: 3 });
  });

  it('SSR sorgusu başarısızsa boş seed kullanmadan içerikleri yeniden çeker', async () => {
    openAllTypes();
    vi.mocked(loadContentDocuments).mockResolvedValue({
      count: 1,
      documents: [
        {
          id: 'recovered',
          title: 'Yeniden yüklenen içerik',
          type: 'kitaplar',
          grade: [7],
        },
      ],
    });
    render(<ContentsPage initialLoadSucceeded={false} />);
    expect(
      await screen.findByText('Yeniden yüklenen içerik'),
    ).toBeInTheDocument();
    expect(seedContentDocumentCache).not.toHaveBeenCalled();
    expect(loadContentDocuments).toHaveBeenCalledWith(
      1,
      5,
      'all',
      'all',
      expect.any(Object),
    );
  });

  it('clears the grade when type and grade disappear together from the URL', async () => {
    navigation.params = new URLSearchParams('type=kitaplar&grade=8');
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    const { rerender } = render(<ContentsPage />);
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenCalledWith(
        1,
        expect.any(Number),
        8,
        'kitaplar',
        expect.any(Object),
      ),
    );
    navigation.params = new URLSearchParams();
    window.history.replaceState({}, '', '/icerikler');
    rerender(<ContentsPage />);
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: '5. Sınıf' }),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByText(/8\. sınıf için/)).not.toBeInTheDocument();
  });

  it('kaynak hatasında beklemeyi bitirir ve yeniden deneme sunar', async () => {
    openAllTypes();
    vi.mocked(loadContentDocuments)
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValueOnce({
        count: 1,
        documents: [
          {
            id: 'retried',
            title: 'Tekrar yüklenen içerik',
            type: 'kitaplar',
            grade: [7],
          },
        ],
      });
    render(<ContentsPage initialLoadSucceeded={false} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'İçerikler yüklenemedi',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(
      await screen.findByText('Tekrar yüklenen içerik'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('tür sekmesi değiştiğinde gecikmeli useSearchParams eski türe geri döndürmez', async () => {
    openAllTypes();
    vi.mocked(resolveContentUser).mockResolvedValue({
      id: 'admin',
      grade: 8,
      isAdmin: true,
    } as never);
    render(
      <ContentsPage
        initialDocuments={[
          {
            id: 'doc-1',
            title: 'Genel kitap',
            type: 'kitaplar',
            grade: [7],
          },
        ]}
        initialTotalCount={1}
      />,
    );

    const worksheetTab = await screen.findByRole('button', {
      name: /Yaprak Testler/i,
    });
    fireEvent.click(worksheetTab);

    expect(
      await screen.findByRole('heading', { name: '5. Sınıf' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Genel kitap')).not.toBeInTheDocument();
    expect(window.location.search).toContain('type=yaprak-test');
  });

  it('önizleme modalı açılıp kapandığında ?id= parametresini temizler', async () => {
    openAllTypes();
    render(
      <ContentsPage
        initialDocuments={[
          {
            id: 'doc-preview-1',
            title: 'Önizleme Testi',
            type: 'kitaplar',
            grade: [7],
            file_url: 'https://example.com/test.pdf',
          },
        ]}
        initialTotalCount={1}
      />,
    );

    fireEvent.click(await screen.findByRole('button', { name: /Önizle/i }));
    expect(window.location.search).toContain('id=doc-preview-1');

    const closeBtn = await screen.findByRole('button', { name: 'Kapat' });
    fireEvent.click(closeBtn);
    await waitFor(() =>
      expect(window.location.search).not.toContain('id=doc-preview-1'),
    );
  });

  it('sınıf seçilince yaprak testleri konu bölümleriyle açar', async () => {
    vi.mocked(loadWorksheetDocumentsByGrade).mockResolvedValue([
      {
        id: 'topic-doc',
        title: '7. Sınıf Matematik - Yansıma Dönüşümü - Yaprak Test 01',
        type: 'yaprak-test',
        grade: [7],
        description:
          '__WS_META__{"order":1,"outcome":"MAT.7.3.1. Yansıma"}\nTest',
      },
    ]);
    render(
      <ContentsPage
        worksheetTopicPlan={buildWorksheetTopicPlan(
          new Date('2026-12-25T09:00:00Z'),
        )}
      />,
    );

    fireEvent.click(await screen.findByRole('button', { name: '7. Sınıf' }));

    expect(window.location.search).toBe('?type=yaprak-test&grade=7');
    expect(
      await screen.findByRole('heading', { name: 'Yansıma Dönüşümü' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Konu sırası' }),
    ).toBeInTheDocument();
  });

  it('türsüz sınıf bağlantısı konu görünümüyle açılır, "Tüm Türler" sınıfı korur', async () => {
    navigation.params = new URLSearchParams('grade=7');
    window.history.replaceState({}, '', '/icerikler?grade=7');
    const { rerender } = render(<ContentsPage />);
    await waitFor(() =>
      expect(loadWorksheetDocumentsByGrade).toHaveBeenCalledWith(7),
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Tüm Türler' }));
    expect(window.location.search).toBe('?grade=7&type=all');
    navigation.params = new URLSearchParams(window.location.search);
    rerender(<ContentsPage />);
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenLastCalledWith(
        1,
        5,
        7,
        'all',
        expect.any(Object),
      ),
    );
  });

  it('arama sürerken sınıf seçimi bütün türlerde kalır', async () => {
    openAllTypes();
    render(<ContentsPage />);
    fireEvent.change(await screen.findByPlaceholderText('İçerik ara...'), {
      target: { value: 'deneme' },
    });
    fireEvent.click(screen.getByRole('button', { name: '6. Sınıf' }));
    expect(window.location.search).toBe('?type=all&grade=6');
    expect(loadWorksheetDocumentsByGrade).not.toHaveBeenCalled();
  });

  it('kutudan silinen arama, sınıf seçilince adresten de kalkar', async () => {
    navigation.params = new URLSearchParams('q=deneme');
    window.history.replaceState({}, '', '/icerikler?q=deneme');
    render(<ContentsPage initialSearchParams="q=deneme" />);
    fireEvent.change(await screen.findByPlaceholderText('İçerik ara...'), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: '6. Sınıf' }));
    expect(window.location.search).toBe('?type=yaprak-test&grade=6');
  });

  it('konu sırası olmayan sınıfta düz liste ve sınıf adresi korunur', async () => {
    openAllTypes();
    render(<ContentsPage />);
    fireEvent.click(await screen.findByRole('button', { name: /Lise & YKS/ }));
    fireEvent.click(screen.getByRole('button', { name: '9. Sınıf' }));
    expect(window.location.search).toBe('?type=all&grade=9');

    fireEvent.click(screen.getByRole('button', { name: 'Tüm Sınıflar' }));
    expect(window.location.search).toBe('?type=all');
  });

  it('boş sonuçta "Tüm sınıflardaki içerikleri göster" URLdeki grade parametresini temizler', async () => {
    navigation.params = new URLSearchParams('type=kitaplar&grade=9');
    window.history.replaceState({}, '', '/icerikler?type=kitaplar&grade=9');
    vi.mocked(loadContentDocuments).mockResolvedValue({
      count: 0,
      documents: [],
    });

    render(
      <ContentsPage
        initialGrade={9}
        initialType="kitaplar"
        initialSearchParams="type=kitaplar&grade=9"
        initialDocuments={[]}
        initialTotalCount={0}
      />,
    );

    const resetBtn = await screen.findByRole('button', {
      name: 'Tüm sınıflardaki içerikleri göster',
    });
    fireEvent.click(resetBtn);

    expect(window.location.search).not.toContain('grade=');
    expect(window.location.search).toContain('type=kitaplar');
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenCalledWith(
        1,
        5,
        'all',
        'kitaplar',
        expect.any(Object),
      ),
    );
  });

  it('sınıf seçilmeden yaprak testte üstte sınıf sayısı içerik diye anılmaz ve lise sınıfları isteğe bağlı açılır', async () => {
    navigation.params = new URLSearchParams('type=yaprak-test');
    window.history.replaceState({}, '', '/icerikler?type=yaprak-test');
    render(
      <ContentsPage
        initialType="yaprak-test"
        initialSearchParams="type=yaprak-test"
      />,
    );

    const labels = await screen.findAllByText('4 sınıf düzeyi bulundu');
    expect(labels.length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/içerik bulundu/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '12. Sınıf' }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Lise & YKS sınıflarını göster/i }),
    );

    expect(
      await screen.findByRole('heading', { name: '12. Sınıf' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('9 sınıf düzeyi bulundu').length,
    ).toBeGreaterThanOrEqual(2);
  });

  it('genel listede sayfalanmış gerçek toplamı ve gösterileni gösterir', async () => {
    openAllTypes();
    const firstPageDocs = Array.from({ length: 5 }, (_, idx) => ({
      id: `doc-${idx + 1}`,
      title: `Genel İçerik ${idx + 1}`,
      type: 'kitaplar',
      grade: [8],
    }));

    render(
      <ContentsPage initialDocuments={firstPageDocs} initialTotalCount={23} />,
    );

    const summaryLabels = await screen.findAllByText(
      '23 içerik bulundu (5 gösteriliyor)',
    );
    expect(summaryLabels.length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText('5 içerik bulundu')).not.toBeInTheDocument();
  });

  it('8. sınıf yaprak testte "İfadeler" ve "ifadeler" aramalarında aynı sonucu verir', async () => {
    navigation.params = new URLSearchParams('type=yaprak-test&grade=8');
    window.history.replaceState({}, '', '/icerikler?type=yaprak-test&grade=8');
    const docs = [
      {
        id: 'ws-a',
        title: '8. Sınıf Matematik - Kareköklü İfadeler - Yaprak Test 01',
        type: 'yaprak-test',
        grade: [8],
        description:
          '__WS_META__{"outcome":"M.8.1.3.1. Kareköklü İfadeler","order":1}\nÖrnekler',
      },
      {
        id: 'ws-b',
        title: '8. Sınıf Matematik - Üslü ifadeler - Yaprak Test 01',
        type: 'yaprak-test',
        grade: [8],
        description:
          '__WS_META__{"outcome":"M.8.1.2.1. Üslü ifadeler","order":1}\nÖrnekler',
      },
    ];

    render(
      <ContentsPage
        initialType="yaprak-test"
        initialGrade={8}
        initialSearchParams="type=yaprak-test&grade=8"
        initialWorksheetDocuments={docs}
        initialWorksheetLoadSucceeded
      />,
    );

    const searchInput = await screen.findByPlaceholderText(
      'Test veya içerik ara...',
    );

    fireEvent.change(searchInput, { target: { value: 'İfadeler' } });
    expect(
      (await screen.findAllByText('2 içerik bulundu')).length,
    ).toBeGreaterThanOrEqual(2);

    fireEvent.change(searchInput, { target: { value: 'ifadeler' } });
    expect(
      (await screen.findAllByText('2 içerik bulundu')).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it('yaprak test sıfır sonuçta sınıfı koruyarak 1 tıkla konu ve q filtresini temizler', async () => {
    navigation.params = new URLSearchParams(
      'type=yaprak-test&grade=6&q=OlmayanKonu&outcome=EskiKazanim',
    );
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    const docs = [
      {
        id: 'ws-6-1',
        title: '6. Sınıf Kesirler Yaprak Test 1',
        type: 'yaprak-test',
        grade: [6],
        description:
          '__WS_META__{"outcome":"M.6.1.5.1. Kesirlerle İşlemler","order":1}\nAlıştırmalar',
      },
    ];
    vi.mocked(loadWorksheetDocumentsByGrade).mockResolvedValue(docs);

    render(<ContentsPage />);

    const clearBtn = await screen.findByRole('button', {
      name: 'Konu filtresini kaldır (6. sınıf içeriklerini gör)',
    });
    fireEvent.click(clearBtn);

    expect(
      await screen.findByText('6. Sınıf Kesirler Yaprak Test 1'),
    ).toBeInTheDocument();
    expect(window.location.search).toContain('type=yaprak-test');
    expect(window.location.search).toContain('grade=6');
    expect(window.location.search).not.toContain('q=');
    expect(window.location.search).not.toContain('outcome=');
  });

  it('normal içerik sıfır sonuçta sınıfı koruyarak 1 tıkla konu filtresini temizler', async () => {
    navigation.params = new URLSearchParams(
      'type=ders-notlari&grade=6&q=OlmayanKonu',
    );
    window.history.replaceState({}, '', `/icerikler?${navigation.params}`);
    vi.mocked(loadContentDocuments).mockResolvedValue({
      count: 0,
      documents: [],
    });

    render(<ContentsPage />);

    const clearBtn = await screen.findByRole('button', {
      name: 'Konu filtresini kaldır (6. sınıf içeriklerini gör)',
    });
    fireEvent.click(clearBtn);

    expect(window.location.search).toContain('type=ders-notlari');
    expect(window.location.search).toContain('grade=6');
    expect(window.location.search).not.toContain('q=');
    await waitFor(() =>
      expect(loadContentDocuments).toHaveBeenLastCalledWith(
        1,
        5,
        6,
        'ders-notlari',
        expect.objectContaining({ searchTerm: '' }),
      ),
    );
  });

  describe('sınıf seçilmeden açılan yaprak testler', () => {
    const openBare = async () => {
      render(<ContentsPage initialType="yaprak-test" />);
      return screen.findByRole('heading', { name: '7. Sınıf' });
    };
    const search = (value: string) =>
      fireEvent.change(screen.getByPlaceholderText('İçerik ara...'), {
        target: { value },
      });

    it('sınıf kartlarını gösterir ve bütün içerikleri yüklemez', async () => {
      await openBare();
      expect(
        screen.getByText('Sınıfını seç ya da bütün testlerde konu ara'),
      ).toBeInTheDocument();
      expect(loadContentDocuments).not.toHaveBeenCalled();
    });

    it('konu aramasını bütün sınıfların yaprak testlerinde yapar', async () => {
      vi.mocked(loadContentDocuments).mockResolvedValue({
        count: 1,
        documents: [
          {
            id: 'kesir-1',
            title: 'Kesirler - Yaprak Test 01',
            type: 'yaprak-test',
            grade: [5],
          },
        ],
      });
      await openBare();
      search('kesir');
      expect(
        await screen.findByRole('heading', {
          name: /Kesirler - Yaprak Test 01/,
        }),
      ).toBeInTheDocument();
      expect(loadContentDocuments).toHaveBeenLastCalledWith(
        1,
        5,
        'all',
        'yaprak-test',
        expect.objectContaining({ searchTerm: 'kesir' }),
      );

      search('');
      expect(
        await screen.findByRole('heading', { name: '7. Sınıf' }),
      ).toBeInTheDocument();
    });

    it('sınıf adı araması kartları süzer', async () => {
      await openBare();
      search('8. Sınıf');
      expect(
        screen.getByRole('heading', { name: '8. Sınıf' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: '7. Sınıf' }),
      ).not.toBeInTheDocument();
    });

    it('arama sonucundan sınıf seçilince aramayla o sınıfın testleri açılır', async () => {
      await openBare();
      search('kesir');
      fireEvent.click(await screen.findByRole('button', { name: '6. Sınıf' }));
      expect(window.location.search).toBe('?type=yaprak-test&grade=6');
      await waitFor(() =>
        expect(loadWorksheetDocumentsByGrade).toHaveBeenCalledWith(6),
      );
      expect(
        screen.getByPlaceholderText('Test veya içerik ara...'),
      ).toHaveValue('kesir');
    });

    it('sınıf adı aranıp karta basılınca arama temizlenir', async () => {
      await openBare();
      search('8. Sınıf');
      fireEvent.click(screen.getByRole('button', { name: '8. Sınıf' }));
      expect(
        screen.getByPlaceholderText('Test veya içerik ara...'),
      ).toHaveValue('');
    });

    it('silinen aramanın geç gelen hatası kartlarda görünmez', async () => {
      let failSearch: (error: Error) => void = () => undefined;
      vi.mocked(loadContentDocuments).mockImplementation(
        () =>
          new Promise((_resolve, reject) => {
            failSearch = reject;
          }),
      );
      await openBare();
      search('kesir');
      await waitFor(() => expect(loadContentDocuments).toHaveBeenCalled());
      search('');
      await act(async () => failSearch(new Error('Timeout')));
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('arama silinince kartlarda önceki arama hatası kalmaz', async () => {
      vi.mocked(loadContentDocuments).mockRejectedValue(new Error('Timeout'));
      await openBare();
      search('kesir');
      await screen.findByRole('alert');
      search('');
      await waitFor(() =>
        expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
      );
    });

    it('açıkça seçilen "Tüm Türler" sınıf seçilince korunur', async () => {
      await openBare();
      fireEvent.click(screen.getByRole('button', { name: 'Tüm Türler' }));
      fireEvent.click(await screen.findByRole('button', { name: '6. Sınıf' }));
      expect(window.location.search).toBe('?type=all&grade=6');
      expect(loadWorksheetDocumentsByGrade).not.toHaveBeenCalled();
    });

    it('"Tüm Türler" seçimi adrese yazılır ve bütün içerikler açık kalır', async () => {
      await openBare();
      fireEvent.click(screen.getByRole('button', { name: 'Tüm Türler' }));
      expect(window.location.search).toBe('?type=all');
      await waitFor(() =>
        expect(loadContentDocuments).toHaveBeenLastCalledWith(
          1,
          5,
          'all',
          'all',
          expect.any(Object),
        ),
      );
    });
  });

  it('düz listede "Tüm Sınıflar" seçilince bütün türler açık kalır', async () => {
    navigation.params = new URLSearchParams('grade=9');
    window.history.replaceState({}, '', '/icerikler?grade=9');
    render(<ContentsPage initialGrade={9} initialSearchParams="grade=9" />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Tüm Sınıflar' }),
    );
    expect(window.location.search).toBe('?type=all');
  });
});
