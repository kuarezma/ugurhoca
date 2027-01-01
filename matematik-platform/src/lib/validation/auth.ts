import { z } from 'zod';
import { CONSENT_TYPES } from '@/lib/legal';

// CSP script-src has no 'unsafe-eval'; without this Zod probes Function("") and
// every page load files a csp-violation report.
z.config({ jitless: true });

// Hesap adı, aynı isimli öğrencileri ayıran 8-A gibi bir ek içerebilir.
export const fullNameSchema = z
  .string({ message: 'Ad ve soyad gerekli.' })
  .trim()
  .min(1, 'Ad ve soyad gerekli.')
  .max(160, 'Ad soyad en fazla 160 karakter olabilir.')
  .refine((value) => value.split(/\s+/).filter(Boolean).length >= 2, {
    message: 'Lütfen ad ve soyadı birlikte girin (örn: Ahmet Yılmaz).',
  });

// Girişte eski 6-7 karakterli mevcut öğrenci şifrelerini kabul eder.
export const loginPasswordSchema = z
  .string({ message: 'Şifre gerekli.' })
  .min(1, 'Şifre gerekli.')
  .max(200, 'Şifre en fazla 200 karakter olabilir.');

// Yeni şifre / kayıt / şifre sıfırlama için güçlendirilmiş tek kaynak politika.
export const newPasswordSchema = z
  .string({ message: 'Şifre gerekli.' })
  .min(8, 'Şifre en az 8 karakter olmalı.')
  .max(100, 'Şifre en fazla 100 karakter olabilir.')
  .refine((value) => /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(value), {
    message: 'Şifre en az bir harf içermeli.',
  })
  .refine((value) => /\d/.test(value), {
    message: 'Şifre en az bir rakam içermeli.',
  });

export const passwordSchema = z
  .string({ message: 'Şifre gerekli.' })
  .min(6, 'Şifre en az 6 karakter olmalı.')
  .max(100, 'Şifre en fazla 100 karakter olabilir.');

export const strongPasswordSchema = newPasswordSchema;

export const emailSchema = z
  .string({ message: 'E-posta gerekli.' })
  .trim()
  .email('Geçerli bir e-posta girin.');

// Coercion kesinlikle yasak: "", null, undefined, NaN, false asla 0 (Mezun) olmamalı.
export const strictGradeSchema = z.union(
  [
    z.literal(0),
    z
      .number({ message: 'Sınıf seçimi gerekli.' })
      .int('Sınıf tam sayı olmalı.')
      .min(5, 'Sınıf 5 ile 12 arasında olmalı.')
      .max(12, 'Sınıf 5 ile 12 arasında olmalı.'),
  ],
  { message: 'Geçerli bir sınıf seçin (5–12 veya Mezun).' },
);

export const gradeSchema = strictGradeSchema;

export const consentTypeSchema = z.enum(CONSENT_TYPES, {
  message: 'Aydınlatma onayı türü geçersiz.',
});

export const loginSchema = z.object({
  fullName: fullNameSchema,
  password: loginPasswordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;

export const serverRegisterSchema = z.object({
  fullName: fullNameSchema,
  grade: strictGradeSchema,
  password: newPasswordSchema,
  consentType: consentTypeSchema,
});

export type ServerRegisterInput = z.infer<typeof serverRegisterSchema>;

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string({ message: 'Şifre tekrarı gerekli.' }),
    grade: strictGradeSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Şifreler eşleşmiyor.',
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: loginPasswordSchema,
    newPassword: newPasswordSchema,
    confirmNewPassword: z.string({ message: 'Yeni şifre tekrarı gerekli.' }),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'Yeni şifreler eşleşmiyor.',
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: 'Yeni şifre mevcut şifreden farklı olmalı.',
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const supportMessageSchema = z
  .object({
    message: z
      .string()
      .trim()
      .max(2000, 'Mesaj en fazla 2000 karakter olabilir.')
      .optional()
      .default(''),
    attachmentCount: z.number().int().min(0).max(5).default(0),
  })
  .refine(
    (data) => data.message.trim().length > 0 || data.attachmentCount > 0,
    {
      path: ['message'],
      message: 'Mesaj yaz ya da en az bir dosya ekle.',
    },
  );

export type SupportMessageInput = z.infer<typeof supportMessageSchema>;

export function passwordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'çok zayıf' | 'zayıf' | 'orta' | 'iyi' | 'güçlü';
} {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-ZÇĞİÖŞÜ]/.test(password) && /[a-zçğıöşü]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(password))
    score += 1;

  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels = ['çok zayıf', 'zayıf', 'orta', 'iyi', 'güçlü'] as const;
  return { score: clamped, label: labels[clamped] };
}
