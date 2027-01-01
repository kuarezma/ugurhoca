'use client';

import { type FormEvent, useEffect, useId, useState } from 'react';
import { getClientSession } from '@/lib/auth-client';
import { newPasswordSchema } from '@/lib/validation/auth';
import type { GradeValue } from '@/types';

type ResetRequest = {
  id: string;
  student_id: string;
  created_at: string;
  student: { name: string; grade: GradeValue } | null;
};

type Diagnostics = {
  pendingResetRequests: ResetRequest[];
  authEventCounts: { day: string; stage: string; count: number }[];
};

const stageLabels = new Map([
  ['no_match', 'Girişte hesap bulunamadı'],
  ['login_no_match', 'Girişte hesap bulunamadı'],
  ['multi_match', 'Girişte birden fazla hesap eşleşti'],
  ['login_multi_match', 'Girişte birden fazla hesap eşleşti'],
  ['bad_password', 'Şifre hatalı'],
  ['login_bad_password', 'Şifre hatalı'],
  ['session_write_failed', 'Oturum kaydedilemedi'],
  ['rate_limited', 'İstek sınırı aşıldı'],
  ['register_exists', 'Kayıtta mevcut hesap bulundu'],
  ['register_signin_fallback', 'Kayıt sonrası manuel giriş gerekti'],
  ['forgot_no_match', 'Şifre talebinde hesap bulunamadı'],
  ['forgot_multi_match', 'Şifre talebinde birden fazla hesap eşleşti'],
  ['forgot_queued', 'Şifre sıfırlama talebi sıraya alındı'],
]);

const requestTime = new Intl.DateTimeFormat('tr-TR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Istanbul',
});

const buttonClass =
  'min-h-10 rounded-lg border border-border-default bg-surface-2 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-surface-3 disabled:opacity-50';

async function adminHeaders() {
  const session = await getClientSession();
  if (!session?.access_token) throw new Error('Yönetici oturumu bulunamadı.');
  return { Authorization: `Bearer ${session.access_token}` };
}

export function AdminAuthDiagnosticsPanel() {
  const titleId = useId();
  const passwordId = useId();
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const headers = await adminHeaders();
        if (signal.aborted) return;
        const response = await fetch('/api/admin/auth-diagnostics', {
          credentials: 'same-origin',
          headers,
          signal,
        });
        if (!response.ok) throw new Error();
        const { data } = (await response.json()) as { data: Diagnostics };
        if (!signal.aborted) setDiagnostics(data);
      } catch {
        if (!signal.aborted)
          setLoadError('Giriş ve kayıt teşhis verileri yüklenemedi.');
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [refresh]);

  function reload() {
    setLoading(true);
    setLoadError('');
    setSelected(null);
    setPasswordError('');
    setRefresh((current) => current + 1);
  }

  async function resetPassword(
    event: FormEvent<HTMLFormElement>,
    studentId: string,
  ) {
    event.preventDefault();
    if (saving || loading) return;
    setSuccess('');
    const parsed = newPasswordSchema.safeParse(
      new FormData(event.currentTarget).get('password'),
    );
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0].message);
      return;
    }

    setSaving(true);
    setPasswordError('');
    try {
      const headers = await adminHeaders();
      const response = await fetch('/api/admin-reset-password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          new_password: parsed.data,
        }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || result.success !== true) throw new Error();
      setDiagnostics(
        (current) =>
          current && {
            ...current,
            pendingResetRequests: current.pendingResetRequests.filter(
              (request) => request.student_id !== studentId,
            ),
          },
      );
      setSelected(null);
      setSuccess('Öğrenci şifresi başarıyla güncellendi.');
    } catch {
      setPasswordError('Şifre güncellenemedi. Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className="mb-6 space-y-5 rounded-2xl border border-border-default bg-surface-1 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-lg font-bold text-primary">
          Öğrenci Giriş ve Kayıt Teşhisi
        </h2>
        <button
          type="button"
          className={buttonClass}
          disabled={loading || saving}
          onClick={reload}
        >
          Yenile
        </button>
      </div>
      {loading && (
        <p role="status" className="text-sm text-secondary">
          Teşhis verileri yükleniyor…
        </p>
      )}
      {loadError && (
        <p role="alert" className="text-sm text-tone-danger-fg">
          {loadError}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-tone-success-fg">
          {success}
        </p>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold text-primary">
          Bekleyen Şifre Sıfırlama Talepleri
        </h3>
        {diagnostics?.pendingResetRequests.length === 0 && (
          <p className="text-sm text-secondary">
            Bekleyen şifre sıfırlama talebi yok
          </p>
        )}
        {diagnostics?.pendingResetRequests.length ? (
          <ul className="space-y-2">
            {diagnostics.pendingResetRequests.map((request) => (
              <li
                key={request.id}
                className="rounded-xl border border-border-subtle bg-surface-0 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 break-words text-sm text-secondary">
                    <p className="font-semibold text-primary">
                      {request.student?.name || 'Öğrenci adı bulunamadı'}
                    </p>
                    {request.student && (
                      <p>
                        {request.student.grade === 'Mezun'
                          ? 'Mezun'
                          : `${request.student.grade}. Sınıf`}
                      </p>
                    )}
                    <time dateTime={request.created_at}>
                      {requestTime.format(new Date(request.created_at))}
                    </time>
                  </div>
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={saving || loading || !request.student}
                    aria-expanded={selected === request.id}
                    onClick={() => {
                      setSelected(selected === request.id ? null : request.id);
                      setPasswordError('');
                    }}
                  >
                    Şifre Sıfırla
                  </button>
                </div>
                {selected === request.id && (
                  <form
                    className="mt-3 space-y-2"
                    onSubmit={(event) =>
                      void resetPassword(event, request.student_id)
                    }
                  >
                    <label
                      htmlFor={passwordId}
                      className="block text-sm font-semibold text-primary"
                    >
                      Yeni şifre
                    </label>
                    <input
                      id={passwordId}
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={100}
                      aria-describedby={`${passwordId}-hint`}
                      disabled={saving}
                      className="w-full rounded-lg border border-border-default bg-surface-1 px-3 py-2 text-primary sm:w-64"
                    />
                    <p
                      id={`${passwordId}-hint`}
                      className="text-xs text-secondary"
                    >
                      En az 8 karakter, 1 harf ve 1 rakam kullanın.
                    </p>
                    {passwordError && (
                      <p role="alert" className="text-sm text-tone-danger-fg">
                        {passwordError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={saving || loading}
                      className="min-h-10 rounded-lg bg-action-primary-bg px-3 py-1.5 text-sm font-semibold text-action-primary-fg disabled:opacity-50"
                    >
                      {saving ? 'Güncelleniyor…' : 'Şifreyi Güncelle'}
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold text-primary">
          Son 14 Günlük Giriş &amp; Kayıt Aşama Dağılımı
        </h3>
        {diagnostics?.authEventCounts.length === 0 && (
          <p className="text-sm text-secondary">
            Son 14 günde kayıtlı teşhis verisi yok.
          </p>
        )}
        {diagnostics?.authEventCounts.length ? (
          <div className="overflow-x-auto rounded-xl border border-border-subtle">
            <table className="w-full text-left text-sm text-secondary">
              <thead className="bg-surface-2 text-primary">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    Gün
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Aşama
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    Adet
                  </th>
                </tr>
              </thead>
              <tbody>
                {diagnostics.authEventCounts.map(({ day, stage, count }) => (
                  <tr
                    key={`${day}:${stage}`}
                    className="border-t border-border-subtle"
                  >
                    <td className="whitespace-nowrap px-3 py-2">
                      <time dateTime={day}>{day}</time>
                    </td>
                    <td className="px-3 py-2">
                      {stageLabels.get(stage) ?? 'Diğer aşama'}{' '}
                      <span className="break-all text-xs text-tertiary">
                        ({stage})
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  );
}
