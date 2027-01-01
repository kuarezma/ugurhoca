import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  consentTypeSchema,
  fullNameSchema,
  loginPasswordSchema,
  loginSchema,
  newPasswordSchema,
  passwordStrength,
  registerSchema,
  serverRegisterSchema,
  strictGradeSchema,
  strongPasswordSchema,
  supportMessageSchema,
} from './auth';

describe('fullNameSchema', () => {
  it('accepts a valid Turkish full name', () => {
    const result = fullNameSchema.safeParse('Ayşe Yılmaz');
    expect(result.success).toBe(true);
  });

  it('rejects single word names', () => {
    const result = fullNameSchema.safeParse('Ayşe');
    expect(result.success).toBe(false);
  });

  it.each(['Ayşe Yılmaz 8-A', 'İpek O’Connor'])('accepts %s', (name) => {
    expect(fullNameSchema.safeParse(name).success).toBe(true);
  });

  it('rejects names above the lookup API limit', () => {
    const name = `Ada ${'a'.repeat(156)}`;
    expect(fullNameSchema.safeParse(name).success).toBe(true);
    expect(fullNameSchema.safeParse(`${name}a`).success).toBe(false);
  });
});

describe('newPasswordSchema & strongPasswordSchema', () => {
  it('requires at least 8 chars, one letter, and one digit', () => {
    expect(newPasswordSchema.safeParse('12345678').success).toBe(false);
    expect(newPasswordSchema.safeParse('abcdefgh').success).toBe(false);
    expect(newPasswordSchema.safeParse('abc1234').success).toBe(false);
    expect(newPasswordSchema.safeParse('abc12345').success).toBe(true);
    expect(strongPasswordSchema.safeParse('abc12345').success).toBe(true);
    expect(strongPasswordSchema.safeParse('abc123').success).toBe(false);
  });
});

describe('loginPasswordSchema & loginSchema', () => {
  it('accepts legacy 6-char and shorter non-empty passwords', () => {
    expect(loginPasswordSchema.safeParse('').success).toBe(false);
    expect(loginPasswordSchema.safeParse('123456').success).toBe(true);
    expect(
      loginSchema.safeParse({
        fullName: 'Ali Demir',
        password: 'pw',
      }).success,
    ).toBe(true);
  });
});

describe('strictGradeSchema', () => {
  it.each([0, 5, 6, 7, 8, 9, 10, 11, 12])('accepts %s', (grade) => {
    expect(strictGradeSchema.safeParse(grade).success).toBe(true);
  });

  it.each([
    '',
    ' ',
    '0',
    '9',
    null,
    undefined,
    Number.NaN,
    false,
    true,
    4,
    13,
    7.5,
  ])('rejects coerced or invalid grade %p', (grade) => {
    expect(strictGradeSchema.safeParse(grade).success).toBe(false);
  });
});

describe('serverRegisterSchema & consentTypeSchema', () => {
  it('validates server register payload strictly', () => {
    expect(consentTypeSchema.safeParse('parental_ack').success).toBe(true);
    expect(consentTypeSchema.safeParse('adult_ack').success).toBe(true);
    expect(consentTypeSchema.safeParse('invalid').success).toBe(false);

    expect(
      serverRegisterSchema.safeParse({
        fullName: 'Ali Demir',
        grade: 0,
        password: 'Password1',
        consentType: 'adult_ack',
      }).success,
    ).toBe(true);

    expect(
      serverRegisterSchema.safeParse({
        fullName: 'Ali Demir',
        grade: '',
        password: 'Password1',
        consentType: 'parental_ack',
      }).success,
    ).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = {
    fullName: 'Ali Demir',
    email: 'ali@example.com',
    password: 'abc12345',
    confirmPassword: 'abc12345',
    grade: 8,
  };

  it('accepts a valid payload', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    const res = registerSchema.safeParse({
      ...valid,
      confirmPassword: 'nope1234',
    });
    expect(res.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const res = registerSchema.safeParse({
      ...valid,
      email: 'not-an-email',
    });
    expect(res.success).toBe(false);
  });

  it('does not coerce grade from string', () => {
    const res = registerSchema.safeParse({ ...valid, grade: '9' });
    expect(res.success).toBe(false);
  });
});

describe('changePasswordSchema', () => {
  it('rejects when new equals current', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'abc12345',
      newPassword: 'abc12345',
      confirmNewPassword: 'abc12345',
    });
    expect(res.success).toBe(false);
  });

  it('accepts legacy 6-char currentPassword with strong 8-char newPassword', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'old123',
      newPassword: 'xyz78901',
      confirmNewPassword: 'xyz78901',
    });
    expect(res.success).toBe(true);
  });
});

describe('supportMessageSchema', () => {
  it('requires at least a message or an attachment', () => {
    expect(
      supportMessageSchema.safeParse({ message: '', attachmentCount: 0 })
        .success,
    ).toBe(false);
    expect(
      supportMessageSchema.safeParse({ message: 'hi', attachmentCount: 0 })
        .success,
    ).toBe(true);
    expect(
      supportMessageSchema.safeParse({ message: '', attachmentCount: 1 })
        .success,
    ).toBe(true);
  });
});

describe('passwordStrength', () => {
  it('returns 0 for empty', () => {
    expect(passwordStrength('').score).toBe(0);
  });

  it('increments with length and complexity', () => {
    expect(passwordStrength('aa').score).toBe(0);
    expect(passwordStrength('abcdef').score).toBeGreaterThanOrEqual(1);
    expect(passwordStrength('Abcdefgh1').score).toBeGreaterThanOrEqual(2);
    expect(passwordStrength('Abcdefgh1!').score).toBe(4);
  });

  it('clamps to max 4', () => {
    const { score, label } = passwordStrength('Abcdefghij1!@#');
    expect(score).toBe(4);
    expect(label).toBe('güçlü');
  });
});
