import {
  act,
  cleanup,
  fireEvent,
  render,
  within,
} from '@testing-library/react';
import { ConnectionState } from 'livekit-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LiveLessonDisplaySettings } from '@/features/live-lessons/lib/room-data';
import {
  MAX_BOARD_VALUES,
  type WhiteboardStroke,
} from '@/features/live-lessons/lib/whiteboard';
import {
  createRoom,
  network,
  release,
  resetNetwork,
  traffic,
  type FakeRoom,
} from '@/features/live-lessons/testing/fake-room';
import { LiveQuizProvider } from '../quiz/LiveQuizProvider';
import { DisplaySettingsBridge } from './DisplaySettingsBridge';
import { TeacherModerationPanel } from './TeacherModerationPanel';
import { WhiteboardCanvas } from './WhiteboardCanvas';
import { WhiteboardProvider, useWhiteboardStrokes } from './WhiteboardProvider';

const { RoomContext } = await vi.hoisted(async () => {
  const { createContext } = await import('react');
  return { RoomContext: createContext<unknown>(null) };
});
vi.mock('@livekit/components-react', async () => {
  const { useContext } = await import('react');
  const useRoom = () => useContext(RoomContext) as FakeRoom;
  return {
    useConnectionState: () => useRoom().state,
    useLocalParticipant: () => ({
      localParticipant: useRoom().localParticipant,
    }),
    useRemoteParticipants: () => [...useRoom().remoteParticipants.values()],
    useRoomContext: useRoom,
  };
});

const settings: LiveLessonDisplaySettings = {
  cameraPlacement: 'side',
  cameraSize: 'medium',
  mainView: 'whiteboard',
  panelWidth: 'normal',
  screenFit: 'contain',
};

function Strokes() {
  return <output>{JSON.stringify(useWhiteboardStrokes())}</output>;
}

function Client({ identity }: { identity: string }) {
  const role = identity.startsWith('teacher_') ? 'teacher' : 'student';
  const shared = { identity, role, roomId: 'room-1' } as const;
  return (
    <RoomContext.Provider value={network.get(identity)}>
      <WhiteboardProvider {...shared}>
        <LiveQuizProvider {...shared} persistToken={null}>
          <DisplaySettingsBridge
            identity={identity}
            onSettingsChange={() => {}}
            role={role}
            settings={settings}
          />
          {role === 'teacher' && (
            <TeacherModerationPanel
              lessonId="lesson"
              requireStudentApproval={false}
              teacherIdentity={identity}
            />
          )}
          <WhiteboardCanvas role={role} />
          <Strokes />
        </LiveQuizProvider>
      </WhiteboardProvider>
    </RoomContext.Provider>
  );
}

const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

async function join(identity: string, state = ConnectionState.Connected) {
  network.set(identity, createRoom(identity));
  network.get(identity)!.state = state;
  const view = render(<Client identity={identity} />);
  await wait(0);
  const ui = within(view.container);
  return {
    leave: () => {
      view.unmount();
      network.delete(identity);
    },
    refresh: async () => {
      view.rerender(<Client identity={identity} />);
      await wait(0);
    },
    room: network.get(identity)!,
    strokes: () =>
      JSON.parse(
        view.container.querySelector('output')!.textContent!,
      ) as WhiteboardStroke[],
    ui,
  };
}
type Joined = Awaited<ReturnType<typeof join>>;

const canvas = (client: Joined) =>
  client.ui.getByRole('img', { name: 'Ortak tahta' });
const at = ([clientX, clientY]: number[]) => ({
  button: 0,
  clientX,
  clientY,
  pointerId: 1,
});
async function draw(client: Joined, ...points: number[][]) {
  fireEvent.pointerDown(canvas(client), at(points[0]));
  points.slice(1).forEach((p) => fireEvent.pointerMove(canvas(client), at(p)));
  fireEvent.pointerUp(canvas(client), at(points.at(-1)!));
  await wait(0);
}
const send = async (from: string, message: Record<string, unknown>) => {
  await act(async () => {
    await network
      .get(from)!
      .localParticipant.publishData(
        new TextEncoder().encode(
          JSON.stringify({ fromIdentity: from, ...message }),
        ),
      );
  });
  await wait(0);
};
const toggleDrawer = async (teacher: Joined) => {
  await teacher.refresh();
  // Listede tek öğrenci düğmesi olsun diye ilk öğrenciye basılır.
  fireEvent.click(
    teacher.ui.getAllByRole('button', { name: /^Tahta( açık)?$/ })[0],
  );
  await wait(0);
};
const forged = (over: Partial<WhiteboardStroke> = {}) => ({
  kind: 'whiteboard_stroke',
  stroke: {
    author: 'teacher_1',
    color: '#dc2626',
    id: 'sahte',
    mode: 'draw',
    points: [4, 4, 400, 400],
    width: 4,
    ...over,
  },
});

beforeEach(() => {
  vi.useFakeTimers();
  window.sessionStorage.clear();
  resetNetwork();
  // Ekrandaki tuval 800x450: her ekran pikseli tahtada 2 birimdir.
  vi.spyOn(
    HTMLCanvasElement.prototype,
    'getBoundingClientRect',
  ).mockReturnValue(new DOMRect(0, 0, 800, 450));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('öğretmenin çizimi', () => {
  it('bütün noktalarıyla öğrencilere ulaşır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    fireEvent.click(teacher.ui.getByRole('button', { name: 'Mavi kalem' }));
    await draw(teacher, [10, 10], [20, 10], [30, 20], [40, 40], [50, 80]);

    const [stroke] = teacher.strokes();
    expect(stroke.color).toBe('#2563eb');
    expect(stroke.points).toEqual([
      80, 80, 160, 80, 240, 160, 320, 320, 400, 640,
    ]);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('uzun çizgi bitmeden parça parça akar', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    fireEvent.pointerDown(canvas(teacher), at([10, 10]));
    fireEvent.pointerMove(canvas(teacher), at([20, 20]));
    await wait(50);
    expect(student.strokes()[0].points).toHaveLength(4);
    fireEvent.pointerMove(canvas(teacher), at([30, 30]));
    fireEvent.pointerUp(canvas(teacher), at([30, 30]));
    await wait(0);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('geri alma ve onaylı temizleme sınıfa yansır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await draw(teacher, [10, 10], [20, 20]);
    await draw(teacher, [30, 30], [40, 40]);
    fireEvent.click(teacher.ui.getByRole('button', { name: 'Geri al' }));
    await wait(0);
    expect(student.strokes()).toHaveLength(1);

    fireEvent.click(teacher.ui.getByRole('button', { name: 'Temizle' }));
    await wait(0);
    expect(student.strokes()).toHaveLength(1);
    fireEvent.click(
      teacher.ui.getByRole('button', { name: 'Hepsi silinsin mi?' }),
    );
    await wait(0);
    expect(teacher.strokes()).toEqual([]);
    expect(student.strokes()).toEqual([]);
  });

  it('tahta dolunca yeni çizgi başlamaz ve uyarır', async () => {
    window.sessionStorage.setItem(
      'canli-tahta:room-1',
      JSON.stringify({
        drawers: {},
        strokes: [
          { ...forged().stroke, points: Array(MAX_BOARD_VALUES).fill(4) },
        ],
      }),
    );
    const teacher = await join('teacher_1');
    await draw(teacher, [10, 10], [20, 20]);
    expect(teacher.strokes()).toHaveLength(1);
    expect(teacher.ui.getByText(/^Tahta doldu/)).toBeInTheDocument();
  });
});

describe('öğrencinin çizimi', () => {
  it('izinsizken araç çubuğu yoktur ve çizim başlamaz', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    expect(student.ui.queryByRole('toolbar')).not.toBeInTheDocument();
    await draw(student, [10, 10], [20, 20]);
    expect(student.strokes()).toEqual([]);
    expect(teacher.strokes()).toEqual([]);
  });

  it('izinsiz veya öğretmen adına gönderilen tahta mesajı kimsede işlemez', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await join('student_b');
    await draw(teacher, [10, 10], [20, 20]);
    const board = teacher.strokes();
    const asTeacher = { fromIdentity: 'teacher_1' };
    await send('student_b', { ...forged(), ...asTeacher });
    await send('student_b', {
      ...asTeacher,
      kind: 'whiteboard_undo',
      strokeId: board[0].id,
    });
    await send('student_b', { ...asTeacher, kind: 'whiteboard_clear' });
    await send('student_b', {
      ...asTeacher,
      canDraw: true,
      kind: 'whiteboard_snapshot',
      reset: true,
      strokes: [],
    });
    await send('student_b', {
      ...asTeacher,
      allowed: true,
      kind: 'whiteboard_permission',
      targetIdentity: 'student_a',
    });
    expect(teacher.strokes()).toEqual(board);
    expect(student.strokes()).toEqual(board);
    expect(student.ui.queryByRole('toolbar')).not.toBeInTheDocument();
  });

  it('izin verilince sınıfa ulaşır, çizen olarak öğrenci yazılır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    const other = await join('student_b');
    await toggleDrawer(teacher);
    expect(
      student.ui.queryByRole('button', { name: 'Temizle' }),
    ).not.toBeInTheDocument();
    await draw(student, [10, 10], [20, 20], [30, 10]);
    expect(teacher.strokes()).toHaveLength(1);
    expect(teacher.strokes()[0].author).toBe('student_a');
    expect(other.strokes()).toEqual(teacher.strokes());
    expect(student.strokes()).toEqual(teacher.strokes());
    // Çizeni öğrencinin mesajı değil, öğretmenin istemcisi belirler.
    await send('student_a', forged({ author: 'teacher_1' }));
    expect(teacher.strokes()[1].author).toBe('student_a');
    // Başka öğrencinin izni açılmadı.
    expect(other.ui.queryByRole('toolbar')).not.toBeInTheDocument();
  });

  it('izinli öğrenci yalnız kendi çizgisini değiştirip geri alabilir', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    await draw(teacher, [10, 10], [20, 20]);
    const [own] = teacher.strokes();
    await send('student_a', forged({ id: own.id }));
    await send('student_a', { kind: 'whiteboard_undo', strokeId: own.id });
    await send('student_a', { kind: 'whiteboard_clear' });
    expect(teacher.strokes()).toEqual([own]);

    await draw(student, [50, 50], [60, 60]);
    fireEvent.click(student.ui.getByRole('button', { name: 'Geri al' }));
    fireEvent.click(student.ui.getByRole('button', { name: 'Geri al' }));
    await wait(0);
    expect(teacher.strokes()).toEqual([own]);
    expect(student.strokes()).toEqual([own]);
  });

  it('çizerken izin alınırsa çizgi durur, iki ekran aynı kalır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    fireEvent.pointerDown(canvas(student), at([10, 10]));
    await wait(50);
    fireEvent.pointerMove(canvas(student), at([20, 20]));
    await toggleDrawer(teacher);
    fireEvent.pointerMove(canvas(student), at([30, 30]));
    fireEvent.pointerUp(canvas(student), at([30, 30]));
    await wait(100);
    expect(teacher.strokes()[0].points).toEqual([80, 80]);
    expect(student.strokes()).toEqual(teacher.strokes());
    expect(student.ui.queryByRole('toolbar')).not.toBeInTheDocument();
  });
});

describe('aynı anda çizim', () => {
  it('öğretmen silerken yolda olan öğrenci çizgisi iki ekranda aynı sırada durur', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    traffic.holdFrom = 'student_a';
    await draw(student, [10, 10], [50, 50]);
    // Gecikme olsa da öğrenci çizgisini hemen görür.
    expect(student.strokes()).toHaveLength(1);
    fireEvent.click(teacher.ui.getByRole('button', { name: 'Silgi' }));
    await draw(teacher, [10, 10], [50, 50]);
    await act(async () => release());
    await wait(0);

    expect(teacher.strokes().map(({ mode }) => mode)).toEqual([
      'erase',
      'draw',
    ]);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('tahta dolduğu için kabul edilmeyen çizgi öğrencide de kalmaz', async () => {
    window.sessionStorage.setItem(
      'canli-tahta:room-1',
      JSON.stringify({
        drawers: { student_a: true },
        strokes: [
          { ...forged().stroke, points: Array(MAX_BOARD_VALUES - 4).fill(4) },
        ],
      }),
    );
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    traffic.holdFrom = 'teacher_1';
    await draw(teacher, [10, 10], [50, 50]);
    await draw(student, [60, 60], [70, 70]);
    await act(async () => release());
    await wait(0);
    expect(teacher.strokes()).toHaveLength(2);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('kalem kalkarken gelen son nokta çizgiye eklenir', async () => {
    const teacher = await join('teacher_1');
    fireEvent.pointerDown(canvas(teacher), at([10, 10]));
    fireEvent.pointerUp(canvas(teacher), at([40, 40]));
    await wait(0);
    expect(teacher.strokes()[0].points).toEqual([80, 80, 320, 320]);
  });
});

describe('sonradan girenler ve yenileme', () => {
  it('öğretmen bağlanmadan önce hazırlanan ekran, sonraki çizimleri engellemez', async () => {
    const student = await join('student_a');
    const teacher = await join('teacher_1', ConnectionState.Connecting);
    teacher.room.state = ConnectionState.Connected;
    await teacher.refresh();
    await draw(teacher, [10, 10], [20, 20]);
    expect(teacher.strokes()).toHaveLength(1);
    expect(student.strokes()).toEqual(teacher.strokes());
    expect(traffic.packets.map(({ message }) => message.kind)).toContain(
      'display_settings',
    );
  });

  it('öğretmen bağlanmadan çizerse çizim bağlanınca sınıfa ulaşır', async () => {
    const student = await join('student_a');
    const teacher = await join('teacher_1', ConnectionState.Connecting);
    await draw(teacher, [10, 10], [20, 20]);
    teacher.room.state = ConnectionState.Connected;
    await teacher.refresh();
    await draw(teacher, [30, 30], [40, 40]);
    expect(teacher.strokes()).toHaveLength(2);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('çizerken gelen tahta kopyası öğrencinin çizgisini kesmez', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    fireEvent.pointerDown(canvas(student), at([10, 10]));
    fireEvent.pointerMove(canvas(student), at([20, 20]));
    await wait(1000);
    fireEvent.pointerMove(canvas(student), at([30, 30]));
    await send('student_a', { kind: 'room_state_request' });
    fireEvent.pointerMove(canvas(student), at([40, 40]));
    fireEvent.pointerUp(canvas(student), at([50, 50]));
    await wait(100);
    const points = teacher.strokes().flatMap((stroke) => stroke.points);
    for (const value of [80, 160, 240, 320, 400]) {
      expect(points).toContain(value);
    }
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('öğretmen çizerken giren öğrenci noktaları iki kez almaz', async () => {
    const teacher = await join('teacher_1');
    fireEvent.pointerDown(canvas(teacher), at([10, 10]));
    fireEvent.pointerMove(canvas(teacher), at([20, 20]));
    const student = await join('student_a');
    fireEvent.pointerUp(canvas(teacher), at([30, 30]));
    await wait(100);
    expect(teacher.strokes()[0].points).toHaveLength(6);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('hemen yenileyen öğretmende son çizim ve izin iptali kaybolmaz', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    await wait(300);
    await toggleDrawer(teacher);
    await draw(teacher, [10, 10], [20, 20]);
    const board = teacher.strokes();
    // Sayfa yenilenirken React temizliği çalışmaz, yalnız pagehide gelir.
    window.dispatchEvent(new Event('pagehide'));
    const saved = window.sessionStorage.getItem('canli-tahta:room-1')!;
    teacher.leave();
    window.sessionStorage.setItem('canli-tahta:room-1', saved);
    const again = await join('teacher_1');
    expect(again.strokes()).toEqual(board);
    expect(student.ui.queryByRole('toolbar')).not.toBeInTheDocument();
    await send('student_a', forged());
    expect(again.strokes()).toEqual(board);
  });

  it('tahta ulaşmadıysa öğrenci yeniden ister', async () => {
    const teacher = await join('teacher_1');
    await draw(teacher, [10, 10], [20, 20]);
    teacher.room.localParticipant.publishData.mockRejectedValueOnce(
      new Error('kanal kapandı'),
    );
    const student = await join('student_a');
    expect(student.strokes()).toEqual([]);
    await wait(3000);
    expect(student.strokes()).toEqual(teacher.strokes());
  });

  it('öğretmenin kopması sırasında kaçan izin, dönünce ulaşır', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    traffic.dropNext = 'whiteboard_permission';
    await toggleDrawer(teacher);
    expect(student.ui.queryByRole('toolbar')).not.toBeInTheDocument();
    teacher.room.state = ConnectionState.Reconnecting;
    await teacher.refresh();
    teacher.room.state = ConnectionState.Connected;
    await teacher.refresh();
    expect(student.ui.getByRole('toolbar')).toBeInTheDocument();
  });

  const bigBoard = Array.from({ length: 150 }, (_, i) => ({
    ...forged().stroke,
    id: `cizgi-${i}`,
    // Bir çizgi tek mesaja sığmayacak kadar uzun.
    points: Array.from(
      { length: i === 0 ? 6000 : 200 },
      (_, k) => (k * 7 + i) % 3600,
    ),
  }));

  it('dolu tahta küçük parçalar hâlinde eksiksiz ulaşır', async () => {
    window.sessionStorage.setItem(
      'canli-tahta:room-1',
      JSON.stringify({ drawers: {}, strokes: bigBoard }),
    );
    const teacher = await join('teacher_1');
    expect(teacher.strokes()).toEqual(bigBoard);
    const student = await join('student_a');
    expect(student.strokes()).toEqual(bigBoard);
    const parts = traffic.packets.filter(
      ({ message }) => message.kind === 'whiteboard_snapshot',
    );
    expect(parts.length).toBeGreaterThan(5);
    for (const { message } of parts) {
      expect(
        new TextEncoder().encode(JSON.stringify(message)).length,
      ).toBeLessThan(15_000);
    }
  });

  it('öğrenci sayfayı yenileyince tahta ve çizim izni durur', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    await draw(student, [10, 10], [20, 20]);
    student.leave();
    await wait(1000);
    const again = await join('student_a');
    expect(again.strokes()).toEqual(teacher.strokes());
    expect(again.ui.getByRole('toolbar')).toBeInTheDocument();
  });

  it('öğretmen sayfayı yenileyince tahta ve verdiği izinler durur', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await toggleDrawer(teacher);
    await draw(teacher, [10, 10], [20, 20]);
    const board = teacher.strokes();
    await wait(300);
    teacher.leave();
    const again = await join('teacher_1');
    expect(again.strokes()).toEqual(board);
    await draw(student, [50, 50], [60, 60]);
    expect(again.strokes()).toHaveLength(2);
  });

  it('bağlantısı kopan öğretmen dönünce sınıfın tahtasını eşitler', async () => {
    const teacher = await join('teacher_1');
    const student = await join('student_a');
    await draw(teacher, [10, 10], [20, 20]);
    teacher.room.state = ConnectionState.Reconnecting;
    await teacher.refresh();
    traffic.dropNext = 'whiteboard_stroke';
    await draw(teacher, [30, 30], [40, 40]);
    expect(student.strokes()).toHaveLength(1);
    teacher.room.state = ConnectionState.Connected;
    await teacher.refresh();
    expect(student.strokes()).toEqual(teacher.strokes());
    expect(student.strokes()).toHaveLength(2);
  });
});
