import type { Metadata } from 'next';
import { TransformationLabClient } from '@/features/tools/math-labs/transformation/TransformationLabClient';
import { createPageMetadata } from '@/lib/site-metadata';
import { buildHowToJsonLd, buildToolJsonLd } from '@/lib/schema-org';

export const metadata: Metadata = createPageMetadata({
  title: 'Dönüşüm Geometrisi Laboratuvarı · Öteleme, Yansıma ve Dönme',
  description:
    '8. sınıf LGS kazanımlarına uygun etkileşimli koordinat düzlemi: öteleme, x/y eksenlerine göre yansıma ve orijin etrafında dönme canlandırmaları ile alıştırmalar.',
  path: '/araclar/donusum-geometrisi',
});

const toolJsonLd = buildToolJsonLd({
  name: 'Dönüşüm Geometrisi Laboratuvarı',
  description:
    'Koordinat düzleminde çokgenlerin öteleme, yansıma ve dönme hareketlerini adım adım canlandıran 8. sınıf matematik aracı.',
  path: '/araclar/donusum-geometrisi',
});

const howToJsonLd = buildHowToJsonLd({
  name: 'Dönüşüm Geometrisi Laboratuvarı Nasıl Kullanılır?',
  description:
    'Çokgen seçip öteleme, yansıma veya dönme hareketini canlı izleme ve LGS alıştırması çözme adımları.',
  steps: [
    {
      name: '1. Çokgen ve Dönüşüm Seçin',
      text: 'Dik üçgen, bayrak dörtgeni veya L-çokgenini seçip öteleme, x/y yansıması ya da dönme kuralını belirleyin.',
    },
    {
      name: '2. Hareketi Canlandırın',
      text: 'Canlandır düğmesi veya sürgü ile her köşenin koordinat düzlemindeki yeni yerini canlı izleyin.',
    },
    {
      name: '3. LGS Alıştırma Çözün',
      text: 'LGS Alıştırma sekmesinde sonsuz benzersiz dönüşüm sorusu çözerek koordinat kurallarını pekiştirin.',
    },
  ],
});

export default function DonusumGeometrisiPage() {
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
      <TransformationLabClient />
    </>
  );
}
