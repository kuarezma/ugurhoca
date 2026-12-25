import type { LiveLessonRole } from '@/features/live-lessons/types';

export type LessonAccess =
  | { kind: 'granted'; persistToken: string; token: string }
  | { kind: 'pending' }
  | { kind: 'denied'; error: string }
  /** Ağ, yoğunluk veya sunucu hatası: biraz sonra yeniden denenebilir. */
  | { kind: 'retry'; error: string };

type AccessRequest = {
  identity: string;
  lessonId: string;
  role: LiveLessonRole;
  roomName: string;
  teacherProof?: string;
};

/** Odaya giriş anahtarını ister; onaysız öğrenciye sunucu anahtar vermez. */
export async function requestLessonAccess(
  request: AccessRequest,
): Promise<LessonAccess> {
  try {
    const res = await fetch('/api/livekit/token', {
      body: JSON.stringify(request),
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    const data = (await res.json()) as {
      error?: string;
      pending?: boolean;
      persistToken?: string;
      token?: string;
    };
    if (res.ok && data.pending) return { kind: 'pending' };
    if (res.ok && data.token && data.persistToken) {
      return {
        kind: 'granted',
        persistToken: data.persistToken,
        token: data.token,
      };
    }
    return {
      error: data.error ?? 'Derse bağlanılamadı.',
      kind: res.status === 429 || res.status >= 500 ? 'retry' : 'denied',
    };
  } catch {
    return { error: 'Ağ hatası — tekrar deneyin.', kind: 'retry' };
  }
}
