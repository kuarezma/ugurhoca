import type { SupabaseClient } from '@supabase/supabase-js';
import { extractObjectPath } from '@/lib/storage/private-files';

// Bu kovalarda her dosya `<kullanıcı id>/<dosya>` yolunda durur.
const USER_FOLDER_BUCKETS = ['avatars', 'submissions', 'support-attachments'];
const PAGE_SIZE = 100;

async function removeFolder(
  supabase: SupabaseClient,
  bucket: string,
  folder: string,
): Promise<void> {
  const storage = supabase.storage.from(bucket);
  // Silinen sayfa listeden düştüğü için her turda baştan listelenir.
  for (;;) {
    const { data: entries, error } = await storage.list(folder, {
      limit: PAGE_SIZE,
    });
    if (error) throw error;
    if (!entries || entries.length === 0) return;

    // Depo API'si alt klasörleri `id: null` ile döndürür.
    for (const entry of entries.filter((item) => item.id === null)) {
      await removeFolder(supabase, bucket, `${folder}/${entry.name}`);
    }
    const files = entries.filter((item) => item.id !== null);
    if (files.length === 0) return;

    const { data: removed, error: removeError } = await storage.remove(
      files.map((file) => `${folder}/${file.name}`),
    );
    if (removeError) throw removeError;
    if (!removed || removed.length === 0) {
      throw new Error(`${bucket} kovasındaki dosyalar silinemedi`);
    }
  }
}

/** Kullanıcının depodaki dosyalarını siler; silinemeyen dosya hata fırlatır. */
export async function removeUserFiles(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  // Öğretmenin çizimli geri bildirimi öğrenci klasörünün dışında,
  // `annotations/<teslim id>_…` yolunda durur. Yol satırdan okunduğu için
  // yalnızca o teslime ait olanlar silinir; başka öğrencinin dosyası silinemez.
  const { data: submissions, error } = await supabase
    .from('assignment_submissions')
    .select('id, annotated_feedback_url')
    .eq('student_id', userId);
  if (error) throw error;

  const annotationPaths = (submissions ?? []).flatMap((row) => {
    const path = extractObjectPath('submissions', row.annotated_feedback_url);
    return path?.startsWith(`annotations/${row.id}_`) ? [path] : [];
  });
  if (annotationPaths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from('submissions')
      .remove(annotationPaths);
    if (removeError) throw removeError;
  }

  await Promise.all(
    USER_FOLDER_BUCKETS.map((bucket) => removeFolder(supabase, bucket, userId)),
  );
}
