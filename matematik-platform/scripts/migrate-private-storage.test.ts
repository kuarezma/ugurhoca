// @vitest-environment node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  MAX_SUPPORT_FILE_BYTES,
  buildPrivateSupportPath,
  collectSupportReferencesFromNotifications,
  extractLegacySupportFileName,
  formatMigrationReport,
  normalizeMimeType,
  parseMigrationFlags,
  planStorageMigration,
  resolveSupportMimeAndExt,
  rewriteNotificationRow,
  runMigration,
} from './migrate-private-storage.mjs';

type FakeBucketObject = {
  contentType: string;
  data: Uint8Array;
};

type FakeNotificationRow = {
  id: string;
  message: string | null;
  metadata: Record<string, unknown> | null;
  type: string;
  user_id: string;
};

function createFakeAdminClient(initial: {
  crashAfterNotificationUpdateOnCall?: number;
  documents: Record<string, { contentType: string; size: number }>;
  failNotificationUpdateOnCall?: number;
  failUploadOnCall?: number;
  notifications: FakeNotificationRow[];
}) {
  const buckets: Record<string, Map<string, FakeBucketObject>> = {
    documents: new Map(
      Object.entries(initial.documents).map(([name, info]) => [
        name,
        {
          contentType: info.contentType,
          data: new Uint8Array(info.size),
        },
      ]),
    ),
    'support-attachments': new Map(),
  };

  let notifications: FakeNotificationRow[] = initial.notifications.map(
    (row) => ({
      ...row,
      metadata: row.metadata
        ? (JSON.parse(JSON.stringify(row.metadata)) as Record<string, unknown>)
        : null,
    }),
  );

  const uploadCalls: Array<{
    blobType: string;
    contentType: string;
    path: string;
    upsert: boolean;
  }> = [];
  const removeCalls: Array<{ bucket: string; paths: string[] }> = [];
  let uploadAttempt = 0;
  let notificationUpdateAttempt = 0;

  const client = {
    from(table: string) {
      if (table !== 'notifications') {
        throw new Error(`Unexpected table ${table}`);
      }
      return {
        select() {
          let allowedTypes: string[] | null = null;
          const query = {
            in(_col: string, values: string[]) {
              allowedTypes = values;
              return query;
            },
            order() {
              return query;
            },
            async range(from: number, to: number) {
              const filtered = notifications
                .filter(
                  (row) => !allowedTypes || allowedTypes.includes(row.type),
                )
                .sort((a, b) => a.id.localeCompare(b.id));
              return {
                data: filtered.slice(from, to + 1).map((row) => ({
                  ...row,
                  metadata: row.metadata
                    ? (JSON.parse(JSON.stringify(row.metadata)) as Record<
                        string,
                        unknown
                      >)
                    : null,
                })),
                error: null,
              };
            },
          };
          return query;
        },
        update(updates: Partial<FakeNotificationRow>) {
          return {
            async eq(_col: string, id: string) {
              notificationUpdateAttempt += 1;
              if (
                initial.failNotificationUpdateOnCall &&
                notificationUpdateAttempt ===
                  initial.failNotificationUpdateOnCall
              ) {
                throw new Error(
                  'Simulated crash before notification DB update',
                );
              }
              const idx = notifications.findIndex((row) => row.id === id);
              if (idx < 0) {
                return { error: { message: 'Not found' } };
              }
              notifications[idx] = {
                ...notifications[idx],
                ...updates,
                metadata:
                  'metadata' in updates
                    ? updates.metadata
                      ? (JSON.parse(JSON.stringify(updates.metadata)) as Record<
                          string,
                          unknown
                        >)
                      : null
                    : notifications[idx].metadata,
              };
              if (
                initial.crashAfterNotificationUpdateOnCall &&
                notificationUpdateAttempt ===
                  initial.crashAfterNotificationUpdateOnCall
              ) {
                throw new Error('Simulated crash after notification DB update');
              }
              return { error: null };
            },
          };
        },
      };
    },
    storage: {
      from(bucket: string) {
        const store = buckets[bucket];
        if (!store) {
          throw new Error(`Unknown bucket ${bucket}`);
        }
        return {
          async download(objectPath: string) {
            const obj = store.get(objectPath);
            if (!obj) {
              return { data: null, error: { message: 'Object not found' } };
            }
            const blob = new Blob([obj.data as Uint8Array<ArrayBuffer>], {
              type: obj.contentType,
            });
            return { data: blob, error: null };
          },
          async list(
            folder: string,
            options: { limit?: number; offset?: number; search?: string } = {},
          ) {
            const prefix = folder ? `${folder}/` : '';
            const items: Array<{
              metadata: { mimetype: string; size: number };
              name: string;
            }> = [];
            for (const [fullPath, obj] of store.entries()) {
              if (!fullPath.startsWith(prefix)) continue;
              const remainder = fullPath.slice(prefix.length);
              if (remainder.includes('/')) continue;
              if (options.search && !remainder.includes(options.search)) {
                continue;
              }
              items.push({
                metadata: {
                  mimetype: obj.contentType,
                  size: obj.data.byteLength,
                },
                name: remainder,
              });
            }
            items.sort((a, b) => a.name.localeCompare(b.name));
            const offset = options.offset ?? 0;
            const limit = options.limit ?? 100;
            return { data: items.slice(offset, offset + limit), error: null };
          },
          async remove(paths: string[]) {
            removeCalls.push({ bucket, paths: [...paths] });
            for (const p of paths) {
              store.delete(p);
            }
            return { data: paths, error: null };
          },
          async upload(
            objectPath: string,
            blob: Blob,
            options: { contentType?: string; upsert?: boolean } = {},
          ) {
            uploadAttempt += 1;
            if (
              initial.failUploadOnCall &&
              uploadAttempt === initial.failUploadOnCall
            ) {
              throw new Error('Simulated crash mid-apply');
            }
            if (!options.upsert && store.has(objectPath)) {
              return { error: { message: 'The resource already exists' } };
            }
            const buf = new Uint8Array(await blob.arrayBuffer());
            const contentType = options.contentType || blob.type || '';
            uploadCalls.push({
              blobType: blob.type,
              contentType,
              path: objectPath,
              upsert: Boolean(options.upsert),
            });
            store.set(objectPath, { contentType, data: buf });
            return { data: { path: objectPath }, error: null };
          },
        };
      },
    },
  };

  return {
    buckets,
    client,
    getNotifications: () => notifications,
    removeCalls,
    setNotification(id: string, patch: Partial<FakeNotificationRow>) {
      notifications = notifications.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      );
    },
    uploadCalls,
  };
}

const tempDirs: string[] = [];

async function makeTempDir() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'f0a-migrate-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await fs.rm(dir, { force: true, recursive: true });
    }
  }
});

describe('migrate-private-storage pure helpers', () => {
  it('parses valid flags and rejects unknown, conflicting, missing-manifest, and in-repo manifest flags', async () => {
    const outsideDir = await makeTempDir();
    const outsideManifest = path.join(outsideDir, 'manifest.json');
    const fakeRepoRoot = path.join(outsideDir, 'repo');
    await fs.mkdir(fakeRepoRoot, { recursive: true });
    const insideManifest = path.join(fakeRepoRoot, 'manifest.json');

    expect(
      parseMigrationFlags(['node', 'script'], { repoRoot: fakeRepoRoot }),
    ).toEqual({
      apply: false,
      codeDeployed: false,
      deletePublic: false,
      dryRun: true,
      manifestPath: null,
      mode: 'dry-run',
      rollback: false,
    });

    expect(
      parseMigrationFlags(['node', 'script', '--dry-run'], {
        repoRoot: fakeRepoRoot,
      }).mode,
    ).toBe('dry-run');

    expect(
      parseMigrationFlags(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          outsideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toMatchObject({
      apply: true,
      codeDeployed: true,
      deletePublic: false,
      dryRun: false,
      mode: 'apply',
      rollback: false,
    });

    expect(() =>
      parseMigrationFlags(
        ['node', 'script', '--apply', '--manifest', outsideManifest],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/yeni kod yayında olmalı/);

    expect(() =>
      parseMigrationFlags(['node', 'script', '--dry-run', '--code-deployed'], {
        repoRoot: fakeRepoRoot,
      }),
    ).toThrow(/--code-deployed yalnız --apply ile kullanılır/);

    expect(() =>
      parseMigrationFlags(
        [
          'node',
          'script',
          '--rollback',
          '--code-deployed',
          '--manifest',
          outsideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/--code-deployed yalnız --apply ile kullanılır/);

    expect(
      parseMigrationFlags(
        ['node', 'script', '--delete-public', `--manifest=${outsideManifest}`],
        { repoRoot: fakeRepoRoot },
      ),
    ).toMatchObject({
      apply: false,
      deletePublic: true,
      dryRun: false,
      mode: 'delete-public',
      rollback: false,
    });

    expect(
      parseMigrationFlags(
        ['node', 'script', '--rollback', '--manifest', outsideManifest],
        { repoRoot: fakeRepoRoot },
      ),
    ).toMatchObject({
      apply: false,
      deletePublic: false,
      dryRun: false,
      mode: 'rollback',
      rollback: true,
    });

    // Bilinmeyen / çelişen / eksik manifest bayrakları hata vermeli (sessizce dry-run'a dönmemeli)
    expect(() =>
      parseMigrationFlags(['node', 'script', '--unknown'], {
        repoRoot: fakeRepoRoot,
      }),
    ).toThrow(/Bilinmeyen/);

    expect(() =>
      parseMigrationFlags(
        [
          'node',
          'script',
          '--apply',
          '--dry-run',
          '--manifest',
          outsideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/Çelişen/);

    expect(() =>
      parseMigrationFlags(
        [
          'node',
          'script',
          '--apply',
          '--delete-public',
          '--manifest',
          outsideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/Çelişen/);

    expect(() =>
      parseMigrationFlags(
        [
          'node',
          'script',
          '--delete-public',
          '--rollback',
          '--manifest',
          outsideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/Çelişen/);

    expect(() =>
      parseMigrationFlags(['node', 'script', '--apply', '--code-deployed'], {
        repoRoot: fakeRepoRoot,
      }),
    ).toThrow(/--manifest/);

    expect(() =>
      parseMigrationFlags(['node', 'script', '--delete-public'], {
        repoRoot: fakeRepoRoot,
      }),
    ).toThrow(/--manifest/);

    expect(() =>
      parseMigrationFlags(['node', 'script', '--rollback'], {
        repoRoot: fakeRepoRoot,
      }),
    ).toThrow(/--manifest/);

    expect(() =>
      parseMigrationFlags(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          insideManifest,
        ],
        { repoRoot: fakeRepoRoot },
      ),
    ).toThrow(/repo içine yazılamaz/);
  });

  it('derives deterministic sha256 paths and normalizes MIME types consistently with client', () => {
    const first = buildPrivateSupportPath('student-a', 'support_1_a.png');
    const second = buildPrivateSupportPath('student-a', 'support_1_a.png');
    expect(first).toBe(second);
    expect(first).toMatch(/^student-a\/[0-9a-f]{32}\.png$/);

    const unowned = buildPrivateSupportPath('_unowned', 'support_orphan.jpg');
    expect(unowned).toMatch(/^_unowned\/[0-9a-f]{32}\.jpg$/);

    expect(normalizeMimeType('audio/webm;codecs=opus')).toBe('audio/webm');
    expect(normalizeMimeType('VIDEO/WEBM; codecs=opus')).toBe('audio/webm');
    expect(
      resolveSupportMimeAndExt('application/pdf', 'support_x.pdf'),
    ).toEqual({ contentType: 'application/pdf', ext: 'pdf' });
    expect(normalizeMimeType('image/jpg')).toBe('image/jpeg');
    expect(
      resolveSupportMimeAndExt('video/webm;codecs=opus', 'support_ses.webm'),
    ).toEqual({
      contentType: 'audio/webm',
      ext: 'webm',
    });
    expect(
      resolveSupportMimeAndExt('image/jpg;charset=utf-8', 'support_foto.jpeg'),
    ).toEqual({
      contentType: 'image/jpeg',
      ext: 'jpg',
    });
  });

  it('extracts legacy filenames, collects references, plans unowned/oversized, and rewrites rows idempotently', () => {
    expect(
      extractLegacySupportFileName(
        'https://demo.supabase.co/storage/v1/object/public/documents/support_1710000_abc_soru.png?v=1',
      ),
    ).toBe('support_1710000_abc_soru.png');
    expect(extractLegacySupportFileName('student-a/uuid-1.png')).toBeNull();

    const notifications = [
      {
        id: 'n-1',
        type: 'message',
        user_id: 'admin-uid',
        message: JSON.stringify({
          sender_id: 'student-a',
          text: 'Sorum var',
          attachments: [
            {
              kind: 'image',
              name: 'soru.png',
              url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_1_a.png',
            },
          ],
        }),
        metadata: null,
      },
      {
        id: 'n-2',
        type: 'sent-message',
        user_id: 'student-a',
        message: 'Sorum var',
        metadata: {
          attachments: [
            {
              kind: 'image',
              name: 'soru.png',
              url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_1_a.png',
            },
          ],
          image_url:
            'https://demo.supabase.co/storage/v1/object/public/documents/support_1_a.png',
        },
      },
    ];

    const refs = collectSupportReferencesFromNotifications(notifications);
    expect([...(refs.get('support_1_a.png') ?? [])]).toEqual(['student-a']);

    const plan = planStorageMigration(
      [
        {
          name: 'support_1_a.png',
          metadata: { size: 1200, mimetype: 'image/png' },
        },
        {
          name: 'support_orphan.jpg',
          metadata: { size: 800, mimetype: 'image/jpg' },
        },
        {
          name: 'support_huge.png',
          metadata: { size: MAX_SUPPORT_FILE_BYTES + 1, mimetype: 'image/png' },
        },
        { name: 'resmi_belge.pdf', metadata: { size: 500 } },
      ],
      notifications,
    );

    expect(plan.totalSupportFiles).toBe(3);
    expect(plan.matched).toHaveLength(1);
    expect(plan.unowned).toHaveLength(1);
    expect(plan.unowned[0].targetPath).toMatch(/^_unowned\/[0-9a-f]{32}\.jpg$/);
    expect(plan.oversizedCount).toBe(1);

    const pathMap = new Map([['support_1_a.png', plan.matched[0].targetPath]]);
    const rewritten = rewriteNotificationRow(notifications[1], pathMap);
    expect(rewritten.changed).toBe(true);
    const secondPass = rewriteNotificationRow(
      { ...notifications[1], ...rewritten.updates },
      pathMap,
    );
    expect(secondPass.changed).toBe(false);
  });

  it('formats summary report using only counts without leaking PII, URLs, or IDs', () => {
    const report = formatMigrationReport({
      mode: 'dry-run',
      totalSupportFiles: 5,
      matchedCount: 3,
      unownedCount: 1,
      oversizedCount: 1,
      copiedCount: 0,
      skippedExistingCount: 0,
      verifiedCount: 0,
      rowsToUpdateCount: 7,
      rowsUpdatedCount: 0,
      deletedPublicCount: 0,
      rolledBackCount: 0,
      rollbackSkippedCount: 0,
      errorCount: 0,
    });

    expect(report).toContain('dry-run');
    expect(report).not.toMatch(/student-|https?:\/\/|support_/);
  });
});

describe('migrate-private-storage end-to-end flows', () => {
  it('runs dry-run -> interrupted apply -> resumed apply -> delete-public -> second delete-public (0 work) -> rollback refused', async () => {
    const tempDir = await makeTempDir();
    const repoRoot = path.join(tempDir, 'fake-repo');
    await fs.mkdir(repoRoot, { recursive: true });
    const manifestPath = path.join(tempDir, 'f0a-manifest.json');

    const logs: string[] = [];
    const logger = (line: string) => logs.push(line);

    const fake = createFakeAdminClient({
      documents: {
        'resmi_plan.pdf': { contentType: 'application/pdf', size: 100 },
        'support_1_a.png': { contentType: 'image/png', size: 256 },
        'support_2_ses.webm': {
          contentType: 'audio/webm;codecs=opus',
          size: 512,
        },
        'support_orphan.jpg': { contentType: 'image/jpg', size: 128 },
        'support_too_big.png': {
          contentType: 'image/png',
          size: MAX_SUPPORT_FILE_BYTES + 10,
        },
      },
      failUploadOnCall: 2,
      notifications: [
        {
          id: 'n-1',
          type: 'message',
          user_id: 'admin-uid',
          message: JSON.stringify({
            sender_id: 'student-a',
            text: 'Soru 1',
            attachments: [
              {
                kind: 'image',
                name: 'soru1.png',
                url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_1_a.png',
              },
            ],
          }),
          metadata: null,
        },
        {
          id: 'n-2',
          type: 'sent-message',
          user_id: 'student-a',
          message: 'Sesli soru',
          metadata: {
            attachments: [
              {
                kind: 'audio',
                name: 'ses.webm',
                url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_2_ses.webm',
              },
            ],
          },
        },
      ],
    });

    // 1. Kuru çalışma
    const dryStats = await runMigration(['node', 'script', '--dry-run'], {
      adminClient: fake.client,
      logger,
      repoRoot,
    });
    expect(dryStats.mode).toBe('dry-run');
    expect(dryStats.totalSupportFiles).toBe(4);
    expect(dryStats.matchedCount).toBe(2);
    expect(dryStats.unownedCount).toBe(1);
    expect(dryStats.oversizedCount).toBe(1);
    expect(dryStats.exitCode).toBe(2);
    expect(fake.buckets['support-attachments'].size).toBe(0);

    // 2. Yarıda kesilen --apply (2. yüklemede hata fırlatır)
    await expect(
      runMigration(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          manifestPath,
        ],
        {
          adminClient: fake.client,
          logger,
          repoRoot,
        },
      ),
    ).rejects.toThrow(/Simulated crash/);

    const statAfterCrash = await fs.stat(manifestPath);
    expect(statAfterCrash.mode & 0o777).toBe(0o600);
    expect(fake.uploadCalls).toHaveLength(1);

    // 3. Yeniden --apply (kaldığı yerden devam, mevcut eşit boyutlu dosya tekrar kopyalanmaz)
    const applyStats = await runMigration(
      [
        'node',
        'script',
        '--apply',
        '--code-deployed',
        '--manifest',
        manifestPath,
      ],
      { adminClient: fake.client, logger, repoRoot },
    );
    expect(applyStats.skippedExistingCount).toBe(1);
    expect(applyStats.copiedCount).toBe(2); // support_2_ses.webm + support_orphan.jpg (_unowned/)
    expect(applyStats.verifiedCount).toBe(3);
    expect(applyStats.oversizedCount).toBe(1);
    expect(applyStats.rowsUpdatedCount).toBe(2);
    expect(applyStats.exitCode).toBe(2); // oversized nedeniyle kod 2

    // audio/webm;codecs=opus -> Blob.type ve contentType olarak audio/webm (codecs parametresiz) yüklendi
    const sesUpload = fake.uploadCalls.find((c) => c.path.endsWith('.webm'));
    expect(sesUpload?.blobType).toBe('audio/webm');
    expect(sesUpload?.contentType).toBe('audio/webm');
    const orphanUpload = fake.uploadCalls.find((c) =>
      c.path.startsWith('_unowned/'),
    );
    expect(orphanUpload?.blobType).toBe('image/jpeg');
    expect(orphanUpload?.contentType).toBe('image/jpeg');

    const manifestAfterApply = JSON.parse(
      await fs.readFile(manifestPath, 'utf8'),
    );
    expect(manifestAfterApply.files).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          boyut: 256,
          durum: 'copied',
          eskiAd: 'support_1_a.png',
        }),
        expect.objectContaining({
          boyut: 512,
          durum: 'copied',
          eskiAd: 'support_2_ses.webm',
        }),
        expect.objectContaining({
          boyut: 128,
          durum: 'unowned',
          eskiAd: 'support_orphan.jpg',
        }),
        expect.objectContaining({
          boyut: MAX_SUPPORT_FILE_BYTES + 10,
          durum: 'oversized',
          eskiAd: 'support_too_big.png',
          yeniYol: null,
        }),
      ]),
    );
    expect(manifestAfterApply.notifications).toHaveLength(2);
    expect(manifestAfterApply.notifications[0]).toMatchObject({
      id: 'n-1',
      status: 'done',
    });
    expect(manifestAfterApply.notifications[0].originalMessage).toContain(
      'support_1_a.png',
    );

    // 4. --delete-public (yalnız manifestteki kopyalanmış + unowned dosyaları siler, oversized'a dokunmaz)
    const deleteStats = await runMigration(
      ['node', 'script', '--delete-public', '--manifest', manifestPath],
      { adminClient: fake.client, logger, repoRoot },
    );
    expect(deleteStats.deletedPublicCount).toBe(3);
    expect(deleteStats.oversizedCount).toBe(1);
    expect(deleteStats.exitCode).toBe(2);
    expect(fake.buckets.documents.has('support_1_a.png')).toBe(false);
    expect(fake.buckets.documents.has('support_2_ses.webm')).toBe(false);
    expect(fake.buckets.documents.has('support_orphan.jpg')).toBe(false);
    // 5 MB üstü dosya ve resmi doküman silinmedi
    expect(fake.buckets.documents.has('support_too_big.png')).toBe(true);
    expect(fake.buckets.documents.has('resmi_plan.pdf')).toBe(true);

    // 5. İkinci --delete-public -> 0 iş
    const removeCountBefore = fake.removeCalls.length;
    const secondDeleteStats = await runMigration(
      ['node', 'script', '--delete-public', '--manifest', manifestPath],
      { adminClient: fake.client, logger, repoRoot },
    );
    expect(secondDeleteStats.deletedPublicCount).toBe(0);
    expect(fake.removeCalls.length).toBe(removeCountBefore);

    // 6. Silme sonrası --rollback reddedilir
    await expect(
      runMigration(
        ['node', 'script', '--rollback', '--manifest', manifestPath],
        { adminClient: fake.client, logger, repoRoot },
      ),
    ).rejects.toThrow(/silindiği için geri alma reddedildi/);

    // Ekrana basılan tüm loglarda PII/URL/dosya adı sızıntısı yok
    expect(logs.join('\n')).not.toMatch(/student-|https?:\/\/|support_/);
  });

  it('rolls back notifications before delete-public and skips rows modified after migration', async () => {
    const tempDir = await makeTempDir();
    const repoRoot = path.join(tempDir, 'fake-repo');
    await fs.mkdir(repoRoot, { recursive: true });
    const manifestPath = path.join(tempDir, 'rollback-manifest.json');
    const logger = () => {};

    const originalN1Message = JSON.stringify({
      sender_id: 'student-a',
      text: 'İlk soru',
      attachments: [
        {
          kind: 'image',
          name: 'ilk.png',
          url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_10_a.png',
        },
      ],
    });
    const originalN2Metadata = {
      image_url:
        'https://demo.supabase.co/storage/v1/object/public/documents/support_11_b.jpg',
    };

    const fake = createFakeAdminClient({
      documents: {
        'support_10_a.png': { contentType: 'image/png', size: 300 },
        'support_11_b.jpg': { contentType: 'image/jpeg', size: 400 },
      },
      notifications: [
        {
          id: 'n-10',
          type: 'message',
          user_id: 'admin-uid',
          message: originalN1Message,
          metadata: null,
        },
        {
          id: 'n-11',
          type: 'admin-message',
          user_id: 'student-b',
          message: 'Cevap',
          metadata: originalN2Metadata,
        },
      ],
    });

    const applyStats = await runMigration(
      [
        'node',
        'script',
        '--apply',
        '--code-deployed',
        '--manifest',
        manifestPath,
      ],
      { adminClient: fake.client, logger, repoRoot },
    );
    expect(applyStats.exitCode).toBe(0);
    expect(applyStats.rowsUpdatedCount).toBe(2);

    // n-11 satırı dışarıdan değiştirilsin; rollback bu satıra dokunmamalı
    fake.setNotification('n-11', { message: 'Sonradan değiştirilmiş metin' });

    const rollbackStats = await runMigration(
      ['node', 'script', '--rollback', '--manifest', manifestPath],
      { adminClient: fake.client, logger, repoRoot },
    );
    expect(rollbackStats.exitCode).toBe(0);
    expect(rollbackStats.rolledBackCount).toBe(1);
    expect(rollbackStats.rollbackSkippedCount).toBe(1);

    const finalRows = fake.getNotifications();
    expect(finalRows.find((r) => r.id === 'n-10')?.message).toBe(
      originalN1Message,
    );
    expect(finalRows.find((r) => r.id === 'n-11')?.message).toBe(
      'Sonradan değiştirilmiş metin',
    );
  });

  it('writes pending before DB update, resumes pending to done on re-apply, and rolls back both pending and done rows', async () => {
    const tempDir = await makeTempDir();
    const repoRoot = path.join(tempDir, 'fake-repo');
    await fs.mkdir(repoRoot, { recursive: true });
    const manifestA = path.join(tempDir, 'pending-resume.json');
    const manifestB = path.join(tempDir, 'pending-rollback.json');
    const logger = () => {};

    const createRows = (): FakeNotificationRow[] => [
      {
        id: 'n-20',
        type: 'message',
        user_id: 'admin-uid',
        message: JSON.stringify({
          sender_id: 'student-a',
          text: 'Soru 20',
          attachments: [
            {
              kind: 'image',
              name: 's20.png',
              url: 'https://demo.supabase.co/storage/v1/object/public/documents/support_20_a.png',
            },
          ],
        }),
        metadata: null,
      },
      {
        id: 'n-21',
        type: 'admin-message',
        user_id: 'student-b',
        message: 'Yanıt 21',
        metadata: {
          image_url:
            'https://demo.supabase.co/storage/v1/object/public/documents/support_21_b.jpg',
        },
      },
      {
        id: 'n-22',
        type: 'sent-message',
        user_id: 'student-a',
        message: 'Soru 22',
        metadata: {
          image_url:
            'https://demo.supabase.co/storage/v1/object/public/documents/support_22_a.png',
        },
      },
    ];

    // Senaryo A: 2. bildirim DB'de güncellendikten hemen sonra, manifest 'done' yapılmadan kesinti
    const fakeA = createFakeAdminClient({
      crashAfterNotificationUpdateOnCall: 2,
      documents: {
        'support_20_a.png': { contentType: 'image/png', size: 100 },
        'support_21_b.jpg': { contentType: 'image/jpeg', size: 200 },
        'support_22_a.png': { contentType: 'image/png', size: 150 },
      },
      notifications: createRows(),
    });

    await expect(
      runMigration(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          manifestA,
        ],
        { adminClient: fakeA.client, logger, repoRoot },
      ),
    ).rejects.toThrow(/Simulated crash after notification DB update/);

    const manifestAfterPostUpdateCrash = JSON.parse(
      await fs.readFile(manifestA, 'utf8'),
    );
    expect(manifestAfterPostUpdateCrash.notifications).toHaveLength(2);
    expect(manifestAfterPostUpdateCrash.notifications[0].status).toBe('done');
    expect(manifestAfterPostUpdateCrash.notifications[1]).toMatchObject({
      id: 'n-21',
      status: 'pending',
    });
    expect(
      manifestAfterPostUpdateCrash.notifications[1].originalMetadata,
    ).toEqual({
      image_url:
        'https://demo.supabase.co/storage/v1/object/public/documents/support_21_b.jpg',
    });

    // Yeniden --apply: pending olan n-21 satırını done'a tamamlamalı, n-22'yi güncelleyip done yapmalı
    const resumeStats = await runMigration(
      ['node', 'script', '--apply', '--code-deployed', '--manifest', manifestA],
      { adminClient: fakeA.client, logger, repoRoot },
    );
    expect(resumeStats.exitCode).toBe(0);
    expect(resumeStats.rowsUpdatedCount).toBe(1);

    const manifestAfterResume = JSON.parse(
      await fs.readFile(manifestA, 'utf8'),
    );
    expect(
      manifestAfterResume.notifications.map(
        (n: { id: string; status: string }) => [n.id, n.status],
      ),
    ).toEqual([
      ['n-20', 'done'],
      ['n-21', 'done'],
      ['n-22', 'done'],
    ]);

    // Senaryo B: 1. satır done, 2. satır DB sonrası kesinti nedeniyle pending (DB yeni değerde) ->
    // --rollback hem done (n-20) hem pending (n-21) satırlarının ikisini de geri alır.
    const fakeB = createFakeAdminClient({
      crashAfterNotificationUpdateOnCall: 2,
      documents: {
        'support_20_a.png': { contentType: 'image/png', size: 100 },
        'support_21_b.jpg': { contentType: 'image/jpeg', size: 200 },
        'support_22_a.png': { contentType: 'image/png', size: 150 },
      },
      notifications: createRows(),
    });

    await expect(
      runMigration(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          manifestB,
        ],
        { adminClient: fakeB.client, logger, repoRoot },
      ),
    ).rejects.toThrow(/Simulated crash after notification DB update/);

    const manifestBeforeRollback = JSON.parse(
      await fs.readFile(manifestB, 'utf8'),
    );
    expect(
      manifestBeforeRollback.notifications.map(
        (n: { id: string; status: string }) => [n.id, n.status],
      ),
    ).toEqual([
      ['n-20', 'done'],
      ['n-21', 'pending'],
    ]);

    const rollbackStats = await runMigration(
      ['node', 'script', '--rollback', '--manifest', manifestB],
      { adminClient: fakeB.client, logger, repoRoot },
    );
    expect(rollbackStats.exitCode).toBe(0);
    expect(rollbackStats.rolledBackCount).toBe(2); // n-20 (done) + n-21 (pending)
    expect(rollbackStats.rollbackSkippedCount).toBe(0);

    const restoredRows = fakeB.getNotifications();
    expect(restoredRows.find((r) => r.id === 'n-20')?.message).toContain(
      'support_20_a.png',
    );
    expect(
      (
        restoredRows.find((r) => r.id === 'n-21')?.metadata as {
          image_url: string;
        }
      ).image_url,
    ).toContain('support_21_b.jpg');

    // Senaryo C: DB güncellemesi ÖNCESİ kesintide pending kalan satır (DB hâlâ özgün değerde) ->
    // --rollback done satırı geri alır, DB'si değişmemiş pending satırı atlar.
    const manifestC = path.join(tempDir, 'pending-pre-db-rollback.json');
    const fakeC = createFakeAdminClient({
      documents: {
        'support_20_a.png': { contentType: 'image/png', size: 100 },
        'support_21_b.jpg': { contentType: 'image/jpeg', size: 200 },
        'support_22_a.png': { contentType: 'image/png', size: 150 },
      },
      failNotificationUpdateOnCall: 2,
      notifications: createRows(),
    });

    await expect(
      runMigration(
        [
          'node',
          'script',
          '--apply',
          '--code-deployed',
          '--manifest',
          manifestC,
        ],
        { adminClient: fakeC.client, logger, repoRoot },
      ),
    ).rejects.toThrow(/Simulated crash before notification DB update/);

    const rollbackCStats = await runMigration(
      ['node', 'script', '--rollback', '--manifest', manifestC],
      { adminClient: fakeC.client, logger, repoRoot },
    );
    expect(rollbackCStats.exitCode).toBe(0);
    expect(rollbackCStats.rolledBackCount).toBe(1);
    expect(rollbackCStats.rollbackSkippedCount).toBe(1);

    const restoredRowsC = fakeC.getNotifications();
    expect(restoredRowsC.find((r) => r.id === 'n-20')?.message).toContain(
      'support_20_a.png',
    );
    expect(
      (
        restoredRowsC.find((r) => r.id === 'n-21')?.metadata as {
          image_url: string;
        }
      ).image_url,
    ).toContain('support_21_b.jpg');
  });
});
