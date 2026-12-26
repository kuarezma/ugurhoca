import { NextResponse } from 'next/server';
import { getDriveId } from '@/features/content/utils';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { createCachedPublicSupabaseClient } from '@/lib/supabase/server';

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const MAX_BYTES = 30 * 1024 * 1024;

const fail = (status: number) =>
  NextResponse.json({ error: 'PDF alınamadı' }, { status });

/**
 * Yayındaki bir dokümanın Drive PDF'ini üzerine yazılabilsin diye aynı adresten
 * akıtır. Yalnız okur (herkese açık bağlantıyla); hiçbir yere kaydetmez ve
 * yönetici Drive yetkisini kullanmaz.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  // Bir sınıf aynı IP'den aynı anda açabildiği için sınır geniş.
  const limited = await enforceRateLimit('document-pdf', getClientIp(request), {
    limit: 120,
    windowSeconds: 60,
  });
  if (limited) return limited;

  const { id } = await params;
  if (!UUID.test(id)) return fail(404);

  const { data, error } = await createCachedPublicSupabaseClient(
    'content-documents',
  )
    .from('documents')
    .select('file_url, is_admin_only')
    .eq('id', id)
    .single();
  if (error || !data || data.is_admin_only) return fail(404);
  const fileUrl = String(data.file_url ?? '');
  const driveId = getDriveId(fileUrl);
  if (!driveId || !/^[\w-]+$/.test(driveId)) return fail(404);

  const resourceKey = /[?&]resourcekey=([\w-]+)/.exec(fileUrl)?.[1];
  const source =
    `https://drive.usercontent.google.com/download?id=${driveId}&export=download` +
    (resourceKey ? `&resourcekey=${resourceKey}` : '');

  try {
    const upstream = await fetch(source, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    const length = Number(upstream.headers.get('content-length') ?? '0');
    if (!upstream.ok || !upstream.body || length > MAX_BYTES) {
      await upstream.body?.cancel();
      return fail(502);
    }

    const reader = upstream.body.getReader();
    const first = await reader.read();
    const magic = new TextDecoder().decode(first.value?.subarray(0, 5));
    if (magic !== '%PDF-') {
      await reader.cancel();
      return fail(502);
    }

    let pending: Uint8Array | undefined = first.value;
    let total = 0;
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const chunk =
          pending ?? ((await reader.read()).value as Uint8Array | undefined);
        pending = undefined;
        if (!chunk) return controller.close();
        total += chunk.byteLength;
        if (total > MAX_BYTES) {
          await reader.cancel();
          return controller.error(new Error('PDF çok büyük'));
        }
        controller.enqueue(chunk);
      },
      cancel: () => reader.cancel(),
    });

    return new Response(body, {
      headers: {
        'Content-Type': 'application/pdf',
        'X-Content-Type-Options': 'nosniff',
        // Önbellek yok: gizlenen doküman hemen erişime kapanır.
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return fail(502);
  }
}
