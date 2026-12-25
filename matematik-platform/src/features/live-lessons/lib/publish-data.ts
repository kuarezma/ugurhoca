import { ConnectionState, type Room } from 'livekit-client';

type PublishOptions = Parameters<Room['localParticipant']['publishData']>[1];

/**
 * Ders mesajını güvenilir kanaldan yollar. LiveKit, bağlantı kurulmadan
 * yapılan ilk gönderimin reddini saklayıp ders boyunca sonrakileri de
 * reddettiği için o sırada LiveKit'e hiç gidilmez.
 */
export async function publishLessonData(
  room: Room,
  payload: Uint8Array,
  options?: PublishOptions,
): Promise<void> {
  if (
    room.state === ConnectionState.Disconnected ||
    room.state === ConnectionState.Connecting
  ) {
    throw new Error('Derse henüz bağlanılmadı.');
  }
  await room.localParticipant.publishData(payload as Uint8Array<ArrayBuffer>, {
    ...options,
    reliable: true,
  });
}
