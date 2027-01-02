// Tarayıcı içi Türkçe Sesli Tahta Anlatımı (Web Speech API — %100 offline, harici API yok).
let enabled = false;

export const isSpeechSupported = () =>
  typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined';

export const isSpeechEnabled = () => enabled;

export function setSpeechEnabled(next) {
  enabled = Boolean(next);
  if (!enabled) stopSpeech();
}

export function stopSpeech() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Tarayıcı ses motoru kapalıysa yoksay
  }
}

export function speakTr(text) {
  if (!enabled || !isSpeechSupported()) return;
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'tr-TR';
    u.rate = 0.98;
    u.pitch = 1;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const localTrVoice = voices.find((v) => v.localService !== false && /^tr(-|_|$)/i.test(v.lang));
    if (localTrVoice) {
      u.voice = localTrVoice;
    } else if (voices.length > 0) {
      // Yalnız uzak (bulut) sesler varsa dış ağ çağrısı yapmamak için okuma atlanır.
      return;
    }
    window.speechSynthesis.speak(u);
  } catch {
    // Sesli okuma engellenirse sessiz devam et
  }
}
