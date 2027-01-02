import type { Metadata } from 'next';
import { Geometry3DLabLoader } from '@/features/tools/geometry-3d/Geometry3DLabLoader';
import { createPageMetadata } from '@/lib/site-metadata';
import { buildHowToJsonLd, buildToolJsonLd } from '@/lib/schema-org';

export const metadata: Metadata = createPageMetadata({
  title: '3B Geometri Laboratuvarı · Küp Açınımı, Görünüm ve Kesitler',
  description:
    '5–8. sınıf MEB kazanımlarına uygun etkileşimli 3B küp açınımları, birim küplerin farklı yönlerden görünümleri, uzamsal tamamlama ve düzlem kesitleri laboratuvarı.',
  path: '/araclar/3b-geometri-laboratuvari',
});

const toolJsonLd = buildToolJsonLd({
  name: '3B Geometri Laboratuvarı',
  description:
    'Küp açınımlarını 3B katlama, eş küplerin önden/soldan/üstten görünümlerini çevirme ve düzlem kesitlerini canlı inceleme aracı.',
  path: '/araclar/3b-geometri-laboratuvari',
});

const howToJsonLd = buildHowToJsonLd({
  name: '3B Geometri Laboratuvarı Nasıl Kullanılır?',
  description:
    'Masa üzerindeki test kâğıdından soruyu açıp 3B katlama, görünüm inceleme ve akıllı tahtada anlatım adımları.',
  steps: [
    {
      name: '1. Sınıf Seviyesini Seçin',
      text: 'Üst çubuktan 5. Sınıf (Küp Açınımları), 7. Sınıf (Görünümler), 8. Sınıf & LGS veya İleri (BİLSEM/DYK) setini seçin.',
    },
    {
      name: '2. Soruyu Çözün ve 3B İzleyin',
      text: 'Herhangi bir soruya tıklayın, şıkkınızı seçin ve cismin kâğıttan kalkarak 3B katlanıp çözüldüğünü adım adım izleyin.',
    },
    {
      name: '3. Kendin Dene ve Tahta Modu',
      text: 'Kendin Dene sekmesinde sürgüyle açınımları kendiniz katlayın, Tahta Modu ile sınıfta tam ekran adım adım anlatın.',
    },
  ],
});

export default function Geometry3DLabRoute() {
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
      <Geometry3DLabLoader />
    </>
  );
}
