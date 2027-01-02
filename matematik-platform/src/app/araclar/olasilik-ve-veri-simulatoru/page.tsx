import type { Metadata } from 'next';
import { ProbabilityLabClient } from '@/features/tools/math-labs/probability-3d/ProbabilityLabClient';
import { createPageMetadata } from '@/lib/site-metadata';
import { buildHowToJsonLd, buildToolJsonLd } from '@/lib/schema-org';

export const metadata: Metadata = createPageMetadata({
  title: '3B Olasılık ve Veri Deney Simülatörü · 7–8. Sınıf',
  description:
    '7 ve 8. sınıf MEB olasılık kazanımları için 3B zar atışı ve renkli top torbası deney simülatörü: 1000 deneyle teorik ve deneysel olasılık yakınsaması.',
  path: '/araclar/olasilik-ve-veri-simulatoru',
});

const toolJsonLd = buildToolJsonLd({
  name: '3B Olasılık ve Veri Deney Simülatörü',
  description:
    '3B zar ve renkli top torbası deneyleriyle deneysel ve teorik olasılığı canlı karşılaştıran etkileşimli matematik laboratuvarı.',
  path: '/araclar/olasilik-ve-veri-simulatoru',
});

const howToJsonLd = buildHowToJsonLd({
  name: '3B Olasılık Simülatörü Nasıl Kullanılır?',
  description:
    '3B zar atarak veya torbadaki top sayılarını ayarlayarak deneysel ve teorik olasılığı gözlemleme adımları.',
  steps: [
    {
      name: '1. Deney Türünü Seçin',
      text: '3B Zar Atışı veya Renkli Top Torbası deneylerinden birini seçin.',
    },
    {
      name: '2. Çoklu Deney Çalıştırın',
      text: '+1, +10, +100 veya +1000 deney düğmeleriyle veriyi büyütün ve çubukların teorik çizgiye yaklaşmasını izleyin.',
    },
    {
      name: '3. LGS Olasılık Testini Çözün',
      text: 'LGS Olasılık Testi sekmesinde olma ve olmama olasılığı sorularıyla pratik yapın.',
    },
  ],
});

export default function OlasilikVeriSimulatoruPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <ProbabilityLabClient />
    </>
  );
}
