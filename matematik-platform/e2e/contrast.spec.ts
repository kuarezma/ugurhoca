import { expect, test, type Browser, type Page } from '@playwright/test';
import {
  createBrowserContrastCollectorScript,
  defaultContrastReportPath,
  formatContrastValidation,
  summarizeContrastReport,
  validateContrastReport,
  writeContrastReport,
} from '../scripts/contrast-report.mjs';

type Theme = 'light' | 'dark';
type MeasurementStatus = 'measured' | 'skipped' | 'failed';

type RouteDefinition = {
  path: string;
  authRedirectAllowed?: boolean;
  dynamicContentDetail?: boolean;
};

type ContrastMeasurement = {
  text: {
    checked: number;
    violations: unknown[];
    indeterminate: unknown[];
  };
  borders: {
    checked: number;
    violations: unknown[];
    indeterminate: unknown[];
  };
};

type ContrastEntry = {
  route: string;
  theme: Theme;
  status: MeasurementStatus;
  reason?: string;
  skipAllowed?: boolean;
  requestedUrl: string;
  finalUrl?: string;
  navigationStatus?: number;
  measurement?: ContrastMeasurement;
};

type ContrastReport = {
  schemaVersion: number;
  generatedAt: string;
  baseURL: string;
  expectedMeasurements: number;
  routes: string[];
  themes: Theme[];
  entries: ContrastEntry[];
  summary?: ReturnType<typeof summarizeContrastReport>;
};

const THEMES: Theme[] = ['light', 'dark'];
const THEME_STORAGE_KEY = 'ugurhoca-theme';
const ROUTES: RouteDefinition[] = [
  { path: '/' },
  { path: '/admin', authRedirectAllowed: true },
  { path: '/araclar' },
  { path: '/araclar/lgs-puan-hesaplama' },
  { path: '/araclar/yks-puan-hesaplama' },
  { path: '/araclar/ebob-ekok-hesaplayici' },
  { path: '/araclar/pisagor-hesaplayici' },
  { path: '/canli-ders', authRedirectAllowed: true },
  { path: '/canli-ders/d/contrast-gate', authRedirectAllowed: true },
  { path: '/cerez' },
  { path: '/cikis-bileti', authRedirectAllowed: true },
  { path: '/deneme-salonu' },
  { path: '/giris' },
  { path: '/gizlilik' },
  { path: '/icerikler' },
  { path: '/icerikler?type=all' },
  { path: '/icerikler/[slug]', dynamicContentDetail: true },
  { path: '/ilerleme', authRedirectAllowed: true },
  { path: '/iletisim' },
  { path: '/kayit' },
  { path: '/kvkk' },
  { path: '/meydan-okuma', authRedirectAllowed: true },
  { path: '/odak-pomodoro', authRedirectAllowed: true },
  { path: '/odevler', authRedirectAllowed: true },
  { path: '/oyunlar', authRedirectAllowed: true },
  { path: '/oyunlar/pizza-ustasi', authRedirectAllowed: true },
  { path: '/profil', authRedirectAllowed: true },
  { path: '/programlar' },
  { path: '/programlar/lgs' },
  { path: '/programlar/yks' },
  { path: '/sifre-sifirla' },
  { path: '/sifremi-unuttum' },
  { path: '/testler', authRedirectAllowed: true },
];

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function isAllowedAuthenticationRedirect(
  route: RouteDefinition,
  finalUrl: string,
) {
  return route.authRedirectAllowed && new URL(finalUrl).pathname === '/giris';
}

async function waitForVisualStability(page: Page) {
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
    // Tema geçişi (body background-color 0.2s) bitmeden ölçülürse yarı saydam
    // ara renkler okunur; kullanıcının göreceği yerleşik son renk ölçülür.
    // Yalnızca sonlanan geçişler beklenir; sonsuz animasyonlar beklenmez.
    const transitions = document
      .getAnimations()
      .filter((animation) => animation instanceof CSSTransition);
    await Promise.race([
      Promise.allSettled(transitions.map((animation) => animation.finished)),
      new Promise((resolve) => setTimeout(resolve, 2_000)),
    ]);
  });
}

async function resolveContentDetailPath(
  page: Page,
  baseURL: string,
): Promise<string | null> {
  await page.goto(new URL('/icerikler?type=all', baseURL).toString(), {
    waitUntil: 'domcontentloaded',
    timeout: 30_000,
  });
  await page
    .locator('a[href^="/icerikler/"]')
    .first()
    .waitFor({ state: 'attached', timeout: 4_000 })
    .catch(() => null);
  await waitForVisualStability(page);
  const href = await page.evaluate(() => {
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href^="/icerikler/"]'),
    );
    const match = links.find((link) => {
      const value = link.getAttribute('href') ?? '';
      return value.length > '/icerikler/'.length && value !== '/icerikler/';
    });
    return match?.getAttribute('href') ?? null;
  });
  if (!href) return null;
  return new URL(href, baseURL).pathname;
}

async function measureRoute(
  page: Page,
  route: RouteDefinition,
  theme: Theme,
  baseURL: string,
): Promise<ContrastEntry> {
  let targetPath = route.path;
  if (route.dynamicContentDetail) {
    try {
      const resolvedPath = await resolveContentDetailPath(page, baseURL);
      if (!resolvedPath) {
        return {
          route: route.path,
          theme,
          status: 'skipped',
          reason:
            'İçerik listesinde ölçülecek herkese açık /icerikler/[slug] bağlantısı bulunamadı.',
          skipAllowed: true,
          requestedUrl: new URL('/icerikler?type=all', baseURL).toString(),
          finalUrl: page.url(),
        };
      }
      targetPath = resolvedPath;
    } catch (error) {
      return {
        route: route.path,
        theme,
        status: 'failed',
        reason: `Dinamik içerik rotası çözümlenemedi: ${errorMessage(error)}`,
        requestedUrl: new URL('/icerikler?type=all', baseURL).toString(),
        finalUrl: page.url(),
      };
    }
  }

  const requestedUrl = new URL(targetPath, baseURL).toString();
  const pageErrors: string[] = [];
  const capturePageError = (error: Error) => {
    pageErrors.push(error.message || 'Bilinmeyen tarayıcı hatası');
  };
  page.on('pageerror', capturePageError);

  try {
    const response = await page.goto(requestedUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    const finalUrl = page.url();
    const navigationStatus = response?.status();

    if (!response) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: 'Gezinme yanıtı alınamadı.',
        requestedUrl,
        finalUrl,
      };
    }

    if (navigationStatus && navigationStatus >= 400) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: `HTTP ${navigationStatus} yanıtı alındı.`,
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    await waitForVisualStability(page);
    const pageState = await page.evaluate(() => ({
      appliedTheme: document.documentElement.dataset.theme,
      hasVisibleContent: Boolean(
        document.body &&
        (document.body.innerText.trim() ||
          document.body.querySelector(
            'main, [role="main"], button, input, textarea, select, canvas',
          )),
      ),
    }));

    if (pageErrors.length > 0) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: `Tarayıcı çalışma hatası: ${pageErrors.join(' | ')}`,
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    if (pageState.appliedTheme !== theme) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: `Tema uygulanmadı: ${pageState.appliedTheme ?? 'tanımsız'}.`,
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    if (!pageState.hasVisibleContent) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: 'Görünür sayfa içeriği bulunamadı.',
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    if (isAllowedAuthenticationRedirect(route, finalUrl)) {
      return {
        route: targetPath,
        theme,
        status: 'skipped',
        reason: 'Kimlik doğrulama gerekli; rota /giris sayfasına yönlendirdi.',
        skipAllowed: true,
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    if (new URL(finalUrl).pathname !== new URL(requestedUrl).pathname) {
      return {
        route: targetPath,
        theme,
        status: 'failed',
        reason: `Beklenmeyen yönlendirme: ${new URL(finalUrl).pathname}`,
        requestedUrl,
        finalUrl,
        navigationStatus,
      };
    }

    const measurement = (await page.evaluate(() => {
      const collector = (
        globalThis as typeof globalThis & {
          __ugurhocaCollectComputedContrast?: () => ContrastMeasurement;
        }
      ).__ugurhocaCollectComputedContrast;
      if (!collector)
        throw new Error('Kontrast toplayıcısı tarayıcıya yüklenemedi.');
      return collector();
    })) as ContrastMeasurement;
    return {
      route: targetPath,
      theme,
      status: 'measured',
      requestedUrl,
      finalUrl,
      navigationStatus,
      measurement,
    };
  } catch (error) {
    const finalUrl = page.url();
    // Yönlendirme, goto tamamlanmadan giriş sayfasına geçince goto hata verir.
    if (isAllowedAuthenticationRedirect(route, finalUrl)) {
      return {
        route: targetPath,
        theme,
        status: 'skipped',
        reason: 'Kimlik doğrulama gerekli; rota /giris sayfasına yönlendirdi.',
        skipAllowed: true,
        requestedUrl,
        finalUrl,
      };
    }
    return {
      route: targetPath,
      theme,
      status: 'failed',
      reason: `Gezinme veya ölçüm hatası: ${errorMessage(error)}`,
      requestedUrl,
      finalUrl,
    };
  } finally {
    page.off('pageerror', capturePageError);
  }
}

async function measureTheme(browser: Browser, theme: Theme, baseURL: string) {
  const context = await browser.newContext();
  // Sahte çerez (contrast-gate-token) gerçek bir Supabase oturumu olmadığı için
  // istemci tarafında gecikmeli /giris yönlendirme zincirine yol açar ve sonraki
  // rotanın (ör. /araclar) gezinmesini yarıda keser. Yalnızca açıkça istenirse eklenir.
  try {
    const parsedBase = new URL(baseURL);
    if (process.env.CONTRAST_FAKE_AUTH === '1')
      await context.addCookies([
        {
          name: 'ugurhoca_access_token',
          value: 'contrast-gate-token',
          domain: parsedBase.hostname,
          path: '/',
        },
        {
          name: 'ugurhoca_auth_snapshot',
          value: encodeURIComponent(
            JSON.stringify({
              email: 'denetim@ugurhoca.test',
              grade: 8,
              id: 'contrast-gate-admin-user',
              isAdmin: true,
              name: 'Denetim Kullanıcısı',
            }),
          ),
          domain: parsedBase.hostname,
          path: '/',
        },
      ]);
  } catch {}
  await context.addInitScript({
    content: createBrowserContrastCollectorScript(),
  });
  await context.addInitScript(
    ({ storageKey, nextTheme }) => {
      try {
        window.localStorage.setItem(storageKey, nextTheme);
      } catch {}
      const applyTheme = () => {
        if (document.documentElement) {
          document.documentElement.dataset.theme = nextTheme;
          document.documentElement.classList.remove('light', 'dark');
          document.documentElement.classList.add(nextTheme);
        }
      };
      if (document.documentElement) {
        applyTheme();
      } else {
        document.addEventListener('DOMContentLoaded', applyTheme, {
          once: true,
        });
      }
    },
    { storageKey: THEME_STORAGE_KEY, nextTheme: theme },
  );

  const page = await context.newPage();
  try {
    const entries: ContrastEntry[] = [];
    for (const route of ROUTES) {
      entries.push(await measureRoute(page, route, theme, baseURL));
    }
    return entries;
  } finally {
    await context.close();
  }
}

test.describe('Açık/koyu tema kontrast kapısı', () => {
  test(`${ROUTES.length} rota × iki tema için WCAG kontrast raporu üretir`, async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(12 * 60 * 1000);

    const resolvedBaseURL = baseURL ?? 'http://localhost:3000';
    const report: ContrastReport = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      baseURL: resolvedBaseURL,
      expectedMeasurements: ROUTES.length * THEMES.length,
      routes: ROUTES.map((route) => route.path),
      themes: THEMES,
      entries: [] as ContrastEntry[],
    };

    let validation: ReturnType<typeof validateContrastReport> | undefined;
    try {
      for (const theme of THEMES) {
        report.entries.push(
          ...(await measureTheme(browser, theme, resolvedBaseURL)),
        );
      }
      report.summary = summarizeContrastReport(report);
      validation = validateContrastReport(report);
    } finally {
      report.summary = summarizeContrastReport(report);
      await writeContrastReport(
        report,
        process.env.CONTRAST_REPORT_PATH ?? defaultContrastReportPath(),
      );
    }

    expect(validation, 'Kontrast raporu doğrulanamadı.').toBeDefined();
    expect(
      validation?.ok,
      validation ? formatContrastValidation(validation) : '',
    ).toBe(true);
  });
});

test('Katmanlı arka planda boş CSS görseli kontrast ölçümünü engellemez', async ({
  page,
}) => {
  await page.setContent(`
    <div style="background: radial-gradient(rgba(0, 0, 0, 0.1), transparent), #fff; color: #111">
      <p>Okunabilir metin</p>
      <p style="color: #aaa">Yetersiz kontrast</p>
    </div>
    <div style="background-image: url('about:blank'); color: #111">
      <p>Bilinmeyen görsel zemini</p>
    </div>
  `);
  await page.addScriptTag({ content: createBrowserContrastCollectorScript() });
  const measurement = await page.evaluate(() => {
    const collector = (
      globalThis as typeof globalThis & {
        __ugurhocaCollectComputedContrast?: () => ContrastMeasurement;
      }
    ).__ugurhocaCollectComputedContrast;
    if (!collector) throw new Error('Kontrast toplayıcısı yüklenemedi.');
    return collector();
  });

  expect(measurement.text.indeterminate).not.toEqual(
    expect.arrayContaining([
      expect.objectContaining({ content: 'Okunabilir metin' }),
    ]),
  );
  expect(measurement.text.indeterminate).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ content: 'Bilinmeyen görsel zemini' }),
    ]),
  );
  expect(measurement.text.violations).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ content: 'Yetersiz kontrast' }),
    ]),
  );
});
