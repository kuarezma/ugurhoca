import { SafeLink } from '@/components/SafeLink';

export function HomeSupportLockedState({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border-default bg-surface-2 p-5 text-secondary sm:flex-row sm:items-center sm:justify-between">
      <p>
        {isAdmin
          ? 'Bu form öğrenciler için. Gelen mesajları yönetim panelinden yanıtlayabilirsin.'
          : 'Mesaj göndermek için giriş yapman gerekiyor.'}
      </p>
      <div className="flex shrink-0 flex-wrap gap-2">
        <SafeLink
          href={isAdmin ? '/admin' : '/giris'}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-action-primary-bg px-4 text-sm font-bold text-action-primary-fg hover:bg-action-primary-hover"
        >
          {isAdmin ? 'Yönetim paneli' : 'Giriş yap'}
        </SafeLink>
        {!isAdmin && (
          <SafeLink
            href="/kayit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border-default bg-surface-1 px-4 text-sm font-bold text-primary hover:bg-surface-3"
          >
            Ücretsiz Katıl
          </SafeLink>
        )}
      </div>
    </div>
  );
}
