import { test, expect, type Page } from '@playwright/test';

const QUIZ_ID = '22222222-2222-4222-8222-222222222222';

const question = (no: number) => ({
  id: `00000000-0000-4000-8000-00000000000${no}`,
  quiz_id: QUIZ_ID,
  question: `${no}. deneme sorusu`,
  options: ['bir', 'iki', 'üç', 'dört'],
  correct_index: 1,
  question_order: no,
  explanation: `${no}. kısa çözüm`,
  created_at: '2026-12-26T00:00:00.000Z',
});

/** Supabase'e giden her yazma isteğini toplar. */
async function mockQuiz(page: Page, { active = true } = {}) {
  const writes: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (
      url.includes('/rest/v1/') &&
      !['GET', 'HEAD', 'OPTIONS'].includes(request.method())
    ) {
      writes.push(`${request.method()} ${url}`);
    }
  });
  await page.addInitScript(() => {
    window.localStorage.setItem('ugur_welcome_tour_v1_seen', '1');
    window.localStorage.setItem('ugurhoca:cookie-consent', 'accepted');
  });
  // Yanıt sorgudaki süzgece bağlı: is_active filtresi bozulursa test kırmızı olur.
  await page.route('**/rest/v1/quizzes**', (route) => {
    const wanted = new URL(route.request().url()).searchParams.get('is_active');
    return route.fulfill({
      json:
        wanted === `eq.${active}`
          ? [{ id: QUIZ_ID, title: 'Deneme testi' }]
          : [],
    });
  });
  await page.route('**/rest/v1/quiz_questions**', (route) =>
    route.fulfill({ json: [question(1), question(2), question(3)] }),
  );
  return writes;
}

test.describe('Girişsiz sitede çözme', () => {
  test('ziyaretçi testi bitirir, sonucu görür ve hiçbir şey kaydedilmez', async ({
    page,
  }) => {
    const writes = await mockQuiz(page);
    await page.goto(`/test-coz/${QUIZ_ID}`);

    await expect(page).toHaveURL(new RegExp(`/test-coz/${QUIZ_ID}$`));
    await expect(page.getByText('1. deneme sorusu')).toBeVisible();
    await page.getByRole('radio', { name: /iki/ }).check();
    await page.getByRole('button', { name: 'Sonraki soru' }).click();
    await page.getByRole('radio', { name: /üç/ }).check();
    await page.getByRole('button', { name: 'Sonraki soru' }).click();
    await page.getByRole('button', { name: 'Testi bitir' }).click();

    const summary = page.getByRole('list', { name: 'Sonuç özeti' });
    await expect(summary).toContainText('1 doğru');
    await expect(summary).toContainText('1 yanlış');
    await expect(summary).toContainText('1 boş');
    await expect(page.getByText('2. kısa çözüm')).toBeVisible();
    await expect(page.getByText('3. kısa çözüm')).toBeVisible();
    expect(writes).toEqual([]);

    await page.getByRole('link', { name: 'giriş yap', exact: true }).click();
    await expect(page).toHaveURL(/\/giris\?redirect=/);
    expect(new URL(page.url()).searchParams.get('redirect')).toBe(
      `/testler?quizId=${QUIZ_ID}`,
    );
  });

  test('pasif testin sorularını göstermez', async ({ page }) => {
    await mockQuiz(page, { active: false });
    const questionRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/rest/v1/quiz_questions')) {
        questionRequests.push(request.url());
      }
    });
    await page.goto(`/test-coz/${QUIZ_ID}`);

    await expect(page.getByText('Bu test bulunamadı.')).toBeVisible();
    await expect(page.getByText('1. deneme sorusu')).toHaveCount(0);
    expect(questionRequests).toEqual([]);
  });
});
