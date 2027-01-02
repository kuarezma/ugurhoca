// Vanilla DOM + Three.js etkileşimli 3B Geometri Laboratuvarı kabuğu (Tek Kaynak — Web & Offline ortak).
// React bağımlılığı içermez; mountGeometryLab(container, opts) -> { dispose, selectPack, openQuestion, getState }
import { Stage, io, out, cv } from '../engine/stage.js';
import { Paper, drawPage, tilePos, PW, PH, head } from '../engine/paper.js';
import { make, ORDER, TYPES, AL } from '../engine/gen.js';
import { BANK } from '../engine/bank.js';
import { Act, homeNet } from '../engine/acts.js';
import { popsOf, disposeAtlas } from '../engine/models.js';
import { figs, W, H } from '../engine/draw.js';
import * as G from '../engine/geo.js';
import { METHOD } from '../engine/content.js';
import { aid, buildSheet, cutPic, net11, pic } from '../engine/sheet.js';
import { MEB_PACKS, PACK_MAP, DEFAULT_ORG, DEFAULT_TITLE, makePackList } from '../engine/meb-packs.js';
import * as snd from '../engine/sound.js';
import { isSpeechSupported, isSpeechEnabled, setSpeechEnabled, speakTr, stopSpeech } from '../engine/speech.js';
import { buildPublicLabUrl, makeQrFigure } from '../engine/qr.js';

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      // Depolama kapalıysa sessiz devam et
    }
  },
};

const mmss = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const FORBIDDEN_ORG_RE = /müdür(?:ü|lüğü)?|mustafa\s+özkan|ali\s+rıza|hacıoğlu|özel\s+ders|abonelik|ücretli|premium|satın\s+al/i;
const hasPack = (id) => typeof id === 'string' && Object.hasOwn(PACK_MAP, id);
function sanitizeOrg(raw) {
  const cleaned = String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, 44);
  if (!cleaned || FORBIDDEN_ORG_RE.test(cleaned)) return DEFAULT_ORG;
  return cleaned;
}

export function mountGeometryLab(container, opts = {}) {
  if (!container) throw new Error('mountGeometryLab: container zorunludur.');

  const ac = new AbortController();
  const sig = ac.signal;
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!disposed) fn();
    }, ms);
    timers.add(id);
    return id;
  };

  let disposed = false;
  let rafId = 0;

  const backHref = opts.backHref || null;
  const initialPaper = opts.initialPaper || (typeof window !== 'undefined' && window.PAPER) || {};
  const qs1 = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
  const H0 = new URLSearchParams(typeof location !== 'undefined' ? location.hash.slice(1) : '');

  const root = document.createElement('div');
  root.className = 'g3d-root';
  root.innerHTML = `
    <canvas class="g3d-gl" aria-label="Masa üzerindeki 3B geometri test kâğıdı; açmak için bir soruya tıklayın"></canvas>
    <div class="g3d-tip" hidden></div>
    <header class="g3d-top">
      <div class="g3d-brand">
        <div class="g3d-title-row">
          ${backHref ? `<a class="g3d-back-link" href="${esc(backHref)}">← Araçlar</a>` : ''}
          <h1 class="g3d-h1">${esc(initialPaper.title || DEFAULT_TITLE)}</h1>
        </div>
        <div class="g3d-packs" role="tablist" aria-label="Sınıf ve seviye seçimi">
          ${MEB_PACKS.map(
            (pk) =>
              `<button type="button" class="g3d-pack-btn" data-pack="${pk.id}" title="${esc(pk.subtitle)}">${esc(pk.short)}</button>`,
          ).join('')}
        </div>
      </div>
      <nav>
        <button type="button" data-top="sheet">Özet Kartı</button>
        <button type="button" data-top="make">Test Oluştur</button>
        ${
          isSpeechSupported()
            ? `<button type="button" data-top="tts" aria-pressed="${isSpeechEnabled() ? 'true' : 'false'}">${
                isSpeechEnabled() ? 'Sesli Anlatım: Açık' : 'Sesli Anlatım'
              }</button>`
            : ''
        }
        <button type="button" data-top="mute" aria-pressed="${snd.isMuted() ? 'true' : 'false'}">${snd.isMuted() ? 'Ses Kapalı' : 'Ses Açık'}</button>
      </nav>
    </header>
    <section class="g3d-home">
      <div class="g3d-score" hidden></div>
      <div class="dock">
        <div class="g3d-idx"></div>
        <div class="row">
          <button type="button" data-top="start" class="pri">1. Sorudan Başla</button>
          <div class="g3d-pager" hidden></div>
        </div>
      </div>
    </section>
    <aside class="g3d-panel" aria-live="polite"></aside>
    <section class="g3d-cap" hidden></section>
    <div class="g3d-over" hidden></div>
    <div class="g3d-print"></div>
  `;
  container.replaceChildren(root);

  const $ = (sel) => root.querySelector(sel);
  const gl = $('.g3d-gl');
  const phone = () => (root.clientWidth || innerWidth) <= 820;

  const S = {
    list: [],
    packId: 'sinif5',
    page: 0,
    cur: -1,
    half: 0,
    ans: {},
    org: sanitizeOrg(H0.get('o') || initialPaper.org || store.get('g3d-org') || DEFAULT_ORG),
    tab: 'talk',
    step: -1,
    auto: true,
    t0: 0,
    pad: { r: 0, b: 0 },
    mv: 0,
  };

  let hot = -1;
  let st = null;
  let pp = null;
  let act = null;
  let toy = null;
  let home = [];
  let usrBack = false;
  let vt = null;
  let wait = 0;
  let reportTimer = null;
  const cancelReportTimer = () => {
    if (reportTimer != null) {
      clearTimeout(reportTimer);
      timers.delete(reportTimer);
      reportTimer = null;
    }
  };

  const rnd = () => Math.floor(Math.random() * 1e9);
  const seedOf = (t) => (BANK[t] ? BANK[t][Math.floor(Math.random() * BANK[t].length)] : rnd());
  const fresh = (t, not = []) => {
    for (let i = 0; i < 9; i++) {
      const q = make(t, seedOf(t));
      if (
        (!not.some((n) => n.seed === q.seed && n.type === t) && !(t === 'sect' || t === 'hol')) ||
        !not.some((n) => n.sol === q.sol && n.type === t)
      ) {
        return q;
      }
    }
    return make(t, seedOf(t));
  };

  const packed = () => S.list.map((q) => ORDER.indexOf(q.type).toString(36) + q.seed.toString(36)).join('.');

  function unpack(s) {
    if (!s) return null;
    try {
      const l = s
        .split('.')
        .slice(0, 40)
        .map((x) => {
          const t = ORDER[parseInt(x[0], 36)];
          const n = parseInt(x.slice(1), 36);
          if (!t || !Number.isFinite(n) || (BANK[t] && !BANK[t].includes(n))) throw 0;
          return make(t, n);
        });
      return l.length ? l : null;
    } catch {
      return null;
    }
  }

  const hashPayload = (qNum) => `p=${packed()}${qNum ? `&q=${qNum}` : ''}`;
  const link = (qNum) => buildPublicLabUrl(hashPayload(qNum));

  async function copy(s, b) {
    let ok = true;
    try {
      await navigator.clipboard.writeText(s);
    } catch {
      const t = document.createElement('textarea');
      t.value = s;
      document.body.append(t);
      t.select();
      ok = document.execCommand('copy');
      t.remove();
    }
    const w = b.textContent;
    b.textContent = ok ? 'Kopyalandı' : 'Kopyalanamadı';
    later(() => {
      b.textContent = w;
    }, 1600);
  }

  const spread = () => S.list.slice(S.page * 10, S.page * 10 + 10);

  const HV = () =>
    phone()
      ? { x: S.half ? 10.4 : -10.4, z: 0.3, y: 0, w: 21.6, h: 29.6, el: 66, az: 0, fov: 26, ap: 1 }
      : { x: 0, z: 0.7, y: 0, w: 45.6, h: 29, el: 55, az: 0, fov: 26, ap: 1 };

  function marks() {
    const m = {};
    let n = 0;
    let ok = 0;
    for (const k in S.ans) {
      m[k] = S.ans[k];
      n++;
      ok += S.ans[k].ok ? 1 : 0;
    }
    if (n === S.list.length && n) m.score = `${ok}/${n}`;
    return m;
  }

  function printAll() {
    pp.org = S.org;
    pp.print(spread(), S.page * 10, S.list.length, marks(), S.list.length ? link() : null);
  }

  function bare(h) {
    for (const m of Object.values(h.P)) {
      m.free();
      m.gh.free();
    }
    h.P = {};
    h.N?.free();
    h.N = null;
  }

  function clearHome() {
    home.forEach(bare);
    home = [];
  }

  const REST = 0.3;
  const homeCut = (Solid) => (Solid.can.find((c) => /Yarım Daire|Yay|Kare/i.test(c.n)) || Solid.can[0]).pl;

  function setHome(h, t) {
    h.t = t;
    const v = h.hv || 0;
    const a = Math.PI * v;
    const L = Object.values(h.P);
    for (const m of L) {
      if (m.S && m.cap) m.pose({ t, pl: (m.home ??= homeCut(m.S)), cut: v > 0.02 ? 1 : 0, gap: v * 1.05 });
      else if (h.spin && v) m.pose({ t, p: [0, v * 0.7, 0], q: [0, Math.sin(a), 0, Math.cos(a)] });
      else m.pose({ t });
      m.gh.set(Math.min(1, t * 3));
    }
    h.N?.pose(t * (REST + (1 - REST) * (h.hv || 0)));
  }

  function mkHome(i, t = 0) {
    const P = popsOf(st, spread()[i], pp.L[i], tilePos(i));
    const h = {
      P,
      N: homeNet(st, spread()[i], pp.L[i], i),
      t,
      to: 1,
      at: 0,
      hv: 0,
      spin: /view|pack|grey|prism|round|paint/.test(spread()[i].type),
    };
    setHome(h, t);
    return h;
  }

  function rise(d = 0) {
    home.forEach((h, i) => {
      h.to = 1;
      h.from = h.t;
      h.at = -(d + i * 90);
      h.d = 620;
    });
  }

  function buildHome() {
    clearHome();
    home = spread().map((_, i) => mkHome(i));
    rise(350);
  }

  function homeStep(dt) {
    let b = false;
    for (const [i, h] of home.entries()) {
      if (h.off) continue;
      const z = (i === hot || h.pk > 0) && h.to ? 1 : 0;
      if (h.pk > 0) h.pk -= dt;
      if (h.hv !== z) {
        const d = dt / (z ? 620 : 900);
        h.hr = Math.max(0, Math.min(1, (h.hr || 0) + (z ? d : -d)));
        h.hv = h.hr <= 0 ? 0 : h.hr >= 1 ? 1 : io(h.hr);
        if (h.t === h.to) setHome(h, h.t);
        st.touch();
        b = true;
      }
      if (h.t === h.to) continue;
      h.at += dt;
      b = true;
      if (h.at < 0) continue;
      if (!h.snd && h.to) {
        h.snd = 1;
        if (S.touched) snd.play('pop');
      }
      const u = Math.min(1, h.at / h.d);
      h.t = h.from + (h.to - h.from) * (h.to ? out(u) : io(u));
      if (u >= 1) {
        h.t = h.to;
        h.snd = 0;
      }
      setHome(h, h.t);
      st.touch();
    }
    return b;
  }

  function goView(v, d = 1000) {
    vt = { a: { ...st.view }, b: v, t: 0, d };
  }

  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function intro() {
    if (!home[0]) return;
    const o = tilePos(0);
    Object.assign(st.view, { x: o.x + 3.1, z: o.z + 2.6, y: 0.9, w: 7.6, h: 5.2, el: 24, az: -26, fov: 26, ap: 1 });
    home[0].pk = 2300;
    goView(HV(), 3000);
    vt.t = -900;
  }

  let at0 = 0;
  let atN = 0;
  function attract(dt) {
    if (calm || S.touched || S.cur >= 0 || hot >= 0 || vt || !$('.g3d-over').hidden || atN >= 18) return;
    at0 += dt;
    if (at0 < 1250) return;
    at0 = 0;
    const O = [5, 0, 8, 3, 6, 1, 4, 2, 9];
    const i = O[atN++ % 9];
    if (home[i] && (!phone() || i > 4 === !!S.half)) home[i].pk = 1500;
  }

  function syncPackButtons() {
    root.querySelectorAll('.g3d-pack-btn').forEach((btn) => {
      const active = btn.dataset.pack === S.packId;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function ui() {
    syncPackButtons();
    const P = phone();
    const pn = Math.ceil(S.list.length / 10);
    $('.g3d-idx').innerHTML = spread()
      .map((q, i) => {
        if (P && i < 5 !== !S.half) return '';
        const n = S.page * 10 + i;
        const a = S.ans[n];
        return `<button type="button" data-q="${i}" class="${a ? (a.ok ? 'ok' : 'no') : ''}"><b>${n + 1}</b>${esc(TYPES[q.type])}</button>`;
      })
      .join('');
    const N = Object.keys(S.ans).length;
    const tot = S.list.length;
    const ok = Object.values(S.ans).filter((a) => a.ok).length;
    const nx = S.list.findIndex((_, i) => !S.ans[i]);
    $('[data-top="start"]').textContent =
      nx < 0 ? 'Yeni Sorularla Başla' : N ? `${nx + 1}. Sorudan Devam Et` : '1. Sorudan Başla';
    const sc = $('.g3d-score');
    sc.hidden = nx >= 0 || !N;
    if (!sc.hidden) {
      const ms = Object.values(S.ans).reduce((s, a) => s + a.ms, 0);
      const bad = [...new Set(S.list.filter((_, i) => !S.ans[i].ok).map((q) => q.type))];
      sc.innerHTML = `<span>Doğru: <b>${ok}</b> / ${tot} · Süre: ${mmss(ms)}</span>${
        bad.length ? `<span>Tekrar önerilen: ${bad.map((t) => esc(TYPES[t])).join(', ')}</span>` : ''
      }<button type="button" class="sec" data-a="report">Sonuç Raporu</button>`;
    }
    const pg = $('.g3d-pager');
    pg.hidden = pn < 2 && !P;
    if (P) {
      const a = S.page * 2 + S.half;
      const z = Math.ceil(tot / 5);
      pg.innerHTML = `<button type="button" data-a="hf">${
        a + 1 < z ? `${a * 5 + 6}–${Math.min(tot, a * 5 + 10)}. Sorular` : '1–5. Sorular'
      }</button>`;
      return;
    }
    if (pn > 1) {
      pg.innerHTML = `<button type="button" data-a="pv">Önceki Sayfa</button><span>${S.page * 10 + 1}–${Math.min(
        tot,
        S.page * 10 + 10,
      )}</span><button type="button" data-a="nxp">Sonraki Sayfa</button>`;
    }
  }

  function setPaper(list, page = 0) {
    cancelReportTimer();
    if (S.half) {
      S.half = 0;
      if (phone()) goView(HV(), 700);
    }
    S.list = list;
    S.page = page;
    S.ans = {};
    printAll();
    buildHome();
    ui();
  }

  function selectPack(packId, customSeed) {
    cancelReportTimer();
    const pk = hasPack(packId) ? PACK_MAP[packId] : PACK_MAP.sinif5;
    S.packId = pk.id;
    head.title = pk.title;
    $('.g3d-h1').textContent = pk.title;
    if (S.cur >= 0) close();
    setPaper(makePackList(pk.id, customSeed));
  }

  const cur = () => spread()[S.cur];
  const num = () => S.page * 10 + S.cur;
  const A = () => S.ans[num()];

  function pads() {
    const c = root.classList;
    const rh = root.clientHeight || innerHeight;
    S.pad = c.contains('is-cast')
      ? { r: 0, b: $('.g3d-cap').offsetHeight || 150 }
      : c.contains('is-q')
        ? phone()
          ? { r: 0, b: rh * 0.58 }
          : { r: $('.g3d-panel').offsetWidth, b: 0 }
        : { r: 0, b: phone() ? Math.min(rh * 0.4, $('.g3d-home').offsetHeight + 10) : $('.g3d-home').offsetHeight - 6 };
  }

  function fcan(f, s) {
    return pic(
      f.w,
      f.h,
      s,
      (x) => {
        x.translate(f.org[0], f.org[1]);
        f.draw(x);
      },
      f.label && f.k === undefined ? f.label : '',
    );
  }

  function open(i, instant) {
    cancelReportTimer();
    if (!Number.isInteger(i) || i < 0 || i >= spread().length) return;
    if (S.cur >= 0) drop();
    S.touched = true;
    S.cur = i;
    S.half = i > 4 ? 1 : 0;
    pp.focus(i);
    const h = home[i];
    const q = spread()[i];
    act = new Act(st, pp, i, q);
    act.fx = (k, v) => {
      if (k === 'ink') snd.play('pen', v);
      else if (k === 'n_f' || k === 'm_f') snd.play('fold');
      else if (k === 'cut' && v) snd.play('cut');
      else if (k.startsWith('t_') && v) snd.play('pop');
      else if (k === 'fly' && v) snd.play('put');
    };
    const v = st.view;
    Object.assign(act.P, { cx: v.x, cy: v.y, cz: v.z, cw: v.w, ch: v.h ?? v.w * 0.5, el: v.el, az: v.az });
    for (const k in act.m) act.P['t_' + k] = h.t;
    bare(h);
    h.off = 1;
    hot = -1;
    home.forEach((x, j) => {
      if (j !== i) {
        x.to = 0;
        x.from = x.t;
        x.at = 0;
        x.d = 420;
      }
    });
    vt = null;
    act.play(-1);
    usrBack = true;
    S.step = -1;
    S.tab = 'talk';
    toy = null;
    S.t0 = performance.now();
    root.classList.add('is-q');
    root.classList.remove('is-cast');
    panel();
    pads();
    if (instant) act.go(-1, true);
  }

  function drop() {
    const i = S.cur;
    act?.free();
    act = null;
    if (i >= 0 && spread()[i]) home[i] = mkHome(i);
    S.cur = -1;
    toy = null;
  }

  function close() {
    if (S.cur < 0) return;
    stopSpeech();
    drop();
    root.classList.remove('is-q', 'is-cast');
    $('.g3d-cap').hidden = true;
    printAll();
    pp.focus(null);
    goView(HV());
    usrBack = true;
    rise(200);
    ui();
    pads();
    if ($('.g3d-score').hidden === false) snd.play('ok');
  }

  function panel() {
    const q = cur();
    const n = num();
    const a = A();
    const p = $('.g3d-panel');
    const done = !!a;
    p.innerHTML = `<div class="ph"><button type="button" class="lk" data-a="back">← Tüm Test</button><h2>${n + 1}. ${esc(
      TYPES[q.type],
    )}</h2><time>${done ? mmss(a.ms) : '0:00'}</time><button type="button" class="lk cast" data-a="cast">Tahta Modu</button></div><div class="pb"><p class="stem">${esc(
      q.stem,
    )}</p><div class="figs"></div><div class="opts"></div><div class="aft"></div></div><div class="pf"></div>`;
    const F = figs(q);
    const inner = Math.max(220, p.clientWidth - (phone() ? 28 : 36));
    const sf = F.filter((f) => f.k === undefined);
    const of = F.filter((f) => f.k !== undefined);
    if (sf.length && !(done && phone())) {
      const w = sf.reduce((s, f) => s + f.w + 0.16, 0);
      const s = Math.min(
        56,
        (inner - 18 * (sf.length - 1)) / w,
        (done && q.type !== 'view' ? 84 : phone() ? 105 : 145) / Math.max(...sf.map((f) => f.h)),
      );
      p.querySelector('.figs').append(...sf.map((f) => fcan(f, s)));
    } else {
      p.querySelector('.figs').remove();
    }
    const o = p.querySelector('.opts');
    const cols = q.type === 'tet' && !done ? 2 : 4;
    p.classList.toggle('done', done);
    o.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    const cw = (inner - 8 * (cols - 1)) / cols - 12;
    const s2 = of.length
      ? Math.min(56, cw / (Math.max(...of.map((f) => f.w)) + 0.16), (done ? (phone() ? 40 : 60) : phone() ? 90 : 116) / Math.max(...of.map((f) => f.h)))
      : 0;
    for (let k = 0; k < 4; k++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.k = String(k);
      if (of[k]) b.append(fcan(of[k], s2));
      b.append(AL[k]);
      b.setAttribute('aria-label', `${AL[k]} şıkkını seç`);
      if (done) {
        b.disabled = true;
        b.className = k === q.ans ? 'ans' : k === a.pick ? 'bad' : 'out';
      }
      o.append(b);
    }
    after();
  }

  function after() {
    const pb = $('.pb');
    const sc0 = pb.scrollTop;
    const q = cur();
    const a = A();
    const d = $('.aft');
    const f = $('.pf');
    if (!a) {
      d.innerHTML = '';
      f.innerHTML = `<button type="button" class="sec" data-a="skip">Çözümü ve 3B Anlatımı Gör</button>`;
      return;
    }
    const M = METHOD[q.type];
    const L = S.list.length;
    const last = num() === L - 1;
    const last1 = S.step >= q.steps.length - 1;
    f.innerHTML =
      (S.tab === 'talk'
        ? `<div class="ctl"><button type="button" class="sec" data-a="prev"${S.step <= 0 ? ' disabled' : ''}>Önceki</button><button type="button" class="sec" data-a="auto">${
            S.auto ? 'Duraklat' : 'Otomatik'
          }</button><button type="button" class="sec" data-a="nxt">${last1 ? 'Başa Sar' : 'Sonraki'}</button></div>`
        : '') +
      `<button type="button" class="sec" data-a="again">Benzer Yeni Soru</button><button type="button" class="pri" data-a="next">${
        last ? 'Sonucu Gör' : 'Sonraki Soru'
      }</button>`;

    d.innerHTML = `<div class="verdict ${a.ok ? 'ok' : 'no'}">${
      a.pick < 0
        ? `<b>Doğru cevap: ${AL[q.ans]}</b>`
        : a.ok
          ? `<b>${AL[a.pick]} şıkkı doğru!</b>`
          : `<b>${AL[a.pick]} şıkkı yanlış</b><br>${esc(q.why[a.pick])}`
    }${
      a.pick < 0 ? '' : `<span class="tm${a.ms > M.t * 1000 ? ' slow' : ''}">Süre: ${mmss(a.ms)} · Önerilen: ${M.t} sn</span>`
    }</div><div class="tabs">${[
      ['talk', '3B Anlatım'],
      ['play', 'Kendin Dene'],
      ['how', 'Çözüm Taktiği'],
      ['all', 'Tüm Şıklar'],
    ]
      .map(([k, n]) => `<button type="button" data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${n}</button>`)
      .join('')}</div><div class="tb"></div>`;

    const b = d.querySelector('.tb');
    pb.scrollTop = sc0;
    if (S.tab === 'talk') {
      b.innerHTML = `<ol class="steps">${q.steps
        .map(
          (s, i) =>
            `<li class="${i === S.step ? 'on' : ''}"><button type="button" data-s="${i}"><i>${i + 1}.</i>${esc(s.t)}</button>${
              i === S.step ? `<p>${esc(s.s)}</p>` : ''
            }</li>`,
        )
        .join('')}</ol>`;
      const on = b.querySelector('.on');
      if (on) {
        const r = on.getBoundingClientRect();
        const v = pb.getBoundingClientRect();
        if (r.bottom > v.bottom - 14) pb.scrollBy({ top: r.bottom - v.bottom + 22, behavior: 'smooth' });
        else if (r.top < v.top + 4) pb.scrollBy({ top: r.top - v.top - 60, behavior: 'smooth' });
      }
    }
    if (S.tab === 'how') {
      b.innerHTML = `<h3>Kâğıt-Kalem Yöntemi (Önerilen ${M.t} sn)</h3><ol class="how">${M.how
        .map((s) => `<li>${esc(s)}</li>`)
        .join('')}</ol><h3>Akılda Tutulacaklar</h3><ul class="fact">${M.fact
        .map((s) => `<li>${esc(s)}</li>`)
        .join('')}</ul><h3>En Sık Yapılan Hata</h3><p class="trap">${esc(M.trap)}</p><div class="ctl"><button type="button" class="sec" data-a="sheet">Özet Kartını Aç</button></div>`;
    }
    if (S.tab === 'all') {
      b.innerHTML = `<div class="wh">${q.why.map((w, k) => `<b>${AL[k]}</b><span>${esc(w)}</span>`).join('')}</div>`;
    }
    if (S.tab === 'play') toyUI(b);
  }

  function oneShape(r) {
    if (r.length <= 14) return G.nameOf(r);
    const s = G.sides(r);
    const m = [...s].sort((a, b) => a - b)[r.length >> 1];
    const n = s.filter((x) => x > m * 4).length;
    if (!n) {
      const x = r.map((p) => p[0]);
      const y = r.map((p) => p[1]);
      const cx = (Math.min(...x) + Math.max(...x)) / 2;
      const cy = (Math.min(...y) + Math.max(...y)) / 2;
      const d = r.map((p) => Math.hypot(p[0] - cx, p[1] - cy));
      return Math.max(...d) / Math.min(...d) < 1.03 ? 'Daire' : 'Elips';
    }
    return n === 1 ? 'Bir düz kenar ve yay' : n === 2 ? 'İki düz kenar arasında yaylar' : `${n} düz kenarlı eğri şekil`;
  }

  function liveCut(S0, pl) {
    const P = G.sect(S0, pl);
    if (!P.length) return [P, 'Cismi kesmedi'];
    if (P.length > 1) {
      const a = oneShape(P[0][0]);
      const b = oneShape(P[1][0]);
      return [P, a === b ? `İki ${a}` : `${a} ve ${b}`];
    }
    if (P[0].length > 1) return [P, `Dış: ${oneShape(P[0][0])} · İç boşluk: ${oneShape(P[0][1])}`];
    if (S0.cut) {
      const o = G.slice(S0.out, pl);
      if (Math.abs(G.area(o) - G.area(P[0][0])) > 0.01) return [P, `Oyuklu ${oneShape(o)}`];
    }
    return [P, oneShape(P[0][0])];
  }

  function toyUI(b) {
    toy = act.toy();
    S.step = -1;
    toy.init();
    usrBack = true;
    b.className = 'tb toy';
    const q = cur();
    if (toy.cut) {
      const c = toy.cut;
      b.innerHTML = `<div class="live"><span></span><div class="lp"></div></div><label>Düzlem eğimi<input type="range" min="0" max="1" step=".005" value=".6" data-c="a"></label><label>Düzlem yönü<input type="range" min="0" max="1" step=".005" value=".6" data-c="b"></label><label>Kesim derinliği<input type="range" min="0" max="1" step=".005" value=".5" data-c="d"></label><h3>Oluşabilen Kesitler</h3><div class="chips">${c.S.can
        .map((x, i) => `<button type="button" data-can="${i}">${esc(x.n)}</button>`)
        .join('')}</div><h3>Oluşamayan Kesitler</h3><div class="chips">${c.S.cant
        .map((x, i) => `<button type="button" class="x" data-cant="${i}">${esc(x.n)}</button>`)
        .join('')}</div><p class="note"></p>`;
      const show = (pl, nm) => {
        const [P, n] = liveCut(c.S, pl);
        b.querySelector('.live span').textContent = nm || n;
        const h = b.querySelector('.lp');
        h.innerHTML = '';
        if (P.length) h.append(cutPic(P, 40));
      };
      const note = b.querySelector('.note');
      const sync = (pl) => {
        c.inv(pl);
        b.querySelectorAll('[data-c]').forEach((i) => {
          i.value = c.st[i.dataset.c];
        });
      };
      show(c.S.can[0].pl, c.S.can[0].n);
      sync(c.S.can[0].pl);
      b.oninput = (e) => {
        const k = e.target.dataset.c;
        if (!k) return;
        c.st[k] = +e.target.value;
        show(c.upd());
        note.textContent = '';
      };
      b.onclick = (e) => {
        const t = e.target.dataset;
        if (t.can) {
          const x = c.S.can[t.can];
          c.go(x.pl);
          act.idle = false;
          show(x.pl, x.n);
          sync(x.pl);
          note.textContent = x.how;
          snd.play('cut');
        }
        if (t.cant) note.textContent = `${c.S.cant[t.cant].n}: ${c.S.cant[t.cant].why}`;
      };
      return;
    }
    const tip = {
      fold: 'Sürgüyü çekerek küpü katlayın, sahneyi sürükleyerek her açıdan inceleyin.',
      turn: 'Sürgüyü çekerek küpü katlayın, sahneyi sürükleyerek desen yönlerini kontrol edin.',
      patch: 'Sürgüyü çekerek eksik yüzle birlikte katlayın, açıyı çevirin.',
      prism: 'Sürgüyü çekerek prizma veya piramit açınımını 3B katlayın, sahneyi çevirerek tüm yüzleri kontrol edin.',
      round: 'Bakış düğmeleriyle veya sürükleyerek silindir/koniyi inceleyin; altta formül özeti yer alır.',
      paint: 'Sürgüyle bloğu patlatıp katmanlara ayırın; boyalı yüz düğmeleriyle 3/2/1/0 yüzlü küpleri kırmızıyla görün.',
      tet: 'Dört dörtyüzlüyü aynı anda katlayıp yüzlerin nasıl buluştuğunu izleyin.',
      view: 'Bakış yönü düğmelerini seçin veya 3B yapıyı parmağınızla/fareyle çevirin.',
      top: 'Bir şık seçerek sütunların önden ve soldan görünüm yüksekliğine ulaşıp ulaşmadığını görün.',
      pack: 'Sürgüyle parçaları ayırıp birleştirin; kırmızı parça eksik parçadır.',
      grey: 'Sürgüyle ① ve ② parçalarını ayırıp gri blokların konumunu inceleyin.',
    }[q.type];

    b.innerHTML = `<p class="note">${esc(tip)}</p>${(toy.sl || [])
      .map(
        (s, i) =>
          `<label>${esc(s.n)}<input type="range" min="0" max="1" step=".005" value="${s.v}" data-i="${i}" aria-label="${esc(
            `${s.n} - ${s.m}`,
          )}">${esc(s.m)}</label>`,
      )
      .join('')}${
      toy.chips
        ? `<div class="chips" style="margin-top:12px">${toy.chips
            .map((c, i) => `<button type="button" data-i="${i}">${esc(c.n)}</button>`)
            .join('')}</div>`
        : ''
    }${
      /fold|turn|patch/.test(q.type)
        ? `<h3>Küpün 11 Farklı Açınımı</h3><p class="note" style="margin:0 0 8px">Bu sorudaki açınım <b>${G.NETK[q.net.ni]}</b> grubundadır. Aynı numaralı kareler karşılıklı yüzlerdir.</p><div class="nets" style="grid-template-columns:repeat(${phone() ? 2 : 3},1fr)"></div>`
        : ''
    }<div class="aidb"></div>`;
    const N = b.querySelector('.nets');
    const AB = b.querySelector('.aidb');
    const setAid = (k) => AB.replaceChildren(aid(q, k, phone()));
    setAid();
    if (N) for (let i = 0; i < 11; i++) N.append(net11(i, phone() ? 22 : 26));
    b.oninput = (e) => {
      if (e.target.dataset.i != null) toy.sl[e.target.dataset.i].f(+e.target.value);
    };
    b.onclick = (e) => {
      const i = e.target.closest('.chips button')?.dataset.i;
      if (i != null) {
        toy.chips[i].f();
        act.idle = false;
        usrBack = true;
        if (q.type === 'top') setAid(+i);
        b.querySelectorAll('.chips button').forEach((x, j) => x.classList.toggle('on', j == i));
      }
    };
    if (q.type === 'top') b.querySelectorAll('.chips button')[q.ans]?.classList.add('on');
  }

  function go(n, instant) {
    const q = cur();
    const idx = Math.max(0, Math.min(q.steps.length - 1, n));
    toy = null;
    S.tab = 'talk';
    S.step = idx;
    S.hold = act.play(idx, instant);
    S.hold = Math.max(1200, q.steps[idx].s.length * 42 - S.hold);
    wait = 0;
    usrBack = true;
    after();
    cap();
    if (!instant) speakTr(`${q.steps[idx].t}. ${q.steps[idx].s}`);
  }

  function cap() {
    const on = root.classList.contains('is-cast');
    const c = $('.g3d-cap');
    c.hidden = !on;
    if (!on) return;
    const q = cur();
    const s = q.steps[S.step];
    c.innerHTML = `<div><b>${s ? esc(s.t) : esc(q.stem)}</b>${s ? esc(s.s) : ''}</div><span class="ctl">${
      isSpeechSupported()
        ? `<button type="button" class="sec" data-a="tts">${isSpeechEnabled() ? 'Sesli: Açık' : 'Sesli Oku'}</button>`
        : ''
    }<button type="button" class="sec" data-a="prev">Önceki</button><button type="button" class="pri" data-a="nxt">${
      S.step >= q.steps.length - 1 ? 'Başa Sar' : s ? 'Sonraki' : 'Anlatıma Başla'
    }</button><button type="button" class="sec" data-a="uncast">Tahta Modundan Çık</button></span>`;
  }

  function answer(k) {
    const q = cur();
    if (A()) return;
    S.ans[num()] = { pick: k, ok: k === q.ans, ms: performance.now() - S.t0 };
    snd.play(k === q.ans ? 'ok' : 'no');
    panel();
    S.auto = true;
    go(0);
    if (phone()) {
      const pb = $('.pb');
      const vd = $('.verdict');
      if (pb && vd) pb.scrollTo({ top: vd.offsetTop - pb.offsetTop - 8, behavior: 'smooth' });
    }
  }

  function again() {
    const q = cur();
    const i = S.cur;
    const n = num();
    const nq = fresh(q.type, [q]);
    S.list[n] = nq;
    delete S.ans[n];
    act.free();
    act = null;
    S.cur = -1;
    printAll();
    const v = { ...st.view };
    home[i] = mkHome(i);
    Object.assign(st.view, v);
    open(i);
  }

  function next() {
    const n = num();
    const L = S.list.length;
    if (n >= L - 1) {
      close();
      if (Object.keys(S.ans).length === L) {
        const snapList = S.list;
        reportTimer = later(() => {
          reportTimer = null;
          if (S.cur < 0 && S.list === snapList && Object.keys(S.ans).length === snapList.length) report();
        }, 1100);
      }
      return;
    }
    if (S.cur === 9) {
      close();
      S.page++;
      printAll();
      buildHome();
      ui();
      later(() => open(0), 650);
    } else {
      stopSpeech();
      open(S.cur + 1);
    }
  }

  function over(html) {
    const o = $('.g3d-over');
    o.innerHTML = html;
    o.hidden = false;
    o.scrollTop = 0;
    return o;
  }

  function shut() {
    const o = $('.g3d-over');
    o.hidden = true;
    o.innerHTML = '';
  }

  function report() {
    const L = S.list;
    const n = L.length;
    const ok = Object.values(S.ans).filter((a) => a.ok).length;
    const ms = Object.values(S.ans).reduce((s, a) => s + a.ms, 0);
    const lim = L.reduce((s, q) => s + METHOD[q.type].t, 0);
    const mx = Math.max(120, ...L.map((_, i) => Math.min(240, (S.ans[i]?.ms || 0) / 1000)));
    const bad = [...new Set(L.filter((_, i) => !S.ans[i]?.ok).map((q) => q.type))];
    const slow = [...new Set(L.filter((q, i) => S.ans[i]?.ok && S.ans[i].ms > METHOD[q.type].t * 1000).map((q) => q.type))];
    over(
      `<div class="sheet rep"><div class="bar"><h2>${S.org ? `${esc(S.org)} · ` : ''}3B Geometri Sonuç Raporu</h2><button type="button" class="pri" data-o="pr">Yazdır</button><button type="button" class="sec" data-o="x">Kapat</button></div><p class="sum">Doğru: <b>${ok}</b> / ${n} · Toplam Süre: <b>${mmss(
        ms,
      )}</b> (Önerilen: ${mmss(lim * 1000)})</p><table><thead><tr><th>No</th><th>Soru Tipi</th><th>Seçimin</th><th>Cevap</th><th class="w">Süre (dikey çizgi: hedef süre)</th><th>Değerlendirme</th></tr></thead><tbody>${L.map(
        (q, i) => {
          const a = S.ans[i] || { pick: -1, ms: 0 };
          const t = METHOD[q.type].t;
          const s = a.ms / 1000;
          return `<tr class="${a.ok ? '' : 'no'}"><td>${i + 1}</td><td>${esc(TYPES[q.type])}</td><td>${
            a.pick < 0 ? 'Boş' : AL[a.pick]
          }</td><td>${AL[q.ans]}</td><td class="w"><i class="${s > t ? 'slow' : ''}" style="width:${
            Math.min(1, s / mx) * 78
          }%"></i><em style="left:${(t / mx) * 78}%"></em><span>${mmss(a.ms)}</span></td><td>${
            a.ok
              ? s > t
                ? `Doğru (+${Math.round(s - t)} sn)`
                : 'Doğru'
              : a.pick < 0
                ? 'Doğrudan anlatım izlendi'
                : esc(q.why[a.pick])
          }</td></tr>`;
        },
      ).join('')}</tbody></table>${
        bad.length
          ? `<h3>Tekrar Çalışılması Önerilen Konular</h3><div class="fix">${bad
              .map(
                (t) =>
                  `<section><b>${esc(TYPES[t])}</b><ol>${METHOD[t].how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>Sık hata: ${esc(
                    METHOD[t].trap,
                  )}</p></section>`,
              )
              .join('')}</div>`
          : ''
      }${
        slow.length
          ? `<h3>Doğru Ama Süresi Uzayan Tipler</h3><p>${slow.map((t) => `${esc(TYPES[t])}: ${esc(METHOD[t].first)}.`).join(' ')}</p>`
          : ''
      }${bad.length ? '<div class="acts"><button type="button" class="pri" data-o="wk">Sadece Hatalı Tipleri Çalış</button></div>' : ''}</div>`,
    );
  }

  function openSheet() {
    const o = over(
      `<div class="sheet"><div class="bar"><h2>3B Geometri Hızlı Özet Kartı</h2><button type="button" class="pri" data-o="ps">Yazdır</button><button type="button" class="sec" data-o="x">Kapat</button></div></div>`,
    );
    o.firstChild.append(buildSheet());
  }

  function openMake() {
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    const cnt = Object.fromEntries(ORDER.map((t) => [t, S.list.filter((q) => q.type === t).length]));
    const o = over(
      `<div class="dlg"><div class="dlg-head"><div class="dlg-head-main"><h2>Yeni 3B Geometri Testi Oluştur</h2><input class="in" maxlength="44" placeholder="Başlık / Öğretmen künyesi" value="${esc(
        S.org,
      )}" aria-label="Test başlığı veya öğretmen künyesi"><div class="dlg-presets">${MEB_PACKS.map(
        (pk) => `<button type="button" data-preset="${pk.id}">${esc(pk.short)}</button>`,
      ).join('')}</div></div><div class="dlg-qr"><div data-qr-box></div><span>3B Çözüm QR</span></div></div><div class="cnt">${ORDER.map(
        (t) =>
          `<div>${esc(TYPES[t])}<span><button type="button" data-m="${t}" data-d="-1" aria-label="${esc(TYPES[t])} azalt">−</button><output data-out="${t}">${
            cnt[t]
          }</output><button type="button" data-m="${t}" data-d="1" aria-label="${esc(TYPES[t])} artır">+</button></span></div>`,
      ).join('')}</div><p class="note"><span data-tot></span> Her soru tek doğru cevaplı doğrulanır; QR kodu A4 baskıya otomatik eklenir.${
        isFile ? '' : ' Bağlantıyı paylaştığınızda herkes aynı testi açar.'
      }</p><div class="acts"><button type="button" class="pri" data-o="mk">Testi Oluştur</button><button type="button" class="sec" data-o="pp">Testi Yazdır</button><button type="button" class="sec" data-o="pa">Cevap Anahtarı Yazdır</button>${
        isFile ? '' : '<button type="button" class="sec" data-o="ln">Test Bağlantısını Kopyala</button>'
      }<button type="button" class="sec" data-o="x">Kapat</button></div></div>`,
    );
    const qrBox = o.querySelector('[data-qr-box]');
    if (qrBox) qrBox.replaceChildren(makeQrFigure(link(), 112));
    const tot = () => Object.values(cnt).reduce((a, b) => a + b, 0);
    const show = () => {
      const total = tot();
      for (const t of ORDER) o.querySelector(`[data-out="${t}"]`).textContent = String(cnt[t]);
      o.querySelector('[data-tot]').textContent =
        total === 0 ? 'En az 1 soru seçmelisiniz.' : `Toplam ${total} soru.`;
      for (const sel of ['[data-o="mk"]', '[data-o="pp"]', '[data-o="pa"]']) {
        const btn = o.querySelector(sel);
        if (btn) btn.disabled = total === 0;
      }
    };
    show();
    S.cnt = cnt;
    o.firstChild.addEventListener('click', (e) => {
      const preset = e.target.dataset.preset;
      if (hasPack(preset)) {
        for (const t of ORDER) cnt[t] = PACK_MAP[preset].counts[t] || 0;
        show();
        return;
      }
      const m = e.target.dataset.m;
      if (!m) return;
      const d = +e.target.dataset.d;
      if (d > 0 && tot() >= 40) return;
      cnt[m] = Math.max(0, cnt[m] + d);
      show();
    });
  }

  function saveOrg() {
    const raw = root.querySelector('.dlg .in')?.value ?? S.org;
    const v = sanitizeOrg(raw);
    const input = root.querySelector('.dlg .in');
    if (input && input.value.trim() !== v) input.value = v;
    if (v !== S.org) {
      S.org = v;
      store.set('g3d-org', v);
      printAll();
    }
  }

  function paperPages() {
    const box = $('.g3d-print');
    box.innerHTML = '';
    const testQr = link();
    for (let n = 0; n < S.list.length; n += 5) {
      const c = cv(Math.round(PW * 118), Math.round(PH * 118));
      const x = c.getContext('2d');
      x.scale(118, 118);
      drawPage(x, S.list.slice(n, n + 5), n, S.list.length, S.org, null, '#fff', n === 0 ? testQr : null);
      box.append(c);
    }
    return box;
  }

  function answerPages() {
    const box = $('.g3d-print');
    const L = S.list;
    const rows = [];
    for (let i = 0; i < L.length; i += 10) {
      rows.push(
        `<tr>${L.slice(i, i + 10)
          .map((_, k) => `<td>${i + k + 1}</td>`)
          .join('')}</tr><tr>${L.slice(i, i + 10)
          .map((q) => `<td><b>${AL[q.ans]}</b></td>`)
          .join('')}</tr>`,
      );
    }
    box.innerHTML = `<div class="ap"><div class="ap-head"><div><h2>${S.org ? `${esc(S.org)} · ` : ''}${esc(head.title)} · Cevap Anahtarı ve Çözümler</h2><p style="margin-bottom:3mm">Sağdaki QR kodu okutarak tüm testin 3B çözümlerini telefon veya tahtada açabilirsiniz.</p></div><div class="ap-qr" data-ap-qr></div></div><table>${rows.join(
      '',
    )}</table>${L.map(
      (q, i) =>
        `<section class="ap-item"><div class="ap-txt"><b>${i + 1}. ${esc(TYPES[q.type])} — Cevap: ${AL[q.ans]}.</b> ${q.steps
          .map((s, k) => `(${k + 1}) ${esc(s.s)}`)
          .join(' ')}</div><div class="ap-mini-qr" data-q-qr="${i + 1}"></div></section>`,
    ).join('')}</div>`;
    const headQr = box.querySelector('[data-ap-qr]');
    if (headQr) headQr.append(makeQrFigure(link(), 78));
    box.querySelectorAll('[data-q-qr]').forEach((node) => {
      const qn = Number(node.dataset.qQr);
      if (qn) node.append(makeQrFigure(link(qn), 48));
    });
    return box;
  }

  async function doPrint(cls) {
    document.body.classList.add(cls);
    const done = () => {
      document.body.classList.remove(cls);
      $('.g3d-print').innerHTML = '';
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done, { signal: sig });
    await new Promise((r) => later(r, 60));
    if (!disposed) window.print();
  }

  function turn(d) {
    const z = Math.ceil(S.list.length / 5);
    const a = (S.page * 2 + S.half + d + z) % z;
    const p = a >> 1;
    S.half = a & 1;
    if (p !== S.page) {
      S.page = p;
      printAll();
      buildHome();
    }
    goView(HV(), 700);
    usrBack = true;
    ui();
  }

  function flip(d) {
    const n = Math.ceil(S.list.length / 10);
    S.page = (S.page + d + n) % n;
    printAll();
    buildHome();
    ui();
  }

  const acts = {
    report,
    hf() {
      turn(1);
    },
    back: close,
    skip() {
      answer(-1);
    },
    again,
    next,
    prev() {
      S.auto = false;
      go(S.step < 0 ? 0 : S.step - 1);
    },
    nxt() {
      S.auto = false;
      const n = cur().steps.length;
      go(S.step >= n - 1 ? 0 : S.step + 1);
    },
    auto() {
      S.auto = !S.auto;
      if (S.auto && S.step >= cur().steps.length - 1) go(0);
      else after();
    },
    sheet: openSheet,
    cast() {
      if (!A()) S.ans[num()] = { pick: -1, ok: false, ms: performance.now() - S.t0 };
      S.auto = false;
      S.tab = 'talk';
      root.classList.add('is-q', 'is-cast');
      act.play(-1);
      S.step = -1;
      panel();
      cap();
      pads();
    },
    uncast() {
      stopSpeech();
      root.classList.remove('is-cast');
      $('.g3d-cap').hidden = true;
      panel();
      pads();
    },
    tts() {
      const nextState = !isSpeechEnabled();
      setSpeechEnabled(nextState);
      const topBtn = $('[data-top="tts"]');
      if (topBtn) {
        topBtn.setAttribute('aria-pressed', String(nextState));
        topBtn.textContent = nextState ? 'Sesli Anlatım: Açık' : 'Sesli Anlatım';
      }
      cap();
      if (nextState && S.cur >= 0) {
        const q = cur();
        const s = q.steps[S.step];
        speakTr(s ? `${s.t}. ${s.s}` : q.stem);
      }
    },
    weak() {
      const t = [...new Set(S.list.filter((_, i) => S.ans[i] && !S.ans[i].ok).map((q) => q.type))];
      if (!t.length) return;
      const l = [];
      while (l.length < 10) l.push(fresh(t[l.length % t.length], l));
      setPaper(l);
    },
    pv() {
      flip(-1);
    },
    nxp() {
      flip(1);
    },
  };

  const ov = {
    x: shut,
    ln(b) {
      saveOrg();
      copy(link(), b);
    },
    pr() {
      doPrint('g3d-print-sheet');
    },
    wk() {
      shut();
      acts.weak();
    },
    ps() {
      doPrint('g3d-print-sheet');
    },
    mk() {
      saveOrg();
      const l = [];
      for (const t of ORDER) {
        const count = S.cnt[t] || 0;
        for (let i = 0; i < count; i++) l.push(fresh(t, l));
      }
      if (!l.length) return;
      shut();
      if (S.cur >= 0) close();
      S.packId = 'custom';
      head.title = DEFAULT_TITLE;
      $('.g3d-h1').textContent = DEFAULT_TITLE;
      setPaper(l);
    },
    pp() {
      saveOrg();
      paperPages();
      doPrint('g3d-print-paper');
    },
    pa() {
      saveOrg();
      answerPages();
      doPrint('g3d-print-paper');
    },
  };

  root.addEventListener(
    'click',
    (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      S.touched = true;
      const d = t.dataset;
      if (d.pack) return selectPack(d.pack);
      if (d.o) return ov[d.o]?.(t);
      if (d.a) return acts[d.a]?.();
      if (d.q != null) return open(+d.q);
      if (d.s != null) {
        S.auto = true;
        return go(+d.s);
      }
      if (d.tab) {
        const was = S.tab;
        S.tab = d.tab;
        if (d.tab === 'talk' && was !== 'talk') {
          S.auto = false;
          return go(S.last ?? cur().steps.length - 1);
        }
        if (d.tab === 'play' || was === 'talk') S.last = S.step >= 0 ? S.step : S.last;
        after();
        const pb = $('.pb');
        const tb = $('.tabs');
        if (pb && tb && pb.scrollHeight > pb.clientHeight + 20) {
          pb.scrollTop = tb.offsetTop - pb.offsetTop - 6;
        }
        return;
      }
      if (d.k != null && t.closest('.opts')) return answer(+d.k);
      if (d.top === 'sheet') return openSheet();
      if (d.top === 'make') return openMake();
      if (d.top === 'start') {
        const n = S.list.findIndex((_, i) => !S.ans[i]);
        if (n < 0) {
          const c = {};
          for (const q of S.list) c[q.type] = (c[q.type] || 0) + 1;
          const l = [];
          for (const k of ORDER) for (let i = 0; i < (c[k] || 0); i++) l.push(fresh(k, l));
          setPaper(l);
        } else {
          const p = (n / 10) | 0;
          if (p !== S.page) {
            S.page = p;
            printAll();
            buildHome();
            ui();
          }
          open(n % 10);
        }
        return;
      }
      if (d.top === 'tts') {
        const nextState = !isSpeechEnabled();
        setSpeechEnabled(nextState);
        t.setAttribute('aria-pressed', String(nextState));
        t.textContent = nextState ? 'Sesli Anlatım: Açık' : 'Sesli Anlatım';
        return;
      }
      if (d.top === 'mute') {
        const m = t.getAttribute('aria-pressed') !== 'true';
        t.setAttribute('aria-pressed', String(m));
        t.textContent = m ? 'Ses Kapalı' : 'Ses Açık';
        snd.mute(m);
      }
    },
    { signal: sig },
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
      if (e.key === 'Escape') {
        if (!$('.g3d-over').hidden) shut();
        else if (root.classList.contains('is-cast')) acts.uncast();
        else close();
        return;
      }
      if (S.cur < 0 || !$('.g3d-over').hidden) return;
      if (e.target.type === 'range') return;
      if (!A() && /^[1-4a-dA-D]$/.test(e.key)) {
        answer(/\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()));
      } else if (A() && e.key === 'ArrowRight') acts.nxt();
      else if (A() && e.key === 'ArrowLeft') acts.prev();
    },
    { signal: sig },
  );

  const tileAt = (clientX, clientY) => {
    const rect = gl.getBoundingClientRect();
    const p = st.pick(clientX - rect.left, clientY - rect.top);
    if (!p) return -1;
    for (let i = 0; i < spread().length; i++) {
      const o = tilePos(i);
      if (p[0] > o.x - 0.3 && p[0] < o.x + W + 0.3 && p[1] > o.z - 0.1 && p[1] < o.z + H + 0.1) return i;
    }
    return -1;
  };

  const pts = new Map();
  let moved = 0;
  let pinch = 0;
  let hadPinch = false;

  gl.addEventListener(
    'pointerdown',
    (e) => {
      gl.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      moved = 0;
      usrBack = false;
      S.x0 = e.clientX;
      if (pts.size >= 2) {
        hadPinch = true;
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
    },
    { signal: sig },
  );

  gl.addEventListener(
    'pointermove',
    (e) => {
      const p = pts.get(e.pointerId);
      if (!p) {
        if (e.pointerType === 'mouse' && S.cur < 0) {
          const i = tileAt(e.clientX, e.clientY);
          const t = $('.g3d-tip');
          hot = i;
          gl.classList.toggle('hit', i >= 0);
          t.hidden = i < 0;
          if (i >= 0) {
            const rect = root.getBoundingClientRect();
            t.textContent = `${S.page * 10 + i + 1}. ${TYPES[spread()[i].type]}`;
            t.style.left = `${e.clientX - rect.left}px`;
            t.style.top = `${e.clientY - rect.top}px`;
          }
        }
        return;
      }
      const dx = e.clientX - p[0];
      const dy = e.clientY - p[1];
      p[0] = e.clientX;
      p[1] = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      const u = st.usr;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        u.zoom = Math.max(0.35, Math.min(1.8, (u.zoom * pinch) / d));
        pinch = d;
      } else {
        const k = S.cur < 0 ? 0.12 : 0.36;
        u.az -= dx * k;
        u.el += dy * k * 0.7;
        if (S.cur < 0) {
          u.az = Math.max(-32, Math.min(32, u.az));
          u.el = Math.max(-28, Math.min(30, u.el));
        }
      }
      S.mv = 3;
      st.touch();
    },
    { signal: sig },
  );

  const up = (e) => {
    pts.delete(e.pointerId);
    if (hadPinch) {
      if (!pts.size) hadPinch = false;
      return;
    }
    if (phone() && S.cur < 0 && e.type === 'pointerup') {
      const d = e.clientX - S.x0;
      if (Math.abs(d) > 46) {
        turn(d < 0 ? 1 : -1);
        return;
      }
      usrBack = true;
    }
    if (moved < 7 && e.type === 'pointerup' && S.cur < 0 && !pts.size) {
      const i = tileAt(e.clientX, e.clientY);
      if (i >= 0) {
        $('.g3d-tip').hidden = true;
        open(i);
      }
    }
  };
  gl.addEventListener('pointerup', up, { signal: sig });
  gl.addEventListener('pointercancel', up, { signal: sig });
  gl.addEventListener(
    'pointerleave',
    () => {
      $('.g3d-tip').hidden = true;
      hot = -1;
    },
    { signal: sig },
  );
  gl.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const u = st.usr;
      usrBack = false;
      u.zoom = Math.max(0.3, Math.min(1.8, u.zoom * Math.exp(e.deltaY * 0.0012)));
      S.mv = 3;
      st.touch();
    },
    { passive: false, signal: sig },
  );
  gl.addEventListener('dblclick', () => {
    usrBack = true;
  }, { signal: sig });

  let rz = null;
  const onResize = () => {
    clearTimeout(rz);
    rz = later(() => {
      st.resize();
      ui();
      pads();
      if (S.cur < 0) {
        Object.assign(st.view, HV());
        st.touch();
      } else if (!act?.items.length) {
        st.touch();
      }
    }, 120);
  };
  window.addEventListener('resize', onResize, { signal: sig });

  // Başlatma
  try {
    st = new Stage(gl, { lite: phone() || (navigator.deviceMemory || 8) < 4 });
  } catch (err) {
    ac.abort();
    root.insertAdjacentHTML(
      'beforeend',
      '<p class="g3d-err">Bu cihazda WebGL 3B sahne başlatılamadı. Farklı bir tarayıcı veya cihazla tekrar deneyin.</p>',
    );
    throw err;
  }

  pp = new Paper(st, S.org);
  const rawPack = qs1.get('pack') || initialPaper.packId || opts.initialPack || 'sinif5';
  const unpacked = unpack(H0.get('p')) || unpack(initialPaper.p);
  if (unpacked) {
    S.packId = hasPack(rawPack) ? rawPack : 'custom';
    head.title = initialPaper.title || DEFAULT_TITLE;
    $('.g3d-h1').textContent = head.title;
    setPaper(unpacked);
  } else {
    const pk = hasPack(rawPack) ? PACK_MAP[rawPack] : PACK_MAP.sinif5;
    S.packId = pk.id;
    head.title = initialPaper.title || pk.title;
    $('.g3d-h1').textContent = head.title;
    setPaper(makePackList(pk.id));
  }

  Object.assign(st.view, HV());
  pads();
  Object.assign(st.pad, S.pad);
  st.touch();

  let last = 0;
  let acc = 0;
  let cnt = 0;
  function loop(ts) {
    if (disposed) return;
    rafId = requestAnimationFrame(loop);
    const raw = ts - last;
    const dt = Math.min(48, raw);
    last = ts;
    if (document.hidden) return;
    let mv = homeStep(dt);
    attract(dt);
    if (vt) {
      vt.t += dt;
      const u = io(Math.max(0, Math.min(1, vt.t / vt.d)));
      for (const k in vt.b) st.view[k] = (vt.a[k] ?? vt.b[k]) + (vt.b[k] - (vt.a[k] ?? vt.b[k])) * u;
      if (vt.t >= vt.d) vt = null;
      st.touch();
      mv = true;
    }
    if (act) {
      if (act.step(dt)) mv = true;
      else if (S.auto && S.step >= 0 && S.tab === 'talk' && !root.classList.contains('is-cast')) {
        wait += dt;
        if (wait > S.hold && S.step < cur().steps.length - 1) go(S.step + 1);
        else if (wait > S.hold && S.step >= cur().steps.length - 1) {
          S.auto = false;
          after();
        }
      }
      if (!A()) {
        const t = $('.g3d-panel time');
        const s = mmss(performance.now() - S.t0);
        if (t && t.textContent !== s) t.textContent = s;
      }
    }
    if (usrBack) {
      const u = st.usr;
      let r = 0;
      for (const [k, z] of [['az', 0], ['el', 0], ['zoom', 1], ['px', 0], ['pz', 0]]) {
        const d = z - u[k];
        if (Math.abs(d) > 0.002) {
          u[k] += d * Math.min(1, dt / 140);
          r = 1;
        } else u[k] = z;
      }
      if (r) {
        st.touch();
        mv = true;
      } else usrBack = false;
    }
    for (const k of ['r', 'b']) {
      const d = S.pad[k] - st.pad[k];
      if (Math.abs(d) > 0.5) {
        st.pad[k] += d * Math.min(1, dt / 130);
        st.touch();
        mv = true;
      } else if (d) {
        st.pad[k] = S.pad[k];
        st.touch();
        mv = true;
      }
    }
    if (S.mv > 0) {
      S.mv--;
      mv = true;
    }
    if (mv) {
      acc += raw;
      if (++cnt >= 14) {
        const a = acc / cnt;
        if (a > 27) {
          if (st.nMove > 1) st.nMove = Math.max(1, st.nMove - (a > 45 ? 2 : 1));
          else if ((st.q || 1) > 0.6 && a > 34) {
            st.q = (st.q || 1) * 0.82;
            st.resize();
          }
        } else if (a < 18.5 && st.nMove < 6) st.nMove++;
        acc = cnt = 0;
      }
    } else acc = cnt = 0;
    st.frame(mv);
  }

  rafId = requestAnimationFrame((t) => {
    last = t;
    loop(t);
  });

  const qRaw = qs1.get('q') || H0.get('q');
  const q0 = qRaw && /^\d+$/.test(qRaw) ? Number(qRaw) : 0;
  if (q0 >= 1 && q0 <= S.list.length) {
    const targetPage = Math.floor((q0 - 1) / 10);
    if (targetPage !== S.page) {
      S.page = targetPage;
      printAll();
      buildHome();
      ui();
    }
    open((q0 - 1) % 10);
  } else if (!calm && !qs1.has('still')) {
    intro();
  }

  return {
    selectPack,
    openQuestion: (idx, instant) => open(idx, instant),
    getState: () => ({ packId: S.packId, count: S.list.length, cur: S.cur }),
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      for (const id of timers) clearTimeout(id);
      timers.clear();
      ac.abort();
      document.body.classList.remove('g3d-print-paper', 'g3d-print-sheet');
      act?.free();
      act = null;
      clearHome();
      pp?.dispose();
      st?.dispose();
      disposeAtlas();
      stopSpeech();
      snd.closeAudio();
      container.replaceChildren();
    },
  };
}
