import { z } from 'zod';
import { isSafeStorageObjectPath } from '@/lib/storage/private-files';

const difficultySchema = z.enum(['Kolay', 'Orta', 'Zor']);

export const quizImportSchema = z.object({
  meta: z.object({
    description: z.string().optional().default(''),
    difficulty: difficultySchema,
    grade: z.number().int().min(5).max(12),
    time_limit: z.number().int().min(1).max(180),
    title: z.string().trim().min(1, 'Test bilgileri eksik.'),
  }),
  questions: z
    .array(
      z.object({
        correct_index: z.number().int().min(0).max(3),
        explanation: z.string().optional().default(''),
        option_image_urls: z
          .array(z.string().trim().url().or(z.literal('')))
          .length(4)
          .optional(),
        options: z.array(z.string().trim().min(1)).length(4),
        question: z.string().trim().min(1),
        question_image_url: z.string().trim().url().optional(),
      }),
    )
    .min(1, 'En az 1 geçerli soru gereklidir.')
    .max(30, 'Maksimum 30 soru yüklenebilir.'),
});

const SUPPORT_IMAGE_EXT_REGEX = /\.(jpe?g|png|webp)$/i;
const SUPPORT_AUDIO_EXT_REGEX = /\.(webm|m4a|mp4|ogg|mp3|wav|aac)$/i;

const hasAllowedImageExtension = (filenameOrPath: string) =>
  SUPPORT_IMAGE_EXT_REGEX.test(filenameOrPath.split('?')[0] || '');

export const supportAttachmentSchema = z
  .object({
    kind: z.enum(['image', 'audio']),
    name: z.string().trim().min(1),
    path: z
      .string()
      .trim()
      .min(1)
      .refine(isSafeStorageObjectPath, 'Geçersiz dosya yolu.'),
  })
  .refine(
    (attachment) => {
      if (attachment.kind === 'image') {
        return (
          hasAllowedImageExtension(attachment.name) &&
          hasAllowedImageExtension(attachment.path)
        );
      }
      return SUPPORT_AUDIO_EXT_REGEX.test(attachment.path);
    },
    {
      message: 'Sadece JPG, PNG veya WebP görsel eklenebilir.',
      path: ['name'],
    },
  );

export const supportMessageSchema = z
  .object({
    attachments: z.array(supportAttachmentSchema).default([]),
    sender_email: z.string().trim().email().or(z.literal('')).optional(),
    sender_id: z.string().trim().min(1),
    sender_name: z.string().trim().optional(),
    text: z.string().trim().default(''),
  })
  .refine(
    (payload) => payload.text.length > 0 || payload.attachments.length > 0,
    {
      message: 'Mesaj içeriği eksik.',
      path: ['text'],
    },
  );

const adminMessageImageRefSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' || /^https?:\/\//i.test(val) || isSafeStorageObjectPath(val),
    'Geçerli bir görsel yolu veya URL giriniz.',
  );

export const adminMessageSchema = z
  .object({
    attachments: z.array(supportAttachmentSchema).default([]),
    image_url: adminMessageImageRefSchema.nullable().optional(),
    message: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((value) => value ?? ''),
    sender_id: z.string().trim().nullable().optional(),
    sender_name: z.string().trim().nullable().optional(),
    student_id: z.string().trim().min(1, 'Öğrenci seçimi zorunludur.'),
    student_name: z.string().trim().nullable().optional(),
    title: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((value) => value ?? ''),
  })
  .refine(
    (payload) =>
      payload.message.length > 0 ||
      payload.title.length > 0 ||
      Boolean(payload.image_url?.trim()) ||
      payload.attachments.length > 0,
    {
      message: 'Mesaj, başlık veya görsel zorunludur.',
      path: ['message'],
    },
  );

const contentDocumentSchema = z
  .object({
    title: z.string().trim().min(1, 'Başlık zorunludur.'),
    type: z.string().trim().min(1, 'Kategori zorunludur.'),
  })
  .passthrough();

export const contentDocumentCreateSchema = z.object({
  document: contentDocumentSchema,
});

export const contentDocumentMetricUpdateSchema = z.object({
  document_id: z.string().uuid('Doküman ID geçersiz.'),
  metric: z.enum(['views', 'downloads', 'likes']),
});

const urlOrRelativePathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith('/') || /^https?:\/\//i.test(val),
    'Geçerli bir URL veya dosya yolu giriniz.',
  );

const adminAnnouncementPayloadSchema = z.object({
  content: z.string().trim().nullable().optional(),
  image_url: urlOrRelativePathSchema.optional(),
  image_urls: z.array(urlOrRelativePathSchema).default([]),
  link_url: urlOrRelativePathSchema.optional(),
  title: z.string().trim().min(1, 'Duyuru başlığı gerekli.'),
});

export const adminAnnouncementCreateSchema = z.object({
  announcement: adminAnnouncementPayloadSchema,
  recipient_user_ids: z.array(z.string().uuid()).default([]),
});

export const adminAnnouncementUpdateSchema = z.object({
  announcement_id: z.string().uuid(),
  updates: adminAnnouncementPayloadSchema
    .partial()
    .refine((payload) => Object.keys(payload).length > 0, {
      message: 'Güncellenecek en az bir alan gerekli.',
    }),
});

export const adminAnnouncementDeleteSchema = z.object({
  announcement_id: z.string().uuid(),
});

export const adminResetPasswordSchema = z.object({
  student_id: z.string().trim().uuid('Geçerli bir öğrenci ID giriniz.'),
  new_password: z
    .string()
    .min(8, 'Şifre en az 8 karakter olmalıdır.')
    .max(100, 'Şifre en fazla 100 karakter olabilir.')
    .refine((val) => /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(val), {
      message: 'Şifre en az bir harf içermelidir.',
    })
    .refine((val) => /\d/.test(val), {
      message: 'Şifre en az bir rakam içermelidir.',
    }),
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(2, 'Ad soyad veya e-posta adresi giriniz.'),
});
