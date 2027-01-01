import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'KVKK aydınlatma metni',
  description:
    '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu sıfatıyla bilgilendirme.',
  path: '/kvkk',
});

const LEGAL_BASES = [
  {
    purpose:
      'Hesap oluşturma, giriş, eğitim içerikleri, testler, ödev takibi ve destek mesajlaşması',
    basis: 'KVKK md. 5/2-c',
    detail: 'Sözleşmenin kurulması ve ifası / Platform hizmetinin sunulması.',
  },
  {
    purpose:
      'Yaş/veli bilgilendirme beyanı kayıtları, KVKK başvuruları ve yasal saklama/güvenlik yükümlülükleri',
    basis: 'KVKK md. 5/2-ç',
    detail: 'Veri sorumlusunun hukuki yükümlülüğünü yerine getirmesi.',
  },
  {
    purpose:
      'Hız sınırlama, kaba kuvvet koruması, hata ayıklama ve platform güvenliği',
    basis: 'KVKK md. 5/2-f',
    detail:
      'İlgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati.',
  },
  {
    purpose: 'İsteğe bağlı performans ve hız ölçümü (Vercel Speed Insights)',
    basis: 'KVKK md. 5/1',
    detail:
      'Açık rıza — yalnızca çerez tercihinde kabul seçilirse etkinleşir. Reklam veya pazarlama amaçlı veri işleme yapılmaz.',
  },
] as const;

const PROVIDERS = [
  ['Supabase', 'veritabanı, kimlik doğrulama ve özel dosya depolama.'],
  ['Vercel', 'web uygulaması barındırma ve onaylı performans ölçümü.'],
  ['Upstash', 'Redis tabanlı hız sınırlama ve kötüye kullanım koruması.'],
  [
    'Google',
    'Google Drive üzerinden paylaşılan herkese açık ders dokümanlarının ve çalışma kâğıtlarının önizlenmesi.',
  ],
  [
    'Resend',
    'yöneticiye iletilen şifre sıfırlama talebi ve sistem bildirim e-postaları.',
  ],
  ['LiveKit Cloud', 'canlı ders ses ve görüntü aktarımı.'],
  ['Sentry', 'kişisel veriden arındırılmış hata izleme.'],
] as const;

const RETENTION_ROWS = [
  [
    'Hesap profili ve KVKK beyan kayıtları (consent_records)',
    'Hesap aktif olduğu sürece saklanır; hesap silindiğinde otomatik olarak silinir.',
  ],
  ['Şifre sıfırlama talepleri (password_reset_requests)', '90 gün'],
  [
    'Destek mesajları, destek ekleri (support-attachments) ve etkinlik kayıtları (student_activity_events)',
    '12 ay (365 gün)',
  ],
  ['Test sonuçları ve arşivlenmiş ödev kayıtları', 'Akademik yıl + 2 yıl'],
] as const;

const DATA_CATEGORIES = [
  [
    'Kimlik ve hesap:',
    'ad soyad, sınıf/seviye (5–12 veya Mezun), avatar seçimi, oyun rumuzu (game_aliases), teknik hesap tanımlayıcısı (@ugurhoca.local) ve tek yönlü şifre özeti.',
  ],
  [
    'Öğrenme ve etkinlik kayıtları:',
    'çözülen test sonuçları (quiz_results), arşivlenmiş ödev teslim kayıtları, çalışma oturumları ve hedefler, kişisel notlar, haftalık çalışma planı ve platform içi etkinlik kayıtları (student_activity_events).',
  ],
  [
    'Destek ve iletişim:',
    'öğretmenle birebir destek sohbeti mesajları ve eklenen görsel/ses dosyaları (support-attachments).',
  ],
  [
    'Onay/beyan ve şifre talebi kayıtları:',
    'kayıt veya ilk girişte verilen yaş/veli bilgilendirme beyanı kaydı (consent_records: beyan türü parental_ack veya adult_ack, metin sürümü ve zaman damgası) ile şifre sıfırlama talepleri (password_reset_requests).',
  ],
  [
    'Teknik ve güvenlik kayıtları:',
    'oturum çerezleri, hız sınırlama sayaçları için özetlenmiş IP/istek verileri, kişisel veri içermeyen günlük giriş/kayıt aşama sayaçları (auth_event_counts) ve çerez tercihinde kabul edilirse anonim performans ölçümleri.',
  ],
] as const;

const LEGAL_RIGHTS = [
  'Kişisel veri işlenip işlenmediğini öğrenme',
  'İşlenmişse bilgi talep etme ve amacına uygun kullanılıp kullanılmadığını öğrenme',
  'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme',
  'Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme',
  'KVKK 7. madde çerçevesinde silme veya yok etme talep etme',
  'Otomatik analiz sonucuna itiraz etme ve kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme',
] as const;

const codeCls = 'rounded bg-surface-2 px-1 py-0.5 text-xs text-primary';

export default function KvkkPage() {
  return (
    <>
      <SitePageNavigation />
      <main className="page-surface relative z-10 min-h-screen px-4 pb-16 pt-24 text-primary sm:pt-28 dark:bg-surface-0">
        <article className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-semibold uppercase tracking-wider text-tone-info-fg">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Yasal bilgi
            </div>
            <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">
              KVKK aydınlatma metni
            </h1>
            <p className="text-sm text-tertiary">
              Son güncelleme: {LEGAL_LAST_UPDATED_LABEL} · Metin sürümü:{' '}
              {LEGAL_TEXT_VERSION}
            </p>
          </header>

          <section className="space-y-6 text-sm leading-relaxed text-secondary sm:text-base">
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                1. Veri sorumlusu
              </h2>
              <p>
                6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca
                veri sorumlusu, tamamen ücretsiz bir matematik öğrenme ortamı
                olan Uğur Hoca Matematik platformunu (“Platform”) işleten{' '}
                <strong className="font-semibold text-primary">
                  {DATA_CONTROLLER_NAME}
                </strong>{' '}
                (Matematik Öğretmeni) olup kişisel verileriniz aşağıda açıklanan
                esaslar çerçevesinde işlenir. Veri sorumlusuna Platform içi
                destek sohbeti üzerinden veya doğrudan{' '}
                <a
                  href={`mailto:${DATA_CONTROLLER_EMAIL}`}
                  className="font-semibold text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  {DATA_CONTROLLER_EMAIL}
                </a>{' '}
                adresinden ulaşabilirsiniz.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                2. İşlenen kişisel veri kategorileri
              </h2>
              <p>
                Öğrencilerden gerçek bir <strong>e-posta adresi</strong> veya{' '}
                <strong>okul bilgisi</strong> toplanmaz ve saklanmaz. Kimlik
                doğrulama altyapısı için yalnızca ad ve soyaddan türetilen{' '}
                <code className={codeCls}>@ugurhoca.local</code> biçiminde
                teknik bir hesap tanımlayıcısı kullanılır.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                {DATA_CATEGORIES.map(([label, desc]) => (
                  <li key={label}>
                    <strong className="text-primary">{label}</strong> {desc}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                3. İşleme amaçları ve KVKK md. 5 hukuki sebepleri
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border-default bg-surface-1">
                <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-surface-2 text-primary">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        İşleme amacı
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Hukuki sebep
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Açıklama
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle text-secondary">
                    {LEGAL_BASES.map((row) => (
                      <tr key={row.basis}>
                        <td className="px-4 py-3 font-medium text-primary">
                          {row.purpose}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-primary">
                          {row.basis}
                        </td>
                        <td className="px-4 py-3">{row.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                4. Kişisel verilerin aktarılması ve alıcı grupları
              </h2>
              <p>
                Platformun kesintisiz ve güvenli çalışabilmesi için aşağıdaki
                teknik altyapı sağlayıcılarından hizmet alınır:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                {PROVIDERS.map(([name, desc]) => (
                  <li key={name}>
                    <strong className="text-primary">{name}:</strong> {desc}
                  </li>
                ))}
              </ul>
              <p>
                Yurt dışı altyapı sağlayıcılarına aktarımda yalnızca hizmet
                sunumu için gerekli asgari veri ve teknik/idari güvenlik
                önlemleri uygulanır; ticari veya reklam amaçlı paylaşım yoktur.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                5. Saklama süreleri ve imha
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border-default bg-surface-1">
                <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-surface-2 text-primary">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Veri grubu
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Saklama süresi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle text-secondary">
                    {RETENTION_ROWS.map(([group, period]) => (
                      <tr key={group}>
                        <td className="px-4 py-3 text-primary">{group}</td>
                        <td className="px-4 py-3">{period}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Süresi dolan kayıtlar otomatik temizlik mekanizmasıyla silinir.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                6. KVKK 11. madde kapsamında haklarınız
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                {LEGAL_RIGHTS.map((right) => (
                  <li key={right}>{right}</li>
                ))}
              </ul>
              <p>
                Haklarınızı kullanmak için Platform içi destek sohbeti üzerinden
                veya doğrudan{' '}
                <a
                  href={`mailto:${DATA_CONTROLLER_EMAIL}`}
                  className="font-semibold text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  {DATA_CONTROLLER_EMAIL}
                </a>{' '}
                adresine başvurabilirsiniz. KVKK md. 13 uyarınca başvurularınız
                en kısa sürede ve{' '}
                <strong className="text-primary">
                  en geç 30 (otuz) gün içinde
                </strong>{' '}
                ücretsiz olarak yanıtlanır. İlgili belgeler:{' '}
                <Link
                  href="/gizlilik"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Gizlilik politikası
                </Link>{' '}
                ve{' '}
                <Link
                  href="/cerez"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Çerez politikası
                </Link>
                .
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-tone-info-border bg-tone-info-bg p-5 text-sm text-tone-info-fg">
            Veri sorumlusu{' '}
            <strong className="font-semibold">{DATA_CONTROLLER_NAME}</strong>{' '}
            ile KVKK başvurularınız için Platform içi destek sohbeti üzerinden
            veya{' '}
            <a
              href={`mailto:${DATA_CONTROLLER_EMAIL}`}
              className="font-semibold underline underline-offset-4"
            >
              {DATA_CONTROLLER_EMAIL}
            </a>{' '}
            adresinden iletişime geçebilirsiniz. Başvurular en geç 30 (otuz) gün
            içinde ücretsiz olarak yanıtlanır.
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent-fg transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ana sayfaya dön
          </Link>
        </article>
      </main>
    </>
  );
}
