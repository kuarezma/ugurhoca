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
import { publishLessonData } from '@/features/live-lessons/lib/publish-data';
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
  /** Tahtanın tamamı gönderilebildiyse true döner. */
  sendBoard: (identity: string) => Promise<boolean>;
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
  // Öğrencinin çizdiği ama öğretmenden henüz dönmemiş çizgiler. Kalıcı tahta
  // yalnız öğretmenin sırasıyla ilerler; yoksa aynı anda silgi kullanılınca
  // öğrenci ile sınıf farklı tahta görür.
  const [ownStrokes, setOwnStrokes] = useState<WhiteboardStroke[]>([]);
  const [granted, setGranted] = useState(false);
  const canDraw = isTeacher || granted;

  // Mesaj işleyicileri ve çizim, yeniden çizimi beklemeden son durumu görür.
  const strokesRef = useRef(strokes);
  const ownStrokesRef = useRef(ownStrokes);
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

  const commitOwn = useCallback((next: WhiteboardStroke[]) => {
    ownStrokesRef.current = next;
    setOwnStrokes(next);
  }, []);

  // Sıra bozulursa çizginin parçaları karışır veya tahta kopyası yeni çizimin
  // üstüne yazılır; bu yüzden mesajlar tek kuyruktan çıkar.
  const send = useCallback(
    (message: RoomDataMessage, destinationIdentities?: string[]) => {
      const payload = encodeRoomDataMessage(message);
      const sent = queueRef.current
        .then(() => publishLessonData(room, payload, { destinationIdentities }))
        .then(
          () => true,
          () => false,
        );
      queueRef.current = sent;
      return sent;
    },
    [room],
  );

  /** Öğretmende sınıfa, öğrencide yalnız öğretmene gider. */
  const sendDrawing = useCallback(
    (message: RoomDataMessage) => {
      if (isTeacher) {
        void send(message);
        return;
      }
      const teacher = [...room.remoteParticipants.values()].find(
        (participant) => isTeacherIdentity(participant.identity),
      );
      if (teacher) void send(message, [teacher.identity]);
    },
    [isTeacher, room, send],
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

  const sendParts = useCallback(
    async (target?: string) => {
      // Bekleyen noktalar kopyada zaten var; önce gitmezlerse iki kez eklenir.
      flush();
      const results = splitBoard(strokesRef.current).map((part, index) =>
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
      return (await Promise.all(results)).every(Boolean);
    },
    [flush, identity, send],
  );
  const sendBoard = useCallback(
    (target: string) => sendParts(target),
    [sendParts],
  );

  const dropActive = useCallback(() => {
    const timer = activeRef.current?.timer;
    if (timer) window.clearTimeout(timer);
    activeRef.current = null;
  }, []);

  /** Onaylanan çizgi kalıcı tahtadan görünür; çizilmekte olan bekler. */
  const settleOwn = useCallback(() => {
    const waiting = ownStrokesRef.current.filter((own) => {
      if (activeRef.current?.stroke.id === own.id) return true;
      const known = strokesRef.current.find(({ id }) => id === own.id);
      return !known || known.points.length < own.points.length;
    });
    if (waiting.length < ownStrokesRef.current.length) commitOwn(waiting);
  }, [commitOwn]);

  const isBoardFull = useCallback(
    () =>
      countBoardValues(strokesRef.current) +
        countBoardValues(ownStrokesRef.current) >=
      MAX_BOARD_VALUES,
    [],
  );

  const extendStroke = useCallback(
    (points: number[]) => {
      const active = activeRef.current;
      if (!active || points.length === 0) return;
      if (isBoardFull()) return;
      const stroke = { ...active.stroke, points };
      if (isTeacher) commit(mergeStroke(strokesRef.current, stroke));
      else commitOwn(mergeStroke(ownStrokesRef.current, stroke));
      active.pending.push(...points);
      active.timer ??= window.setTimeout(flush, FLUSH_MS);
    },
    [commit, commitOwn, flush, isBoardFull, isTeacher],
  );

  const endStroke = useCallback(() => {
    flush();
    activeRef.current = null;
    settleOwn();
  }, [flush, settleOwn]);

  const startStroke = useCallback(
    (style: StrokeStyle, points: number[]) => {
      if (!canDrawRef.current) return false;
      if (isBoardFull()) return false;
      endStroke();
      activeRef.current = {
        pending: [],
        stroke: { ...style, author: identity, id: crypto.randomUUID() },
        timer: null,
      };
      extendStroke(points);
      return true;
    },
    [endStroke, extendStroke, identity, isBoardFull],
  );

  const undo = useCallback(() => {
    if (!canDrawRef.current) return;
    endStroke();
    // Öğrenci yalnız kendi çizgisini geri alır.
    const last =
      ownStrokesRef.current.at(-1) ??
      strokesRef.current.findLast(
        (stroke) => isTeacher || stroke.author === identity,
      );
    if (!last) return;
    commitOwn(ownStrokesRef.current.filter(({ id }) => id !== last.id));
    commit(strokesRef.current.filter(({ id }) => id !== last.id));
    sendDrawing({
      fromIdentity: identity,
      kind: 'whiteboard_undo',
      strokeId: last.id,
    });
  }, [commit, commitOwn, endStroke, identity, isTeacher, sendDrawing]);

  const clear = useCallback(() => {
    if (!isTeacher) return;
    dropActive();
    commit([]);
    void send({ fromIdentity: identity, kind: 'whiteboard_clear' });
  }, [commit, dropActive, identity, isTeacher, send]);

  const sendPermission = useCallback(
    (target: string) =>
      send(
        {
          allowed: !!drawersRef.current[target],
          fromIdentity: identity,
          kind: 'whiteboard_permission',
          targetIdentity: target,
        },
        [target],
      ),
    [identity, send],
  );

  const save = useCallback(() => {
    if (!isTeacher) return;
    try {
      window.sessionStorage.setItem(
        storageKey(roomId),
        JSON.stringify({
          drawers: drawersRef.current,
          strokes: strokesRef.current,
        }),
      );
    } catch {
      // Depolama kapalı veya doluysa tahta yalnız yenilemede kaybolur.
    }
  }, [isTeacher, roomId]);

  const setDrawer = useCallback(
    (target: string, allowed: boolean) => {
      drawersRef.current = { ...drawersRef.current, [target]: allowed };
      setDrawers(drawersRef.current);
      void sendPermission(target);
      // İzin alınırken yolda olan çizgi sınıfa dağıtılmaz; öğrencinin
      // ekranında da kalmasın diye tahtanın son hâli yollanır.
      if (!allowed) void sendBoard(target);
    },
    [sendBoard, sendPermission],
  );

  const applyGrant = useCallback(
    (allowed: boolean) => {
      canDrawRef.current = allowed;
      setGranted(allowed);
      if (allowed) return;
      dropActive();
      commitOwn([]);
    },
    [commitOwn, dropActive],
  );

  useEffect(() => {
    const onTeacherData = (msg: RoomDataMessage, sender: string) => {
      if (!sender || !drawersRef.current[sender]) return;
      if (msg.kind === 'whiteboard_stroke') {
        const known = strokesRef.current.find(({ id }) => id === msg.stroke.id);
        if (known && known.author !== sender) return;
        if (countBoardValues(strokesRef.current) >= MAX_BOARD_VALUES) {
          // Sessizce atılırsa çizgi yalnız öğrencinin ekranında kalır.
          const strokeId = msg.stroke.id;
          commit(strokesRef.current.filter(({ id }) => id !== strokeId));
          void send({
            fromIdentity: identity,
            kind: 'whiteboard_undo',
            strokeId,
          });
          return;
        }
        const stroke = { ...msg.stroke, author: sender };
        commit(mergeStroke(strokesRef.current, stroke));
        void send({
          fromIdentity: identity,
          kind: 'whiteboard_stroke',
          stroke,
        });
      } else if (msg.kind === 'whiteboard_undo') {
        const { strokeId } = msg;
        const own = strokesRef.current.find(
          ({ author, id }) => id === strokeId && author === sender,
        );
        if (!own) return;
        commit(strokesRef.current.filter((stroke) => stroke !== own));
        void send({
          fromIdentity: identity,
          kind: 'whiteboard_undo',
          strokeId,
        });
      }
    };

    const onStudentData = (msg: RoomDataMessage, sender: string) => {
      if (!isTeacherIdentity(sender)) return;
      if (msg.kind === 'whiteboard_stroke') {
        commit(mergeStroke(strokesRef.current, msg.stroke));
        settleOwn();
      } else if (msg.kind === 'whiteboard_undo') {
        const { strokeId } = msg;
        if (activeRef.current?.stroke.id === strokeId) dropActive();
        commitOwn(ownStrokesRef.current.filter(({ id }) => id !== strokeId));
        commit(strokesRef.current.filter(({ id }) => id !== strokeId));
      } else if (msg.kind === 'whiteboard_clear') {
        dropActive();
        commitOwn([]);
        commit([]);
      } else if (msg.kind === 'whiteboard_snapshot') {
        if (msg.reset) {
          // Yolda olan parça öğretmenden dönünce zaten eklenir; çizilmekte
          // olan çizgi kaldığı noktadan yeni bir çizgi olarak sürer.
          flush();
          const drawn = ownStrokesRef.current.find(
            ({ id }) => id === activeRef.current?.stroke.id,
          );
          commitOwn([]);
          if (activeRef.current && drawn) {
            activeRef.current.stroke = {
              ...activeRef.current.stroke,
              id: crypto.randomUUID(),
            };
            extendStroke(drawn.points.slice(-2));
          }
        }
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
  }, [
    applyGrant,
    commit,
    commitOwn,
    dropActive,
    extendStroke,
    flush,
    identity,
    isTeacher,
    room,
    send,
    settleOwn,
  ]);

  // Öğretmen sayfayı yenilese veya bağlantısı kopsa da sınıf aynı tahtayı görür.
  useEffect(() => {
    if (!isTeacher || connectionState !== ConnectionState.Connected) return;
    void sendParts();
    Object.keys(drawersRef.current).forEach((target) => {
      void sendPermission(target);
    });
  }, [connectionState, isTeacher, sendParts, sendPermission]);

  // Çizerken her noktada yazmamak için kısa süre beklenir; izin değişikliği
  // ve sayfadan çıkış beklemez, yoksa hızlı yenileme eski tahtayı geri getirir.
  useEffect(() => {
    const timer = window.setTimeout(save, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [save, strokes]);
  useEffect(save, [drawers, save]);
  useEffect(() => {
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [save]);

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

  const visibleStrokes = useMemo(() => {
    if (ownStrokes.length === 0) return strokes;
    const ownIds = new Set(ownStrokes.map(({ id }) => id));
    return [...strokes.filter(({ id }) => !ownIds.has(id)), ...ownStrokes];
  }, [ownStrokes, strokes]);

  return (
    <WhiteboardContext value={value}>
      <WhiteboardStrokesContext value={visibleStrokes}>
        {children}
      </WhiteboardStrokesContext>
    </WhiteboardContext>
  );
}
