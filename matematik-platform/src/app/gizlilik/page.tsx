import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Gizlilik politikası',
  description:
    'Uğur Hoca Matematik platformunda kişisel verilerin korunması ve gizlilik ilkeleri hakkında bilgilendirme.',
  path: '/gizlilik',
});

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

const DATA_CATEGORIES = [
  [
    'Kimlik ve hesap:',
    'ad soyad, sınıf/seviye (5–12 veya Mezun), avatar seçimi, oyun rumuzu (game_aliases), teknik hesap tanımlayıcısı (@ugurhoca.local) ve tek yönlü şifre özeti.',
  ],
  [
    'Öğrenme ve etkinlik kayıtları:',
    'çözülen test sonuçları (quiz_results), arşivlenmiş ödev teslim kayıtları, çalışma oturumları ve hedefler, notlar, haftalık çalışma planı ve platform içi etkinlik kayıtları (student_activity_events).',
  ],
  [
    'Destek ve iletişim:',
    'öğretmenle birebir destek sohbeti mesajları ve eklenen görsel/ses dosyaları (support-attachments).',
  ],
  [
    'Onay/beyan ve şifre talepleri:',
    'kayıt veya ilk girişte verilen yaş/veli bilgilendirme beyanı kaydı (consent_records: beyan türü parental_ack veya adult_ack, metin sürümü ve zaman damgası) ve şifre sıfırlama talepleri (password_reset_requests).',
  ],
  [
    'Teknik ve güvenlik kayıtları:',
    'oturum çerezleri, hız sınırlama sayaçları için özetlenmiş IP/istek verileri, kişisel veri içermeyen günlük giriş/kayıt aşama sayaçları (auth_event_counts) ve çerez tercihinde kabul edilirse anonim performans ölçümleri.',
  ],
] as const;

const RETENTION_ITEMS = [
  'Hesap profili ve KVKK beyan kayıtları (consent_records): hesap aktif olduğu sürece saklanır; hesap silindiğinde otomatik olarak silinir.',
  'Şifre sıfırlama talepleri (password_reset_requests): 90 gün.',
  'Destek mesajları, destek ekleri (support-attachments) ve etkinlik kayıtları (student_activity_events): 12 ay (365 gün).',
  'Test sonuçları ve arşivlenmiş ödev kayıtları: akademik yıl + 2 yıl.',
] as const;

const codeCls = 'rounded bg-surface-2 px-1 py-0.5 text-xs text-primary';

export default function GizlilikPage() {
  return (
    <>
      <SitePageNavigation />
      <main className="page-surface relative z-10 min-h-screen px-4 pb-16 pt-24 text-primary sm:pt-28 dark:bg-surface-0">
        <article className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-semibold uppercase tracking-wider text-tone-info-fg">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Gizliliğin bizim için önemli
            </div>
            <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">
              Gizlilik politikası
            </h1>
            <p className="text-sm text-tertiary">
              Son güncelleme: {LEGAL_LAST_UPDATED_LABEL} · Metin sürümü:{' '}
              {LEGAL_TEXT_VERSION}
            </p>
          </header>

          <section className="space-y-6 text-sm leading-relaxed text-secondary sm:text-base">
            <p>
              Uğur Hoca Matematik platformu (“Platform”),{' '}
              <strong className="font-semibold text-primary">
                {DATA_CONTROLLER_NAME}
              </strong>{' '}
              (Matematik Öğretmeni) tarafından işletilen ve öğrencilerin
              matematik çalışmalarını destekleyen tamamen ücretsiz bir eğitim
              uygulamasıdır. Reklam, pazarlama veya üçüncü taraf ticari veri
              kullanımı yoktur.
            </p>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Hangi verileri topluyoruz?
              </h2>
              <p>
                Öğrencilerden gerçek bir <strong>e-posta adresi</strong> veya{' '}
                <strong>okul bilgisi</strong> istenmez ve saklanmaz. Arka planda
                kimlik doğrulama amacıyla yalnızca ad ve soyaddan türetilen{' '}
                <code className={codeCls}>@ugurhoca.local</code> teknik hesap
                tanımlayıcısı kullanılır.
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
              <h2
                id="cerezler"
                className="font-display text-xl font-bold text-primary"
              >
                Çerez kullanımı ve performans ölçümü
              </h2>
              <p>
                Platform; giriş oturumunu sürdürmek için zorunlu oturum
                çerezleri, tema ve çerez tercihlerini saklamak için tarayıcı
                yerel saklama alanı (
                <code className={codeCls}>localStorage</code>) kullanır. İsteğe
                bağlı performans ölçümü (Vercel Speed Insights) yalnızca çerez
                bildiriminde kabul seçildiğinde ve yalnızca herkese açık
                sayfalarda etkinleşir. Reklam amaçlı üçüncü taraf çerez
                kullanılmaz. Ayrıntılar için{' '}
                <Link
                  href="/cerez"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Çerez politikası
                </Link>{' '}
                sayfasını inceleyebilirsiniz.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Verilerin paylaşıldığı altyapı sağlayıcıları
              </h2>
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
                Saklama süreleri
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                {RETENTION_ITEMS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p>
                Süresi dolan kayıtlar otomatik temizlik mekanizmasıyla silinir.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Güvenlik önlemleri ve öğrenci izolasyonu
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Tüm bağlantılarda zorunlu HTTPS şifrelemesi uygulanır.</li>
                <li>
                  Parolalar yalnızca tek yönlü özet fonksiyonlarıyla saklanır.
                </li>
                <li>
                  Satır bazlı erişim denetimi (RLS) ile her öğrenci yalnızca
                  kendi hesabına ait verilere erişebilir; mesajlar, ödevler,
                  test sonuçları, çalışma verileri ve haftalık plan başka
                  öğrencilerle paylaşılmaz.
                </li>
                <li>
                  Oyun liderlik tablosunda öğrencinin gerçek adı gösterilmez;
                  yalnızca seçilen rumuz yer alır.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Haklarınız ve başvuru
              </h2>
              <p>
                Verilerinize erişme, düzeltme, silme ve itiraz haklarınızı
                Platform içi destek sohbeti üzerinden veya doğrudan{' '}
                <a
                  href={`mailto:${DATA_CONTROLLER_EMAIL}`}
                  className="font-semibold text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  {DATA_CONTROLLER_EMAIL}
                </a>{' '}
                adresinden kullanabilirsiniz. KVKK md. 13 uyarınca başvurular en
                kısa sürede ve en geç 30 (otuz) gün içinde ücretsiz olarak
                yanıtlanır. Ayrıntılar için{' '}
                <Link
                  href="/kvkk"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  KVKK aydınlatma metni
                </Link>{' '}
                sayfasına bakabilirsiniz.
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-tone-warn-border bg-tone-warn-bg p-5 text-sm text-tone-warn-fg">
            Gizlilik uygulamalarımız hakkında sorularınız için Platform içi
            destek sohbetini veya{' '}
            <a
              href={`mailto:${DATA_CONTROLLER_EMAIL}`}
              className="font-semibold underline underline-offset-4"
            >
              {DATA_CONTROLLER_EMAIL}
            </a>{' '}
            adresini kullanabilirsiniz.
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
