import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Cookie } from 'lucide-react';
import { CookiePreferenceResetButton } from '@/components/CookiePreferenceResetButton';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Çerez politikası',
  description:
    'Uğur Hoca Matematik platformunda kullanılan oturum, işlevsellik ve isteğe bağlı performans ölçümü hakkında şeffaf bilgilendirme.',
  path: '/cerez',
});

export default function CerezPage() {
  return (
    <>
      <SitePageNavigation />
      <main className="page-surface relative z-10 min-h-screen px-4 pb-16 pt-24 text-primary sm:pt-28 dark:bg-surface-0">
        <article className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-semibold uppercase tracking-wider text-tone-info-fg">
              <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
              Şeffaf Bilgilendirme
            </div>
            <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">
              Çerez politikası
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
              (Matematik Öğretmeni) tarafından işletilen tamamen ücretsiz bir
              eğitim platformudur. Öğrencilere hızlı, güvenli ve kesintisiz bir
              öğrenme deneyimi sunmak için yalnızca aşağıda açıklanan çerezler
              ve tarayıcı saklama alanları kullanılır.
            </p>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Çerez nedir?
              </h2>
              <p>
                Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınız
                aracılığıyla cihazınıza kaydedilen küçük metin dosyalarıdır.
                Benzer biçimde tarayıcı yerel saklama alanı (
                <code className="rounded bg-surface-2 px-1 py-0.5 text-xs text-primary">
                  localStorage
                </code>
                ), arayüz ve çerez tercihlerinizi cihazınızda hatırlamak için
                kullanılır.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Kullandığımız çerez ve saklama türleri
              </h2>

              <div className="space-y-3">
                <div className="rounded-2xl border border-border-default bg-surface-2/60 p-4">
                  <h3 className="font-display font-bold text-primary">
                    1. Zorunlu Oturum Çerezleri (
                    <code className="rounded bg-surface-3 px-1.5 py-0.5 text-xs text-primary">
                      ugurhoca_access_token
                    </code>{' '}
                    ve Supabase Auth oturum verileri)
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Hesabınızla güvenle oturum açmanızı ve oturumunuzu
                    sürdürmenizi sağlayan zorunlu belirteçlerdir. Bu çerezler
                    olmadan platforma güvenli giriş yapılamaz ve kapatılamazlar.
                  </p>
                </div>

                <div className="rounded-2xl border border-border-default bg-surface-2/60 p-4">
                  <h3 className="font-display font-bold text-primary">
                    2. UX Önbellek Çerezi (
                    <code className="rounded bg-surface-3 px-1.5 py-0.5 text-xs text-primary">
                      ugurhoca_auth_snapshot
                    </code>
                    )
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Sayfa geçişlerinde öğrencinin kullanıcı adını ve sınıfını
                    hızlıca arayüze yansıtarak gecikmesiz bir deneyim sunmak
                    için kullanılan hafif önbellek çerezidir. Güvenlik ve yetki
                    kararları her zaman sunucu tarafında doğrulanır.
                  </p>
                </div>

                <div className="rounded-2xl border border-border-default bg-surface-2/60 p-4">
                  <h3 className="font-display font-bold text-primary">
                    3. İşlevsel Tercih Kayıtları (
                    <code className="rounded bg-surface-3 px-1.5 py-0.5 text-xs text-primary">
                      localStorage
                    </code>
                    )
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Açık/koyu tema seçiminiz ve çerez bildirimi tercihiniz (
                    <code className="rounded bg-surface-3 px-1 py-0.5 text-xs text-primary">
                      ugurhoca:cookie-consent
                    </code>
                    : yalnızca zorunlu{' '}
                    <code className="rounded bg-surface-3 px-1 py-0.5 text-xs text-primary">
                      rejected
                    </code>{' '}
                    veya kabul{' '}
                    <code className="rounded bg-surface-3 px-1 py-0.5 text-xs text-primary">
                      accepted
                    </code>
                    ) tarayıcınızın yerel saklama alanında saklanır.
                  </p>
                </div>

                <div className="rounded-2xl border border-border-default bg-surface-2/60 p-4">
                  <h3 className="font-display font-bold text-primary">
                    4. İsteğe Bağlı Performans Ölçümü (Vercel Speed Insights)
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Yalnızca çerez bildiriminde kabul (
                    <code className="rounded bg-surface-3 px-1 py-0.5 text-xs text-primary">
                      accepted
                    </code>
                    ) vermeniz durumunda yüklenir. Kişisel veri içermez ve
                    yalnızca herkese açık sayfalarda (oturum, sınıf ve kimlik
                    doğrulama sayfaları hariç, sorgu parametreleri temizlenerek)
                    anonim sayfa hızı ve performans ölçümü yapar.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Reklam ve Üçüncü Taraf Takip Çerezleri
              </h2>
              <p>
                Platformumuzda hiçbir koşulda reklam veya üçüncü taraf takip
                çerezi kullanılmaz. Öğrenci verileri hiçbir reklam ağına, veri
                komisyoncusuna veya ticari şirkete aktarılmaz.
              </p>
            </div>

            <div
              id="cerez-tercihini-yonet"
              className="space-y-3 rounded-2xl border border-border-default bg-surface-1 p-5"
            >
              <h2 className="font-display text-xl font-bold text-primary">
                Çerez tercihini yönet
              </h2>
              <p className="text-sm text-secondary">
                Çerez tercihinizi dilediğiniz zaman değiştirebilirsiniz. İsteğe
                bağlı performans ölçümü yalnızca “Tümünü kabul et” seçildiğinde
                etkinleşir; “Sadece zorunlu” seçildiğinde veya bildirim
                kapatıldığında devre dışı kalır.
              </p>
              <p className="text-sm text-secondary">
                Ayrıca tarayıcınızın gizlilik ayarlarından kayıtlı çerezleri ve
                site verilerini (yerel saklama alanı dahil) silebilir ya da
                engelleyebilirsiniz. Zorunlu oturum çerezlerini engellemeniz
                durumunda platforma giriş yapamayabilirsiniz.
              </p>
              <CookiePreferenceResetButton />
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-primary">
                Gizlilik ve Haklarınız
              </h2>
              <p>
                Kişisel verilerinizin nasıl korunduğuna ilişkin daha fazla bilgi
                edinmek için{' '}
                <Link
                  href="/gizlilik"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Gizlilik politikası
                </Link>{' '}
                ve{' '}
                <Link
                  href="/kvkk"
                  className="text-accent-fg underline underline-offset-4 transition-colors hover:text-primary"
                >
                  KVKK aydınlatma metni
                </Link>{' '}
                sayfalarımızı inceleyebilirsiniz. KVKK md. 13 kapsamındaki
                başvurularınız en geç 30 (otuz) gün içinde ücretsiz olarak
                yanıtlanır.
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-tone-info-border bg-tone-info-bg p-5 text-sm text-tone-info-fg">
            Çerez uygulamalarımız hakkında sorularınız için Platform içi destek
            sohbetini veya doğrudan{' '}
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
