import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  cleanupExpiredNotifications,
  collectNotificationStoragePaths,
  extractSupportAttachmentPath,
  RETENTION_DAYS,
  type ExpiredNotificationRow,
} from './notificationRetention';

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  }),
}));

afterEach(() => vi.useRealTimers());

type Row = ExpiredNotificationRow;

const uid = '60000000-0000-4000-8000-00000000000a';
const otherUid = '60000000-0000-4000-8000-00000000000b';
const adminUid = '60000000-0000-4000-8000-0000000000ad';
const storageUrl = (path: string) =>
  `https://abcdefgh.supabase.co/storage/v1/object/sign/support-attachments/${path}?token=x`;

const row = (overrides: Partial<Row> & { id: string }): Row => ({
  user_id: uid,
  type: 'sent-message',
  message: null,
  metadata: null,
  ...overrides,
});

const createSupabaseMock = ({
  batches,
  adminIds = [adminUid],
  referencedPaths = [],
  removeResults = [],
  deleteResults = [],
  selectError = null,
}: {
  batches: Row[][];
  adminIds?: string[];
  referencedPaths?: string[];
  removeResults?: { data: unknown; error: { message: string } | null }[];
  deleteResults?: { data: unknown; error: unknown }[];
  selectError?: unknown;
}) => {
  const limit = vi.fn();
  batches.forEach((rows) =>
    limit.mockResolvedValueOnce({ data: rows, error: selectError }),
  );
  limit.mockResolvedValue({ data: [], error: selectError });
  const order = vi.fn().mockReturnValue({ limit });
  const lt = vi.fn().mockReturnValue({ order });
  const inTypes = vi.fn().mockReturnValue({ lt });

  const refOr = vi.fn((filter: string) =>
    Promise.resolve({
      count: referencedPaths.some((path) => filter.includes(path)) ? 1 : 0,
      error: null,
    }),
  );
  const select = vi.fn((_columns: string, options?: { head?: boolean }) =>
    options?.head ? { or: refOr } : { in: inTypes },
  );

  const deleteSelect = vi.fn();
  const deleteIn = vi.fn((_column: string, ids: string[]) => {
    const next = deleteResults.shift();
    deleteSelect.mockResolvedValueOnce(
      next ?? { data: ids.map((id) => ({ id })), error: null },
    );
    return { select: deleteSelect };
  });
  const deleteFn = vi.fn().mockReturnValue({ in: deleteIn });

  const profilesIn = vi.fn().mockResolvedValue({
    data: adminIds.map((id) => ({ id })),
    error: null,
  });
  const profilesSelect = vi.fn().mockReturnValue({ in: profilesIn });

  const remove = vi.fn();
  removeResults.forEach((result) => remove.mockResolvedValueOnce(result));
  remove.mockImplementation((paths: string[]) =>
    Promise.resolve({ data: paths.map((name) => ({ name })), error: null }),
  );
  const from = vi.fn((table: string) =>
    table === 'profiles'
      ? { select: profilesSelect }
      : { select, delete: deleteFn },
  );
  const storageFrom = vi.fn().mockReturnValue({ remove });

  return {
    client: {
      from,
      storage: { from: storageFrom },
    } as unknown as SupabaseClient,
    mocks: {
      from,
      select,
      inTypes,
      lt,
      order,
      limit,
      refOr,
      deleteFn,
      deleteIn,
      deleteSelect,
      profilesIn,
      remove,
      storageFrom,
    },
  };
};

describe('extractSupportAttachmentPath', () => {
  it('göreceli yolu ve support-attachments Storage URL’sini güvenli yola indirger', () => {
    expect(extractSupportAttachmentPath(`${uid}/a.png`)).toBe(`${uid}/a.png`);
    expect(extractSupportAttachmentPath(`support-attachments/${uid}/b.pdf`)).toBe(
      `${uid}/b.pdf`,
    );
    expect(extractSupportAttachmentPath(storageUrl(`${uid}/c.png`))).toBe(
      `${uid}/c.png`,
    );
    expect(
      extractSupportAttachmentPath(
        `/storage/v1/object/public/support-attachments/${uid}/d.png`,
      ),
    ).toBe(`${uid}/d.png`);
  });

  it('başka kova, yabancı alan adı ve traversal içeren değerleri reddeder', () => {
    expect(
      extractSupportAttachmentPath(
        `https://abcdefgh.supabase.co/storage/v1/object/public/avatars/${uid}/a.png`,
      ),
    ).toBeNull();
    expect(
      extractSupportAttachmentPath(
        `https://evil.example/storage/v1/object/public/support-attachments/${uid}/a.png`,
      ),
    ).toBeNull();
    expect(
      extractSupportAttachmentPath(storageUrl(`${uid}/../${otherUid}/a.png`)),
    ).toBeNull();
    expect(extractSupportAttachmentPath('../etc/passwd')).toBeNull();
    expect(extractSupportAttachmentPath('/mutlak/yol.png')).toBeNull();
    expect(extractSupportAttachmentPath(42)).toBeNull();
  });
});

describe('collectNotificationStoragePaths', () => {
  it('metadata, image_url, URL ekleri ve JSON mesaj eklerinden sahibin yollarını benzersiz toplar', () => {
    const paths = collectNotificationStoragePaths(
      [
        row({
          id: 'n1',
          message: 'düz metin',
          metadata: {
            attachments: [
              { path: `${uid}/a.png` },
              { path: `support-attachments/${uid}/b.pdf` },
              { url: storageUrl(`${uid}/u.png`) },
              { path: 'https://cdn.example.com/x.png' },
              { path: '../etc/passwd' },
              { path: 42 },
            ],
            image_url: `${uid}/a.png`,
          },
        }),
        row({
          id: 'n2',
          type: 'message',
          user_id: adminUid,
          message: JSON.stringify({
            sender_id: uid,
            text: 'Merhaba',
            attachments: [
              { path: `${uid}/c.webm` },
              { path: '/mutlak/yol.png' },
            ],
          }),
          metadata: { image_url: 'http://evil.example/x.png' },
        }),
        row({ id: 'n3', message: '{bozuk json', metadata: null }),
      ],
      new Set([adminUid]),
    );

    expect(paths).toEqual([
      `${uid}/a.png`,
      `${uid}/b.pdf`,
      `${uid}/u.png`,
      `${uid}/c.webm`,
    ]);
  });

  it('başka öğrencinin klasörünü, _unowned/ yolunu ve sahte message satırını asla toplamaz', () => {
    const foreign = `${otherUid}/kurban.png`;
    const paths = collectNotificationStoragePaths(
      [
        // Öğrenci kendi satırına başka öğrencinin yolunu yazar.
        row({
          id: 'sent',
          metadata: {
            attachments: [
              { path: foreign },
              { url: storageUrl(foreign) },
              { path: `_unowned/${otherUid}.png` },
            ],
            image_url: foreign,
          },
        }),
        // Admin olmayan öğrenci sahte type='message' + başka sender_id yazar.
        row({
          id: 'forged',
          type: 'message',
          user_id: uid,
          message: JSON.stringify({
            sender_id: otherUid,
            attachments: [{ path: foreign }],
          }),
          metadata: { sender_id: otherUid, image_url: foreign },
        }),
        // Admin gelen kutusu kopyasında sender_id ile uyuşmayan yol.
        row({
          id: 'admin-inbox',
          type: 'message',
          user_id: adminUid,
          message: JSON.stringify({
            sender_id: uid,
            attachments: [{ path: foreign }, { path: `${uid}/kendi.png` }],
          }),
        }),
        // Admin satırında geçersiz sender_id: hiçbir yol kabul edilmez.
        row({
          id: 'admin-invalid-sender',
          type: 'message',
          user_id: adminUid,
          message: JSON.stringify({
            sender_id: 'not-a-uuid',
            attachments: [{ path: `${adminUid}/x.png` }],
          }),
        }),
      ],
      new Set([adminUid]),
    );

    expect(paths).toEqual([`${uid}/kendi.png`]);
  });

  it('admin satırında sender_id yoksa metadata.sender_id kullanılır', () => {
    expect(
      collectNotificationStoragePaths(
        [
          row({
            id: 'n1',
            type: 'message',
            user_id: adminUid,
            metadata: {
              sender_id: uid,
              attachments: [{ path: `${uid}/m.png` }],
            },
          }),
        ],
        new Set([adminUid]),
      ),
    ).toEqual([`${uid}/m.png`]);
  });
});

describe('cleanupExpiredNotifications', () => {
  it('365 günden eski seçili türleri seçer, önce satırları sonra referanssız ekleri siler', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-01T12:00:00.000Z'));
    const { client, mocks } = createSupabaseMock({
      batches: [
        [
          row({
            id: 'n1',
            metadata: { attachments: [{ path: `${uid}/a.png` }] },
          }),
          row({ id: 'n2', type: 'moderation', message: 'metin', metadata: {} }),
        ],
      ],
    });

    const result = await cleanupExpiredNotifications(client);

    expect(RETENTION_DAYS).toBe(365);
    expect(mocks.from).toHaveBeenCalledWith('notifications');
    expect(mocks.select).toHaveBeenCalledWith(
      'id, user_id, type, message, metadata',
    );
    expect(mocks.inTypes).toHaveBeenCalledWith('type', [
      'message',
      'sent-message',
      'admin-message',
      'moderation',
      'report',
    ]);
    expect(mocks.lt).toHaveBeenCalledWith(
      'created_at',
      '2026-01-01T12:00:00.000Z',
    );
    expect(mocks.profilesIn).toHaveBeenCalledWith(
      'email',
      expect.arrayContaining(['admin@ugurhoca.com']),
    );
    expect(mocks.deleteIn).toHaveBeenCalledWith('id', ['n1', 'n2']);
    expect(mocks.deleteSelect).toHaveBeenCalledWith('id');
    expect(mocks.refOr).toHaveBeenCalledWith(
      expect.stringContaining(`message.like."*${uid}/a.png*"`),
    );
    expect(mocks.storageFrom).toHaveBeenCalledWith('support-attachments');
    expect(mocks.remove).toHaveBeenCalledWith([`${uid}/a.png`]);
    expect(mocks.deleteIn.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.remove.mock.invocationCallOrder[0],
    );
    expect(result).toEqual({
      deletedNotifications: 2,
      deletedStorageObjects: 1,
      retentionDays: 365,
    });
  });

  it('sent-message ve admin message kopyasındaki aynı URL/yol eki bir kez silinir', async () => {
    const shared = `${uid}/ortak.png`;
    const { client, mocks } = createSupabaseMock({
      batches: [
        [
          row({
            id: 'sent',
            type: 'sent-message',
            message: 'Fotoğraf',
            metadata: {
              sender_id: uid,
              attachments: [{ path: shared, url: storageUrl(shared) }],
              image_url: storageUrl(shared),
            },
          }),
          row({
            id: 'inbox',
            type: 'message',
            user_id: adminUid,
            message: JSON.stringify({
              sender_id: uid,
              attachments: [{ url: storageUrl(shared) }],
            }),
          }),
        ],
      ],
    });

    const result = await cleanupExpiredNotifications(client);

    expect(mocks.remove).toHaveBeenCalledTimes(1);
    expect(mocks.remove).toHaveBeenCalledWith([shared]);
    expect(result.deletedStorageObjects).toBe(1);
  });

  it('cross-student yol enjeksiyonunda başka öğrencinin dosyasını silmez', async () => {
    const foreign = `${otherUid}/kurban.png`;
    const { client, mocks } = createSupabaseMock({
      batches: [
        [
          row({
            id: 'forged',
            type: 'message',
            user_id: uid,
            message: JSON.stringify({
              sender_id: otherUid,
              attachments: [{ path: foreign }, { url: storageUrl(foreign) }],
            }),
            metadata: { image_url: foreign },
          }),
          row({
            id: 'sent',
            metadata: { attachments: [{ path: foreign }] },
          }),
        ],
      ],
    });

    const result = await cleanupExpiredNotifications(client);

    expect(mocks.deleteIn).toHaveBeenCalledWith('id', ['forged', 'sent']);
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(result).toEqual({
      deletedNotifications: 2,
      deletedStorageObjects: 0,
      retentionDays: 365,
    });
  });

  it('hâlâ başka bir bildirimde geçen eki korur', async () => {
    const { client, mocks } = createSupabaseMock({
      batches: [
        [
          row({
            id: 'n1',
            metadata: {
              attachments: [
                { path: `${uid}/paylasilan.png` },
                { path: `${uid}/tek.png` },
              ],
            },
          }),
        ],
      ],
      referencedPaths: [`${uid}/paylasilan.png`],
    });

    await cleanupExpiredNotifications(client);

    expect(mocks.remove).toHaveBeenCalledWith([`${uid}/tek.png`]);
  });

  it('yalnız gerçekten silinen satırların eklerini kaldırır', async () => {
    const { client, mocks } = createSupabaseMock({
      batches: [
        [
          row({ id: 'n1', metadata: { image_url: `${uid}/silindi.png` } }),
          row({ id: 'n2', metadata: { image_url: `${uid}/kaldi.png` } }),
        ],
      ],
      deleteResults: [{ data: [{ id: 'n1' }], error: null }],
    });

    const result = await cleanupExpiredNotifications(client);

    expect(mocks.remove).toHaveBeenCalledWith([`${uid}/silindi.png`]);
    expect(result.deletedNotifications).toBe(1);
  });

  it('ekler 100lük gruplar hâlinde silinir ve tam dolu toplu işten sonra yeni toplu iş seçilir', async () => {
    const fullBatch: Row[] = Array.from({ length: 100 }, (_, index) =>
      row({
        id: `n${index}`,
        metadata: {
          attachments: [
            { path: `${uid}/${index}-1.png` },
            { path: `${uid}/${index}-2.png` },
          ],
        },
      }),
    );
    const { client, mocks } = createSupabaseMock({
      batches: [fullBatch, [row({ id: 'son', metadata: {} })]],
    });

    const result = await cleanupExpiredNotifications(client);

    expect(mocks.remove).toHaveBeenCalledTimes(2);
    expect(mocks.remove.mock.calls[0][0]).toHaveLength(100);
    expect(mocks.remove.mock.calls[1][0]).toHaveLength(100);
    expect(mocks.limit).toHaveBeenCalledTimes(2);
    expect(mocks.deleteIn).toHaveBeenCalledTimes(2);
    expect(mocks.profilesIn).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      deletedNotifications: 101,
      deletedStorageObjects: 200,
      retentionDays: 365,
    });
  });

  it('süresi dolan bildirim yoksa hiçbir şey silmez', async () => {
    const { client, mocks } = createSupabaseMock({ batches: [] });

    await expect(cleanupExpiredNotifications(client)).resolves.toEqual({
      deletedNotifications: 0,
      deletedStorageObjects: 0,
      retentionDays: 365,
    });
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(mocks.deleteFn).not.toHaveBeenCalled();
    expect(mocks.profilesIn).not.toHaveBeenCalled();
  });

  it('Storage silme hatasını satırlar silindikten sonra cron raporuna taşır', async () => {
    const { client, mocks } = createSupabaseMock({
      batches: [[row({ id: 'n1', metadata: { image_url: `${uid}/a.png` } })]],
      removeResults: [{ data: null, error: { message: 'storage down' } }],
    });

    await expect(cleanupExpiredNotifications(client)).rejects.toThrow(
      /storage down.*1 bildirim/,
    );
    expect(mocks.deleteIn).toHaveBeenCalledWith('id', ['n1']);
  });

  it('seçim hatasını cron dispatcher’a iletir', async () => {
    const failure = new Error('select failed');
    const { client } = createSupabaseMock({
      batches: [[]],
      selectError: failure,
    });

    await expect(cleanupExpiredNotifications(client)).rejects.toBe(failure);
  });

  it('veritabanı silme hatasında ekleri silmez ve hatayı iletir', async () => {
    const failure = new Error('delete failed');
    const { client, mocks } = createSupabaseMock({
      batches: [[row({ id: 'n1', metadata: { image_url: `${uid}/a.png` } })]],
      deleteResults: [{ data: null, error: failure }],
    });

    await expect(cleanupExpiredNotifications(client)).rejects.toBe(failure);
    expect(mocks.remove).not.toHaveBeenCalled();
  });

  it('seçilen satırlar silinemiyorsa aynı satırlarda döngüye girmez', async () => {
    const { client, mocks } = createSupabaseMock({
      batches: [[row({ id: 'n1', metadata: {} })]],
      deleteResults: [{ data: [], error: null }],
    });

    await expect(cleanupExpiredNotifications(client)).rejects.toThrow(
      /0 satır/,
    );
    expect(mocks.limit).toHaveBeenCalledTimes(1);
  });
});
