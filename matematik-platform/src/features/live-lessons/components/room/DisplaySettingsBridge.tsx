'use client';

import {
  useConnectionState,
  useLocalParticipant,
  useRoomContext,
} from '@livekit/components-react';
import { ConnectionState, RoomEvent, type Participant } from 'livekit-client';
import { useEffect, useRef } from 'react';
import { useLiveQuiz } from '@/features/live-lessons/components/quiz/LiveQuizProvider';
import { useWhiteboard } from '@/features/live-lessons/components/room/WhiteboardProvider';
import { isTeacherIdentity } from '@/features/live-lessons/lib/lesson-identity';
import {
  decodeDataPayload,
  encodeRoomDataMessage,
  type LiveLessonDisplaySettings,
} from '@/features/live-lessons/lib/room-data';

const SYNC_RETRY_MS = 3000;
const MAX_SYNC_REQUESTS = 10;
/** Öğrencinin yeniden isteme aralığından kısa olmalı. */
const MIN_REPLY_GAP_MS = 1000;

type Props = {
  identity: string;
  role: 'teacher' | 'student';
  settings: LiveLessonDisplaySettings;
  onSettingsChange: (settings: LiveLessonDisplaySettings) => void;
};

export function DisplaySettingsBridge({
  identity,
  onSettingsChange,
  role,
  settings,
}: Props) {
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const connectionState = useConnectionState(room);
  const { applySnapshot, getSnapshot } = useLiveQuiz();
  const { sendBoard } = useWhiteboard();
  const lastPublishedRef = useRef('');
  // Tahta gönderilirken düzen değişirse yanıt eskisini taşımasın.
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  const lastReplyRef = useRef(new Map<string, number>());

  useEffect(() => {
    // LiveKit bağlantıdan önceki gönderimi reddeder ve bu reddi saklar:
    // ders boyunca öğretmenin bütün mesajları (soru, izin, tahta) düşer.
    if (role !== 'teacher' || connectionState !== ConnectionState.Connected) {
      return;
    }
    const serialized = JSON.stringify(settings);
    if (lastPublishedRef.current === serialized) return;
    lastPublishedRef.current = serialized;
    void localParticipant
      .publishData(
        encodeRoomDataMessage({
          fromIdentity: identity,
          kind: 'display_settings',
          settings,
        }),
        { reliable: true },
      )
      .catch(() => {});
  }, [connectionState, identity, localParticipant, role, settings]);

  useEffect(() => {
    if (role !== 'student') return;
    const onData = (payload: Uint8Array, participant?: Participant) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'room') return;
      if (decoded.message.kind !== 'display_settings') return;
      if (!participant || participant.isLocal) return;
      if (decoded.message.fromIdentity !== participant.identity) return;
      if (!isTeacherIdentity(participant.identity)) return;
      onSettingsChange(decoded.message.settings);
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [onSettingsChange, role, room]);

  // Soru ve düzen anlık mesajdır; derse sonradan giren veya bağlantısı kopan
  // öğrenci kaçırdığını öğretmenden ister.
  useEffect(() => {
    if (role !== 'student' || connectionState !== ConnectionState.Connected) {
      return;
    }
    let requests = 0;
    const requestState = () => {
      const teacher = [...room.remoteParticipants.values()].find(
        (participant) => isTeacherIdentity(participant.identity),
      );
      // Öğretmen henüz yoksa hak harcanmaz, gelince istenir.
      if (!teacher) return;
      requests += 1;
      if (requests >= MAX_SYNC_REQUESTS) window.clearInterval(interval);
      void room.localParticipant
        .publishData(
          encodeRoomDataMessage({
            fromIdentity: identity,
            kind: 'room_state_request',
          }),
          { destinationIdentities: [teacher.identity], reliable: true },
        )
        .catch(() => {});
    };
    const onData = (
      payload: Uint8Array,
      participant?: Participant,
      _kind?: unknown,
      _topic?: unknown,
      _encryption?: unknown,
      senderIdentity?: string,
    ) => {
      const decoded = decodeDataPayload(payload);
      if (decoded?.channel !== 'room') return;
      const msg = decoded.message;
      if (msg.kind !== 'room_state') return;
      const sender = participant?.identity ?? senderIdentity ?? '';
      if (!isTeacherIdentity(sender)) return;
      window.clearInterval(interval);
      onSettingsChange(msg.settings);
      // Durum hazırlandıktan sonra verilen cevaplar (öğrencinin kendisininki
      // dahil) bu mesajda yoktur; aynı soruda eldekiler korunur.
      const current = getSnapshot();
      const sameQuestion =
        current.question?.questionId === msg.question?.questionId;
      applySnapshot({
        answers: sameQuestion
          ? { ...current.answers, ...msg.answers }
          : msg.answers,
        question: msg.question,
      });
    };

    room.on(RoomEvent.DataReceived, onData);
    const interval = window.setInterval(requestState, SYNC_RETRY_MS);
    requestState();
    return () => {
      window.clearInterval(interval);
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [
    applySnapshot,
    connectionState,
    getSnapshot,
    identity,
    onSettingsChange,
    role,
    room,
  ]);

  useEffect(() => {
    if (role !== 'teacher') return;
    const onData = (
      payload: Uint8Array,
      participant?: Participant,
      _kind?: unknown,
      _topic?: unknown,
      _encryption?: unknown,
      senderIdentity?: string,
    ) => {
      const decoded = decodeDataPayload(payload);
      if (decoded?.channel !== 'room') return;
      if (decoded.message.kind !== 'room_state_request') return;
      const sender = participant?.identity ?? senderIdentity;
      if (!sender) return;
      // Yanıtlar soru mesajlarıyla aynı kanaldan gider, biri kanalı doldurmasın.
      const now = Date.now();
      if (now - (lastReplyRef.current.get(sender) ?? 0) < MIN_REPLY_GAP_MS) {
        return;
      }
      lastReplyRef.current.set(sender, now);
      // Öğrenci bu yanıtı alınca istemeyi bırakır; tahta eksik gittiyse yanıt
      // verilmez, birkaç saniye sonra yeniden ister.
      void sendBoard(sender)
        .then((sent) =>
          sent
            ? localParticipant.publishData(
                encodeRoomDataMessage({
                  ...getSnapshot(),
                  fromIdentity: identity,
                  kind: 'room_state',
                  settings: settingsRef.current,
                }),
                { destinationIdentities: [sender], reliable: true },
              )
            : undefined,
        )
        .catch(() => {});
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [getSnapshot, identity, localParticipant, role, room, sendBoard]);

  return null;
}
