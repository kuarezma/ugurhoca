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
} = { dropNext: null, packets: [] };

export function resetNetwork() {
  network.clear();
  traffic.packets = [];
  traffic.dropNext = null;
}

export function createRoom(identity: string) {
  const handlers = new Set<Handler>();
  return {
    handlers,
    localParticipant: {
      identity,
      isScreenShareEnabled: false,
      publishData: vi.fn(
        async (
          payload: Uint8Array,
          options?: { destinationIdentities?: string[] },
        ) => {
          const message = JSON.parse(new TextDecoder().decode(payload));
          traffic.packets.push({ from: identity, message });
          if (traffic.dropNext === message.kind) {
            traffic.dropNext = null;
            return;
          }
          const targets = options?.destinationIdentities;
          network.forEach((room, target) => {
            if (target === identity) return;
            if (targets && !targets.includes(target)) return;
            if (room.state !== ConnectionState.Connected) return;
            room.handlers.forEach((handler) =>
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
}
