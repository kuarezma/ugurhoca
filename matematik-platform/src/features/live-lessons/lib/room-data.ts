import {
  isQuizMessage,
  isQuizSnapshot,
  type QuizMessage,
  type QuizSnapshot,
} from '@/features/live-lessons/lib/quiz-messages';
import {
  isWhiteboardStroke,
  type WhiteboardStroke,
} from '@/features/live-lessons/lib/whiteboard';

export type LiveLessonDisplaySettings = {
  cameraPlacement: 'side' | 'overlay' | 'hidden';
  cameraSize: 'small' | 'medium' | 'large';
  /** Eski sürümde açık kalmış sayfalar göndermez; yoksa ekran paylaşımıdır. */
  mainView?: 'screen' | 'whiteboard';
  panelWidth: 'normal' | 'wide';
  screenFit: 'contain' | 'cover';
};

export type RoomDataMessage =
  | {
      kind: 'raise_hand';
      raised: boolean;
      fromIdentity: string;
      displayName: string;
    }
  | {
      kind: 'lower_hand';
      forIdentity: string;
      fromIdentity: string;
    }
  | {
      kind: 'join_request';
      fromIdentity: string;
      displayName: string;
    }
  | {
      kind: 'join_approved';
      targetIdentity: string;
      fromIdentity: string;
    }
  | {
      kind: 'microphone_permission';
      targetIdentity: string;
      allowed: boolean;
      fromIdentity: string;
    }
  | {
      kind: 'whiteboard_permission';
      targetIdentity: string;
      allowed: boolean;
      fromIdentity: string;
    }
  | {
      kind: 'microphone_request';
      fromIdentity: string;
      displayName: string;
    }
  | {
      kind: 'display_settings';
      fromIdentity: string;
      settings: LiveLessonDisplaySettings;
    }
  | {
      kind: 'whiteboard_stroke';
      fromIdentity: string;
      stroke: WhiteboardStroke;
    }
  | {
      kind: 'whiteboard_undo';
      fromIdentity: string;
      strokeId: string;
    }
  | {
      kind: 'whiteboard_clear';
      fromIdentity: string;
    }
  | {
      kind: 'whiteboard_snapshot';
      canDraw?: boolean;
      fromIdentity: string;
      /** İlk parça tahtayı sıfırlar, sonrakiler ekler. */
      reset: boolean;
      strokes: WhiteboardStroke[];
    }
  | {
      kind: 'room_state_request';
      fromIdentity: string;
    }
  | (QuizSnapshot & {
      kind: 'room_state';
      fromIdentity: string;
      settings: LiveLessonDisplaySettings;
    });

export type DecodedDataPayload =
  | { channel: 'quiz'; message: QuizMessage }
  | { channel: 'room'; message: RoomDataMessage };

function isDisplaySettings(value: unknown): value is LiveLessonDisplaySettings {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v.cameraPlacement === 'side' ||
      v.cameraPlacement === 'overlay' ||
      v.cameraPlacement === 'hidden') &&
    (v.cameraSize === 'small' ||
      v.cameraSize === 'medium' ||
      v.cameraSize === 'large') &&
    (v.mainView === undefined ||
      v.mainView === 'screen' ||
      v.mainView === 'whiteboard') &&
    (v.panelWidth === 'normal' || v.panelWidth === 'wide') &&
    (v.screenFit === 'contain' || v.screenFit === 'cover')
  );
}

function isRoomDataMessage(value: unknown): value is RoomDataMessage {
  if (!value || typeof value !== 'object' || !('kind' in value)) return false;
  const k = (value as { kind: unknown }).kind;
  if (k === 'raise_hand') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.raised === 'boolean' &&
      typeof v.fromIdentity === 'string' &&
      typeof v.displayName === 'string'
    );
  }
  if (k === 'lower_hand') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.forIdentity === 'string' && typeof v.fromIdentity === 'string'
    );
  }
  if (k === 'join_request') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.fromIdentity === 'string' && typeof v.displayName === 'string'
    );
  }
  if (k === 'join_approved') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.targetIdentity === 'string' && typeof v.fromIdentity === 'string'
    );
  }
  if (k === 'microphone_permission') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.targetIdentity === 'string' &&
      typeof v.allowed === 'boolean' &&
      typeof v.fromIdentity === 'string'
    );
  }
  if (k === 'whiteboard_permission') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.targetIdentity === 'string' &&
      typeof v.allowed === 'boolean' &&
      typeof v.fromIdentity === 'string'
    );
  }
  if (k === 'microphone_request') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.fromIdentity === 'string' && typeof v.displayName === 'string'
    );
  }
  if (k === 'display_settings') {
    const v = value as Record<string, unknown>;
    return typeof v.fromIdentity === 'string' && isDisplaySettings(v.settings);
  }
  if (k === 'whiteboard_stroke') {
    const v = value as Record<string, unknown>;
    return typeof v.fromIdentity === 'string' && isWhiteboardStroke(v.stroke);
  }
  if (k === 'whiteboard_undo') {
    const v = value as Record<string, unknown>;
    return typeof v.fromIdentity === 'string' && typeof v.strokeId === 'string';
  }
  if (k === 'whiteboard_snapshot') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.fromIdentity === 'string' &&
      typeof v.reset === 'boolean' &&
      (v.canDraw === undefined || typeof v.canDraw === 'boolean') &&
      Array.isArray(v.strokes) &&
      v.strokes.every(isWhiteboardStroke)
    );
  }
  if (k === 'room_state_request' || k === 'whiteboard_clear') {
    return typeof (value as Record<string, unknown>).fromIdentity === 'string';
  }
  if (k === 'room_state') {
    const v = value as Record<string, unknown>;
    return (
      typeof v.fromIdentity === 'string' &&
      isDisplaySettings(v.settings) &&
      isQuizSnapshot(value)
    );
  }
  return false;
}

export function decodeDataPayload(data: Uint8Array): DecodedDataPayload | null {
  try {
    const raw = new TextDecoder().decode(data);
    const parsed: unknown = JSON.parse(raw);
    if (isQuizMessage(parsed)) {
      return { channel: 'quiz', message: parsed };
    }
    if (isRoomDataMessage(parsed)) {
      return { channel: 'room', message: parsed };
    }
    return null;
  } catch {
    return null;
  }
}

export function encodeRoomDataMessage(
  msg: RoomDataMessage,
): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(JSON.stringify(msg));
}
