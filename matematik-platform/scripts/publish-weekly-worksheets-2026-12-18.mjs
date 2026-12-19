#!/usr/bin/env node
/**
 * 13. Hafta (14–18 Aralık 2026 — Ek Yeni Testler) + 14. Hafta (21–25 Aralık 2026)
 * 5, 6, 7 ve 8. Sınıf Yaprak Testleri (Toplam 8 Test / 16 PDF)
 * Gizlilik Kapısı + Google Drive Desktop Senkronizasyonu + Supabase public.documents Yayınlama Betiği
 *
 * Kullanım:
 *   node scripts/publish-weekly-worksheets-2026-12-18.mjs             # Dry-run (yalnız gizlilik + sayfa + DB kontrolü)
 *   node scripts/publish-weekly-worksheets-2026-12-18.mjs --confirm   # Canlı Drive kopyalama + Supabase kayıt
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

const DIST_DIR = path.resolve(
  process.cwd(),
  'scripts',
  'yaprak_test_2026_w13_w14',
  'dist',
);

const DRIVE_BASE =
  "/Users/ugurmac/Library/CloudStorage/GoogleDrive-yasayanugur@gmail.com/Drive'ım/web sitesi/yaprak test/2026-2027";

const MANIFEST_PATH = path.join(DIST_DIR, 'manifest.json');

function ensureDriveAppRunning() {
  try {
    execFileSync('pgrep', ['-x', 'Google Drive'], { stdio: 'ignore' });
  } catch {
    try {
      execFileSync('open', ['-g', '-a', '/Applications/Google Drive.app'], {
        stdio: 'ignore',
      });
    } catch {
      // ignore
    }
  }
}

function getPdfPageCount(pdfPath) {
  const info = execFileSync('pdfinfo', [pdfPath], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const match = info.match(/^Pages:\s+(\d+)/m);
  if (!match) {
    throw new Error(`Sayfa sayısı okunamadı: ${pdfPath}`);
  }
  return Number.parseInt(match[1], 10);
}

function getDriveItemId(filePath, retries = 40) {
  ensureDriveAppRunning();
  for (let i = 0; i < retries; i++) {
    try {
      const id = execFileSync(
        'xattr',
        ['-p', 'com.google.drivefs.item-id#S', filePath],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ).trim();
      if (id && !id.startsWith('local-')) {
        return id;
      }
    } catch {
      // henüz senkronize olmadı
    }
    execFileSync('sleep', ['2']);
  }
  throw new Error(`Google Drive File ID alınamadı: ${filePath}`);
}

function buildWorksheetDescription({ order, outcome, cleanDescription }) {
  const meta = JSON.stringify({ order, outcome });
  return `__WS_META__${meta}\n${cleanDescription}`;
}

async function main() {
  const { dryRun } = resolveWriteMode(process.argv);
  console.log(
    '=== 13. HAFTA (EK) + 14. HAFTA YAPRAK TEST YAYINLAMA HATTI (8 TEST / 16 PDF) ===',
  );
  console.log(`Mod: ${dryRun ? 'DRY-RUN' : 'CANLI (--confirm)'}\n`);

  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Manifest bulunamadı: ${MANIFEST_PATH}`);
  }

  const items = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const results = [];

  for (const item of items) {
    const studentPdfPath = path.join(DIST_DIR, item.studentFile);
    const teacherPdfPath = path.join(DIST_DIR, item.teacherFile);

    const description = buildWorksheetDescription({
      order: item.order,
      outcome: item.outcome,
      cleanDescription: item.cleanDescription,
    });

    // 1. Sayfa sayısı kontrolü (tam 2 sayfa A4 zorunluluğu)
    const studentPages = getPdfPageCount(studentPdfPath);
    const teacherPages = getPdfPageCount(teacherPdfPath);
    if (studentPages !== 2 || teacherPages !== 2) {
      throw new Error(
        `[${item.grade}. Sınıf] 2 sayfa kuralı ihlali! Öğrenci=${studentPages}, Öğretmen=${teacherPages}`,
      );
    }

    // 2. Metin ve PDF Gizlilik Kapısı (privacy-guard.mjs + pdftotext)
    assertTextPrivacy(item.title, `${item.grade}. Sınıf title`);
    assertTextPrivacy(item.studentFile, `${item.grade}. Sınıf studentFile`);
    assertTextPrivacy(item.teacherFile, `${item.grade}. Sınıf teacherFile`);
    assertTextPrivacy(description, `${item.grade}. Sınıf description`);
    assertTextPrivacy(item.answerKeyText, `${item.grade}. Sınıf answerKeyText`);
    assertPdfPrivacy(studentPdfPath);
    assertPdfPrivacy(teacherPdfPath);

    console.log(
      `[OK] ${item.grade}. Sınıf gizlilik ve 2-sayfa kontrolü geçti (${item.studentFile})`,
    );

    const { data: existing, error: searchError } = await supabase
      .from('documents')
      .select('id, title, file_url, solution_url')
      .eq('title', item.title)
      .maybeSingle();

    if (searchError) {
      throw new Error(
        `Supabase sorgu hatası (${item.title}): ${searchError.message}`,
      );
    }

    if (dryRun) {
      results.push({
        action: existing ? 'DRY-RUN (UPDATE)' : 'DRY-RUN (INSERT)',
        grade: item.grade,
        order: item.order,
        id: existing?.id || 'NEW',
        title: item.title,
      });
      continue;
    }

    // 3. Google Drive Desktop klasörüne kopyala ve File ID oku
    const driveGradeDir = path.join(DRIVE_BASE, `${item.grade}. Sınıf`);
    fs.mkdirSync(driveGradeDir, { recursive: true });

    const studentDriveDest = path.join(driveGradeDir, item.studentFile);
    const teacherDriveDest = path.join(driveGradeDir, item.teacherFile);

    fs.copyFileSync(studentPdfPath, studentDriveDest);
    fs.copyFileSync(teacherPdfPath, teacherDriveDest);

    const studentDriveId = getDriveItemId(studentDriveDest);
    const teacherDriveId = getDriveItemId(teacherDriveDest);

    const fileUrl = `https://drive.google.com/file/d/${studentDriveId}/view?usp=sharing`;
    const solutionUrl = `https://drive.google.com/file/d/${teacherDriveId}/view?usp=sharing`;

    console.log(
      `[DRIVE] ${item.grade}. Sınıf -> Öğrenci ID: ${studentDriveId} | Çözümlü ID: ${teacherDriveId}`,
    );

    // 4. Supabase public.documents idempotent ekle / güncelle
    const payload = {
      title: item.title,
      grade: [item.grade],
      type: 'yaprak-test',
      file_name: item.studentFile,
      file_url: fileUrl,
      solution_url: solutionUrl,
      description,
      answer_key_text: item.answerKeyText,
      is_admin_only: false,
      is_new: true,
      rating: 5,
    };

    if (existing) {
      const { data: updated, error: updateError } = await supabase
        .from('documents')
        .update(payload)
        .eq('id', existing.id)
        .select('id, title, grade, type, file_url, solution_url, created_at')
        .single();

      if (updateError) {
        throw new Error(
          `Supabase güncelleme hatası (${item.title}): ${updateError.message}`,
        );
      }
      results.push({
        action: 'UPDATED',
        grade: item.grade,
        order: item.order,
        studentDriveId,
        teacherDriveId,
        document: updated,
      });
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from('documents')
        .insert({
          ...payload,
          downloads: 0,
          views: 0,
          likes: 0,
          comments_count: 0,
          created_at: new Date().toISOString(),
        })
        .select('id, title, grade, type, file_url, solution_url, created_at')
        .single();

      if (insertError) {
        throw new Error(
          `Supabase ekleme hatası (${item.title}): ${insertError.message}`,
        );
      }
      results.push({
        action: 'INSERTED',
        grade: item.grade,
        order: item.order,
        studentDriveId,
        teacherDriveId,
        document: inserted,
      });
    }
  }

  console.log('\n=== SONUÇ ÖZETİ ===');
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error('HATA:', err.message || err);
  process.exit(1);
});
