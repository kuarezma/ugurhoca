import { describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));

vi.mock('@/lib/env.server', () => ({ getResendApiKey: () => 're_test' }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

import {
  buildSupportNotificationPayload,
  recordSelfCopyForStudent,
  sendSupportEmail,
  validateSupportAttachmentsOwnership,
} from '@/features/support/server/supportMessages';

describe('supportMessages server helpers', () => {
  describe('validateSupportAttachmentsOwnership', () => {
    it('allows attachments stored inside the verified user folder', () => {
      expect(
        validateSupportAttachmentsOwnership(
          [
            {
              kind: 'image',
              name: 'soru.png',
              path: 'student-a/550e8400-e29b-41d4-a716-446655440000.png',
            },
            {
              kind: 'audio',
              name: 'ses.webm',
              path: 'student-a/660e8400-e29b-41d4-a716-446655440000.webm',
            },
          ],
          'student-a',
        ),
      ).toEqual({ ok: true });
    });

    it('rejects attachments stored in another user folder', () => {
      const result = validateSupportAttachmentsOwnership(
        [
          {
            kind: 'image',
            name: 'baskasi.png',
            path: 'student-b/550e8400-e29b-41d4-a716-446655440000.png',
          },
        ],
        'student-a',
      );

      expect(result.ok).toBe(false);
    });

    it('rejects traversal or URL values even for admins', () => {
      expect(
        validateSupportAttachmentsOwnership(
          [
            {
              kind: 'image',
              name: 'bad.png',
              path: 'student-a/../student-b/evil.png',
            },
          ],
          'admin-1',
          { isAdmin: true },
        ).ok,
      ).toBe(false);

      expect(
        validateSupportAttachmentsOwnership(
          [
            {
              kind: 'image',
              name: 'url.png',
              path: 'https://demo.supabase.co/storage/v1/object/public/documents/support_1.png',
            },
          ],
          'admin-1',
          { isAdmin: true },
        ).ok,
      ).toBe(false);
    });

    it('allows admin to reference a student folder attachment', () => {
      expect(
        validateSupportAttachmentsOwnership(
          [
            {
              kind: 'image',
              name: 'cozum.png',
              path: 'student-b/550e8400-e29b-41d4-a716-446655440000.png',
            },
          ],
          'admin-1',
          { isAdmin: true },
        ),
      ).toEqual({ ok: true });
    });
  });

  describe('sendSupportEmail', () => {
    it('escapes every student-controlled field in the teacher e-mail', async () => {
      const link = '<a href="https://kotu.example">Admin paneli</a>';
      await sendSupportEmail({
        attachments: [{ kind: 'image', name: link, path: 'student-a/x.png' }],
        sender_email: link,
        sender_id: 'student-a',
        sender_name: link,
        text: `${link}\nikinci satır`,
      });

      const { html } = sendMock.mock.calls[0][0] as { html: string };
      expect(html).not.toContain('kotu.example">');
      expect(html.match(/&lt;a href=/g)).toHaveLength(4);
      expect(html).toContain('<br/>ikinci satır');
    });
  });

  describe('buildSupportNotificationPayload', () => {
    it('does not store client IP or user-agent in notification payloads', () => {
      const req = new Request('https://ugurhoca.com/api/support-message', {
        headers: {
          'x-forwarded-for': '203.0.113.10',
          'user-agent': 'StudentBrowser/1.0',
        },
      });
      const payload = buildSupportNotificationPayload(
        {
          attachments: [],
          sender_id: 'student-a',
          sender_name: 'Öğrenci A',
          text: 'Merhaba',
        },
        req,
      );
      expect(payload).not.toHaveProperty('metadata');
      expect(JSON.stringify(payload)).not.toContain('203.0.113.10');
      expect(JSON.stringify(payload)).not.toContain('StudentBrowser/1.0');
    });
  });

  describe('recordSelfCopyForStudent', () => {
    it('stores attachment path in metadata and image_url', async () => {
      const single = vi
        .fn()
        .mockResolvedValue({ data: { id: 'n-1' }, error: null });
      const select = vi.fn().mockReturnValue({ single });
      const insert = vi.fn().mockReturnValue({ select });
      const supabaseStub = { from: vi.fn().mockReturnValue({ insert }) };

      await recordSelfCopyForStudent(supabaseStub as never, {
        attachments: [
          {
            kind: 'image',
            name: 'soru.png',
            path: 'student-a/abc-123.png',
          },
        ],
        created_at: '2026-12-13T09:00:00Z',
        sender_email: 'a@example.com',
        sender_id: 'student-a',
        sender_name: 'Öğrenci A',
        text: 'Merhaba',
      });

      expect(insert).toHaveBeenCalledWith([
        expect.objectContaining({
          metadata: expect.objectContaining({
            attachments: [
              {
                kind: 'image',
                name: 'soru.png',
                path: 'student-a/abc-123.png',
              },
            ],
            image_url: 'student-a/abc-123.png',
          }),
        }),
      ]);
    });
  });
});
