import { expect, test, type Page } from '@playwright/test';

const studentA = {
  name: process.env.E2E_STUDENT_A_NAME ?? '',
  password: process.env.E2E_STUDENT_A_PASSWORD ?? '',
};
const hasStudentAuthCredentials = Boolean(studentA.name && studentA.password);

const COOKIE_STORAGE_KEY = 'ugurhoca:cookie-consent';
const MOCK_USER_ID = '00000000-0000-4000-8000-000000000042';
const MOCK_USER_EMAIL = 'deneme.ogrenci@ugurhoca.local';

function toBase64Url(value: object): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function createMockJwt(): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const payload = toBase64Url({
    aud: 'authenticated',
    exp: nowSec + 3600,
    iat: nowSec,
    sub: MOCK_USER_ID,
    email: MOCK_USER_EMAIL,
    role: 'authenticated',
    user_metadata: {
      name: 'Deneme Öğrenci',
      grade: 8,
    },
  });
  return `${header}.${payload}.mock-signature`;
}

async function seedCookieConsent(page: Page, value: 'accepted' | 'rejected') {
  await page.addInitScript(
    ({ key, consent }) => {
      window.localStorage.setItem(key, consent);
    },
    { key: COOKIE_STORAGE_KEY, consent: value },
  );
}

async function mockSupabaseSessionApis(page: Page) {
  await page.route('**/auth/v1/user**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: MOCK_USER_ID,
        aud: 'authenticated',
        role: 'authenticated',
        email: MOCK_USER_EMAIL,
        email_confirmed_at: '2027-01-01T00:00:00.000Z',
        user_metadata: {
          name: 'Deneme Öğrenci',
          grade: 8,
        },
        app_metadata: { provider: 'email' },
      }),
    });
  });

  await page.route('**/rest/v1/profiles**', async (route) => {
    const profile = {
      id: MOCK_USER_ID,
      name: 'Deneme Öğrenci',
      grade: 8,
      role: 'student',
      isAdmin: false,
    };
    const accept = route.request().headers().accept ?? '';
    const wantsObject = accept.includes('application/vnd.pgrst.object+json');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(wantsObject ? profile : [profile]),
    });
  });
}

test.describe('Kimlik doğrulama ve KVKK akışları', () => {
  test('kayıt formu alan öznitelikleri, açık beyan zorunluluğu ve /giris?registered=1 yönlendirmesi', async ({
    page,
  }) => {
    await seedCookieConsent(page, 'rejected');

    const registerBodies: Array<Record<string, unknown>> = [];
    await page.route('**/api/auth/register', async (route) => {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      registerBodies.push(body);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            registered: true,
            requiresLogin: true,
            redirectTo: '/giris?registered=1',
          },
        }),
      });
    });

    await page.goto('/kayit');

    const nameInput = page.getByLabel('Ad ve soyad');
    await expect(nameInput).toHaveAttribute('autocorrect', 'off');
    await expect(nameInput).toHaveAttribute('autocapitalize', 'words');
    await expect(nameInput).toHaveAttribute('spellcheck', 'false');

    // Örtük kabul cümlesi bulunmamalı.
    await expect(
      page.getByText(
        /devam ederek.*kabul etmiş olursun|kayıt olarak kabul|hesap oluşturarak kabul|kabul etmiş sayılırsın|okudum ve kabul ediyorum/i,
      ),
    ).toHaveCount(0);

    const passwordInput = page.getByLabel('Şifre', { exact: true });
    const confirmPasswordInput = page.getByLabel('Şifre (tekrar)');
    const submitButton = page.getByRole('button', { name: 'Hesap oluştur' });

    await nameInput.fill('Deneme Öğrenci');
    await page.getByLabel('Sınıf düzeyi').selectOption('8');

    // 8 karakterden kısa şifre ve beyan seçilmeden gönderim engellenmeli.
    await passwordInput.fill('abc1234');
    await confirmPasswordInput.fill('abc1234');
    await submitButton.click();

    await expect(
      page.getByText('Şifre en az 8 karakter olmalı.'),
    ).toBeVisible();
    await expect(
      page.getByText(
        'Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.',
      ),
    ).toBeVisible();
    expect(registerBodies).toHaveLength(0);

    // Harf içermeyen 8 karakterli şifre reddedilmeli.
    await passwordInput.fill('12345678');
    await confirmPasswordInput.fill('12345678');
    await submitButton.click();
    await expect(
      page.getByText('Şifre en az bir harf içermeli.'),
    ).toBeVisible();
    expect(registerBodies).toHaveLength(0);

    // Rakam içermeyen 8 karakterli şifre reddedilmeli.
    await passwordInput.fill('abcdefgh');
    await confirmPasswordInput.fill('abcdefgh');
    await submitButton.click();
    await expect(
      page.getByText('Şifre en az bir rakam içermeli.'),
    ).toBeVisible();
    expect(registerBodies).toHaveLength(0);

    // Geçerli şifre ile parental_ack seçilmeden gönderim hâlâ engellenmeli.
    await passwordInput.fill('TestPass1');
    await confirmPasswordInput.fill('TestPass1');
    await submitButton.click();
    await expect(
      page.getByText(
        'Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.',
      ),
    ).toBeVisible();
    expect(registerBodies).toHaveLength(0);

    // parental_ack seçilince istek gövdesi beklenen şekilde gitmeli ve /giris?registered=1 açılmalı.
    await page.locator('input[type="radio"][value="parental_ack"]').check();
    await submitButton.click();

    await expect(page).toHaveURL(/\/giris\?registered=1$/);
    expect(registerBodies).toHaveLength(1);
    expect(registerBodies[0]).toEqual({
      fullName: 'Deneme Öğrenci',
      grade: 8,
      password: 'TestPass1',
      consentType: 'parental_ack',
    });
  });

  test('kayıt sonrası geçerli session döndüğünde /api/auth/session tamamlanıp Harika! ekranı görünür', async ({
    page,
  }) => {
    await seedCookieConsent(page, 'rejected');
    await mockSupabaseSessionApis(page);

    const mockAccessToken = createMockJwt();
    const mockRefreshToken = 'mock-register-refresh-token';
    let sessionPostCompleted = false;
    const sessionTokens: Array<string | undefined> = [];

    await page.route('**/api/auth/register', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            registered: true,
            session: {
              access_token: mockAccessToken,
              refresh_token: mockRefreshToken,
            },
          },
        }),
      });
    });

    await page.route('**/api/auth/session', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fulfill({
          status: 405,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: false,
            error: { message: 'Method Not Allowed' },
          }),
        });
        return;
      }

      const body = route.request().postDataJSON() as {
        access_token?: string;
      } | null;
      sessionTokens.push(body?.access_token);
      sessionPostCompleted = true;

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'Set-Cookie':
            'ugurhoca_access_token=mock-token; Path=/; HttpOnly; SameSite=Lax',
        },
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/kayit');

    await page.getByLabel('Ad ve soyad').fill('Yeni Öğrenci');
    await page.getByLabel('Sınıf düzeyi').selectOption('8');
    await page.getByLabel('Şifre', { exact: true }).fill('TestPass1');
    await page.getByLabel('Şifre (tekrar)').fill('TestPass1');
    await page.locator('input[type="radio"][value="parental_ack"]').check();

    const sessionResponsePromise = page.waitForResponse(
      (res) =>
        new URL(res.url()).pathname === '/api/auth/session' &&
        res.request().method() === 'POST' &&
        res.status() === 200,
    );
    await page.getByRole('button', { name: 'Hesap oluştur' }).click();

    await sessionResponsePromise;
    expect(sessionPostCompleted).toBe(true);
    expect(sessionTokens.length).toBeGreaterThanOrEqual(1);
    expect(sessionTokens.every((token) => token === mockAccessToken)).toBe(
      true,
    );
    await expect(page.getByRole('heading', { name: 'Harika!' })).toBeVisible();
    await expect(
      page.getByText(
        'Hesabın oluşturuldu. Profilin hazırlanıyor, bir saniye...',
      ),
    ).toBeVisible();
  });

  test('giriş?registered=1 bandı, 401 AUTH-CRED kodu ve /api/auth/session 503 yeniden deneme akışı', async ({
    page,
  }) => {
    await seedCookieConsent(page, 'rejected');
    await mockSupabaseSessionApis(page);

    const mockAccessToken = createMockJwt();
    const mockRefreshToken = 'mock-refresh-token-value';
    let loginAttempts = 0;
    let sessionAttempts = 0;
    let sessionSuccessCount = 0;
    let allowSessionSuccess = false;
    const sessionTokens: Array<string | undefined> = [];

    await page.route('**/api/auth/login', async (route) => {
      loginAttempts += 1;
      if (loginAttempts === 1) {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: false,
            error: {
              message: 'Ad soyad veya şifre hatalı.',
              supportCode: 'AUTH-CRED',
            },
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            session: {
              access_token: mockAccessToken,
              refresh_token: mockRefreshToken,
            },
          },
        }),
      });
    });

    await page.route('**/api/auth/session', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true }),
        });
        return;
      }

      sessionAttempts += 1;
      const body = route.request().postDataJSON() as {
        access_token?: string;
      } | null;
      sessionTokens.push(body?.access_token);

      if (!allowSessionSuccess) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: false,
            error: { message: 'Geçici oturum hatası.' },
          }),
        });
        return;
      }

      sessionSuccessCount += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'Set-Cookie':
            'ugurhoca_access_token=mock-token; Path=/; HttpOnly; SameSite=Lax',
        },
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/giris?registered=1');

    // Kayıt sonrası başarı bandı görünmeli.
    await expect(page.getByRole('status')).toContainText(
      'Hesabın oluşturuldu. Ad soyadın ve şifrenle giriş yapabilirsin.',
    );

    const nameInput = page.getByLabel('Ad ve soyad');
    await expect(nameInput).toHaveAttribute('autocorrect', 'off');
    await expect(nameInput).toHaveAttribute('autocapitalize', 'words');
    await expect(nameInput).toHaveAttribute('spellcheck', 'false');
    await expect(page.getByText(/8-A/)).toBeVisible();

    const passwordInput = page.getByLabel('Şifre', { exact: true });
    const submitButton = page.getByRole('button', { name: 'Giriş yap' });

    // 1. deneme: 401 ve destek kodu AUTH-CRED.
    await nameInput.fill('Deneme Öğrenci');
    await passwordInput.fill('Yanlis123');
    await submitButton.click();

    // Next.js #__next-route-announcer__ de role="alert" taşıdığı için form kapsamlı seçici kullan.
    const alert = page.locator('form [role="alert"]');
    await expect(alert).toContainText('Ad soyad veya şifre hatalı.');
    await expect(alert).toContainText('Destek kodu: AUTH-CRED');

    // 2. deneme: giriş başarılı, allowSessionSuccess=false iken tüm /api/auth/session POST'ları 503 döner.
    await passwordInput.fill('Dogru1234');
    await submitButton.click();

    const retryButton = page.getByRole('button', {
      name: 'Bağlantın yavaş, tekrar dene',
    });
    await expect(retryButton).toBeVisible();
    await expect(alert).toContainText('Destek kodu: AUTH-SESSION');
    expect(loginAttempts).toBe(2);
    expect(sessionAttempts).toBeGreaterThanOrEqual(2);
    expect(sessionSuccessCount).toBe(0);
    expect(sessionTokens.every((token) => token === mockAccessToken)).toBe(
      true,
    );

    // Kullanıcı tekrar dene butonuna bastığında şifre/login tekrar istenmeden oturum çerezi tamamlanmalı.
    const attemptsBeforeRetry = sessionAttempts;
    allowSessionSuccess = true;
    const sessionSuccessResponsePromise = page.waitForResponse(
      (res) =>
        new URL(res.url()).pathname === '/api/auth/session' &&
        res.request().method() === 'POST' &&
        res.status() === 200,
    );
    const profileRequestPromise = page.waitForRequest(
      (req) => new URL(req.url()).pathname === '/profil',
    );
    await retryButton.click();

    const sessionSuccessResponse = await sessionSuccessResponsePromise;
    await profileRequestPromise;
    expect(sessionSuccessResponse.status()).toBe(200);
    expect(loginAttempts).toBe(2);
    expect(sessionSuccessCount).toBe(1);
    expect(sessionAttempts).toBe(attemptsBeforeRetry + 1);
    expect(sessionTokens.every((token) => token === mockAccessToken)).toBe(
      true,
    );
  });

  test('/kvkk, /gizlilik ve /cerez içerikleri ile çerez tercihini aynı sayfada sıfırlama', async ({
    page,
  }) => {
    await seedCookieConsent(page, 'accepted');

    for (const path of ['/kvkk', '/gizlilik', '/cerez'] as const) {
      await page.goto(path);
      const article = page.getByRole('article');

      await expect(article).toContainText('Uğur YAŞAYAN');
      await expect(article).toContainText('2027-01-01');
      await expect(article).toContainText(/30\s*\(otuz\)\s*gün/i);

      if (path === '/kvkk' || path === '/gizlilik') {
        await expect(article).toContainText('Google Drive');
        await expect(article).toContainText('Upstash');
      }
    }

    // Son ziyaret edilen sayfa /cerez ve localStorage'da 'accepted' kayıtlı.
    await expect(page.getByText('Kabul edildi')).toBeVisible();
    const bannerDialog = page.getByRole('dialog', { name: 'Çerez tercihleri' });
    await expect(bannerDialog).toBeHidden();

    // Tercihi değiştir -> localStorage temizlenip banner aynı sayfada hemen açılmalı.
    await page
      .getByRole('button', { name: 'Çerez tercihimi değiştir' })
      .click();

    await expect(bannerDialog).toBeVisible({ timeout: 500 });
    await expect(page).toHaveURL(/\/cerez$/);

    const storedAfterReset = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      COOKIE_STORAGE_KEY,
    );
    expect(storedAfterReset).toBeNull();
    await expect(page.getByText('Henüz seçilmedi')).toBeVisible();

    // Yeni seçim yapıldığında tercih kaydedilmeli ve banner kapanmalı.
    await bannerDialog.getByRole('button', { name: 'Sadece zorunlu' }).click();
    await expect(bannerDialog).toBeHidden();
    const storedAfterReject = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      COOKIE_STORAGE_KEY,
    );
    expect(storedAfterReject).toBe('rejected');
    await expect(page.getByText('Mevcut tercih: Sadece zorunlu')).toBeVisible();
  });

  test('anonim kullanıcı /profil istediğinde /giris sayfasına yönlendirilir', async ({
    page,
  }) => {
    await page.goto('/profil');
    await expect(page).toHaveURL(/\/giris\?redirect=%2Fprofil$/);
  });

  test('onay kapısı (ConsentGate) hasConsent:false iken açılır ve POST sonrası kapanır', async ({
    page,
  }) => {
    test.skip(
      !hasStudentAuthCredentials,
      'Gerçek oturum açılmış /profil üzerinden ConsentGate doğrulaması için E2E_STUDENT_A_NAME ve E2E_STUDENT_A_PASSWORD gerekli.',
    );

    await seedCookieConsent(page, 'rejected');

    let postedConsentBody: Record<string, unknown> | null = null;
    await page.route('**/api/user/consent', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: true,
            data: {
              hasConsent: false,
              textVersion: '2027-01-01',
              consentType: null,
              acceptedAt: null,
            },
          }),
        });
        return;
      }

      if (route.request().method() === 'POST') {
        postedConsentBody = route.request().postDataJSON() as Record<
          string,
          unknown
        >;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: true,
            data: {
              hasConsent: true,
              textVersion: '2027-01-01',
              consentType: postedConsentBody.consentType,
            },
          }),
        });
        return;
      }

      await route.fulfill({
        status: 405,
        contentType: 'application/json',
        body: JSON.stringify({
          error: { message: 'Method Not Allowed', code: 'method_not_allowed' },
        }),
      });
    });

    await page.goto('/giris?redirect=%2Fprofil');
    await page.getByLabel('Ad ve soyad').fill(studentA.name);
    await page.getByLabel('Şifre', { exact: true }).fill(studentA.password);
    await page.getByRole('button', { name: 'Giriş yap' }).click();
    await expect(page).toHaveURL(/\/profil$/);

    const consentDialog = page.getByRole('dialog', {
      name: 'Aydınlatma ve Yaş Beyanı',
    });
    await expect(consentDialog).toBeVisible();

    await consentDialog
      .locator('input[type="radio"][value="parental_ack"]')
      .check();
    await consentDialog
      .getByRole('button', { name: 'Onayla ve devam et' })
      .click();

    await expect(consentDialog).toBeHidden();
    expect(postedConsentBody).toEqual({ consentType: 'parental_ack' });
  });
});
