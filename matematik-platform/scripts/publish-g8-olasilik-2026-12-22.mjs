#!/usr/bin/env node
// 8. sınıf M.8.5.1.1-3 kolay-orta yaprak testi (öğrenci + çözümlü). Canlı yazım: --confirm
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadEnv, createAdminClient } from './import/utils.mjs';
import {
  assertTextPrivacy,
  assertPdfPrivacy,
  resolveWriteMode,
} from './lib/privacy-guard.mjs';

loadEnv();
const supabase = createAdminClient();
const SRC = '/Users/ugurmac/Desktop/OKUL/8. Sınıf';
const DRIVE =
  "/Users/ugurmac/Library/CloudStorage/GoogleDrive-yasayanugur@gmail.com/Drive'ım/web sitesi/yaprak test/2026-2027/8. Sınıf";
const BASE =
  '8_Sinif_Matematik_14_Hafta_Yaprak_Test_Basit_Olay_Olasiligi_Kolay_Orta_Test3';
const files = [
  `${BASE}_Ogrenci_Ugur_Yasayan.pdf`,
  `${BASE}_Ogretmen_Ugur_Yasayan.pdf`,
];
const title =
  '8. Sınıf Matematik - Olası Durumlar ve Eşit Şans - Yaprak Test 01';
const outcome = 'M.8.5.1.1. Bir olaya ait olası durumları belirler.';
const description = `__WS_META__${JSON.stringify({ order: 1, outcome })}\nBasit Olayların Olma Olasılığı (M.8.5.1.1, M.8.5.1.2 & M.8.5.1.3) — Olası durumları belirleme, daha fazla / eşit / daha az olasılıklı olaylar ve eşit şans (1/n) konularında kolay-orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).`;
const answerKey =
  '1-D, 2-A, 3-C, 4-B, 5-C, 6-A, 7-B, 8-D, 9-A, 10-C, 11-D, 12-B';

const { dryRun } = resolveWriteMode(process.argv);
[title, description, answerKey, ...files].forEach((t) => assertTextPrivacy(t));
for (const f of files) {
  const p = path.join(SRC, f);
  assertPdfPrivacy(p);
  if (!/^Pages:\s+2$/m.test(execFileSync('pdfinfo', [p], { encoding: 'utf8' })))
    throw new Error(`2 sayfa değil: ${f}`);
}
const { data: existing, error: findError } = await supabase
  .from('documents')
  .select('id')
  .eq('title', title)
  .maybeSingle();
if (findError) throw findError;
if (existing) throw new Error(`Bu başlık zaten yayında: ${existing.id}`);
if (dryRun) {
  console.log('DRY-RUN GEÇTİ (INSERT):', title);
  process.exit(0);
}

function driveUrl(name) {
  const dest = path.join(DRIVE, name);
  fs.copyFileSync(path.join(SRC, name), dest);
  try {
    execFileSync('pgrep', ['-x', 'Google Drive']);
  } catch {
    execFileSync('open', ['-g', '-a', 'Google Drive']);
  }
  for (let i = 0; i < 60; i++) {
    try {
      const id = execFileSync(
        'xattr',
        ['-p', 'com.google.drivefs.item-id#S', dest],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ).trim();
      if (id && !id.startsWith('local-'))
        return `https://drive.google.com/file/d/${id}/view?usp=sharing`;
    } catch {
      /* henüz senkronize olmadı */
    }
    execFileSync('sleep', ['2']);
  }
  throw new Error(`Drive kimliği alınamadı: ${name}`);
}

fs.mkdirSync(DRIVE, { recursive: true });
const [fileUrl, solutionUrl] = files.map(driveUrl);
const { data, error } = await supabase
  .from('documents')
  .insert({
    title,
    grade: [8],
    type: 'yaprak-test',
    file_name: files[0],
    file_url: fileUrl,
    solution_url: solutionUrl,
    description,
    answer_key_text: answerKey,
    is_admin_only: false,
    is_new: true,
    rating: 5,
    downloads: 0,
    views: 0,
    likes: 0,
    comments_count: 0,
    created_at: new Date().toISOString(),
  })
  .select('id, title, file_url, solution_url')
  .single();
if (error) throw error;
console.log(JSON.stringify(data, null, 2));
