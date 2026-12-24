'use client';

import { useConnectionState, useRoomContext } from '@livekit/components-react';
import { ConnectionState, RoomEvent, type Participant } from 'livekit-client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { isTeacherIdentity } from '@/features/live-lessons/lib/lesson-identity';
import {
  decodeDataPayload,
  encodeRoomDataMessage,
  type RoomDataMessage,
} from '@/features/live-lessons/lib/room-data';
import {
  MAX_BOARD_VALUES,
  countBoardValues,
  isWhiteboardStroke,
  mergeStroke,
  splitBoard,
  type WhiteboardStroke,
} from '@/features/live-lessons/lib/whiteboard';

const FLUSH_MS = 50;
const SAVE_DELAY_MS = 300;

type StrokeStyle = Pick<WhiteboardStroke, 'color' | 'mode' | 'width'>;

type WhiteboardContextValue = {
  canDraw: boolean;
  /** Tahtaya çizebilen öğrenciler (yalnız öğretmende dolu). */
  drawers: Record<string, boolean>;
  clear: () => void;
  endStroke: () => void;
  extendStroke: (points: number[]) => void;
  sendBoard: (identity: string) => void;
  setDrawer: (identity: string, allowed: boolean) => void;
  /** Tahta doluysa veya izin yoksa false döner. */
  startStroke: (style: StrokeStyle, points: number[]) => boolean;
  undo: () => void;
};

type WhiteboardProviderProps = {
  children: ReactNode;
  identity: string;
  role: 'teacher' | 'student';
  roomId: string;
};

type SavedBoard = {
  drawers: Record<string, boolean>;
  strokes: WhiteboardStroke[];
};

const WhiteboardContext = createContext<WhiteboardContextValue | null>(null);
// Çizgiler saniyede onlarca kez değişir; yalnız tuval dinlesin diye ayrıdır.
const WhiteboardStrokesContext = createContext<WhiteboardStroke[]>([]);

export function useWhiteboard(): WhiteboardContextValue {
  const value = useContext(WhiteboardContext);
  if (!value) {
    throw new Error('useWhiteboard, WhiteboardProvider içinde çalışır.');
  }
  return value;
}

export function useWhiteboardStrokes(): WhiteboardStroke[] {
  return useContext(WhiteboardStrokesContext);
}

const storageKey = (roomId: string) => `canli-tahta:${roomId}`;

function loadBoard(roomId: string): SavedBoard {
  const empty: SavedBoard = { drawers: {}, strokes: [] };
  try {
    const saved = JSON.parse(
      window.sessionStorage.getItem(storageKey(roomId)) ?? 'null',
    ) as Partial<SavedBoard> | null;
    if (!Array.isArray(saved?.strokes)) return empty;
    return {
      drawers: saved.drawers ?? {},
      strokes: saved.strokes.filter(isWhiteboardStroke),
    };
  } catch {
    return empty;
  }
}

/**
 * Ortak tahta. Öğretmenin istemcisi tek yetkilidir: öğrenci çizimini yalnız
 * öğretmene yollar, öğretmen izni varsa sınıfa kendi adına dağıtır. Böylece
 * öğrenciler yalnız öğretmenden gelen tahta mesajını kabul eder ve izin tek
 * yerde denetlenir. Tahta kapalıyken de çizimler kaybolmasın diye oda boyunca
 * açık kalır.
 */
export function WhiteboardProvider({
  children,
  identity,
  role,
  roomId,
}: WhiteboardProviderProps) {
  const room = useRoomContext();
  const connectionState = useConnectionState(room);
  const isTeacher = role === 'teacher';
  const [initial] = useState<SavedBoard>(() =>
    isTeacher ? loadBoard(roomId) : { drawers: {}, strokes: [] },
  );
  const [strokes, setStrokes] = useState(initial.strokes);
  const [drawers, setDrawers] = useState(initial.drawers);
  const [granted, setGranted] = useState(false);
  const canDraw = isTeacher || granted;

  // Mesaj işleyicileri ve çizim, yeniden çizimi beklemeden son durumu görür.
  const strokesRef = useRef(strokes);
  const drawersRef = useRef(drawers);
  const canDrawRef = useRef(canDraw);
  const activeRef = useRef<{
    pending: number[];
    stroke: Omit<WhiteboardStroke, 'points'>;
    timer: number | null;
  } | null>(null);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());

  const commit = useCallback((next: WhiteboardStroke[]) => {
    strokesRef.current = next;
    setStrokes(next);
  }, []);

  // Sıra bozulursa çizginin parçaları karışır veya tahta kopyası yeni çizimin
  // üstüne yazılır; bu yüzden mesajlar tek kuyruktan çıkar.
  const send = useCallback(
    (message: RoomDataMessage, destinationIdentities?: string[]) => {
      const payload = encodeRoomDataMessage(message);
      queueRef.current = queueRef.current
        .then(() =>
          room.localParticipant.publishData(payload, {
            destinationIdentities,
            reliable: true,
          }),
        )
        .catch(() => {});
    },
    [room],
  );

  /** Öğretmende sınıfa, öğrencide yalnız öğretmene gider. */
  const sendDrawing = useCallback(
    (message: RoomDataMessage) => {
      if (isTeacher) {
        send(message);
        return;
      }
      const teacher = [...room.remoteParticipants.values()].find(
        (participant) => isTeacherIdentity(participant.identity),
      );
      if (teacher) send(message, [teacher.identity]);
    },
    [isTeacher, room, send],
  );

  const sendParts = useCallback(
    (target?: string) => {
      splitBoard(strokesRef.current).forEach((part, index) =>
        send(
          {
            ...(target ? { canDraw: !!drawersRef.current[target] } : {}),
            fromIdentity: identity,
            kind: 'whiteboard_snapshot',
            reset: index === 0,
            strokes: part,
          },
          target ? [target] : undefined,
        ),
      );
    },
    [identity, send],
  );
  const sendBoard = useCallback(
    (target: string) => sendParts(target),
    [sendParts],
  );

  const flush = useCallback(() => {
    const active = activeRef.current;
    if (!active) return;
    if (active.timer !== null) window.clearTimeout(active.timer);
    active.timer = null;
    if (active.pending.length === 0) return;
    const points = active.pending;
    active.pending = [];
    sendDrawing({
      fromIdentity: identity,
      kind: 'whiteboard_stroke',
      stroke: { ...active.stroke, points },
    });
  }, [identity, sendDrawing]);

  const dropActive = useCallback(() => {
    const timer = activeRef.current?.timer;
    if (timer) window.clearTimeout(timer);
    activeRef.current = null;
  }, []);

  const extendStroke = useCallback(
    (points: number[]) => {
      const active = activeRef.current;
      if (!active || points.length === 0) return;
      if (countBoardValues(strokesRef.current) >= MAX_BOARD_VALUES) return;
      commit(mergeStroke(strokesRef.current, { ...active.stroke, points }));
      active.pending.push(...points);
      active.timer ??= window.setTimeout(flush, FLUSH_MS);
    },
    [commit, flush],
  );

  const endStroke = useCallback(() => {
    flush();
    activeRef.current = null;
  }, [flush]);

  const startStroke = useCallback(
    (style: StrokeStyle, points: number[]) => {
      if (!canDrawRef.current) return false;
      if (countBoardValues(strokesRef.current) >= MAX_BOARD_VALUES)
        return false;
      endStroke();
      activeRef.current = {
        pending: [],
        stroke: { ...style, author: identity, id: crypto.randomUUID() },
        timer: null,
      };
      extendStroke(points);
      return true;
    },
    [endStroke, extendStroke, identity],
  );

  const undo = useCallback(() => {
    if (!canDrawRef.current) return;
    endStroke();
    // Öğrenci yalnız kendi çizgisini geri alır.
    const last = strokesRef.current.findLast(
      (stroke) => isTeacher || stroke.author === identity,
    );
    if (!last) return;
    commit(strokesRef.current.filter((stroke) => stroke !== last));
    sendDrawing({
      fromIdentity: identity,
      kind: 'whiteboard_undo',
      strokeId: last.id,
    });
  }, [commit, endStroke, identity, isTeacher, sendDrawing]);

  const clear = useCallback(() => {
    if (!isTeacher) return;
    dropActive();
    commit([]);
    send({ fromIdentity: identity, kind: 'whiteboard_clear' });
  }, [commit, dropActive, identity, isTeacher, send]);

  const setDrawer = useCallback(
    (target: string, allowed: boolean) => {
      drawersRef.current = { ...drawersRef.current, [target]: allowed };
      setDrawers(drawersRef.current);
      send(
        {
          allowed,
          fromIdentity: identity,
          kind: 'whiteboard_permission',
          targetIdentity: target,
        },
        [target],
      );
      // İzin alınırken yolda olan çizgi sınıfa dağıtılmaz; öğrencinin
      // ekranında da kalmasın diye tahtanın son hâli yollanır.
      if (!allowed) sendBoard(target);
    },
    [identity, send, sendBoard],
  );

  const applyGrant = useCallback(
    (allowed: boolean) => {
      canDrawRef.current = allowed;
      setGranted(allowed);
      if (!allowed) dropActive();
    },
    [dropActive],
  );

  useEffect(() => {
    const onTeacherData = (msg: RoomDataMessage, sender: string) => {
      if (!sender || !drawersRef.current[sender]) return;
      if (msg.kind === 'whiteboard_stroke') {
        const known = strokesRef.current.find(({ id }) => id === msg.stroke.id);
        if (known && known.author !== sender) return;
        if (countBoardValues(strokesRef.current) >= MAX_BOARD_VALUES) return;
        const stroke = { ...msg.stroke, author: sender };
        commit(mergeStroke(strokesRef.current, stroke));
        send({ fromIdentity: identity, kind: 'whiteboard_stroke', stroke });
      } else if (msg.kind === 'whiteboard_undo') {
        const { strokeId } = msg;
        const own = strokesRef.current.find(
          ({ author, id }) => id === strokeId && author === sender,
        );
        if (!own) return;
        commit(strokesRef.current.filter((stroke) => stroke !== own));
        send({ fromIdentity: identity, kind: 'whiteboard_undo', strokeId });
      }
    };

    const onStudentData = (msg: RoomDataMessage, sender: string) => {
      if (!isTeacherIdentity(sender)) return;
      if (msg.kind === 'whiteboard_stroke') {
        // Kendi çizgisi ekranda zaten var.
        if (msg.stroke.author === identity) return;
        commit(mergeStroke(strokesRef.current, msg.stroke));
      } else if (msg.kind === 'whiteboard_undo') {
        const { strokeId } = msg;
        commit(strokesRef.current.filter(({ id }) => id !== strokeId));
      } else if (msg.kind === 'whiteboard_clear') {
        dropActive();
        commit([]);
      } else if (msg.kind === 'whiteboard_snapshot') {
        commit(
          msg.strokes.reduce(mergeStroke, msg.reset ? [] : strokesRef.current),
        );
        if (msg.canDraw !== undefined) applyGrant(msg.canDraw);
      } else if (
        msg.kind === 'whiteboard_permission' &&
        msg.targetIdentity === identity
      ) {
        applyGrant(msg.allowed);
      }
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
      // Mesajdaki kimlik değil, LiveKit'in doğruladığı gönderen esas alınır.
      const sender = participant?.identity ?? senderIdentity ?? '';
      if (isTeacher) onTeacherData(decoded.message, sender);
      else onStudentData(decoded.message, sender);
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [applyGrant, commit, dropActive, identity, isTeacher, room, send]);

  // Öğretmen sayfayı yenilese veya bağlantısı kopsa da sınıf aynı tahtayı görür.
  useEffect(() => {
    if (!isTeacher || connectionState !== ConnectionState.Connected) return;
    sendParts();
  }, [connectionState, isTeacher, sendParts]);

  useEffect(() => {
    if (!isTeacher) return;
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          storageKey(roomId),
          JSON.stringify({ drawers, strokes }),
        );
      } catch {
        // Depolama kapalı veya doluysa tahta yalnız yenilemede kaybolur.
      }
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [drawers, isTeacher, roomId, strokes]);

  useEffect(() => dropActive, [dropActive]);

  const value = useMemo(
    () => ({
      canDraw,
      clear,
      drawers,
      endStroke,
      extendStroke,
      sendBoard,
      setDrawer,
      startStroke,
      undo,
    }),
    [
      canDraw,
      clear,
      drawers,
      endStroke,
      extendStroke,
      sendBoard,
      setDrawer,
      startStroke,
      undo,
    ],
  );

  return (
    <WhiteboardContext value={value}>
      <WhiteboardStrokesContext value={strokes}>
        {children}
      </WhiteboardStrokesContext>
    </WhiteboardContext>
  );
}
