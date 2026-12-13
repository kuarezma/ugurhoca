// @vitest-environment node
import childProcess from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertPdfPrivacy } from './lib/privacy-guard.mjs';
import {
  DRIVE_REPAIR_TARGETS,
  planRepairs,
  resolveRepairMode,
} from './repair-broken-links-2026-12.mjs';

function hasPdftotext() {
  try {
    childProcess.execFileSync('pdftotext', ['-v'], {
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    return true;
  } catch {
    return false;
  }
}

describe('repair-broken-links-2026-12', () => {
  it('plans repairs for all 4 grades (8 fields) by Drive ID regardless of title', () => {
    const rows = [
      {
        id: 'doc-5',
        title: 'Eski Başlık A',
        grade: [5],
        file_url:
          'https://drive.google.com/file/d/1T6-8oC8jVqu2PK6OHAxYsnmNAQZ2W743/view',
        solution_url:
          'https://drive.google.com/open?id=1ms83Mg-eP-E5YrPpS8sYfAfjCYVXXl9b',
        is_admin_only: false,
      },
      {
        id: 'doc-6',
        title: 'Eski Başlık B',
        grade: [6],
        file_url:
          'https://drive.google.com/file/d/1QmhHAF_ehea57L-1a198hypb6NY9dsjJ/view',
        solution_url:
          'https://drive.google.com/uc?id=1uIh6RIq6d7MedF6XV_cbdvfUaXumczDj',
        is_admin_only: false,
      },
      {
        id: 'doc-7',
        title: 'Eski Başlık C',
        grade: [7],
        file_url:
          'https://drive.google.com/file/d/1i6tUr-O4B2QnoM3DR2BUewD0TSNmXtxD/view',
        solution_url:
          'https://drive.google.com/file/d/1a8hnaIPESoAH8U-JQiq80A2yif9kCgiE/view',
        is_admin_only: false,
      },
      {
        id: 'doc-8',
        title: 'Eski Başlık D',
        grade: [8],
        file_url:
          'https://drive.google.com/file/d/1mCRYzXTH1LVOtfG7Qul4C6zvslCyf8vQ/view',
        solution_url:
          'https://drive.google.com/file/d/1E9x22xFrlG6g6AqqmMXVWOPujiavs5So/view',
        is_admin_only: false,
      },
    ];

    const plan = planRepairs(rows);

    expect(plan.stats.repairRecords).toBe(4);
    expect(plan.stats.repairFields).toBe(8);
    expect(plan.stats.skippedRecords).toBe(0);
    expect(plan.repairs[0].updatePayload).toEqual({
      file_url:
        '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
      solution_url:
        '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
    });
    expect(plan.repairs[0].thumbnailNote).toContain('ContentCard');
  });

  it('skips and reports records when grade does not match Drive ID grade', () => {
    const rows = [
      {
        id: 'doc-mismatch',
        title: 'Yanlış Sınıf Kaydı',
        grade: [5],
        file_url:
          'https://drive.google.com/file/d/1QmhHAF_ehea57L-1a198hypb6NY9dsjJ/view',
        solution_url: null,
        is_admin_only: false,
      },
    ];

    const plan = planRepairs(rows);

    expect(plan.repairs).toHaveLength(0);
    expect(plan.skipped).toHaveLength(1);
    expect(plan.skipped[0].id).toBe('doc-mismatch');
    expect(plan.skipped[0].reason).toContain('Sınıf uyuşmazlığı');
  });

  it('is idempotent for already repaired and already hidden records', () => {
    const rows = [
      {
        id: 'doc-5-clean',
        title: '5. Sınıf Ortak Yazılı',
        grade: [5],
        file_url:
          '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Ogrenci.pdf',
        solution_url:
          '/documents/ortak-yazili-2026-1-1/5_Sinif_1_Donem_1_Ortak_Yazili_Ulke_Geneli_Cozumlu.pdf',
        is_admin_only: false,
      },
      {
        id: 'doc-old-hidden',
        title: 'Eski Site Kaydı',
        grade: [6],
        file_url: 'https://www.dersmatematik.net/dosya.pdf',
        solution_url: null,
        is_admin_only: true,
      },
    ];

    const plan = planRepairs(rows);

    expect(plan.repairs).toHaveLength(0);
    expect(plan.hides).toHaveLength(0);
    expect(plan.skipped).toHaveLength(0);
  });

  it('plans hiding for published dersmatematik.net records and throws if limit (>5) is exceeded', () => {
    const fiveRows = Array.from({ length: 5 }, (_, index) => ({
      id: `hide-${index + 1}`,
      title: `Eski Kayıt ${index + 1}`,
      grade: [6],
      file_url: `https://dersmatematik.net/pdf/${index + 1}.pdf`,
      solution_url: null,
      is_admin_only: false,
    }));

    const validPlan = planRepairs(fiveRows);
    expect(validPlan.hides).toHaveLength(5);
    expect(validPlan.hides[0].updatePayload).toEqual({ is_admin_only: true });

    const sixRows = [
      ...fiveRows,
      {
        id: 'hide-6',
        title: 'Eski Kayıt 6',
        grade: [7],
        file_url: null,
        solution_url: 'https://www.dersmatematik.net/cozum.pdf',
        is_admin_only: false,
      },
    ];

    expect(() => planRepairs(sixRows)).toThrow(/gizlenecek kayıt sayısı 6/i);
  });

  it('resolves dry-run by default and write mode only with --apply', () => {
    expect(resolveRepairMode(['node', 'script.mjs'])).toEqual({
      dryRun: true,
      confirmed: false,
    });
    expect(resolveRepairMode(['node', 'script.mjs', '--apply'])).toEqual({
      dryRun: false,
      confirmed: true,
    });
    expect(
      resolveRepairMode(['node', 'script.mjs', '--apply', '--dry-run']),
    ).toEqual({
      dryRun: true,
      confirmed: false,
    });
  });

  it('verifies all 8 target PDFs exist on disk and pass privacy guard', () => {
    expect(DRIVE_REPAIR_TARGETS).toHaveLength(8);
    const pdftotextAvailable = hasPdftotext();

    if (!pdftotextAvailable) {
      console.warn(
        'pdftotext ikilisi sistemde bulunamadığı için PDF metin gizlilik denetimi atlandı; yalnızca dosya varlığı doğrulanıyor.',
      );
    }

    for (const target of DRIVE_REPAIR_TARGETS) {
      const pdfPath = path.resolve(
        process.cwd(),
        'public',
        target.localPath.replace(/^\//, ''),
      );
      expect(fs.existsSync(pdfPath), `Eksik PDF: ${pdfPath}`).toBe(true);

      if (pdftotextAvailable) {
        expect(() => assertPdfPrivacy(pdfPath)).not.toThrow();
      }
    }
  });
});
