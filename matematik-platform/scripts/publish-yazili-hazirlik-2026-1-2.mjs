#!/usr/bin/env node
/**
 * 2026-2027 Eğitim-Öğretim Yılı 1. Dönem 2. Yazılıya Hazırlık Sınavları (5. ve 6. Sınıf — MEB Senaryo 1)
 * Google Drive Senkronizasyonu + Supabase public.documents Canlı Yayınlama Betiği
 *
 * Kullanım:
 *   node scripts/publish-yazili-hazirlik-2026-1-2.mjs --dry-run
 *   node scripts/publish-yazili-hazirlik-2026-1-2.mjs --confirm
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

const PDF_SRC_DIR = path.resolve(
  process.cwd(),
  'public',
  'documents',
  'yazili-hazirlik-2026-1-2',
);

const DRIVE_DIR =
  "/Users/ugurmac/Library/CloudStorage/GoogleDrive-yasayanugur@gmail.com/Drive'ım/web sitesi/deneme-sınav/2026-2027/yazılıya hazırlık/1. dönem 2. yazılı";

const ITEMS = [
  {
    grade: [5],
    title:
      '5. Sınıf Matematik 1. Dönem 2. Yazılıya Hazırlık Sınavı - 6 (MEB Senaryo 1 - Açık Uçlu)',
    type: 'deneme-sinav',
    srcStudent: '5_Sinif_1_Donem_2_Yazili_Ogrenci.pdf',
    srcSolution: '5_Sinif_1_Donem_2_Yazili_Cozumlu.pdf',
    driveStudent:
      '5_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_6_Senaryo_1_Ogrenci_Ugur_Yasayan.pdf',
    driveSolution:
      '5_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_6_Senaryo_1_Cozumlu_Ogretmen_Ugur_Yasayan.pdf',
    description:
      'MEB Senaryo 1 konu soru dağılım tablosuna tam uyumlu, 8 açık uçlu klasik soru içeren 100 puanlık 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: MAT.5.1.1 (Çok Basamaklı Doğal Sayıları Okuma, Yazma, Basamak Değeri ve Çözümleme), MAT.5.1.2 (Doğal Sayılarla Dört İşlem ve Kalanlı Bölme Problemleri), MAT.5.3.7 (Kesişen Çember Çifti ve Üçgen Kenar Özellikleri — Blender 3B çizimli), MAT.5.4.1 (Çevresi Verilen Dikdörtgenin Kenar Uzunlukları), MAT.5.4.2 (Birim Karelerden Yola Çıkarak Dikdörtgenin Alanı — Blender 3B güneş paneli sahası).',
    answer_key_text:
      'Soru 1 (10 P): a) Üç yüz yedi milyon kırk altı bin beş yüz doksan; b) 62 009 418; c) 2 035 698.\n' +
      'Soru 2 (10 P): a) On binler basamağı, basamak değeri 80 000, sayı değeri 8; b) 6 000 000 ve 6 000 (1 000 katı); c) (4×10 000 000)+(6×1 000 000)+(2×100 000)+(8×10 000)+(6×1 000)+(7×100)+(1×10)+(3×1).\n' +
      'Soru 3 (15 P): a) Plastik 760 kg, cam 1 855 kg; b) Toplam 3 863 kg, hedefe ulaşamamış (137 kg altında).\n' +
      'Soru 4 (15 P): a) 640 ÷ 46 = 13 kalan 42 -> en az 14 otobüs; b) 4 boş koltuk; c) 14×975 = 13 650 TL, bütçe yeterli (1 350 TL artar).\n' +
      'Soru 5 (15 P): a) AC = 7 km, BC = 9 km (yarıçap); b) AB = 28 − 16 = 12 km; c) Çeşitkenar üçgen.\n' +
      'Soru 6 (10 P): a) 1. eşkenar (8,8,8 cm), 2. ikizkenar (8,8,13 cm), 3. çeşitkenar (5,9,11 cm); b) 5 cm veya 9 cm.\n' +
      'Soru 7 (10 P): a) (1,12), (2,11), (3,10), (4,9), (5,8), (6,7) m; b) Kısa 4 m, uzun 9 m.\n' +
      'Soru 8 (15 P): a) 7×12 = 84 m²; b) K = 20 m², L = 21 m² (L, 1 m² fazla); c) 84 − 41 = 43 panel.',
  },
  {
    grade: [6],
    title:
      '6. Sınıf Matematik 1. Dönem 2. Yazılıya Hazırlık Sınavı - 6 (MEB Senaryo 1 - Açık Uçlu)',
    type: 'deneme-sinav',
    srcStudent: '6_Sinif_1_Donem_2_Yazili_Ogrenci.pdf',
    srcSolution: '6_Sinif_1_Donem_2_Yazili_Cozumlu.pdf',
    driveStudent:
      '6_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_6_Senaryo_1_Ogrenci_Ugur_Yasayan.pdf',
    driveSolution:
      '6_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_6_Senaryo_1_Cozumlu_Ogretmen_Ugur_Yasayan.pdf',
    description:
      'MEB Senaryo 1 konu soru dağılım tablosuna tam uyumlu, 7 açık uçlu klasik soru içeren 100 puanlık 1. dönem 2. yazılıya hazırlık sınavı. Kapsanan kazanımlar: MAT.6.1.5 (Ondalık Gösterimlerin Basamak Değerlerini Kesirlerle Yorumlama ve Çözümleme), MAT.6.1.6 (Kesir ve Bölme İlişkisi, Sonlu ve Devirli Ondalık Gösterim Örüntüleri), MAT.6.1.7 (Kesir, Ondalık ve Yüzde ile Çok Adımlı Gerçek Yaşam Problemleri), MAT.6.1.8 (Standart Uzunluk Ölçme Birimleri ve Dönüşümleri), MAT.6.5.1 (Kategorik ve Nicel Kesikli Veri Türleri, Sıklık Tablosu, Sütun Grafiği ve Veriye Dayalı Karar Verme).',
    answer_key_text:
      'Soru 1 (10 P): a) (5×1)+(3×1/10)+(0×1/100)+(8×1/1000) veya 5+3/10+8/1000; b) 3/10 ve 8/1000; c) 8/1000 -> 8/100, gerçek değerinden büyük yazılmıştır.\n' +
      'Soru 2 (15 P): a) 5÷4 = 5/4 = 1,25 (sonlu), 2÷3 = 2/3 = 0,6 devirli, 7÷6 = 7/6 = 1,16 (6 devirli); b) a÷b = a/b (b≠0), kalan 0 ise sonlu, tekrar ediyorsa devirli; c) 17/5 = 3 tam 2/5 = 3,4 kg.\n' +
      'Soru 3 (15 P): a) Bone 68 TL, gözlük 134,75 TL; b) 684 TL; c) En fazla 5 gözlük, 10,25 TL artar.\n' +
      'Soru 4 (15 P): a) 105 L; b) 30 L; c) 60 şişe.\n' +
      'Soru 5 (15 P): a) Liman uzaklığı km, kule yüksekliği m, cam kalınlığı mm; b) 2 450 m, 1,86 m, 0,7 cm; c) 15 parça.\n' +
      'Soru 6 (15 P): a) 1. nicel (kesikli), 2. kategorik; b) Sıklıklar: 3, 7, 5, 3, 2; toplam 20; c) En çok tekrar eden 3, %50.\n' +
      'Soru 7 (15 P): a) 200 ziyaretçi, fark 55; b) 70/200 = 7/20 = %35; c) Orkide ve Kaktüs (115 > 100, yarıdan fazla); Bonsai (15 kişi) için veriye dayalı öneri.',
  },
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
  if (!fs.existsSync(dest)) {
    fs.copyFileSync(srcPath, dest);
  }
  ensureDriveAppRunning();
  for (let i = 0; i < 90; i++) {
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
  console.log('=== 1. DÖNEM 2. YAZILI (SENARYO 1) — GOOGLE DRIVE + SUPABASE ===');
  console.log(`Mod: ${dryRun ? 'DRY-RUN' : 'CANLI (--confirm)'}\n`);

  if (!fs.existsSync(DRIVE_DIR)) {
    throw new Error(`Drive klasörü bulunamadı: ${DRIVE_DIR}`);
  }

  for (const item of ITEMS) {
    [item.title, item.description, item.answer_key_text, item.driveStudent, item.driveSolution].forEach((t) =>
      assertTextPrivacy(t, item.title),
    );
    assertPdfPrivacy(path.join(PDF_SRC_DIR, item.srcStudent));
    assertPdfPrivacy(path.join(PDF_SRC_DIR, item.srcSolution));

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
    console.log('\nDRY-RUN GEÇTİ. Canlıya almak için: node scripts/publish-yazili-hazirlik-2026-1-2.mjs --confirm');
    return;
  }

  const published = [];
  for (const item of ITEMS) {
    console.log(`\n[DRIVE] Yükleniyor: ${item.driveStudent}`);
    const fileUrl = uploadToDrive(path.join(PDF_SRC_DIR, item.srcStudent), item.driveStudent);
    console.log(`[DRIVE OK] ${fileUrl}`);

    console.log(`[DRIVE] Yükleniyor: ${item.driveSolution}`);
    const solutionUrl = uploadToDrive(path.join(PDF_SRC_DIR, item.srcSolution), item.driveSolution);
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
