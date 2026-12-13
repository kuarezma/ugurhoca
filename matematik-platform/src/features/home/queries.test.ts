import {
  SUPPORT_IMAGE_MAX_BYTES,
  clearUserAssignmentsCache,
  compressSupportImageFile,
  fetchUserAssignments,
  fetchHomeDocuments,
  uploadSupportFiles,
  validateSupportImageFile,
} from '@/features/home/queries';
import { supabase } from '@/lib/supabase/client';

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: { user: { id: 'student-1' } } },
        error: null,
      }),
    },
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
  },
}));

const createFile = (type: string, size: number, name = 'upload.bin') =>
  new File([new Uint8Array(size)], name, { type });

describe('home queries support image validation', () => {
  it.each([
    ['image/jpeg', 'photo.jpg'],
    ['image/png', 'photo.png'],
    ['image/webp', 'photo.webp'],
  ])('accepts %s support images', (type, name) => {
    expect(() =>
      validateSupportImageFile(createFile(type, 1024, name)),
    ).not.toThrow();
  });

  it('rejects non-image files', () => {
    expect(() =>
      validateSupportImageFile(createFile('application/pdf', 1024, 'file.pdf')),
    ).toThrow('Sadece JPG, PNG veya WebP görsel eklenebilir.');
  });

  it('rejects PDF or non-image files in uploadSupportFiles by default', async () => {
    await expect(
      uploadSupportFiles([createFile('application/pdf', 1024, 'test.pdf')]),
    ).rejects.toThrow('Sadece JPG, PNG veya WebP görsel eklenebilir.');
  });

  it('allows large images so they can be compressed before upload', () => {
    expect(() =>
      validateSupportImageFile(
        createFile('image/jpeg', SUPPORT_IMAGE_MAX_BYTES + 1, 'large.jpg'),
      ),
    ).not.toThrow();
  });

  it('keeps already small images under the upload limit unchanged', async () => {
    const smallImage = createFile('image/jpeg', 1024, 'small.jpg');

    await expect(compressSupportImageFile(smallImage)).resolves.toBe(
      smallImage,
    );
  });

  it('uploads support images into private support-attachments bucket under owner folder and returns path', async () => {
    const upload = vi.fn().mockImplementation(async (path: string) => ({
      data: { path },
      error: null,
    }));
    vi.mocked(supabase.storage.from).mockReturnValue({
      upload,
    } as never);

    const results = await uploadSupportFiles(
      [createFile('image/jpeg', 1024, 'small.jpg')],
      {
        imagesOnly: true,
        ownerUserId: 'student-42',
      },
    );

    expect(supabase.storage.from).toHaveBeenCalledWith('support-attachments');
    expect(results).toHaveLength(1);
    expect(results[0]).toEqual({
      kind: 'image',
      name: 'small.jpg',
      path: expect.stringMatching(/^student-42\/[\da-f-]+\.jpg$/),
    });

    const uploadedFile = upload.mock.calls[0]?.[1] as File;
    expect(uploadedFile.size).toBeLessThanOrEqual(SUPPORT_IMAGE_MAX_BYTES);
    expect(uploadedFile.type).toBe('image/jpeg');
  });

  it('automatically applies compression to image files and falls back to session user folder', async () => {
    const upload = vi.fn().mockImplementation(async (path: string) => ({
      data: { path },
      error: null,
    }));
    vi.mocked(supabase.storage.from).mockReturnValue({
      upload,
    } as never);

    const results = await uploadSupportFiles([
      createFile('image/png', 1024, 'auto.png'),
    ]);

    expect(supabase.storage.from).toHaveBeenCalledWith('support-attachments');
    expect(results).toEqual([
      {
        kind: 'image',
        name: 'auto.png',
        path: expect.stringMatching(/^student-1\/[\da-f-]+\.png$/),
      },
    ]);

    const uploadedFile = upload.mock.calls[0]?.[1] as File;
    expect(uploadedFile.size).toBeLessThanOrEqual(SUPPORT_IMAGE_MAX_BYTES);
  });

  it('normalizes image/jpg to image/jpeg before uploading support attachments', async () => {
    const upload = vi.fn().mockImplementation(async (path: string) => ({
      data: { path },
      error: null,
    }));
    vi.mocked(supabase.storage.from).mockReturnValue({
      upload,
    } as never);

    await uploadSupportFiles([createFile('image/jpg', 512, 'foto.jpg')], {
      imagesOnly: true,
      ownerUserId: 'student-42',
    });

    const uploadedFile = upload.mock.calls[0]?.[1] as File;
    const uploadOptions = upload.mock.calls[0]?.[2] as { contentType: string };
    expect(uploadedFile.type).toBe('image/jpeg');
    expect(uploadOptions.contentType).toBe('image/jpeg');
  });

  it('cleans up already uploaded files via Promise.allSettled when another attachment fails and preserves the original error', async () => {
    let call = 0;
    const upload = vi.fn().mockImplementation(async (path: string) => {
      call += 1;
      if (call === 1) {
        return { data: { path }, error: null };
      }
      return { data: null, error: new Error('İkinci ek yüklenemedi') };
    });
    const remove = vi.fn().mockRejectedValue(new Error('Silme hatası'));
    vi.mocked(supabase.storage.from).mockReturnValue({
      remove,
      upload,
    } as never);

    await expect(
      uploadSupportFiles(
        [
          createFile('image/png', 512, 'birinci.png'),
          createFile('image/png', 512, 'ikinci.png'),
        ],
        { imagesOnly: true, ownerUserId: 'student-42' },
      ),
    ).rejects.toThrow('İkinci ek yüklenemedi');

    const firstUploadedPath = upload.mock.calls[0]?.[0] as string;
    expect(remove).toHaveBeenCalledWith([firstUploadedPath]);
  });
});

describe('fetchUserAssignments caching and deduplication', () => {
  it('deduplicates concurrent calls and caches results', async () => {
    clearUserAssignmentsCache();
    const mockOrder = vi.fn().mockResolvedValue({ data: [] });
    const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
    const mockFrom = vi.fn().mockReturnValue({ select: mockSelect });
    vi.mocked(supabase.from).mockImplementation(mockFrom as never);

    const [r1, r2, r3] = await Promise.all([
      fetchUserAssignments('user-abc'),
      fetchUserAssignments('user-abc'),
      fetchUserAssignments('user-abc'),
    ]);

    expect(r1).toEqual([]);
    expect(r2).toEqual([]);
    expect(r3).toEqual([]);
    // Only 2 calls to supabase.from (shared_documents and notifications)
    expect(mockFrom).toHaveBeenCalledTimes(2);

    // Subsequent call should hit cache
    await fetchUserAssignments('user-abc');
    expect(mockFrom).toHaveBeenCalledTimes(2);

    // After clearing cache, should call again
    clearUserAssignmentsCache('user-abc');
    await fetchUserAssignments('user-abc');
    expect(mockFrom).toHaveBeenCalledTimes(4);
  });
});

describe('fetchHomeDocuments', () => {
  it('sınıf filtresini limit öncesinde uygular ve 10 saniyelik sinyal kullanır', async () => {
    const signal = new AbortController().signal;
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(signal);
    const builder = {
      select: vi.fn(),
      contains: vi.fn(),
      order: vi.fn(),
      limit: vi.fn(),
      abortSignal: vi.fn(),
    };
    builder.select.mockReturnValue(builder);
    builder.contains.mockReturnValue(builder);
    builder.order.mockReturnValue(builder);
    builder.limit.mockReturnValue(builder);
    builder.abortSignal.mockResolvedValue({ data: [], error: null });
    vi.mocked(supabase.from).mockReturnValue(builder as never);
    await expect(fetchHomeDocuments(6, 5)).resolves.toEqual([]);
    expect(builder.contains).toHaveBeenCalledWith('grade', [5]);
    expect(builder.contains.mock.invocationCallOrder[0]).toBeLessThan(
      builder.limit.mock.invocationCallOrder[0],
    );
    expect(builder.limit).toHaveBeenCalledWith(6);
    expect(timeout).toHaveBeenCalledWith(10000);
    expect(builder.abortSignal).toHaveBeenCalledWith(signal);
    timeout.mockRestore();
  });

  it('sorgu veya zaman aşımı hatasını boş listeye dönüştürmez', async () => {
    const builder = {
      select: vi.fn(),
      order: vi.fn(),
      limit: vi.fn(),
      abortSignal: vi.fn(),
    };
    builder.select.mockReturnValue(builder);
    builder.order.mockReturnValue(builder);
    builder.limit.mockReturnValue(builder);
    builder.abortSignal.mockResolvedValue({
      data: null,
      error: { message: 'timeout' },
    });
    vi.mocked(supabase.from).mockReturnValue(builder as never);
    await expect(fetchHomeDocuments()).rejects.toThrow('İçerikler yüklenemedi');
  });
});
