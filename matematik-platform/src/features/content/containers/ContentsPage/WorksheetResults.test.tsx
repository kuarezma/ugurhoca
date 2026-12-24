import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorksheetTopicPlan } from '@/features/content/worksheet-topics';
import type { ContentDocument } from '@/types';
import { WorksheetResults } from './WorksheetResults';

vi.mock('@/features/content/components/ContentCard', () => ({
  default: ({ content }: { content: ContentDocument }) => (
    <article>{content.title}</article>
  ),
}));

const plan: WorksheetTopicPlan = {
  8: {
    period: 'current',
    currentWeekLabel: '21–25 Ara',
    topics: [
      {
        id: 'veri',
        title: 'Veri Analizi',
        codes: ['M.8.4.1.1'],
        status: 'past',
        dateLabel: '30 Kas–18 Ara',
        scene: null,
      },
      {
        id: 'olasilik',
        title: 'Olasılık',
        codes: ['M.8.5.1.3'],
        status: 'current',
        dateLabel: '21 Ara–1 Oca',
        scene: null,
      },
    ],
  },
};

const worksheet = (title: string, outcome: string): ContentDocument => ({
  id: title,
  title,
  type: 'yaprak-test',
  grade: [8],
  description: `__WS_META__${JSON.stringify({ outcome, order: 1 })}\n`,
});
const veri = worksheet('Veri testi', 'M.8.4.1.1. Çizgi grafiği');
const olasilik = worksheet('Olasılık testi', 'M.8.5.1.3. Eşit şans');

function renderResults(
  props: Partial<ComponentProps<typeof WorksheetResults>> = {},
) {
  const documents = props.filteredWorksheetTests ?? [veri, olasilik];
  return render(
    <WorksheetResults
      worksheetOutcomeEntries={[]}
      setSelectedWorksheetOutcome={vi.fn()}
      updateWorksheetBrowserUrl={vi.fn()}
      selectedWorksheetGrade={8}
      selectedWorksheetOutcome={null}
      matchingWorksheetDocuments={documents}
      searchTerm=""
      filteredWorksheetTests={documents}
      viewMode="grid"
      isCompleted={(id) => id === veri.id}
      isFavorite={() => false}
      likedDocs={new Set()}
      handleDeleteDocument={vi.fn()}
      handleDownloadDocument={vi.fn()}
      handleOpenEdit={vi.fn()}
      handleOpenComments={vi.fn()}
      handleOpenPreview={vi.fn()}
      toggleCompleted={vi.fn()}
      toggleFavorite={vi.fn()}
      handleToggleLike={vi.fn()}
      worksheetSortBy="curriculum"
      user={null}
      worksheetGradeLabel="8. Sınıf"
      handleClearTopicFilter={vi.fn()}
      quickFilter="all"
      worksheetTopicPlan={plan}
      {...props}
    />,
  );
}

describe('WorksheetResults konu bölümleri', () => {
  afterEach(() => vi.restoreAllMocks());

  it('testleri konu bölümlerine ayırır ve bu haftanın konusunu işaretler', () => {
    renderResults();
    const past = screen.getByRole('region', { name: 'Veri Analizi' });
    const current = screen.getByRole('region', { name: 'Olasılık' });
    expect(within(past).getByText('Veri testi')).toBeInTheDocument();
    expect(within(past).getByText('1 çözüldü')).toBeInTheDocument();
    expect(within(past).getByText('İşlendi')).toBeInTheDocument();
    expect(within(current).getByText('Olasılık testi')).toBeInTheDocument();
    expect(within(current).getByText('Bu hafta')).toBeInTheDocument();
    expect(
      within(screen.getByRole('navigation', { name: 'Konu sırası' }))
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-current')),
    ).toEqual([null, 'step']);
  });

  it('düğme bu haftanın bölümüne götürür ve odağı başlığa taşır', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderResults();
    fireEvent.click(
      screen.getByRole('button', { name: 'Bu konunun 1 testine git' }),
    );
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getByRole('region', { name: 'Olasılık' }),
    );
    expect(screen.getByRole('heading', { name: 'Olasılık' })).toHaveFocus();
  });

  it('tatilde hiçbir yerde "Bu hafta" demez', () => {
    renderResults({
      worksheetTopicPlan: { 8: { ...plan[8]!, period: 'upcoming' } },
    });
    expect(screen.getByText('Sıradaki haftanın konusu')).toBeInTheDocument();
    expect(screen.queryByText(/Bu hafta/)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Olasılık.*Sıradaki hafta/ }),
    ).toBeInTheDocument();
  });

  it('bu haftanın testi yoksa bunu açıkça söyler', () => {
    renderResults({ filteredWorksheetTests: [veri] });
    expect(screen.getByRole('region', { name: 'Olasılık' })).toHaveTextContent(
      'Bu konunun testi henüz eklenmedi.',
    );
  });

  it('süzgeç açıkken özeti gizler, bölümleri korur', () => {
    renderResults({
      quickFilter: 'completed',
      filteredWorksheetTests: [veri],
    });
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Olasılık' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Veri Analizi' }),
    ).toBeInTheDocument();
  });

  it('tarih sırasında düz liste gösterir', () => {
    renderResults({ worksheetSortBy: 'newest' });
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.getByText('Olasılık testi')).toBeInTheDocument();
  });
});
