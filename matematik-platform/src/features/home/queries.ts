import { supabase } from '@/lib/supabase/client';
import { trackStudentActivityEvent } from '@/features/analytics/trackActivity';
import { getRemoteImageSrc } from '@/lib/image-url';
import { normalizeImageUploadFile } from '@/lib/storage/private-files';
import type { ApiErrorResponse, ApiSuccessResponse } from '@/lib/api-response';
import type {
  Announcement,
  ContentDocument,
  SharedDocumentAssignment,
  SupportAttachment,
} from '@/types';

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const SUPPORT_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const SUPPORT_AUDIO_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/ogg',
  'audio/wav',
  'audio/x-m4a',
  'audio/aac',
]);
const SUPPORT_EXT_BY_MIME: Record<string, string> = {
  'audio/aac': 'aac',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/webm': 'webm',
  'audio/x-m4a': 'm4a',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
export const SUPPORT_IMAGE_MAX_BYTES = 1 * 1024 * 1024;
const SUPPORT_IMAGE_MAX_LABEL = '1 MB';
const SUPPORT_IMAGE_MAX_DIMENSION = 1600;
const SUPPORT_IMAGE_QUALITY_STEPS = [
  0.88, 0.8, 0.72, 0.64, 0.56, 0.48, 0.4, 0.32,
];
const SUPPORT_IMAGE_SCALE_STEPS = [1, 0.85, 0.7, 0.55, 0.42, 0.32, 0.24, 0.18];

const normalizeMimeType = (mimeType: string) =>
  mimeType.split(';')[0]?.trim().toLowerCase() || '';

export const validateSupportImageFile = (file: File) => {
  if (!SUPPORT_IMAGE_TYPES.has(normalizeMimeType(file.type))) {
    throw new Error('Sadece JPG, PNG veya WebP görsel eklenebilir.');
  }
};

const loadImageFromFile = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Fotoğraf okunamadı.'));
    };

    image.src = objectUrl;
  });

const canvasToSupportImageBlob = (
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Fotoğraf sıkıştırılamadı.'));
          return;
        }

        resolve(blob);
      },
      mimeType,
      quality,
    );
  });

const getCompressedSupportImageName = (fileName: string, mimeType: string) => {
  const extension = mimeType === 'image/png' ? 'png' : 'webp';
  const baseName = fileName.replace(/\.[^.]+$/, '') || 'support-image';
  return `${baseName}.${extension}`;
};

export const compressSupportImageFile = async (
  file: File,
  maxBytes = SUPPORT_IMAGE_MAX_BYTES,
) => {
  validateSupportImageFile(file);

  if (file.size <= maxBytes) {
    return file;
  }

  const image = await loadImageFromFile(file);
  const outputType = file.type === 'image/png' ? 'image/png' : 'image/webp';
  const baseScale = Math.min(
    1,
    SUPPORT_IMAGE_MAX_DIMENSION /
      Math.max(image.naturalWidth, image.naturalHeight),
  );
  const baseWidth = Math.max(1, Math.round(image.naturalWidth * baseScale));
  const baseHeight = Math.max(1, Math.round(image.naturalHeight * baseScale));
  let smallestBlob: Blob | null = null;

  for (const scale of SUPPORT_IMAGE_SCALE_STEPS) {
    const width = Math.max(1, Math.round(baseWidth * scale));
    const height = Math.max(1, Math.round(baseHeight * scale));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Tarayıcı fotoğraf sıkıştırmayı desteklemiyor.');
    }

    canvas.width = width;
    canvas.height = height;
    context.drawImage(image, 0, 0, width, height);

    for (const quality of SUPPORT_IMAGE_QUALITY_STEPS) {
      const blob = await canvasToSupportImageBlob(canvas, outputType, quality);

      if (!smallestBlob || blob.size < smallestBlob.size) {
        smallestBlob = blob;
      }

      if (blob.size <= maxBytes) {
        return new File(
          [blob],
          getCompressedSupportImageName(file.name, outputType),
          {
            lastModified: Date.now(),
            type: outputType,
          },
        );
      }
    }
  }

  if (smallestBlob && smallestBlob.size <= maxBytes) {
    return new File(
      [smallestBlob],
      getCompressedSupportImageName(file.name, outputType),
      {
        lastModified: Date.now(),
        type: outputType,
      },
    );
  }

  throw new Error(
    `Fotoğraf ${SUPPORT_IMAGE_MAX_LABEL} altına indirilemedi. Daha sade bir fotoğraf deneyin.`,
  );
};

export const resolveYandexImageUrl = async (url: string) => {
  if (!url || !/disk\.yandex|yadi\.sk/i.test(url)) {
    return url;
  }

  try {
    const response = await fetch(
      `/api/yandex-resolve?url=${encodeURIComponent(url)}`,
    );
    const data = (await response.json().catch(() => null)) as {
      href?: string;
    } | null;

    return data?.href || url;
  } catch {
    return url;
  }
};

export const fetchHomeDocuments = async (limit = 16, grade?: 5 | 6 | 7 | 8) => {
  let query = supabase.from('documents').select('*');
  if (grade) query = query.contains('grade', [grade]);

  const { data, error } = await query
    .order('created_at', { ascending: false, nullsFirst: false })
    .limit(limit)
    .abortSignal(AbortSignal.timeout(10_000));

  if (error) throw new Error('İçerikler yüklenemedi. Yeniden deneyin.');
  return ((data || []) as ContentDocument[]).filter(
    (doc) => !doc.is_admin_only,
  );
};

export const fetchAnnouncements = async () => {
  const { data } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(4);

  const sorted = [...(data || [])]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 4) as Announcement[];

  return Promise.all(
    sorted.map(async (item) => {
      const images =
        item.image_urls?.length && Array.isArray(item.image_urls)
          ? item.image_urls
          : item.image_url
            ? [item.image_url]
            : [];
      const resolvedImageUrls = await Promise.all(
        images.map(resolveYandexImageUrl),
      );

      return {
        ...item,
        image_url: resolvedImageUrls[0] || item.image_url,
        image_urls:
          resolvedImageUrls.length > 0 ? resolvedImageUrls : item.image_urls,
      };
    }),
  );
};

export const fetchHomeFeed = async () => {
  const [documents, announcements] = await Promise.all([
    fetchHomeDocuments(),
    fetchAnnouncements(),
  ]);

  return { announcements, documents };
};

type AssignmentsGlobalStore = {
  cache: Map<string, { data: SharedDocumentAssignment[]; expiresAt: number }>;
  inFlight: Map<string, Promise<SharedDocumentAssignment[]>>;
};

const getAssignmentsStore = (): AssignmentsGlobalStore => {
  const g = globalThis as unknown as {
    __ugurhoca_assignments_store__?: AssignmentsGlobalStore;
  };
  if (!g.__ugurhoca_assignments_store__) {
    g.__ugurhoca_assignments_store__ = {
      cache: new Map(),
      inFlight: new Map(),
    };
  }
  return g.__ugurhoca_assignments_store__;
};

export const clearUserAssignmentsCache = (userId?: string) => {
  const store = getAssignmentsStore();
  if (userId) {
    store.cache.delete(userId);
    store.inFlight.delete(userId);
  } else {
    store.cache.clear();
    store.inFlight.clear();
  }
};

export const fetchUserAssignments = async (userId: string) => {
  const store = getAssignmentsStore();
  const cached = store.cache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const inFlight = store.inFlight.get(userId);
  if (inFlight) {
    return inFlight;
  }

  const fetchPromise = (async () => {
    const [sharedDocumentsResponse, notificationsResponse] = await Promise.all([
      supabase
        .from('shared_documents')
        .select('*')
        .eq('student_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    const sharedDocuments = (sharedDocumentsResponse.data ||
      []) as SharedDocumentAssignment[];
    const notifications = (notificationsResponse.data ||
      []) as SharedDocumentAssignment[];

    const result = [
      ...sharedDocuments.map((item) => ({
        ...item,
        source: 'shared' as const,
      })),
      ...notifications
        .filter(
          (item) =>
            (item.type === 'assignment' || item.type === 'document') &&
            !item.is_read,
        )
        .map((item) => ({ ...item, source: 'notification' as const })),
    ];

    store.cache.set(userId, {
      data: result,
      expiresAt: Date.now() + 30_000,
    });

    return result;
  })();

  store.inFlight.set(userId, fetchPromise);

  try {
    return await fetchPromise;
  } finally {
    store.inFlight.delete(userId);
  }
};

export const dismissHomeAssignment = async (
  assignment: SharedDocumentAssignment,
) => {
  clearUserAssignmentsCache();
  if (assignment.source === 'shared') {
    await supabase.from('shared_documents').delete().eq('id', assignment.id);
    return;
  }

  if (assignment.source === 'notification') {
    await supabase.from('notifications').delete().eq('id', assignment.id);
  }
};

export const cleanupSupportAttachments = async (paths: string[]) => {
  const uniquePaths = [
    ...new Set(
      paths
        .map((p) => (typeof p === 'string' ? p.trim() : ''))
        .filter((p) => Boolean(p)),
    ),
  ];
  if (uniquePaths.length === 0) {
    return;
  }

  try {
    await supabase.storage.from(SUPPORT_ATTACHMENTS_BUCKET).remove(uniquePaths);
  } catch {
    // Temizlik hatası asıl kullanıcı hatasını gizlememeli.
  }
};

export const uploadSupportFiles = async (
  files: FileList | File[],
  options: { imagesOnly?: boolean; ownerUserId?: string } = {},
): Promise<SupportAttachment[]> => {
  let ownerUid = options.ownerUserId?.trim() || '';
  if (!ownerUid && supabase.auth?.getSession) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    ownerUid = session?.user?.id?.trim() || '';
  }

  if (!ownerUid || ownerUid.includes('/') || ownerUid.includes('..')) {
    throw new Error('Oturum açmanız gerekiyor.');
  }

  const settled = await Promise.allSettled(
    Array.from(files).map(async (file) => {
      let uploadFile = file;
      const baseType = normalizeMimeType(uploadFile.type);
      const isAudio = baseType.startsWith('audio/');

      if (options.imagesOnly || !isAudio) {
        validateSupportImageFile(uploadFile);
      } else if (!SUPPORT_AUDIO_TYPES.has(baseType)) {
        throw new Error('Desteklenmeyen ses dosyası türü.');
      }

      if (baseType.startsWith('image/')) {
        uploadFile = await compressSupportImageFile(uploadFile);
      }

      uploadFile = normalizeImageUploadFile(uploadFile);

      const finalMimeType = normalizeMimeType(uploadFile.type);
      const normalizedContentType =
        finalMimeType === 'image/jpg' ? 'image/jpeg' : finalMimeType;
      const extension =
        SUPPORT_EXT_BY_MIME[finalMimeType] || (isAudio ? 'webm' : 'webp');
      const filePath = `${ownerUid}/${crypto.randomUUID()}.${extension}`;

      const { data, error } = await supabase.storage
        .from(SUPPORT_ATTACHMENTS_BUCKET)
        .upload(filePath, uploadFile, {
          contentType: normalizedContentType,
          upsert: false,
        });

      if (error) {
        throw error;
      }

      const kind: SupportAttachment['kind'] = normalizedContentType.startsWith(
        'audio/',
      )
        ? 'audio'
        : 'image';

      return {
        kind,
        name: uploadFile.name,
        path: data?.path || filePath,
      };
    }),
  );

  const succeeded: SupportAttachment[] = [];
  let firstError: unknown = null;

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      succeeded.push(result.value);
    } else if (firstError === null) {
      firstError = result.reason;
    }
  }

  if (firstError !== null) {
    if (succeeded.length > 0) {
      await cleanupSupportAttachments(succeeded.map((item) => item.path));
    }
    throw firstError;
  }

  return succeeded;
};

export class SupportMessageHttpError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'SupportMessageHttpError';
    this.status = status;
  }
}

export const sendSupportMessage = async (
  payload: {
    attachments: SupportAttachment[];
    sender_email: string;
    sender_id: string;
    sender_name: string;
    text: string;
  },
  accessToken: string,
) => {
  const normalizedAttachments = payload.attachments;

  const response = await fetch('/api/support-message', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      ...payload,
      attachments: normalizedAttachments,
    }),
  });

  const responseData = (await response.json().catch(() => null)) as
    | ApiErrorResponse
    | ApiSuccessResponse<{ ok: boolean; message?: unknown }>
    | null;

  if (!response.ok) {
    throw new SupportMessageHttpError(
      responseData && 'error' in responseData
        ? responseData.error.message
        : `Sunucu hatası (${response.status}).`,
      typeof response.status === 'number' ? response.status : 500,
    );
  }

  if (responseData && 'data' in responseData) {
    void trackStudentActivityEvent({
      entityType: 'support_message',
      eventType: 'support_message_sent',
      metadata: {
        attachment_count: normalizedAttachments.length,
        has_image: normalizedAttachments.some(
          (attachment) => attachment.kind === 'image',
        ),
      },
      userId: payload.sender_id,
    });
    return responseData.data.message ?? null;
  }

  void trackStudentActivityEvent({
    entityType: 'support_message',
    eventType: 'support_message_sent',
    metadata: {
      attachment_count: normalizedAttachments.length,
      has_image: normalizedAttachments.some(
        (attachment) => attachment.kind === 'image',
      ),
    },
    userId: payload.sender_id,
  });

  return null;
};

export const getAnnouncementLinkLabel = (url?: string | null) => {
  if (!url) {
    return 'Detaya Git';
  }

  const lower = url.toLowerCase();

  if (lower.includes('.pdf')) {
    return 'PDF Aç';
  }

  if (
    lower.includes('drive.google') ||
    lower.includes('yadi.sk') ||
    lower.includes('disk.yandex')
  ) {
    return 'Dosyayı Aç';
  }

  return 'Siteye Git';
};

export const proxiedImageSrc = (url?: string | null) => {
  if (!url) {
    return '';
  }

  if (
    !/^https?:\/\//i.test(url) ||
    /^https?:\/\/[^/]+\.supabase\.co\//i.test(url)
  ) {
    return getRemoteImageSrc(url);
  }

  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
};

export const isNewContent = (createdAt?: string) => {
  if (!createdAt) {
    return false;
  }

  const diffDays =
    (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);

  return diffDays <= 7;
};
