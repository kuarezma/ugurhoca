// Kağıt katlama, kesme ve kalem sesleri (Web Audio API ile tarayıcıda üretilir; harici ses dosyası yok).
let A = null;
let on = true;
let N = null;
let last = {};

export const mute = (v) => {
  on = !v;
};

export const isMuted = () => !on;

export function closeAudio() {
  if (A) {
    try {
      A.close();
    } catch {
      // Kapatma hatası yoksayılır
    }
    A = null;
    N = null;
  }
  last = {};
}

const ctx = () => {
  if (!A) {
    const AC = window.AudioContext || window.webkitAudioContext;
    A = new AC();
  }
  if (A.state === 'suspended') A.resume();
  if (!N) {
    N = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
    const d = N.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return A;
};

function noise(d, f0, f1, q, g, delay = 0, type = 'bandpass') {
  const a = ctx();
  const t = a.currentTime + delay;
  const s = a.createBufferSource();
  const f = a.createBiquadFilter();
  const v = a.createGain();
  s.buffer = N;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + d);
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(g, t + Math.min(0.02, d * 0.2));
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(v).connect(a.destination);
  s.start(t, Math.random());
  s.stop(t + d + 0.02);
}

function tone(f, d, g, delay = 0) {
  const a = ctx();
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const v = a.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.6, t + d);
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v).connect(a.destination);
  o.start(t);
  o.stop(t + d);
}

export function play(k, ms) {
  const n = performance.now();
  if (n - (last[k] || 0) < 60) return;
  last[k] = n;
  if (!on) return;
  try {
    if (k === 'pen') {
      const d = Math.max(0.05, Math.min(0.5, (ms || 150) / 1000));
      noise(d, 2600, 3600, 1.2, 0.05);
    }
    if (k === 'pop') {
      noise(0.12, 900, 2400, 0.8, 0.09);
      tone(210, 0.09, 0.05, 0.1);
    }
    if (k === 'fold') {
      for (let i = 0; i < 4; i++) noise(0.1, 1500 + i * 300, 700, 1, 0.1, i * 0.17);
    }
    if (k === 'cut') noise(0.32, 3200, 7600, 2.2, 0.12);
    if (k === 'put') {
      tone(170, 0.1, 0.16);
      noise(0.05, 1200, 500, 0.8, 0.12);
    }
    if (k === 'ok') {
      tone(620, 0.16, 0.1);
      tone(930, 0.22, 0.1, 0.1);
    }
    if (k === 'no') tone(190, 0.2, 0.14);
  } catch {
    // Ses bağlamı engellenirse sessiz devam et
  }
}
