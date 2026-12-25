import { ConnectionState, RoomEvent } from 'livekit-client';
import { vi } from 'vitest';

type Handler = (...args: unknown[]) => void;
export type FakeRoom = ReturnType<typeof createRoom>;

// Odadaki herkesi birbirine bağlayan küçük bir LiveKit taklidi: mesaj
// gönderene geri dönmez, hedef verilmişse yalnız hedefe gider.
export const network = new Map<string, FakeRoom>();
export const traffic: {
  packets: { from: string; message: Record<string, unknown> }[];
  dropNext: string | null;
  /** Bu kimliğin mesajları bekletilir; `release` ile sırayla ulaşır. */
  holdFrom: string | null;
  held: (() => void)[];
} = { dropNext: null, held: [], holdFrom: null, packets: [] };

export function release() {
  traffic.holdFrom = null;
  traffic.held.splice(0).forEach((deliver) => deliver());
}

export function resetNetwork() {
  network.clear();
  traffic.packets = [];
  traffic.dropNext = null;
  traffic.holdFrom = null;
  traffic.held = [];
}

export function createRoom(identity: string) {
  const handlers = new Set<Handler>();
  let publishBroken = false;
  const room = {
    handlers,
    localParticipant: {
      identity,
      isScreenShareEnabled: false,
      publishData: vi.fn(
        async (
          payload: Uint8Array,
          options?: { destinationIdentities?: string[] },
        ) => {
          // LiveKit, bağlantıdan önce reddettiği ilk gönderimin sonucunu saklar
          // ve bağlandıktan sonrakileri de reddeder.
          if (room.state === ConnectionState.Connecting) publishBroken = true;
          if (publishBroken) throw new Error('PC manager is closed');
          const message = JSON.parse(new TextDecoder().decode(payload));
          traffic.packets.push({ from: identity, message });
          if (traffic.dropNext === message.kind) {
            traffic.dropNext = null;
            return;
          }
          const targets = options?.destinationIdentities;
          const deliver = () =>
            network.forEach((peer, target) => {
              if (target === identity) return;
              if (targets && !targets.includes(target)) return;
              if (peer.state !== ConnectionState.Connected) return;
              peer.handlers.forEach((handler) =>
                handler(
                  payload,
                  { identity, isLocal: false },
                  undefined,
                  undefined,
                  undefined,
                  identity,
                ),
              );
            });
          if (traffic.holdFrom === identity) traffic.held.push(deliver);
          else deliver();
        },
      ),
    },
    off: (event: string, handler: Handler) => {
      if (event === RoomEvent.DataReceived) handlers.delete(handler);
    },
    on: (event: string, handler: Handler) => {
      if (event === RoomEvent.DataReceived) handlers.add(handler);
    },
    get remoteParticipants() {
      return new Map(
        [...network.keys()]
          .filter((key) => key !== identity)
          .map((key) => [key, { identity: key }]),
      );
    },
    state: ConnectionState.Connected as ConnectionState,
  };
  return room;
}
