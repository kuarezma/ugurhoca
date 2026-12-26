// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { insertQuizBundleWithImages } from './importQuiz';

const asset = { bytes: new Uint8Array([1]), contentType: 'image/png' };

function fakeSupabase() {
  const upload = vi.fn().mockResolvedValue({ error: null });
  const client = {
    from: () => ({
      insert: () =>
        Object.assign(Promise.resolve({ error: null }), {
          select: () => ({
            single: () =>
              Promise.resolve({
                data: { id: 'quiz-1', title: 'Deneme' },
                error: null,
              }),
          }),
        }),
      delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    storage: {
      listBuckets: () =>
        Promise.resolve({ data: [{ name: 'quiz-images' }], error: null }),
      from: () => ({
        upload,
        remove: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: () => ({
          data: { publicUrl: 'https://example.com/g.png' },
        }),
      }),
    },
  };
  return { client: client as never, upload };
}

describe('insertQuizBundleWithImages', () => {
  it('önizlemenin kabul ettiği "./" görsel yolunu da yükler', async () => {
    const { client, upload } = fakeSupabase();
    const file = { ...asset, fileName: 'grafik.png' };

    const result = await insertQuizBundleWithImages(client, {
      assetFiles: new Map([
        ['grafik.png', file],
        ['images/grafik.png', file],
      ]),
      importResult: {
        assetPreviewUrls: {},
        errors: [],
        meta: {
          description: '',
          difficulty: 'Orta',
          grade: 6,
          time_limit: 20,
          title: 'Deneme',
        },
        source: 'bundle',
        valid: [
          {
            correct_index: 0,
            explanation: '',
            options: ['a', 'b', 'c', 'd'],
            question: 'Soru',
            question_image_files: ['./grafik.png'],
          },
        ],
      },
    });

    expect(result.inserted).toBe(1);
    expect(upload).toHaveBeenCalledTimes(1);
  });
});
