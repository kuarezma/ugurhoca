import type { Metadata } from 'next';
import { Slope3DLabClient } from '@/features/tools/math-labs/slope-3d/Slope3DLabClient';
import { createPageMetadata } from '@/lib/site-metadata';
import { buildHowToJsonLd, buildToolJsonLd } from '@/lib/schema-org';

export const metadata: Metadata = createPageMetadata({
  title: '3B Eğim ve Doğrusal İlişkiler Laboratuvarı · y = mx + n',
  description:
    '8. sınıf LGS eğim ve doğrusal denklemler laboratuvarı: etkileşimli 3B rampa ve merdiven modeli, canlı y = mx + n grafiği ve LGS eğim testleri.',
  path: '/araclar/egim-ve-dogrusal-iliskiler',
});

const toolJsonLd = buildToolJsonLd({
  name: '3B Eğim ve Doğrusal İlişkiler Laboratuvarı',
  description:
    'Dikey/yatay uzunluk oranını 3B rampa, merdiven ve canlı koordinat grafiği üzerinde eşzamanlı gösteren 8. sınıf matematik aracı.',
  path: '/araclar/egim-ve-dogrusal-iliskiler',
});

const howToJsonLd = buildHowToJsonLd({
  name: '3B Eğim Laboratuvarı Nasıl Kullanılır?',
  description:
    '3B rampa yüksekliğini ve yatay uzunluğunu değiştirerek eğimi ve doğrusal denklemi inceleme adımları.',
  steps: [
    {
      name: '1. Dikey ve Yatay Uzunluğu Ayarlayın',
      text: 'Sürgülerle dikey (Δy) ve yatay (Δx) uzunluklarını değiştirerek rampanın dikliğini gözlemleyin.',
    },
    {
      name: '2. 3B Modeli ve Grafiği Karşılaştırın',
      text: '3B sahneyi sürükleyerek çevirin ve sağdaki y = mx + n grafiğindeki eğim dik üçgenini inceleyin.',
    },
    {
      name: '3. LGS Eğim Testini Çözün',
      text: 'LGS Eğim Testi sekmesinde gerçek yaşam rampaları ve doğrusal denklemlerle pratik yapın.',
    },
  ],
});

export default function EgimDogrusalIliskilerPage() {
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
      <Slope3DLabClient />
    </>
  );
}
