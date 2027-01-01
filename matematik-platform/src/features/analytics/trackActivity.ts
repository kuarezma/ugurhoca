import { supabase } from '@/lib/supabase/client';
import { createLogger } from '@/lib/logger';

const log = createLogger('analytics:track-activity');

type ActivityEventInput = {
  entityId?: string | null;
  entityType?: string | null;
  eventType: string;
  metadata?: Record<string, unknown>;
  userId?: string | null;
};

const isMissingSchemaError = (error: { code?: string } | null) =>
  error?.code === 'PGRST202' || error?.code === 'PGRST205';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_STRING_LENGTH = 200;
const MAX_ARRAY_LENGTH = 20;

export const ALLOWED_METADATA_KEYS_BY_EVENT: Record<
  string,
  ReadonlySet<string>
> = {
  feature_opened: new Set(['feature', 'openedAt', 'topic', 'entity_id']),
  quiz_completed: new Set([
    'difficulty',
    'grade',
    'question_count',
    'score',
    'time_spent',
    'title',
    'entity_id',
  ]),
  content_viewed: new Set(['grade', 'title', 'type', 'entity_id']),
  content_downloaded: new Set(['grade', 'title', 'type', 'entity_id']),
  content_liked: new Set(['title', 'type', 'entity_id']),
  content_unliked: new Set(['title', 'type', 'entity_id']),
  content_comment_added: new Set(['title', 'type', 'entity_id']),
  content_completed: new Set(['grade', 'title', 'type', 'entity_id']),
  content_uncompleted: new Set(['grade', 'title', 'type', 'entity_id']),
  content_favorited: new Set(['grade', 'title', 'type', 'entity_id']),
  content_unfavorited: new Set(['grade', 'title', 'type', 'entity_id']),
  weekly_plan_item_completed: new Set(['entity_id']),
  weekly_plan_item_reopened: new Set(['entity_id']),
  study_session_added: new Set([
    'activity_type',
    'duration',
    'topic',
    'entity_id',
  ]),
  game_score_saved: new Set(['score', 'entity_id']),
  support_message_sent: new Set(['attachment_count', 'has_image', 'entity_id']),
};

const UNKNOWN_EVENT_ALLOWED_KEYS: ReadonlySet<string> = new Set(['entity_id']);

const sanitizePrimitive = (
  value: unknown,
): string | number | boolean | null | undefined => {
  if (value === null || typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === 'string') {
    return value.slice(0, MAX_STRING_LENGTH);
  }
  return undefined;
};

const sanitizeMetadataValue = (
  value: unknown,
):
  | string
  | number
  | boolean
  | null
  | Array<string | number | boolean | null>
  | undefined => {
  if (Array.isArray(value)) {
    const cleaned: Array<string | number | boolean | null> = [];
    for (const item of value.slice(0, MAX_ARRAY_LENGTH)) {
      const sanitized = sanitizePrimitive(item);
      if (sanitized !== undefined) {
        cleaned.push(sanitized);
      }
    }
    return cleaned;
  }
  return sanitizePrimitive(value);
};

export function sanitizeActivityMetadata(
  eventType: string,
  metadata: Record<string, unknown>,
  nonUuidEntityId?: string | null,
): Record<string, unknown> {
  const allowedKeys =
    ALLOWED_METADATA_KEYS_BY_EVENT[eventType] ?? UNKNOWN_EVENT_ALLOWED_KEYS;

  const source: Record<string, unknown> = nonUuidEntityId
    ? { ...metadata, entity_id: nonUuidEntityId }
    : metadata;

  const sanitized: Record<string, unknown> = {};
  for (const key of Object.keys(source)) {
    if (!allowedKeys.has(key)) {
      continue;
    }
    const cleaned = sanitizeMetadataValue(source[key]);
    if (cleaned !== undefined) {
      sanitized[key] = cleaned;
    }
  }
  return sanitized;
}

export const trackStudentActivityEvent = async ({
  entityId,
  entityType,
  eventType,
  metadata = {},
  userId,
}: ActivityEventInput) => {
  try {
    let resolvedUserId = userId ?? null;

    if (!resolvedUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      resolvedUserId = user?.id ?? null;
    }

    if (!resolvedUserId) {
      return;
    }

    const isUuidEntityId = entityId ? UUID_PATTERN.test(entityId) : false;
    const eventMetadata = sanitizeActivityMetadata(
      eventType,
      metadata,
      entityId && !isUuidEntityId ? entityId : null,
    );

    const { error } = await supabase.from('student_activity_events').insert({
      entity_id: isUuidEntityId ? entityId : null,
      entity_type: entityType || null,
      event_type: eventType,
      metadata: eventMetadata,
      user_id: resolvedUserId,
    });

    if (error && !isMissingSchemaError(error)) {
      log.warn('Activity event kaydedilemedi', { error });
    }
  } catch (error) {
    log.warn('Activity event kaydedilemedi', { error });
  }
};
