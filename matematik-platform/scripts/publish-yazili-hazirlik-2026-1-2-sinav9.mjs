#!/usr/bin/env node
/**
 * 2026-2027 Eğitim-Öğretim Yılı 1. Dönem 2. Yazılıya Hazırlık Sınavları — Sınav 9 (5–8. Sınıf, Orta Düzey, Şablon 19 & Blender 3B)
 * Google Drive Senkronizasyonu + Supabase public.documents Canlı Yayınlama Betiği
 *
 * Kullanım:
 *   node scripts/publish-yazili-hazirlik-2026-1-2-sinav9.mjs --dry-run
 *   node scripts/publish-yazili-hazirlik-2026-1-2-sinav9.mjs --confirm
 */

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

const BASE_DIR = path.resolve(
  process.cwd(),
  'scripts',
  'yazili_hazirlik_2026_1_2_orta',
);
const DATA_DIR = path.join(BASE_DIR, 'data');
const DIST_DIR = path.join(BASE_DIR, 'dist');
const TEACHER_DIR = path.join(BASE_DIR, 'ogretmen_yerel');

const DRIVE_DIR =
  "/Users/ugurmac/Library/CloudStorage/GoogleDrive-yasayanugur@gmail.com/Drive'ım/web sitesi/deneme-sınav/2026-2027/yazılıya hazırlık/1. dönem 2. yazılı";

function cleanTokensForText(raw) {
  return String(raw)
    .replace(/\[\[tam_kesir:([^:\]]+):([^:\]]+):([^:\]]+)\]\]/g, '$1 tam $2/$3')
    .replace(/\[\[kesir:([^:\]]+):([^:\]]+)\]\]/g, '$1/$2')
    .replace(/\[\[devirli:([^\]]+)\]\]/g, '$1 (devirli)');
}

function buildItem(grade, senNo, summaryDesc) {
  const jsonPath = path.join(DATA_DIR, `g${grade}_sinav.json`);
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const senSlug = data.senaryo.replace(/\s+/g, '_');
  const srcBase = `${grade}_Sinif_1_Donem_2_Yaziliya_Hazirlik_Orta_${senSlug}`;
  const answerKeyLines = data.sorular.map(
    (q) => `Soru ${q.no} (${q.puan} P): ${cleanTokensForText(q.cevap)}`,
  );
  return {
    grade: [grade],
    title: `${grade}. Sınıf Matematik 1. Dönem 2. Yazılıya Hazırlık Sınavı 9 (Senaryo ${senNo} - Orta)`,
    type: 'deneme-sinav',
    srcStudentPath: path.join(DIST_DIR, `${srcBase}_Ogrenci_Sablon19.pdf`),
    srcSolutionPath: path.join(
      TEACHER_DIR,
      `${srcBase}_Cozumlu_Ogretmen_Sablon19.pdf`,
    ),
    driveStudent: `${grade}_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_9_Senaryo_${senNo}_Ogrenci_Ugur_Yasayan.pdf`,
    driveSolution: `${grade}_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_9_Senaryo_${senNo}_Cozumlu_Ogretmen_Ugur_Yasayan.pdf`,
    description: summaryDesc,
    answer_key_text: answerKeyLines.join('\n'),
  };
}

const ITEMS = [
  buildItem(
    5,
    4,
    'MEB Senaryo 4 konu soru dağılım tablosuna tam uyumlu, Şablon 19 kareli çözüm alanlı ve Blender 3B görselli, 6 açık uçlu sorudan oluşan 100 puanlık orta düzey 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: MAT.5.3.6 (Çokgenlerin Özellikleri), MAT.5.3.7 (Kesişen Çemberler ve Üçgen Kenar Özellikleri), MAT.5.1.1 (Çok Basamaklı Doğal Sayıları Okuma, Yazma ve Bölükler — 2 soru), MAT.5.1.2 (Doğal Sayılarla Gerçek Yaşam Problemleri — 2 soru).',
  ),
  buildItem(
    6,
    5,
    'MEB Senaryo 5 konu soru dağılım tablosuna tam uyumlu, Şablon 19 kareli çözüm alanlı ve Blender 3B görselli, 6 açık uçlu sorudan oluşan 100 puanlık orta düzey 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: MAT.6.1.5 (Ondalık Gösterimleri Çözümleme ve Karşılaştırma — 2 soru), MAT.6.1.6 (Kesir–Bölme İlişkisi, Sonlu ve Devirli Ondalık Gösterimler), MAT.6.1.7 (Kesir, Ondalık ve Yüzde Problemleri — 2 soru), MAT.6.1.8 (Standart Uzunluk Ölçme Birimleri).',
  ),
  buildItem(
    7,
    5,
    'MEB Senaryo 5 konu soru dağılım tablosuna tam uyumlu, Şablon 19 kareli çözüm alanlı ve Blender 3B görselli, 7 açık uçlu sorudan oluşan 100 puanlık orta düzey 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: MAT.7.1.4 (Rasyonel Sayılarla Gerçek Yaşam Problemleri — 2 soru), MAT.7.4.3 (Prizmanın Hacmini Eş Birim Küplerle Yorumlama), MAT.7.4.4 (Prizmanın Hacim Bağıntısı), MAT.7.4.5 (Hacim Ölçme Birimleri), MAT.7.4.6 (Yüzey Alanı ve Hacim Problemleri — 2 soru).',
  ),
  buildItem(
    8,
    1,
    'MEB Senaryo 1 konu soru dağılım tablosuna tam uyumlu, Şablon 19 kareli çözüm alanlı, Blender 3B görselli ve SVG grafikli, 11 açık uçlu sorudan oluşan 100 puanlık orta düzey 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: M.8.1.3.4, M.8.1.3.5, M.8.1.3.7 (Kareköklü İfadelerle İşlemler), M.8.4.1.1, M.8.4.1.2 (Veri Analizi ve Grafik Dönüşümleri — 3 soru), M.8.5.1.1, M.8.5.1.2, M.8.5.1.5 (Olasılık — 4 soru), M.8.2.1.1 (Cebirsel İfadeler).',
  ),
];

function ensureDriveAppRunning() {
  try {
    execFileSync('pgrep', ['-x', 'Google Drive'], { stdio: 'ignore' });
  } catch {
    execFileSync('open', ['-g', '-a', 'Google Drive'], { stdio: 'ignore' });
  }
}

function uploadToDrive(srcPath, destName) {
  fs.mkdirSync(DRIVE_DIR, { recursive: true });
  const dest = path.join(DRIVE_DIR, destName);
  fs.copyFileSync(srcPath, dest);
  ensureDriveAppRunning();
  for (let i = 0; i < 120; i++) {
    try {
      const id = execFileSync(
        'xattr',
        ['-p', 'com.google.drivefs.item-id#S', dest],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ).trim();
      if (id && !id.startsWith('local-')) {
        return `https://drive.google.com/file/d/${id}/view?usp=sharing`;
      }
    } catch {
      // henüz senkronize olmadı
    }
    execFileSync('sleep', ['2']);
  }
  throw new Error(`Google Drive item-id alınamadı: ${destName}`);
}

async function main() {
  const { dryRun } = resolveWriteMode(process.argv);
  console.log(
    '=== 1. DÖNEM 2. YAZILI SINAV 9 (5–8. SINIF, ORTA, ŞABLON 19) — GOOGLE DRIVE + SUPABASE ===',
  );
  console.log(`Mod: ${dryRun ? 'DRY-RUN' : 'CANLI (--confirm)'}\n`);

  if (!fs.existsSync(DRIVE_DIR)) {
    throw new Error(`Drive klasörü bulunamadı: ${DRIVE_DIR}`);
  }

  for (const item of ITEMS) {
    if (!fs.existsSync(item.srcStudentPath)) {
      throw new Error(`Öğrenci PDF eksik: ${item.srcStudentPath}`);
    }
    if (!fs.existsSync(item.srcSolutionPath)) {
      throw new Error(`Çözümlü Öğretmen PDF eksik: ${item.srcSolutionPath}`);
    }
    [
      item.title,
      item.description,
      item.answer_key_text,
      item.driveStudent,
      item.driveSolution,
    ].forEach((t) => assertTextPrivacy(t, item.title));
    assertPdfPrivacy(item.srcStudentPath);
    assertPdfPrivacy(item.srcSolutionPath);

    const { data: existing, error } = await supabase
      .from('documents')
      .select('id, title')
      .eq('title', item.title)
      .maybeSingle();
    if (error) throw error;
    console.log(
      `[OK] Gizlilik temiz | ${existing ? `Mevcut ID=${existing.id} (güncellenecek)` : 'Yeni kayıt eklenecek'} | ${item.title}`,
    );
  }

  if (dryRun) {
    console.log(
      '\nDRY-RUN GEÇTİ. Canlıya almak için: node scripts/publish-yazili-hazirlik-2026-1-2-sinav9.mjs --confirm',
    );
    return;
  }

  const published = [];
  for (const item of ITEMS) {
    console.log(`\n[DRIVE] Yükleniyor: ${item.driveStudent}`);
    const fileUrl = uploadToDrive(item.srcStudentPath, item.driveStudent);
    console.log(`[DRIVE OK] ${fileUrl}`);

    console.log(`[DRIVE] Yükleniyor: ${item.driveSolution}`);
    const solutionUrl = uploadToDrive(item.srcSolutionPath, item.driveSolution);
    console.log(`[DRIVE OK] ${solutionUrl}`);

    const { data: existing, error: findErr } = await supabase
      .from('documents')
      .select('id')
      .eq('title', item.title)
      .maybeSingle();
    if (findErr) throw findErr;

    const payload = {
      title: item.title,
      grade: item.grade,
      type: item.type,
      file_name: item.driveStudent,
      file_url: fileUrl,
      solution_url: solutionUrl,
      description: item.description,
      answer_key_text: item.answer_key_text,
      is_admin_only: false,
      is_new: true,
      rating: 5,
    };

    if (existing) {
      const { data, error } = await supabase
        .from('documents')
        .update(payload)
        .eq('id', existing.id)
        .select('id, title, grade, type, file_url, solution_url')
        .single();
      if (error) throw error;
      published.push({ action: 'UPDATED', ...data });
    } else {
      const { data, error } = await supabase
        .from('documents')
        .insert({
          ...payload,
          downloads: 0,
          views: 0,
          likes: 0,
          comments_count: 0,
          created_at: new Date().toISOString(),
        })
        .select('id, title, grade, type, file_url, solution_url')
        .single();
      if (error) throw error;
      published.push({ action: 'INSERTED', ...data });
    }
  }

  console.log('\n=== CANLI DOĞRULAMA SONUCU ===');
  for (const row of published) {
    console.log(JSON.stringify(row));
  }
}

main().catch((err) => {
  console.error('Hata:', err);
  process.exit(1);
});
