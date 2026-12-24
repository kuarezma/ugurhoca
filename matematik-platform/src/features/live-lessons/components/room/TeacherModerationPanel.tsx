'use client';

import {
  useLocalParticipant,
  useRemoteParticipants,
  useRoomContext,
} from '@livekit/components-react';
import { RoomEvent, type Participant } from 'livekit-client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  decodeDataPayload,
  encodeRoomDataMessage,
  type RoomDataMessage,
} from '@/features/live-lessons/lib/room-data';

type Props = {
  participantNames?: Record<string, string>;
  lessonId: string;
  teacherIdentity: string;
  requireStudentApproval: boolean;
};

function displayLabel(p: { name?: string; identity: string }): string {
  const n = p.name?.trim();
  return n || p.identity.slice(0, 8);
}

export function TeacherModerationPanel({
  participantNames = {},
  lessonId,
  teacherIdentity,
  requireStudentApproval,
}: Props) {
  const room = useRoomContext();
  const remotes = useRemoteParticipants();
  const { localParticipant } = useLocalParticipant();

  const [pendingJoins, setPendingJoins] = useState<
    Record<string, { displayName: string }>
  >({});
  const [raisedHands, setRaisedHands] = useState<
    Record<string, { displayName: string }>
  >({});
  const [micRequests, setMicRequests] = useState<
    Record<string, { displayName: string }>
  >({});
  const [micPermissions, setMicPermissions] = useState<Record<string, boolean>>(
    {},
  );
  const [whiteboardPermissions, setWhiteboardPermissions] = useState<
    Record<string, boolean>
  >({});
  const [error, setError] = useState<string | null>(null);
  // Öğrenci başına son karar numarası ve kayıt sırası: art arda "Ses ver" ve
  // "Sustur" basılınca kayıtlar sırayla yazılır, eski karar yenisini ezmez.
  const micDecisionRef = useRef<Record<string, number>>({});
  const micSaveQueueRef = useRef<Record<string, Promise<unknown>>>({});

  const publishRoom = useCallback(
    async (msg: RoomDataMessage, destinationIdentities?: string[]) => {
      await localParticipant.publishData(encodeRoomDataMessage(msg), {
        reliable: true,
        destinationIdentities,
      });
    },
    [localParticipant],
  );

  useEffect(() => {
    const onData = (payload: Uint8Array, participant?: Participant) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'room') return;
      const msg = decoded.message;
      const sender = participant?.identity;

      if (msg.kind === 'join_request') {
        if (!requireStudentApproval) return;
        if (!sender || sender !== msg.fromIdentity) return;
        setPendingJoins((prev) => ({
          ...prev,
          [msg.fromIdentity]: { displayName: msg.displayName },
        }));
        return;
      }

      if (msg.kind === 'raise_hand') {
        if (!sender || sender !== msg.fromIdentity) return;
        setRaisedHands((prev) => {
          const next = { ...prev };
          if (msg.raised) {
            next[msg.fromIdentity] = { displayName: msg.displayName };
          } else {
            delete next[msg.fromIdentity];
          }
          return next;
        });
        return;
      }

      if (msg.kind === 'microphone_request') {
        if (!sender || sender !== msg.fromIdentity) return;
        setMicRequests((prev) => ({
          ...prev,
          [msg.fromIdentity]: { displayName: msg.displayName },
        }));
      }
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [requireStudentApproval, room]);

  const approveJoin = useCallback(
    async (targetIdentity: string) => {
      setError(null);
      const response = await fetch(`/api/live-lessons/${lessonId}/approval`, {
        body: JSON.stringify({ targetIdentity }),
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(payload?.error ?? 'Öğrenci onaylanamadı.');
        return;
      }
      setPendingJoins((prev) => {
        const next = { ...prev };
        delete next[targetIdentity];
        return next;
      });
      await publishRoom({
        kind: 'join_approved',
        targetIdentity,
        fromIdentity: teacherIdentity,
      });
    },
    [lessonId, publishRoom, teacherIdentity],
  );

  const lowerHand = useCallback(
    async (forIdentity: string) => {
      setRaisedHands((prev) => {
        const next = { ...prev };
        delete next[forIdentity];
        return next;
      });
      await publishRoom(
        {
          kind: 'lower_hand',
          forIdentity,
          fromIdentity: teacherIdentity,
        },
        [forIdentity],
      );
    },
    [publishRoom, teacherIdentity],
  );

  const saveMicrophonePermission = useCallback(
    (targetIdentity: string, allowed: boolean): Promise<string | null> => {
      const save = async () => {
        const fallback = allowed
          ? 'Mikrofon izni kaydedilemedi. Lütfen tekrar deneyin.'
          : 'Susturma kaydedilemedi. Lütfen tekrar deneyin.';
        try {
          const response = await fetch(
            `/api/live-lessons/${lessonId}/microphone`,
            {
              body: JSON.stringify({ allowed, targetIdentity }),
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              method: 'POST',
            },
          );
          if (response.ok) return null;
          const payload = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          return payload?.error ?? fallback;
        } catch {
          return fallback;
        }
      };
      const previous =
        micSaveQueueRef.current[targetIdentity] ?? Promise.resolve();
      const current = previous.then(save);
      micSaveQueueRef.current[targetIdentity] = current;
      return current;
    },
    [lessonId],
  );

  const setMicrophonePermission = useCallback(
    async (targetIdentity: string, allowed: boolean): Promise<boolean> => {
      const decision = (micDecisionRef.current[targetIdentity] ?? 0) + 1;
      micDecisionRef.current[targetIdentity] = decision;
      setError(null);

      const announce = async (): Promise<boolean> => {
        setMicPermissions((prev) => ({ ...prev, [targetIdentity]: allowed }));
        setMicRequests((prev) => {
          const next = { ...prev };
          delete next[targetIdentity];
          return next;
        });
        try {
          await publishRoom(
            {
              allowed,
              fromIdentity: teacherIdentity,
              kind: 'microphone_permission',
              targetIdentity,
            },
            [targetIdentity],
          );
          return true;
        } catch {
          return false;
        }
      };

      // Susturma beklemez: kayıt gecikse de öğrencinin sesi hemen kesilir.
      const mutedNow = allowed ? null : announce();
      const saveError = await saveMicrophonePermission(targetIdentity, allowed);
      const delivered = await mutedNow;
      if (decision !== micDecisionRef.current[targetIdentity]) return false;
      if (saveError) {
        setError(saveError);
        return false;
      }
      if (!(delivered ?? (await announce()))) {
        setError('Mikrofon kararı öğrenciye iletilemedi. Tekrar deneyin.');
        return false;
      }
      return true;
    },
    [publishRoom, saveMicrophonePermission, teacherIdentity],
  );

  const setWhiteboardPermission = useCallback(
    async (targetIdentity: string, allowed: boolean) => {
      setWhiteboardPermissions((prev) => ({
        ...prev,
        [targetIdentity]: allowed,
      }));
      await publishRoom(
        {
          allowed,
          fromIdentity: teacherIdentity,
          kind: 'whiteboard_permission',
          targetIdentity,
        },
        [targetIdentity],
      );
    },
    [publishRoom, teacherIdentity],
  );

  const giveSpeakingTurn = useCallback(
    async (targetIdentity: string) => {
      if (await setMicrophonePermission(targetIdentity, true)) {
        await lowerHand(targetIdentity);
      }
    },
    [lowerHand, setMicrophonePermission],
  );

  const rows = useMemo(() => {
    const out: {
      identity: string;
      label: string;
      self: boolean;
    }[] = [
      {
        identity: localParticipant.identity,
        label: `${displayLabel(localParticipant)} (siz)`,
        self: true,
      },
    ];
    for (const p of remotes) {
      out.push({
        identity: p.identity,
        label: participantNames[p.identity] || displayLabel(p),
        self: false,
      });
    }
    return out.sort((a, b) => a.label.localeCompare(b.label, 'tr'));
  }, [localParticipant, remotes, participantNames]);

  const pendingEntries = useMemo(
    () => Object.entries(pendingJoins),
    [pendingJoins],
  );
  const raisedEntries = useMemo(
    () => Object.entries(raisedHands),
    [raisedHands],
  );
  const micRequestEntries = useMemo(
    () => Object.entries(micRequests),
    [micRequests],
  );

  return (
    <div className="flex w-full shrink-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 md:max-h-[38vh] md:overflow-y-auto md:w-80">
      <h2 className="text-sm font-semibold">Katılımcılar</h2>
      {error ? (
        <p className="rounded-lg bg-red-500/10 px-2 py-1 text-xs text-red-600 dark:text-red-300">
          {error}
        </p>
      ) : null}
      <ul className="space-y-1 text-xs text-foreground/85">
        {rows.map((r) => (
          <li
            key={r.identity}
            className="flex items-center justify-between gap-2"
          >
            <span className="min-w-0 truncate">{r.label}</span>
            {r.self ? (
              <span className="shrink-0 text-foreground/50">öğretmen</span>
            ) : (
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => void setMicrophonePermission(r.identity, true)}
                  className="rounded-md px-2 py-1 text-[10px] font-semibold bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                >
                  {micPermissions[r.identity] ? 'Ses açık' : 'Ses ver'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void setMicrophonePermission(r.identity, false)
                  }
                  className="rounded-md border border-border px-2 py-1 text-[10px] font-semibold hover:bg-foreground/5"
                >
                  Sustur
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void setWhiteboardPermission(
                      r.identity,
                      !whiteboardPermissions[r.identity],
                    )
                  }
                  className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                    whiteboardPermissions[r.identity]
                      ? 'bg-brand-primary hover:bg-brand-primary text-slate-950 dark:text-slate-950'
                      : 'border border-border hover:bg-foreground/5'
                  }`}
                  title="Ortak beyaz tahta çizim izni"
                >
                  {whiteboardPermissions[r.identity] ? 'Tahta açık' : 'Tahta'}
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>

      {requireStudentApproval && pendingEntries.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium text-foreground/70">
            Onay bekleyenler
          </p>
          <ul className="space-y-2">
            {pendingEntries.map(([id, v]) => (
              <li
                key={id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="min-w-0 truncate">
                  {participantNames[id] || v.displayName}
                </span>
                <button
                  type="button"
                  onClick={() => void approveJoin(id)}
                  className="shrink-0 rounded-lg bg-accent px-2 py-1 text-[11px] font-medium text-slate-950 dark:text-slate-950 hover:bg-accent-muted"
                >
                  Onayla
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {micRequestEntries.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium text-foreground/70">
            Mikrofon izni isteyenler
          </p>
          <ul className="space-y-2">
            {micRequestEntries.map(([id, v]) => (
              <li
                key={id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="min-w-0 truncate">
                  {participantNames[id] || v.displayName}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void setMicrophonePermission(id, true)}
                    className="rounded-lg px-2 py-1 text-[11px] font-medium bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                  >
                    Ses ver
                  </button>
                  <button
                    type="button"
                    onClick={() => void setMicrophonePermission(id, false)}
                    className="rounded-lg border border-border px-2 py-1 text-[11px] font-medium hover:bg-foreground/5"
                  >
                    Reddet
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {raisedEntries.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-semibold text-amber-500 flex items-center gap-1.5">
            <span>✋ Söz İsteyenler ({raisedEntries.length})</span>
          </p>
          <ul className="space-y-2">
            {raisedEntries.map(([id, v], idx) => (
              <li
                key={id}
                className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-amber-500/10 border border-amber-500/20"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="min-w-0 truncate font-medium">
                    {participantNames[id] || v.displayName}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => void giveSpeakingTurn(id)}
                    className="rounded-lg px-2 py-1 text-[11px] font-bold transition bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                    title="Öğrenciye mikrofon izni ver ve elini indir"
                  >
                    Söz Ver
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void setWhiteboardPermission(
                        id,
                        !whiteboardPermissions[id],
                      )
                    }
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      whiteboardPermissions[id]
                        ? 'bg-brand-primary hover:bg-brand-primary text-slate-950 dark:text-slate-950'
                        : 'border border-border hover:bg-foreground/5 text-foreground/80'
                    }`}
                    title="Ortak beyaz tahta çizim yetkisi"
                  >
                    {whiteboardPermissions[id] ? 'Tahta Açık' : 'Tahta İzni'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void lowerHand(id)}
                    className="rounded-lg border border-border px-1.5 py-1 text-[11px] font-medium hover:bg-foreground/5 text-foreground/70"
                    title="Eli indir"
                  >
                    İndir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
