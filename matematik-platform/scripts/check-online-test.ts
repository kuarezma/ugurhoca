/**
 * Çevrim içi test paketini yüklemeden önce denetler (tek klasör ya da alt
 * klasörleri paket olan üst klasör). Çalıştırma:
 *   ONLINE_TEST_DIR=<klasör> npx vitest run scripts/check-online-test.test.ts
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { buildWeeklyQuizzes } from '../src/features/home/server/weeklyPlan';
import { parseQuizBundleArchive } from '../src/lib/question-import';
import { quizImportSchema } from '../src/lib/route-schemas';

const QUESTION_COUNT = 10;
const MAX_PER_LETTER = 4;
const MAX_SENTENCES = 3;

const normalized = (text: string) =>
  text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');

/** Ondalık ve binlik noktaları cümle sonu sayılmaz. */
const sentenceCount = (text: string) =>
  text.split(/[.!?]+(?:\s+|$)/).filter((part) => part.trim()).length;

function packDirs(root: string): string[] {
  if (!existsSync(root) || !statSync(root).isDirectory()) return [];
  if (existsSync(path.join(root, 'quiz.json'))) return [root];
  return readdirSync(root, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        readdirSync(path.join(root, entry.name)).some(
          (file) => file === 'quiz.json' || file.endsWith('.zip'),
        ),
    )
    .map((entry) => path.join(root, entry.name));
}

async function checkPack(dir: string, seen: Map<string, string>) {
  const name = path.basename(dir);
  const errors: string[] = [];
  const fail = (message: string) => errors.push(`${name}: ${message}`);

  if (!existsSync(path.join(dir, 'quiz.json'))) {
    fail('quiz.json yok');
    return errors;
  }

  const zips = readdirSync(dir).filter((file) => file.endsWith('.zip'));
  if (zips.length !== 1) {
    fail(`klasörde tam bir ZIP olmalı (bulunan: ${zips.length})`);
    return errors;
  }
  const bytes = readFileSync(path.join(dir, zips[0]));
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;

  const zip = await JSZip.loadAsync(buffer);
  const zipped = await zip.file('quiz.json')?.async('text');
  const loose = readFileSync(path.join(dir, 'quiz.json'), 'utf8');
  if (
    !zipped ||
    JSON.stringify(JSON.parse(zipped)) !== JSON.stringify(JSON.parse(loose))
  ) {
    fail('ZIP içindeki quiz.json klasördekiyle aynı değil');
    return errors;
  }

  // Yönetim panelinin yüklemede kullandığı okuyucu; görseller ZIP'ten çözülür.
  const { importResult } = await parseQuizBundleArchive(buffer);
  importResult.errors.forEach((error) =>
    fail(`${error.row}. soru: ${error.message}`),
  );

  const raw = JSON.parse(zipped) as {
    meta?: Record<string, unknown>;
    questions?: unknown[];
  };
  // Ham alanlar denetlenir: okuyucu boş cevabı A'ya, nesneyi metne çevirir.
  const parsed = quizImportSchema.safeParse({
    meta: raw.meta,
    questions: raw.questions,
  });
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) =>
      fail(`${issue.path.join('.')}: ${issue.message}`),
    );
  }

  const title = String(raw.meta?.title ?? '');
  const grade = Number(raw.meta?.grade);
  if (![5, 6, 7, 8].includes(grade)) fail('sınıf 5-8 olmalı');
  // Ana sayfa kartının kullandığı kural: kart bulamıyorsa test görünmez.
  if (
    Object.keys(buildWeeklyQuizzes([{ id: name, title, grade }])).length === 0
  ) {
    fail(`başlık haftalık karta bağlanmıyor: "${title}"`);
  }

  if ((raw.questions?.length ?? 0) !== QUESTION_COUNT) {
    fail(`tam ${QUESTION_COUNT} soru olmalı`);
  }

  const letters = [0, 0, 0, 0];
  importResult.valid.forEach((question, index) => {
    const label = `${index + 1}. soru`;
    letters[question.correct_index] += 1;
    if (new Set(question.options.map(normalized)).size !== 4) {
      fail(`${label}: 4 farklı seçenek olmalı`);
    }
    const explanation = (question.explanation ?? '').trim();
    if (!explanation) fail(`${label}: çözüm boş`);
    else if (sentenceCount(explanation) > MAX_SENTENCES) {
      fail(`${label}: çözüm en çok ${MAX_SENTENCES} cümle olmalı`);
    }
    const key = normalized(question.question);
    const earlier = seen.get(key);
    if (earlier) fail(`${label}: aynı soru metni ${earlier} içinde de var`);
    else seen.set(key, `${name} ${label}`);
  });
  if (Math.max(...letters) > MAX_PER_LETTER) {
    fail(`doğru cevaplar tek harfte yığılıyor (A-D: ${letters.join(', ')})`);
  }

  return errors;
}

export async function checkOnlineTestDir(root: string): Promise<string[]> {
  const dirs = packDirs(root);
  if (dirs.length === 0) return [`${root}: quiz.json içeren paket yok`];

  const seen = new Map<string, string>();
  const errors: string[] = [];
  for (const dir of dirs) {
    errors.push(...(await checkPack(dir, seen)));
  }
  return errors;
}
