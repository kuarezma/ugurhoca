import type { Metadata } from 'next';
import { FractionsVolumeLabClient } from '@/features/tools/math-labs/fractions-volume/FractionsVolumeLabClient';
import { createPageMetadata } from '@/lib/site-metadata';
import { buildHowToJsonLd, buildToolJsonLd } from '@/lib/schema-org';

export const metadata: Metadata = createPageMetadata({
  title: 'Kesir, Alan ve 3B Birim Küp Hacim Masası · 5–6. Sınıf',
  description:
    '5 ve 6. sınıf öğrencileri için etkileşimli kesir şeritleri, daire dilimleri, payda eşitleme karşılaştırıcısı ve katmanlarına ayrılan 3B birim küp hacim laboratuvarı.',
  path: '/araclar/kesir-alan-hacim-masasi',
});

const toolJsonLd = buildToolJsonLd({
  name: 'Kesir, Alan ve 3B Birim Küp Hacim Masası',
  description:
    'Kesir karşılaştırma şeritleri ve 3B katmanlı birim küp hacim modeli sunan etkileşimli 5–6. sınıf matematik masası.',
  path: '/araclar/kesir-alan-hacim-masasi',
});

const howToJsonLd = buildHowToJsonLd({
  name: 'Kesir ve 3B Hacim Masası Nasıl Kullanılır?',
  description:
    'İki kesri görsel şeritlerle karşılaştırma ve 3B birim küplerle hacim hesaplama adımları.',
  steps: [
    {
      name: '1. Kesirleri Ayarlayın',
      text: 'Pay ve payda sürgüleriyle iki kesri oluşturun; ortak payda (EKOK) ve büyüklük ilişkisini anında görün.',
    },
    {
      name: '2. 3B Birim Küp Moduna Geçin',
      text: 'En, boy ve yükseklik değerlerini değiştirerek prizmayı oluşturan birim küp sayısını hesaplayın.',
    },
    {
      name: '3. Katmanları Ayırın',
      text: 'Katman ayırma sürgüsüyle her kattaki birim küp sayısının yükseklikle çarpımını görselleştirin.',
    },
  ],
});

export default function KesirAlanHacimMasasiPage() {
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
      <FractionsVolumeLabClient />
    </>
  );
}
