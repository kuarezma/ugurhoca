import 'server-only';

import type {
  WorksheetGradeTopics,
  WorksheetTopicPlan,
  WorksheetTopicStatus,
} from '@/features/content/worksheet-topics';
import {
  resolvePeriod,
  toIstanbulIsoDate,
} from '@/features/home/server/weeklyCurriculum';
import curriculumRows from '@/features/home/server/weeklyCurriculumData.json';
import { formatDateLabel } from '@/features/home/server/weeklyPlan';
import { weeklyScenes } from '@/features/home/server/weeklyScenes';
import type { PlanGrade } from '@/features/home/weekly-plan-types';

type TopicDefinition = { id: string; title: string; codes: string[] };

const topic = (id: string, title: string, codes: string): TopicDefinition => ({
  id,
  title,
  codes: codes.split(' '),
});

/**
 * Yaprak test sayfasının konu bölümleri, işleniş sırasıyla.
 * Kod sırası worksheet-catalog.ts ile birebir aynıdır; testler bunu zorlar.
 */
export const WORKSHEET_TOPICS: Record<PlanGrade, readonly TopicDefinition[]> = {
  5: [
    topic(
      'geometrik-cizimler',
      'Temel Geometrik Çizimler ve İnşalar',
      'MAT.5.3.1 MAT.5.3.2',
    ),
    topic('aci-olcme', 'Açı Ölçme', 'MAT.5.3.3 MAT.5.3.4'),
    topic(
      'cokgenler-cember',
      'Çokgenler ve Çember',
      'MAT.5.3.5 MAT.5.3.6 MAT.5.3.7',
    ),
    topic('cok-basamakli-sayilar', 'Çok Basamaklı Sayılar', 'MAT.5.1.1'),
    topic(
      'dort-islem-problemleri',
      'Doğal Sayılarla Dört İşlem Problemleri',
      'MAT.5.1.2',
    ),
    topic(
      'dikdortgen-cevre-alan',
      'Dikdörtgenin Çevre Uzunluğu ve Alanı',
      'MAT.5.4.1 MAT.5.4.2 MAT.5.4.3 MAT.5.4.4',
    ),
    topic('kesir-gosterimleri', 'Kesirlerin Farklı Gösterimleri', 'MAT.5.1.3'),
    topic('kesir-karsilastirma', 'Kesirlerin Karşılaştırılması', 'MAT.5.1.4'),
    topic(
      'kategorik-veri',
      'Kategorik Veri Dağılımları',
      'MAT.5.5.1 MAT.5.5.2',
    ),
    topic(
      'islem-ozellikleri',
      'Değişme, Birleşme ve Dağılma Özellikleri',
      'MAT.5.2.1',
    ),
    topic('islem-onceligi', 'İşlem Önceliği', 'MAT.5.2.2'),
    topic('oruntuler', 'Örüntüler', 'MAT.5.2.3'),
    topic('algoritma', 'Aritmetik İşlemler ve Algoritma', 'MAT.5.2.4'),
    topic('olasilik', 'Olasılık', 'MAT.5.6.1 MAT.5.6.2'),
  ],
  6: [
    topic('carpanlar-katlar', 'Çarpanlar ve Katlar', 'MAT.6.1.1'),
    topic('bolunebilme', 'Bölünebilme Kriterleri', 'MAT.6.1.2'),
    topic(
      'asal-ortak-kat-bolen',
      'Asal Çarpanlar, Ortak Kat ve Ortak Bölen',
      'MAT.6.1.3 MAT.6.1.4',
    ),
    topic('deneysel-olasilik', 'Deneysel Olasılık', 'MAT.6.6.1'),
    topic('ondalik-cozumleme', 'Ondalık Gösterimleri Çözümleme', 'MAT.6.1.5'),
    topic('kesir-bolme', 'Kesir-Bölme İlişkisi', 'MAT.6.1.6'),
    topic(
      'kesir-problemleri',
      'Kesir, Ondalık ve Yüzde Problemleri',
      'MAT.6.1.7',
    ),
    topic('uzunluk-olcme', 'Uzunluk Ölçme', 'MAT.6.1.8'),
    topic(
      'kesikli-veri',
      'Kategorik ve Nicel (Kesikli) Veri',
      'MAT.6.5.1 MAT.6.5.2',
    ),
    topic('paralel-dogrular', 'Paralel Doğrular ve Kesen', 'MAT.6.3.1'),
    topic('ucgen-acilari', 'Üçgenin Açıları', 'MAT.6.3.2'),
    topic(
      'dortgenler',
      'Dörtgenlerin Kenar, Açı ve Köşegen Özellikleri',
      'MAT.6.3.3 MAT.6.3.4',
    ),
    topic('bilinmeyen-nicelikler', 'Bilinmeyen Nicelikler', 'MAT.6.2.1'),
    topic('oruntu', 'Örüntü', 'MAT.6.2.2'),
    topic('cebir-algoritma', 'Cebirsel İfadeler ve Algoritma', 'MAT.6.2.3'),
    topic(
      'alan-olcme',
      'Alan Ölçme: Paralelkenar ve Üçgen',
      'MAT.6.4.1 MAT.6.4.2 MAT.6.4.3',
    ),
    topic(
      'cember-uzunlugu',
      'Çemberin Uzunluğu',
      'MAT.6.4.4 MAT.6.4.5 MAT.6.4.6',
    ),
  ],
  7: [
    topic(
      'tam-sayilar',
      'Tam Sayılar',
      'MAT.7.1.1 M.7.1.1.1 M.7.1.1.2 M.7.1.1.3 M.7.1.1.4 M.7.1.1.5',
    ),
    topic(
      'rasyonel-sayilar',
      'Rasyonel Sayılar ve Farklı Temsilleri',
      'M.7.1.2.1 MAT.7.1.2 M.7.1.2.2 M.7.1.2.3',
    ),
    topic(
      'rasyonel-siralama',
      'Rasyonel Sayılarda Karşılaştırma ve Sıralama',
      'MAT.7.1.3 M.7.1.2.4',
    ),
    topic(
      'rasyonel-islemler',
      'Rasyonel Sayılarla İşlemler ve Problemler',
      'MAT.7.1.4 M.7.1.3.1 M.7.1.3.2 M.7.1.3.3 M.7.1.3.4 M.7.1.3.5',
    ),
    topic(
      'cisim-gorunumleri',
      'Cisimlerin Farklı Yönlerden Görünümleri',
      'MAT.7.4.1 M.7.3.4.1 M.7.3.4.2',
    ),
    topic(
      'dikdortgenler-prizmasi',
      'Dikdörtgenler Prizmasının Yüzey Alanı ve Hacmi',
      'MAT.7.4.2 MAT.7.4.3 MAT.7.4.4 MAT.7.4.5 MAT.7.4.6',
    ),
    topic(
      'surekli-veri',
      'Kategorik ve Nicel (Sürekli) Veri',
      'MAT.7.6.1 MAT.7.6.2 M.7.4.1.1 M.7.4.1.2 M.7.4.1.3 M.7.4.1.4',
    ),
    topic('yansima', 'Yansıma Dönüşümü', 'MAT.7.3.1 MAT.7.3.2'),
    topic('dogrular-acilar', 'Doğrular ve Açılar', 'M.7.3.1.1 M.7.3.1.2'),
    topic(
      'ucgen-yardimci-elemanlar',
      'Üçgende Kenarortay, Açıortay ve Yükseklik',
      'MAT.7.5.1 MAT.7.5.2',
    ),
    topic(
      'oran-oranti',
      'Oran ve Orantı',
      'MAT.7.1.5 M.7.1.4.1 M.7.1.4.2 MAT.7.1.6 M.7.1.4.3 M.7.1.4.4 M.7.1.4.5 M.7.1.4.6 MAT.7.1.7 M.7.1.4.7',
    ),
    topic('yuzdeler', 'Yüzdeler', 'M.7.1.5.1 M.7.1.5.2 M.7.1.5.3 M.7.1.5.4'),
    topic(
      'teorik-olasilik',
      'Teorik Olasılık',
      'MAT.7.7.1 MAT.7.7.2 MAT.7.7.3',
    ),
    topic(
      'cebirsel-ifadeler',
      'Cebirsel İfadelerle İşlemler',
      'MAT.7.2.1 M.7.2.1.1 M.7.2.1.2 M.7.2.1.3',
    ),
    topic(
      'denklemler',
      'Denklem ve Eşitsizlikler',
      'MAT.7.2.2 M.7.2.2.1 M.7.2.2.2 M.7.2.2.3 M.7.2.2.4',
    ),
    topic('ispat-algoritma', 'İspat ve Algoritma', 'MAT.7.2.3 MAT.7.2.4'),
    topic('cokgenler', 'Çokgenler', 'M.7.3.2.1 M.7.3.2.2 M.7.3.2.3'),
    topic(
      'cember-daire',
      'Çember ve Daire',
      'MAT.7.4.7 MAT.7.4.8 M.7.3.3.1 M.7.3.3.2 M.7.3.3.3',
    ),
    topic(
      'eskenar-dortgen-yamuk',
      'Eşkenar Dörtgen, Yamuk ve Alan Problemleri',
      'MAT.7.4.9 M.7.3.2.4 M.7.3.2.5 MAT.7.4.10',
    ),
  ],
  8: [
    topic(
      'carpanlar-katlar',
      'Çarpanlar ve Katlar',
      'M.8.1.1.1 M.8.1.1.2 M.8.1.1.3',
    ),
    topic(
      'uslu-ifadeler',
      'Üslü İfadeler',
      'M.8.1.2.1 M.8.1.2.2 M.8.1.2.3 M.8.1.2.4 M.8.1.2.5',
    ),
    topic(
      'karekoklu-ifadeler',
      'Kareköklü İfadeler',
      'M.8.1.3.1 M.8.1.3.2 M.8.1.3.3 M.8.1.3.4 M.8.1.3.5 M.8.1.3.6 M.8.1.3.7 M.8.1.3.8',
    ),
    topic('veri-analizi', 'Veri Analizi', 'M.8.4.1.1 M.8.4.1.2'),
    topic(
      'olasilik',
      'Basit Olayların Olma Olasılığı',
      'M.8.5.1.1 M.8.5.1.2 M.8.5.1.3 M.8.5.1.4 M.8.5.1.5',
    ),
    topic(
      'cebirsel-ifadeler',
      'Cebirsel İfadeler ve Özdeşlikler',
      'M.8.2.1.1 M.8.2.1.2 M.8.2.1.3 M.8.2.1.4',
    ),
    topic(
      'dogrusal-denklemler',
      'Doğrusal Denklemler',
      'M.8.2.2.1 M.8.2.2.2 M.8.2.2.3 M.8.2.2.4 M.8.2.2.5 M.8.2.2.6',
    ),
    topic('esitsizlikler', 'Eşitsizlikler', 'M.8.2.3.1 M.8.2.3.2 M.8.2.3.3'),
    topic(
      'ucgenler',
      'Üçgenler',
      'M.8.3.1.1 M.8.3.1.2 M.8.3.1.3 M.8.3.1.4 M.8.3.1.5',
    ),
    topic('eslik-benzerlik', 'Eşlik ve Benzerlik', 'M.8.3.3.1 M.8.3.3.2'),
    topic(
      'donusum-geometrisi',
      'Dönüşüm Geometrisi',
      'M.8.3.2.1 M.8.3.2.2 M.8.3.2.3',
    ),
    topic(
      'geometrik-cisimler',
      'Geometrik Cisimler',
      'M.8.3.4.1 M.8.3.4.2 M.8.3.4.3 M.8.3.4.4 M.8.3.4.5 M.8.3.4.6',
    ),
  ],
};

function buildGradeTopics(
  grade: PlanGrade,
  isoDate: string,
): WorksheetGradeTopics {
  const weeks = curriculumRows
    .filter((row) => row.grade === grade)
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  // İçinde bulunulan hafta; tatilde ve hafta sonunda sıradaki, yıl bittiyse sonuncu.
  const currentWeek =
    weeks.find((week) => isoDate <= week.weekEnd) ?? weeks[weeks.length - 1];
  const period = resolvePeriod(
    isoDate,
    currentWeek.weekStart,
    currentWeek.weekEnd,
  );
  const definitions = WORKSHEET_TOPICS[grade];
  const currentIndex =
    period === 'past'
      ? definitions.length
      : definitions.findIndex((item) =>
          item.codes.includes(currentWeek.outcomeCode),
        );

  const getStatus = (index: number): WorksheetTopicStatus => {
    if (index === currentIndex) return 'current';
    return index < currentIndex ? 'past' : 'upcoming';
  };

  return {
    period,
    currentWeekLabel: formatDateLabel(
      currentWeek.weekStart,
      currentWeek.weekEnd,
    ),
    topics: definitions.map((definition, index) => {
      const topicWeeks = weeks.filter((week) =>
        definition.codes.includes(week.outcomeCode),
      );
      const first = topicWeeks[0];
      const last = topicWeeks[topicWeeks.length - 1];
      return {
        ...definition,
        status: first ? getStatus(index) : null,
        dateLabel: first
          ? formatDateLabel(first.weekStart, last.weekEnd)
          : null,
        scene: first ? (weeklyScenes[grade][first.topic]?.scene ?? null) : null,
      };
    }),
  };
}

export function buildWorksheetTopicPlan(now: Date): WorksheetTopicPlan {
  const isoDate = toIstanbulIsoDate(now);
  return {
    5: buildGradeTopics(5, isoDate),
    6: buildGradeTopics(6, isoDate),
    7: buildGradeTopics(7, isoDate),
    8: buildGradeTopics(8, isoDate),
  };
}
