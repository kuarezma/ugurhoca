'use client';

import {
  useConnectionState,
  useLocalParticipant,
  useRoomContext,
} from '@livekit/components-react';
import { ConnectionState, RoomEvent, type Participant } from 'livekit-client';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  decodeDataPayload,
  encodeRoomDataMessage,
} from '@/features/live-lessons/lib/room-data';
import { isTeacherIdentity } from '@/features/live-lessons/lib/lesson-identity';

type Props = {
  identity: string;
  displayName: string;
  lessonId: string;
  requireStudentApproval: boolean;
  onLessonUnlocked: () => void;
};

export function StudentEngagementBar({
  identity,
  lessonId,
  requireStudentApproval,
  onLessonUnlocked,
}: Props) {
  const room = useRoomContext();
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();
  const connectionState = useConnectionState(room);
  const joinSentRef = useRef(false);
  const skipApprovalUnlockRef = useRef(false);
  const [raised, setRaised] = useState(false);
  const [micAllowed, setMicAllowed] = useState(false);
  const [micBusy, setMicBusy] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [micRequestSent, setMicRequestSent] = useState(false);
  const [approvalResolved, setApprovalResolved] = useState(
    !requireStudentApproval,
  );
  const micAllowedRef = useRef(false);
  // Her izin kararında artar; karar değişmeden önce yola çıkmış sunucu
  // yanıtının yeni kararı ezmesini önler.
  const micDecisionRef = useRef(0);
  const micRestoredRef = useRef(false);
  const micMutedLiveRef = useRef(false);

  const unlockAfterApproval = useCallback(() => {
    setApprovalResolved(true);
    onLessonUnlocked();
  }, [onLessonUnlocked]);

  const checkApprovalStatus = useCallback(async () => {
    const response = await fetch(
      `/api/live-lessons/${lessonId}/approval?identity=${encodeURIComponent(identity)}`,
      { credentials: 'same-origin' },
    );
    if (!response.ok) return;
    const payload = (await response.json().catch(() => null)) as {
      approved?: boolean;
    } | null;
    if (payload?.approved) unlockAfterApproval();
  }, [identity, lessonId, unlockAfterApproval]);

  useEffect(() => {
    if (requireStudentApproval) return;
    if (skipApprovalUnlockRef.current) return;
    skipApprovalUnlockRef.current = true;
    unlockAfterApproval();
  }, [requireStudentApproval, unlockAfterApproval]);

  useEffect(() => {
    if (!requireStudentApproval) return;
    if (connectionState !== ConnectionState.Connected) return;
    if (joinSentRef.current) return;
    joinSentRef.current = true;
    void room.localParticipant.publishData(
      encodeRoomDataMessage({
        kind: 'join_request',
        fromIdentity: identity,
        displayName: 'Öğrenci',
      }),
      { reliable: true },
    );
  }, [connectionState, identity, requireStudentApproval, room]);

  useEffect(() => {
    if (!requireStudentApproval) return;

    const onData = (payload: Uint8Array, participant?: Participant) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'room') return;
      const msg = decoded.message;
      if (msg.kind !== 'join_approved') return;
      if (msg.targetIdentity !== identity) return;
      if (!participant || participant.isLocal) return;
      if (msg.fromIdentity !== participant.identity) return;
      if (!isTeacherIdentity(participant.identity)) return;
      unlockAfterApproval();
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [identity, requireStudentApproval, room, unlockAfterApproval]);

  useEffect(() => {
    if (!requireStudentApproval || approvalResolved) return;
    void checkApprovalStatus();
    const interval = window.setInterval(() => {
      void checkApprovalStatus();
    }, 2000);
    return () => window.clearInterval(interval);
  }, [approvalResolved, checkApprovalStatus, requireStudentApproval]);

  const setStudentMicrophone = useCallback(
    async (enabled: boolean) => {
      setMicBusy(true);
      setMicError(null);
      try {
        await localParticipant.setMicrophoneEnabled(enabled);
        // Tarayıcı izni geç onaylanırsa ses, susturmadan sonra yayına girer.
        if (enabled && !micAllowedRef.current) {
          await localParticipant.setMicrophoneEnabled(false);
        }
      } catch {
        setMicError(
          enabled
            ? 'Mikrofon açılamadı. Tarayıcı mikrofon iznini kontrol edin.'
            : 'Mikrofon kapatılamadı. Lütfen tekrar deneyin.',
        );
      } finally {
        setMicBusy(false);
      }
    },
    [localParticipant],
  );

  const applyMicPermission = useCallback(
    (allowed: boolean, openMicrophone: boolean) => {
      micDecisionRef.current += 1;
      micAllowedRef.current = allowed;
      setMicAllowed(allowed);
      setMicRequestSent(false);
      if (!allowed) void setStudentMicrophone(false);
      else if (openMicrophone) void setStudentMicrophone(true);
    },
    [setStudentMicrophone],
  );

  // Anlık izin mesajı sayfa yenilenince unutulur, bağlantı koparsa da hiç
  // ulaşmayabilir. Bu yüzden bağlanınca ve izin beklenirken kayıtlı karar
  // sunucudan okunur. Mikrofon yalnız öğrenci o an izin bekliyorsa açılır;
  // sayfayı yenileyen öğrencinin sesi kendiliğinden yayına girmez.
  useEffect(() => {
    if (connectionState !== ConnectionState.Connected) {
      micRestoredRef.current = false;
      return;
    }
    // Her bağlantıda bir kez okunur. Susturma mesajından sonra yeniden
    // okunsaydı, henüz kaydedilmemiş susturmanın yerine eski izin dönebilirdi.
    if (!micRequestSent && micRestoredRef.current) return;
    let cancelled = false;
    let decidedAtOnRequest: string | undefined;

    const syncMicPermission = async () => {
      const decision = micDecisionRef.current;
      const payload = (await fetch(`/api/live-lessons/${lessonId}/microphone`, {
        credentials: 'same-origin',
      })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null)) as {
        allowed?: boolean;
        decidedAt?: string | null;
      } | null;
      if (cancelled || !payload || decision !== micDecisionRef.current) return;
      micRestoredRef.current = true;
      const allowed = payload.allowed === true;
      const decidedAt = payload.decidedAt ?? '';
      decidedAtOnRequest ??= decidedAt;
      const newlyRejected =
        micRequestSent && !allowed && decidedAt !== decidedAtOnRequest;
      // Öğretmen az önce susturduysa sunucudaki eski izin geçerli sayılmaz;
      // yalnız istekten sonra verilen yeni bir karar mikrofonu açar.
      const staleGrant =
        allowed && micMutedLiveRef.current && decidedAt === decidedAtOnRequest;
      if (staleGrant) return;
      if (allowed === micAllowedRef.current && !newlyRejected) return;
      applyMicPermission(allowed, micRequestSent);
    };

    void syncMicPermission();
    const interval = window.setInterval(() => {
      if (micRequestSent || !micRestoredRef.current) void syncMicPermission();
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [applyMicPermission, connectionState, lessonId, micRequestSent]);

  useEffect(() => {
    if (!requireStudentApproval) return;
    const onData = (payload: Uint8Array, participant?: Participant) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'room') return;
      if (decoded.message.kind !== 'lower_hand') return;
      const msg = decoded.message;
      if (msg.forIdentity !== identity) return;
      if (!participant || participant.isLocal) return;
      if (msg.fromIdentity !== participant.identity) return;
      if (!isTeacherIdentity(participant.identity)) return;
      setRaised(false);
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [identity, requireStudentApproval, room]);

  useEffect(() => {
    const onData = (payload: Uint8Array, participant?: Participant) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'room') return;
      if (decoded.message.kind !== 'microphone_permission') return;
      const msg = decoded.message;
      if (msg.targetIdentity !== identity) return;
      if (!participant || participant.isLocal) return;
      if (msg.fromIdentity !== participant.identity) return;
      if (!isTeacherIdentity(participant.identity)) return;
      micRestoredRef.current = true;
      micMutedLiveRef.current = !msg.allowed;
      applyMicPermission(msg.allowed, true);
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [applyMicPermission, identity, room]);

  const toggleRaise = useCallback(async () => {
    const next = !raised;
    setRaised(next);
    await room.localParticipant.publishData(
      encodeRoomDataMessage({
        kind: 'raise_hand',
        raised: next,
        fromIdentity: identity,
        displayName: 'Öğrenci',
      }),
      { reliable: true },
    );
  }, [identity, raised, room.localParticipant]);

  const toggleMic = useCallback(async () => {
    if (!micAllowed) {
      setMicRequestSent(true);
      await room.localParticipant.publishData(
        encodeRoomDataMessage({
          kind: 'microphone_request',
          fromIdentity: identity,
          displayName: 'Öğrenci',
        }),
        { reliable: true },
      );
      return;
    }
    await setStudentMicrophone(!isMicrophoneEnabled);
  }, [
    identity,
    isMicrophoneEnabled,
    micAllowed,
    room.localParticipant,
    setStudentMicrophone,
  ]);

  return (
    <div className="flex shrink-0 flex-col items-center justify-center gap-2 border-t border-border bg-card px-3 py-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => void toggleRaise()}
          className={`touch-target rounded-xl px-4 py-2 text-sm font-medium transition ${
            raised
              ? 'bg-brand-primary hover:bg-brand-primary text-slate-950 dark:text-slate-950'
              : 'border border-border hover:bg-foreground/5'
          }`}
        >
          {raised ? 'Eli indir' : 'El kaldır'}
        </button>
        <button
          type="button"
          onClick={() => void toggleMic()}
          disabled={micBusy}
          className={`touch-target rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
            isMicrophoneEnabled
              ? 'bg-brand-primary hover:bg-brand-primary text-slate-950 dark:text-slate-950'
              : 'border border-border hover:bg-foreground/5'
          }`}
        >
          {micBusy
            ? 'İşleniyor...'
            : micAllowed
              ? isMicrophoneEnabled
                ? 'Mikrofonu kapat'
                : 'Mikrofonu aç'
              : micRequestSent
                ? 'İzin bekleniyor'
                : 'Mikrofon izni iste'}
        </button>
      </div>
      {micError ? (
        <p className="max-w-sm text-center text-xs font-medium text-red-600 dark:text-red-300">
          {micError}
        </p>
      ) : null}
    </div>
  );
}
