#!/usr/bin/env node
/**
 * 5-8. sınıf 1. Dönem Genel Online Deneme 1 (4 sınav × 10 soru = 40 görselli soru)
 * Supabase `quiz-images` + `quizzes` + `quiz_questions` yayın betiği.
 *
 * Kullanım:
 *   NODE_USE_SYSTEM_CA=1 node scripts/online_deneme_2026_1d/yayinla_denemeler.mjs          # dry-run
 *   NODE_USE_SYSTEM_CA=1 node scripts/online_deneme_2026_1d/yayinla_denemeler.mjs --confirm
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, createAdminClient } from '../import/utils.mjs';
import { assertTextPrivacy, resolveWriteMode } from '../lib/privacy-guard.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, 'data', 'denemeler.json');
const ASSETS_DIR = path.join(__dirname, 'assets');
const BUCKET = 'quiz-images';

loadEnv();
const supabase = createAdminClient();
const { dryRun } = resolveWriteMode(process.argv);

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const grades = ['5', '6', '7', '8'];

// 1. Ön kontroller (gizlilik, dosya varlığı, çift kayıt kontrolü)
const existingTitles = [];
for (const g of grades) {
  const exam = data[g];
  const { meta, questions } = exam;
  assertTextPrivacy(meta.title, `g${g}.title`);
  assertTextPrivacy(meta.description, `g${g}.description`);

  if (!Array.isArray(questions) || questions.length !== 10) {
    throw new Error(`g${g}: tam 10 soru olmalı (bulunan: ${questions?.length})`);
  }

  for (const q of questions) {
    assertTextPrivacy(q.question, `${q.id}.question`);
    assertTextPrivacy(q.explanation, `${q.id}.explanation`);
    q.options.forEach((opt, i) => assertTextPrivacy(opt, `${q.id}.opt${i}`));
    const pngPath = path.join(ASSETS_DIR, `${q.id}.png`);
    if (!fs.existsSync(pngPath)) {
      throw new Error(`Eksik görsel dosyası: ${pngPath}`);
    }
  }

  const { data: dup, error } = await supabase
    .from('quizzes')
    .select('id,is_active')
    .eq('title', meta.title)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (dup) {
    existingTitles.push(`${meta.title} (${dup.id})`);
  } else {
    console.log(`[OK] ${meta.title} (${questions.length} soru, 10 görsel)`);
  }
}

if (existingTitles.length > 0) {
  throw new Error(`Aynı başlıklı aktif test zaten var:\n  - ${existingTitles.join('\n  - ')}`);
}

if (dryRun) {
  console.log('DRY-RUN GEÇTİ: 4 online deneme (40 soru + 40 PNG) yüklenmeye hazır.');
  process.exit(0);
}

// 2. Bucket kontrolü
const { data: buckets, error: bErr } = await supabase.storage.listBuckets();
if (bErr) throw bErr;
if (!buckets.some((b) => b.name === BUCKET)) {
  throw new Error(`Storage bucket bulunamadı: ${BUCKET}`);
}

// 3. Yükleme (hata durumunda rollback)
const createdQuizzes = [];
for (const g of grades) {
  const { meta, questions } = data[g];
  const { data: quiz, error: qErr } = await supabase
    .from('quizzes')
    .insert([
      {
        title: meta.title.trim(),
        grade: meta.grade,
        difficulty: meta.difficulty,
        time_limit: meta.time_limit,
        description: meta.description,
        is_active: true,
      },
    ])
    .select()
    .single();
  if (qErr || !quiz) throw qErr ?? new Error(`Quiz oluşturulamadı: g${g}`);

  const uploadedPaths = [];
  try {
    const rows = [];
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const pngPath = path.join(ASSETS_DIR, `${q.id}.png`);
      const bytes = fs.readFileSync(pngPath);
      const storagePath = `quizzes/${quiz.id}/${i}/question-${q.id}.png`;
      const { error: uErr } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, bytes, { contentType: 'image/png', upsert: false });
      if (uErr) throw uErr;
      uploadedPaths.push(storagePath);

      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
      rows.push({
        quiz_id: quiz.id,
        question_order: i,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        correct_index: q.correct_index,
        explanation: q.explanation.trim(),
        question_image_url: pub.publicUrl,
        option_image_urls: ['', '', '', ''],
      });
    }

    const { error: iErr } = await supabase.from('quiz_questions').insert(rows);
    if (iErr) throw iErr;

    createdQuizzes.push({ grade: g, id: quiz.id, title: quiz.title, count: rows.length });
    console.log(`[YAYINDA] ${quiz.title} -> ${quiz.id} (${rows.length} soru, ${uploadedPaths.length} görsel)`);
  } catch (err) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from(BUCKET).remove(uploadedPaths);
    }
    await supabase.from('quizzes').delete().eq('id', quiz.id);
    throw err;
  }
}

console.log('\nÖZET:');
console.log(JSON.stringify(createdQuizzes, null, 2));
