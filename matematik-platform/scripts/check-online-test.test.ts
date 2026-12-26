// @vitest-environment node
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import JSZip from 'jszip';
import { afterEach, describe, expect, it } from 'vitest';
import { checkOnlineTestDir } from './check-online-test';

const topic = 'Kategorik ve Nicel (Kesikli) Veri Dağılımları';

type Pack = {
  meta: Record<string, unknown>;
  questions: Record<string, unknown>[];
};

const goodPack = (tag = 'a'): Pack => ({
  meta: {
    title: `6. Sınıf Matematik - ${topic} - Çevrim İçi Test 1`,
    grade: 6,
    difficulty: 'Orta',
    time_limit: 20,
  },
  questions: Array.from({ length: 10 }, (_, i) => ({
    question: `${tag} ${i + 1}. soru`,
    options: ['bir', 'iki', 'üç', 'dört'],
    correct_index: i % 4,
    explanation: 'Sayılır. Karşılaştırılır.',
  })),
});

const roots: string[] = [];
async function writePack(
  pack: Pack,
  { dir, zipPack = pack }: { dir?: string; zipPack?: Pack | null } = {},
) {
  const target = dir ?? mkdtempSync(path.join(tmpdir(), 'online-test-'));
  if (!dir) roots.push(target);
  mkdirSync(target, { recursive: true });
  writeFileSync(path.join(target, 'quiz.json'), JSON.stringify(pack));
  if (zipPack) {
    const zip = new JSZip();
    zip.file('quiz.json', JSON.stringify(zipPack));
    writeFileSync(
      path.join(target, '6-sinif.zip'),
      await zip.generateAsync({ type: 'nodebuffer' }),
    );
  }
  return target;
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

const broken: [string, (pack: Pack) => void, RegExp][] = [
  ['9 soru', (p) => p.questions.pop(), /10 soru/],
  ['sınıf dışı', (p) => (p.meta.grade = 9), /sınıf/i],
  [
    'tanınmayan konu',
    (p) => (p.meta.title = '6. Sınıf Matematik - Uydurma - Çevrim İçi Test 1'),
    /başlık/i,
  ],
  ['başlık ile sınıf uyuşmuyor', (p) => (p.meta.grade = 7), /başlık/i],
  [
    'yinelenen seçenek',
    (p) => (p.questions[0].options = ['bir', 'bir', 'üç', 'dört']),
    /4 farklı/,
  ],
  ['boş çözüm', (p) => (p.questions[0].explanation = ' '), /çözüm/],
  [
    'uzun çözüm',
    (p) => (p.questions[0].explanation = 'Bir. İki. Üç. Dört.'),
    /3 cümle/,
  ],
  [
    'olmayan görsel',
    (p) => (p.questions[0].question_image_files = ['yok.png']),
    /Eksik görsel/,
  ],
  [
    'tek harfte yığılma',
    (p) => p.questions.forEach((q) => (q.correct_index = 1)),
    /yığıl/,
  ],
  ['süre yok', (p) => delete p.meta.time_limit, /time_limit/],
  [
    'boş doğru cevap',
    (p) => (p.questions[0].correct_index = null),
    /correct_index/,
  ],
  [
    'metin olmayan çözüm',
    (p) => (p.questions[0].explanation = {}),
    /explanation/,
  ],
];

describe('checkOnlineTestDir', () => {
  it('sağlam paketi kabul eder', async () => {
    expect(await checkOnlineTestDir(await writePack(goodPack()))).toEqual([]);
  });

  it('ondalık sayı içeren üç cümlelik çözümü kabul eder', async () => {
    const pack = goodPack();
    pack.questions[0].explanation = 'Toplam 2.5 olur. Sonuç 1.000 eder. Bitti.';
    expect(await checkOnlineTestDir(await writePack(pack))).toEqual([]);
  });

  it.each(broken)('%s reddedilir', async (_name, spoil, message) => {
    const pack = goodPack();
    spoil(pack);
    const errors = await checkOnlineTestDir(await writePack(pack));
    expect(errors.join('\n')).toMatch(message);
  });

  it('ZIP ile quiz.json farklıysa ya da ZIP yoksa reddeder', async () => {
    const stale = await writePack(goodPack(), { zipPack: goodPack('eski') });
    expect((await checkOnlineTestDir(stale)).join()).toMatch(/ZIP/);
    const bare = await writePack(goodPack(), { zipPack: null });
    expect((await checkOnlineTestDir(bare)).join()).toMatch(/ZIP/);
  });

  it('paketler arasında aynı soru metnini reddeder', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'online-test-'));
    roots.push(root);
    await writePack(goodPack(), { dir: path.join(root, '6') });
    await writePack(goodPack(), { dir: path.join(root, 'kopya') });
    expect((await checkOnlineTestDir(root)).join()).toMatch(/aynı soru/i);
  });

  it("quiz.json'u eksik olan alt paketi atlamaz", async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'online-test-'));
    roots.push(root);
    await writePack(goodPack(), { dir: path.join(root, '6') });
    mkdirSync(path.join(root, '7'));
    writeFileSync(path.join(root, '7', '7-sinif.zip'), 'x');
    expect((await checkOnlineTestDir(root)).join()).toMatch(
      /7: quiz\.json yok/,
    );
  });

  it('boş ya da olmayan klasörde kırmızı olur', async () => {
    const empty = mkdtempSync(path.join(tmpdir(), 'online-test-'));
    roots.push(empty);
    expect((await checkOnlineTestDir(empty)).length).toBeGreaterThan(0);
    expect(
      (await checkOnlineTestDir(path.join(empty, 'yok'))).length,
    ).toBeGreaterThan(0);
  });
});

const packDir = process.env.ONLINE_TEST_DIR;

describe.runIf(packDir !== undefined)('ONLINE_TEST_DIR paketi', () => {
  it('yükleme kurallarına uyar', async () => {
    expect(await checkOnlineTestDir(packDir as string)).toEqual([]);
  });
});
