'use client';

import { useRoomContext } from '@livekit/components-react';
import { RoomEvent, type Participant } from 'livekit-client';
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
  encodeQuizMessage,
  type QuizMessage,
  type QuizQuestion,
  type QuizSnapshot,
} from '@/features/live-lessons/lib/quiz-messages';
import { decodeDataPayload } from '@/features/live-lessons/lib/room-data';

type QuizDraft = Omit<QuizQuestion, 'questionId'>;

type LiveQuizContextValue = QuizSnapshot & {
  myChoice: number | null;
  applySnapshot: (snapshot: QuizSnapshot) => void;
  clearQuestion: () => Promise<void>;
  getSnapshot: () => QuizSnapshot;
  sendAnswer: (questionId: string, choiceIndex: number) => Promise<void>;
  sendQuestion: (draft: QuizDraft) => Promise<void>;
};

type LiveQuizProviderProps = {
  children: ReactNode;
  identity: string;
  persistToken: string | null;
  role: 'teacher' | 'student';
  roomId: string;
};

const EMPTY_QUIZ: QuizSnapshot = { answers: {}, question: null };

const LiveQuizContext = createContext<LiveQuizContextValue | null>(null);

export function useLiveQuiz(): LiveQuizContextValue {
  const value = useContext(LiveQuizContext);
  if (!value) throw new Error('useLiveQuiz, LiveQuizProvider içinde çalışır.');
  return value;
}

/**
 * Açık soruyu ve cevapları oda boyunca tek yerde tutar. LiveKit mesajı
 * gönderene geri dönmez; araç çubuğu, Quiz sekmesi ve yüzen pencere aynı
 * durumu buradan okumazsa öğretmen kendi gönderdiği anketi göremez.
 */
export function LiveQuizProvider({
  children,
  identity,
  persistToken,
  role,
  roomId,
}: LiveQuizProviderProps) {
  const room = useRoomContext();
  const [quiz, setQuiz] = useState(EMPTY_QUIZ);
  // Mesaj işleyicileri ve gönderimler son durumu yeniden çizimi beklemeden görür.
  const quizRef = useRef(EMPTY_QUIZ);

  const applySnapshot = useCallback((next: QuizSnapshot) => {
    quizRef.current = next;
    setQuiz(next);
  }, []);
  const getSnapshot = useCallback(() => quizRef.current, []);

  const setAnswer = useCallback(
    (from: string, choiceIndex: number) => {
      const { answers, question } = quizRef.current;
      applySnapshot({ answers: { ...answers, [from]: choiceIndex }, question });
    },
    [applySnapshot],
  );

  const persistEvent = useCallback(
    (event: string, payload: Record<string, unknown>) => {
      if (!persistToken) return;
      void fetch('/api/lessons/persist', {
        body: JSON.stringify({ event, payload, roomId }),
        headers: {
          Authorization: `Bearer ${persistToken}`,
          'Content-Type': 'application/json',
        },
        keepalive: true,
        method: 'POST',
      }).catch(() => {});
    },
    [persistToken, roomId],
  );

  const publish = useCallback(
    (message: QuizMessage) =>
      publishLessonData(room, encodeQuizMessage(message)),
    [room],
  );

  useEffect(() => {
    const onData = (
      payload: Uint8Array,
      participant?: Participant,
      _kind?: unknown,
      _topic?: unknown,
      _encryption?: unknown,
      senderIdentity?: string,
    ) => {
      const decoded = decodeDataPayload(payload);
      if (!decoded || decoded.channel !== 'quiz') return;
      const msg = decoded.message;
      // Mesajın içindeki kimlik değil, LiveKit'in doğruladığı gönderen esas
      // alınır; katılımcı kaydı henüz yüklenmediyse o kimlik yalnız
      // senderIdentity'de gelir.
      const sender = participant?.identity ?? senderIdentity ?? '';

      if (msg.kind === 'answer') {
        if (!sender || sender !== msg.fromIdentity) return;
        // Yeni soru açıldıktan sonra ulaşan cevap eski soruya aittir.
        const { answers, question } = quizRef.current;
        if (msg.questionId !== question?.questionId) return;
        // Yalnız ilk cevap ve var olan bir şık sayılır.
        if (sender in answers || !(msg.choiceIndex in question.options)) return;
        setAnswer(sender, msg.choiceIndex);
        return;
      }

      // Soruyu yalnız öğretmen açıp kapatabilir.
      if (!isTeacherIdentity(sender)) return;
      if (msg.kind === 'clear_question') {
        applySnapshot(EMPTY_QUIZ);
        return;
      }
      const { correctIndex, options, prompt, questionId } = msg;
      applySnapshot({
        answers: {},
        question: { correctIndex, options, prompt, questionId },
      });
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [applySnapshot, room, setAnswer]);

  const sendQuestion = useCallback(
    async (draft: QuizDraft) => {
      const question: QuizQuestion = {
        ...draft,
        questionId: crypto.randomUUID?.() ?? `q_${Date.now()}`,
      };
      const previous = quizRef.current;
      // Hızlı gelen ilk cevap kaçmasın diye soru gönderilmeden önce açılır.
      applySnapshot({ answers: {}, question });
      try {
        await publish({
          ...question,
          fromIdentity: identity,
          kind: 'question',
        });
      } catch (error) {
        if (quizRef.current.question === question) applySnapshot(previous);
        throw error;
      }
      persistEvent('question', question);
    },
    [applySnapshot, identity, persistEvent, publish],
  );

  const clearQuestion = useCallback(async () => {
    const previous = quizRef.current;
    // Önce burada kapanır; mesaj yoldayken katılan öğrenciye soru gitmesin.
    applySnapshot(EMPTY_QUIZ);
    try {
      await publish({ fromIdentity: identity, kind: 'clear_question' });
    } catch (error) {
      if (quizRef.current === EMPTY_QUIZ) applySnapshot(previous);
      throw error;
    }
    persistEvent('clear_question', {});
  }, [applySnapshot, identity, persistEvent, publish]);

  const sendAnswer = useCallback(
    async (questionId: string, choiceIndex: number) => {
      const { answers, question } = quizRef.current;
      if (role !== 'student' || identity in answers) return;
      // Ekran yenilenmeden tıklanan şık, az önce kapanan soruya aittir.
      if (question?.questionId !== questionId) return;
      setAnswer(identity, choiceIndex);
      try {
        await publish({
          choiceIndex,
          displayName: 'Öğrenci',
          fromIdentity: identity,
          kind: 'answer',
          questionId,
        });
      } catch {
        // Gönderilemeyen cevap iletilmiş görünmesin, öğrenci yeniden seçebilsin.
        if (quizRef.current.question?.questionId === questionId) {
          const rest = { ...quizRef.current.answers };
          delete rest[identity];
          applySnapshot({ ...quizRef.current, answers: rest });
        }
        return;
      }
      persistEvent('answer', { choiceIndex, questionId });
    },
    [applySnapshot, identity, persistEvent, publish, role, setAnswer],
  );

  const value = useMemo(
    () => ({
      ...quiz,
      applySnapshot,
      clearQuestion,
      getSnapshot,
      myChoice: quiz.answers[identity] ?? null,
      sendAnswer,
      sendQuestion,
    }),
    [
      applySnapshot,
      clearQuestion,
      getSnapshot,
      identity,
      quiz,
      sendAnswer,
      sendQuestion,
    ],
  );

  return <LiveQuizContext value={value}>{children}</LiveQuizContext>;
}
