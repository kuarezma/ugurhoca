#!/usr/bin/env node
/**
 * Kırık içerik bağlantılarını onarma ve eski dersmatematik.net kayıtlarını gizleme betiği.
 *
 * Varsayılan çalışma kuru (dry-run) moddur; veritabanına yazmaz.
 * Yazmak için `--apply --backup <dosya>` gereklidir.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, createAdminClient, parseArgs } from './import/utils.mjs';
import { assertPdfPrivacy, resolveWriteMode } from './lib/privacy-guard.mjs';

export const DRIVE_REPAIR_TARGETS = [
  {
    driveId: '1T6-8oC8jVqu2PK6OHAxYsnmNAQZ2W743',
    grade: 5,
    kind: 'student',
    localPath:
      '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
  },
  {
    driveId: '1ms83Mg-eP-E5YrPpS8sYfAfjCYVXXl9b',
    grade: 5,
    kind: 'solution',
    localPath:
      '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
  },
  {
    driveId: '1QmhHAF_ehea57L-1a198hypb6NY9dsjJ',
    grade: 6,
    kind: 'student',
    localPath:
      '/documents/ortak-yazili-2026-1-1/6_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
  },
  {
    driveId: '1uIh6RIq6d7MedF6XV_cbdvfUaXumczDj',
    grade: 6,
    kind: 'solution',
    localPath:
      '/documents/ortak-yazili-2026-1-1/6_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
  },
  {
    driveId: '1i6tUr-O4B2QnoM3DR2BUewD0TSNmXtxD',
    grade: 7,
    kind: 'student',
    localPath:
      '/documents/ortak-yazili-2026-1-1/7_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
  },
  {
    driveId: '1a8hnaIPESoAH8U-JQiq80A2yif9kCgiE',
    grade: 7,
    kind: 'solution',
    localPath:
      '/documents/ortak-yazili-2026-1-1/7_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
  },
  {
    driveId: '1mCRYzXTH1LVOtfG7Qul4C6zvslCyf8vQ',
    grade: 8,
    kind: 'student',
    localPath:
      '/documents/ortak-yazili-2026-1-1/8_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
  },
  {
    driveId: '1E9x22xFrlG6g6AqqmMXVWOPujiavs5So',
    grade: 8,
    kind: 'solution',
    localPath:
      '/documents/ortak-yazili-2026-1-1/8_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
  },
];

export const MAX_REPAIR_RECORDS = 4;
export const MAX_REPAIR_FIELDS = 8;
export const MAX_HIDE_RECORDS = 5;

export function resolveRepairMode(argv = process.argv) {
  const args = Array.isArray(argv) ? argv : [];
  if (args.includes('--dry-run')) {
    return resolveWriteMode(['--dry-run']);
  }
  if (args.includes('--apply')) {
    return resolveWriteMode(['--confirm']);
  }
  return resolveWriteMode(args);
}

export function findDriveTarget(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  return (
    DRIVE_REPAIR_TARGETS.find((target) => value.includes(target.driveId)) ??
    null
  );
}

export function isDersMatematikUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    const hostname = parsed.hostname.toLowerCase();
    return (
      hostname === 'dersmatematik.net' ||
      hostname.endsWith('.dersmatematik.net')
    );
  } catch {
    return false;
  }
}

export function rowMatchesExpectedGrade(row, expectedGrade) {
  const rawGrade = row?.grade;
  if (Array.isArray(rawGrade)) {
    return rawGrade.map(Number).includes(expectedGrade);
  }
  if (typeof rawGrade === 'number') {
    return rawGrade === expectedGrade;
  }
  if (typeof rawGrade === 'string' && rawGrade.trim() !== '') {
    return Number(rawGrade) === expectedGrade;
  }
  return false;
}

/**
 * Veritabanı satırlarını inceler ve onarım / gizleme / atlama planını saf olarak üretir.
 * Beklenen güvenlik sınırları aşılırsa hata fırlatır.
 */
export function planRepairs(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const repairs = [];
  const hides = [];
  const skipped = [];

  for (const row of list) {
    const candidateFields = ['file_url', 'solution_url'];
    if (typeof row?.thumbnail_url === 'string') {
      candidateFields.push('thumbnail_url');
    }

    const matchedTargets = [];
    for (const field of candidateFields) {
      const value = row?.[field];
      const target = findDriveTarget(value);
      if (target) {
        matchedTargets.push({ field, oldValue: value, target });
      }
    }

    if (matchedTargets.length > 0) {
      const mismatched = matchedTargets.filter(
        ({ target }) => !rowMatchesExpectedGrade(row, target.grade),
      );

      if (mismatched.length > 0) {
        const expectedGrades = [
          ...new Set(mismatched.map(({ target }) => target.grade)),
        ];
        skipped.push({
          id: row?.id ?? null,
          title: row?.title ?? '(başlıksız)',
          grade: row?.grade ?? null,
          expectedGrades,
          matchedFields: matchedTargets.map(({ field }) => field),
          reason: `Sınıf uyuşmazlığı: beklenen sınıf [${expectedGrades.join(', ')}], kayıttaki grade=${JSON.stringify(row?.grade ?? null)}`,
        });
      } else {
        const changes = [];
        const updatePayload = {};
        const previousValues = {};

        for (const { field, oldValue, target } of matchedTargets) {
          if (oldValue !== target.localPath) {
            changes.push({
              field,
              oldValue,
              newValue: target.localPath,
              driveId: target.driveId,
              expectedGrade: target.grade,
            });
            updatePayload[field] = target.localPath;
            previousValues[field] = oldValue;
          }
        }

        if (changes.length > 0) {
          const hasFileUrlChange = changes.some((c) => c.field === 'file_url');
          const thumbnailNote = hasFileUrlChange
            ? 'ContentCard küçük resmi file_url üzerinden türetilir (getGoogleDriveThumbnailUrl); file_url yerel yola dönünce Drive thumbnail çağrısı otomatik kalkar.'
            : null;

          repairs.push({
            id: row.id,
            title: row.title ?? '(başlıksız)',
            grade: row.grade,
            changes,
            updatePayload,
            previousValues,
            thumbnailNote,
          });
        }
      }
    }

    const dersMatematikFields = ['file_url', 'solution_url'].filter((field) =>
      isDersMatematikUrl(row?.[field]),
    );

    if (dersMatematikFields.length > 0 && row?.is_admin_only !== true) {
      hides.push({
        id: row.id,
        title: row.title ?? '(başlıksız)',
        grade: row.grade ?? null,
        matchedFields: dersMatematikFields,
        changes: [
          {
            field: 'is_admin_only',
            oldValue: row?.is_admin_only ?? false,
            newValue: true,
          },
        ],
        updatePayload: { is_admin_only: true },
        previousValues: { is_admin_only: row?.is_admin_only ?? false },
      });
    }
  }

  const totalRepairFields = repairs.reduce(
    (sum, item) => sum + item.changes.length,
    0,
  );

  if (repairs.length > MAX_REPAIR_RECORDS) {
    throw new Error(
      `Güvenlik sınırı aşıldı: onarılacak kayıt sayısı ${repairs.length}, en fazla ${MAX_REPAIR_RECORDS} olabilir.`,
    );
  }

  if (totalRepairFields > MAX_REPAIR_FIELDS) {
    throw new Error(
      `Güvenlik sınırı aşıldı: onarılacak alan sayısı ${totalRepairFields}, en fazla ${MAX_REPAIR_FIELDS} olabilir.`,
    );
  }

  if (hides.length > MAX_HIDE_RECORDS) {
    throw new Error(
      `Güvenlik sınırı aşıldı: gizlenecek kayıt sayısı ${hides.length}, en fazla ${MAX_HIDE_RECORDS} olabilir.`,
    );
  }

  return {
    repairs,
    hides,
    skipped,
    stats: {
      scanned: list.length,
      repairRecords: repairs.length,
      repairFields: totalRepairFields,
      hideRecords: hides.length,
      skippedRecords: skipped.length,
    },
  };
}

export function verifyAllLocalPdfs(
  publicDir = path.resolve(process.cwd(), 'public'),
) {
  for (const target of DRIVE_REPAIR_TARGETS) {
    const pdfPath = path.resolve(
      publicDir,
      target.localPath.replace(/^\//, ''),
    );
    assertPdfPrivacy(pdfPath);
  }
}

async function main() {
  const { dryRun } = resolveRepairMode(process.argv);
  const args = parseArgs(process.argv.slice(2));
  const backupArg = typeof args.backup === 'string' ? args.backup.trim() : '';

  if (!dryRun && !backupArg) {
    throw new Error(
      '--apply modunda çalıştırmak için --backup <dosya> parametresi zorunludur.',
    );
  }

  console.log('--- KIRIK İÇERİK BAĞLANTILARINI ONARMA BETİĞİ ---');
  console.log(
    `Çalışma Modu: ${dryRun ? 'KURU ÇALIŞTIRMA (DRY-RUN)' : 'CANLI YAZMA (--apply)'}`,
  );

  verifyAllLocalPdfs();
  console.log(
    `[PDF DENETİMİ ONAYLANDI] ${DRIVE_REPAIR_TARGETS.length} yerel PDF mevcut ve gizlilik denetiminden geçti.`,
  );

  loadEnv();
  const supabase = createAdminClient();

  const { data: rows, error: fetchError } = await supabase
    .from('documents')
    .select('id, title, grade, file_url, solution_url, is_admin_only');

  if (fetchError) {
    throw new Error(`documents tablosu okunamadı: ${fetchError.message}`);
  }

  const plan = planRepairs(rows);

  if (plan.skipped.length > 0) {
    console.log('\n[ATLANAN KAYITLAR]');
    for (const item of plan.skipped) {
      console.log(`- ${item.title} (${item.id}): ${item.reason}`);
    }
  }

  console.log('\n[ONARILACAK KAYITLAR]');
  if (plan.repairs.length === 0) {
    console.log('- Onarılacak kayıt bulunamadı.');
  } else {
    for (const item of plan.repairs) {
      for (const change of item.changes) {
        console.log(
          `- ${item.title} | ${change.field}: ${change.oldValue} -> ${change.newValue}`,
        );
      }
      if (item.thumbnailNote) {
        console.log(`  Küçük resim notu: ${item.thumbnailNote}`);
      }
    }
  }

  console.log('\n[GİZLENECEK KAYITLAR (is_admin_only=true)]');
  if (plan.hides.length === 0) {
    console.log('- Gizlenecek kayıt bulunamadı.');
  } else {
    for (const item of plan.hides) {
      console.log(
        `- ${item.title} | ${item.matchedFields.join(', ')} | is_admin_only: ${String(item.previousValues.is_admin_only)} -> true`,
      );
    }
  }

  console.log(
    `\nÖzet: taranan=${plan.stats.scanned}, onarım=${plan.stats.repairRecords} kayıt/${plan.stats.repairFields} alan, gizleme=${plan.stats.hideRecords} kayıt, atlanan=${plan.stats.skippedRecords}`,
  );

  if (dryRun) {
    console.log(
      '\n[DRY-RUN BİTTİ] Veritabanına yazılmadı. Uygulamak için: node scripts/repair-broken-links-2026-12.mjs --apply --backup <dosya>',
    );
    return;
  }

  const backupPath = path.resolve(process.cwd(), backupArg);
  const backupPayload = {
    createdAt: new Date().toISOString(),
    stats: plan.stats,
    repairs: plan.repairs.map((item) => ({
      id: item.id,
      title: item.title,
      grade: item.grade,
      previousValues: item.previousValues,
      nextValues: item.updatePayload,
    })),
    hides: plan.hides.map((item) => ({
      id: item.id,
      title: item.title,
      grade: item.grade,
      matchedFields: item.matchedFields,
      previousValues: item.previousValues,
      nextValues: item.updatePayload,
    })),
  };

  await fs.mkdir(path.dirname(backupPath), { recursive: true });
  await fs.writeFile(
    backupPath,
    `${JSON.stringify(backupPayload, null, 2)}\n`,
    'utf8',
  );
  console.log(`\n[YEDEK KAYDEDİLDİ] ${backupPath}`);

  const affectedIds = [];

  for (const item of plan.repairs) {
    const { error } = await supabase
      .from('documents')
      .update(item.updatePayload)
      .eq('id', item.id);
    if (error) {
      throw new Error(
        `Onarım güncellemesi başarısız (${item.id}): ${error.message}`,
      );
    }
    affectedIds.push(item.id);
  }

  for (const item of plan.hides) {
    const { error } = await supabase
      .from('documents')
      .update(item.updatePayload)
      .eq('id', item.id);
    if (error) {
      throw new Error(
        `Gizleme güncellemesi başarısız (${item.id}): ${error.message}`,
      );
    }
    if (!affectedIds.includes(item.id)) {
      affectedIds.push(item.id);
    }
  }

  if (affectedIds.length === 0) {
    console.log(
      '\n[DOĞRULAMA] Güncellenecek kayıt yoktu, veritabanı zaten güncel.',
    );
    return;
  }

  const { data: verifiedRows, error: verifyError } = await supabase
    .from('documents')
    .select('id, title, grade, file_url, solution_url, is_admin_only')
    .in('id', affectedIds);

  if (verifyError) {
    throw new Error(`Doğrulama sorgusu başarısız: ${verifyError.message}`);
  }

  const byId = new Map(verifiedRows.map((r) => [r.id, r]));
  for (const item of plan.repairs) {
    const verified = byId.get(item.id);
    if (!verified) {
      throw new Error(`Doğrulama hatası: kayıt bulunamadı (${item.id})`);
    }
    for (const [field, expectedValue] of Object.entries(item.updatePayload)) {
      if (verified[field] !== expectedValue) {
        throw new Error(
          `Doğrulama hatası (${item.id}.${field}): beklenen=${expectedValue}, okunan=${verified[field]}`,
        );
      }
    }
  }

  for (const item of plan.hides) {
    const verified = byId.get(item.id);
    if (!verified || verified.is_admin_only !== true) {
      throw new Error(
        `Doğrulama hatası (${item.id}.is_admin_only): beklenen=true, okunan=${verified?.is_admin_only}`,
      );
    }
  }

  console.log(
    `\n[DOĞRULAMA BAŞARILI] ${verifiedRows.length} kayıt tekrar okunarak teyit edildi.`,
  );
}

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  main().catch((err) => {
    console.error('Betiğin çalışmasında hata oluştu:', err);
    process.exit(1);
  });
}
