// A4 sınav kâğıdı yüzeyi ve kırmızı kalem katmanı + eksiksiz bellek temizliği.
import { T, cv, tex, hold, COL } from './stage.js';
import { drawQ, layout, txt, W, H, HAND, RED, tw } from './draw.js';
import { DEFAULT_TITLE } from './meb-packs.js';
import { drawQrCanvas } from './qr.js';

export const head = { title: DEFAULT_TITLE };
export const PW = 21;
export const PH = 29.7;
export const MX = 1.8;
export const GAP = 4.95;

export const tilePos = (i) =>
  i < 5
    ? { x: -PW + MX, z: -PH / 2 + 4.05 + i * GAP }
    : { x: MX, z: -PH / 2 + 1.75 + (i - 5) * GAP };

export function drawPage(x, qs, no, tot, org, marks, bg = COL.paper, qrUrl = null) {
  const i = no % 10 >= 5 ? 1 : 0;
  const pg = (no / 5) | 0;
  const pn = Math.ceil(tot / 5);
  x.fillStyle = bg;
  x.fillRect(0, 0, PW, PH);
  const c = (s, cx, y, z, o) => txt(x, s, cx, y, z, { a: 'center', ...o });
  if (!i) {
    if (org) c(org, PW / 2, 1.32, 0.38, { w: 600 });
    c(head.title, PW / 2, org ? 2.18 : 1.98, Math.min(0.68, 13.5 / Math.max(10, head.title.length)), { w: 700 });
    if (!no) c(`Toplam ${tot} soru · Önerilen süre ${tot} dakika`, PW / 2, org ? 2.84 : 2.68, 0.32);
    if (!no) txt(x, 'Bir sorunun üzerine tıklayarak 3B katlama ve çözümü açabilirsiniz.', MX, 3.62, 0.34, { w: 600 });
    if (!no && qrUrl) {
      drawQrCanvas(x, qrUrl, PW - 3.35, 0.82, 2.05, '#1c1b1a', bg);
      c('3B Çözüm QR', PW - 2.325, 3.16, 0.24, { w: 700 });
    }
  }
  if (pn > 1) c(`Sayfa ${pg + 1} / ${pn}`, PW / 2, PH - 0.85, 0.28);
  qs.forEach((q, k) => {
    const o = tilePos(i * 5 + k);
    x.save();
    x.translate(o.x + (i ? 0 : PW), o.z + PH / 2);
    drawQ(x, q, no + k + 1);
    const m = marks?.[no + k];
    if (m) {
      x.lineCap = x.lineJoin = 'round';
      x.strokeStyle = RED;
      x.lineWidth = 0.09;
      x.beginPath();
      if (m.ok) {
        x.moveTo(-1.15, 0.42);
        x.lineTo(-0.85, 0.8);
        x.lineTo(-0.25, -0.1);
      } else {
        x.moveTo(-1.1, 0.05);
        x.lineTo(-0.4, 0.75);
        x.moveTo(-0.42, 0.02);
        x.lineTo(-1.08, 0.8);
      }
      x.stroke();
    }
    x.restore();
  });
  if (marks?.score && !i && !no) {
    txt(x, marks.score, PW - 3.4, 2.5, 1.4, { f: HAND, c: RED, a: 'center', w: 700 });
    x.strokeStyle = RED;
    x.lineWidth = 0.07;
    x.beginPath();
    x.moveTo(PW - 4.7, 2.85);
    x.lineTo(PW - 2.1, 2.75);
    x.moveTo(PW - 4.6, 3.02);
    x.lineTo(PW - 2.2, 2.92);
    x.stroke();
  }
}

export class Paper {
  constructor(st, org) {
    this.st = st;
    this.org = org;
    this.px = st.lite ? 72 : 118;
    const g = (this.g = new T.Group());
    st.s.add(g);
    const mat = (t) => new T.MeshStandardMaterial({ map: t, roughness: 0.93, color: '#fff' });
    const under = new T.MeshStandardMaterial({ color: '#efebe0', roughness: 0.95 });
    for (const [a, x, z, y] of [[0.006, 0.12, 0.1, -0.13], [-0.004, -0.08, 0.05, -0.08]]) {
      const m = new T.Mesh(new T.BoxGeometry(PW * 2, 0.045, PH), under);
      m.rotation.y = a;
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    this.pages = [0, 1].map((i) => {
      const c = cv(Math.round(PW * this.px), Math.round(PH * this.px));
      const t = tex(c);
      const geo = new T.PlaneGeometry(PW, PH, 40, 56);
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k) * (i ? 1 : -1) + PW / 2;
        const y = p.getY(k);
        let h = 0;
        h -= 0.07 * Math.exp(-((x / 0.55) ** 2));
        const ex = Math.max(0, x - 17.2) / 3.8;
        const ey = Math.max(0, -y - 10.8) / 4;
        h += 1.5 * (ex * ey) ** 1.35 * (i ? 1 : 0.45);
        p.setZ(k, h);
      }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat(t));
      m.rotation.x = -Math.PI / 2;
      m.position.set((i - 0.5) * PW, 0, 0);
      m.receiveShadow = true;
      m.castShadow = true;
      g.add(m);
      return { c, t, m };
    });
    const S = (this.is = st.lite ? 90 : 150);
    this.ic = cv(Math.round((W + 0.6) * S), Math.round((H + 0.4) * S));
    this.it = tex(this.ic);
    this.ink = new T.Mesh(
      new T.PlaneGeometry(W + 0.6, H + 0.4),
      new T.MeshStandardMaterial({
        map: this.it,
        transparent: true,
        roughness: 0.6,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    this.ink.rotation.x = -Math.PI / 2;
    this.ink.position.y = 0.013;
    this.ink.receiveShadow = true;
    this.ink.renderOrder = 3;
    this.ink.visible = false;
    st.s.add(this.ink);
    this.strokes = [];
  }

  print(qs, no = 0, tot = qs.length, marks, qrUrl = null) {
    this.qs = qs;
    this.no = no;
    this.fi = undefined;
    this.L = qs.map((q) => layout(q));
    this.pages.forEach((p, i) => {
      const x = p.c.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.scale(this.px, this.px);
      drawPage(x, qs.slice(i * 5, i * 5 + 5), no + i * 5, tot, this.org, marks, COL.paper, no === 0 && i === 0 ? qrUrl : null);
      p.t.needsUpdate = true;
    });
    if (this.hm) this.hm.visible = false;
    this.st.touch();
  }

  focus(i) {
    if (this.fi === i) return;
    this.fi = i;
    if (!this.hc) {
      const S = (this.hs = this.st.lite ? 120 : 215);
      this.hc = cv(Math.round(W * S), Math.round(H * S));
      this.ht = tex(this.hc, { anisotropy: 16 });
      this.hm = new T.Mesh(
        new T.PlaneGeometry(W, H),
        new T.MeshStandardMaterial({ map: this.ht, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -1 }),
      );
      this.hm.rotation.x = -Math.PI / 2;
      this.hm.receiveShadow = true;
      this.st.s.add(this.hm);
    }
    this.hm.visible = i != null;
    if (i == null) return;
    const x = this.hc.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = COL.paper;
    x.fillRect(0, 0, this.hc.width, this.hc.height);
    x.scale(this.hs, this.hs);
    drawQ(x, this.qs[i], this.no + i + 1);
    this.ht.needsUpdate = true;
    const o = tilePos(i);
    this.hm.position.set(o.x + W / 2, 0.004, o.z + H / 2);
    this.st.touch();
  }

  clear(i) {
    this.i = i;
    this.strokes = [];
    const o = tilePos(i);
    this.o = o;
    this.ink.position.set(o.x + W / 2, 0.013, o.z + H / 2);
    this.ink.visible = true;
    this.paint();
  }

  pts(s) {
    const w = (k, a) => Math.sin(k * 2.1 + a * 7) * 0.018;
    if (s.k === 'circle') {
      const n = 30;
      const o = [];
      for (let i = 0; i <= n; i++) {
        const t = -2.2 + (i / n) * 6.75;
        o.push([s.x + s.r * Math.cos(t) * (s.e || 1) + w(i, s.x), s.y + s.r * Math.sin(t) * (1 + i * 0.002) + w(i, s.y)]);
      }
      return [o];
    }
    if (s.k === 'x') {
      const r = s.r || 0.42;
      return [
        [[s.x - r, s.y - r * 0.9], [s.x + r, s.y + r]],
        [[s.x + r * 0.95, s.y - r], [s.x - r, s.y + r * 0.9]],
      ];
    }
    if (s.k === 'tick') {
      const r = s.r || 0.5;
      return [[[s.x - r * 0.8, s.y - r * 0.1], [s.x - r * 0.25, s.y + r * 0.5], [s.x + r, s.y - r * 0.8]]];
    }
    if (s.k === 'line') return [s.p];
    if (s.k === 'arrow') {
      const [a, b] = [s.p.at(-2), s.p.at(-1)];
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const r = 0.2;
      return [
        s.p,
        [
          [b[0] - r * Math.cos(d - 0.5), b[1] - r * Math.sin(d - 0.5)],
          b,
          [b[0] - r * Math.cos(d + 0.5), b[1] - r * Math.sin(d + 0.5)],
        ],
      ];
    }
    if (s.k === 'dot') return [[[s.x - 0.03, s.y], [s.x + 0.03, s.y + 0.02]]];
    return [[[s.x, s.y], [s.x + (s.w || 0.5), s.y]]];
  }

  paint(partial) {
    const x = this.ic.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.ic.width, this.ic.height);
    x.scale(this.is, this.is);
    x.translate(0.3, 0.2);
    x.lineCap = x.lineJoin = 'round';
    for (const s of this.strokes) this.one(x, s, 1);
    let tip = null;
    if (partial) tip = this.one(x, partial.s, partial.t);
    this.it.needsUpdate = true;
    this.st.touch();
    return tip;
  }

  one(x, s, t) {
    x.strokeStyle = x.fillStyle = s.c || RED;
    if (s.k === 'text') {
      const z = s.z || 0.6;
      const w = tw(x, s.s, z, HAND);
      x.save();
      x.beginPath();
      x.rect(s.x - (s.a === 'center' ? w / 2 : 0) - 0.1, s.y - z * 1.1, (w + 0.2) * t, z * 1.6);
      x.clip();
      txt(x, s.s, s.x, s.y, z, { f: HAND, c: s.c || RED, a: s.a, w: 700 });
      x.restore();
      return [s.x - (s.a === 'center' ? w / 2 : 0) + w * t, s.y - z * 0.25 + Math.sin(t * 30) * z * 0.22];
    }
    if (s.k === 'fill') {
      x.globalAlpha = 0.16 * t;
      x.beginPath();
      s.p.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
      x.fill();
      x.globalAlpha = 1;
      return s.p[0];
    }
    const P = this.pts(s);
    let L = 0;
    const seg = [];
    for (const p of P) {
      for (let i = 1; i < p.length; i++) {
        const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        seg.push([p[i - 1], p[i], l, i === 1]);
        L += l;
      }
    }
    let r = L * t;
    let tip = P[0][0];
    x.lineWidth = s.w || (s.k === 'dot' ? 0.24 : 0.06);
    for (const [a, b, l] of seg) {
      if (r <= 0) break;
      const f = Math.min(1, r / l);
      const e = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      x.beginPath();
      x.moveTo(...a);
      x.lineTo(...e);
      x.stroke();
      tip = e;
      r -= l;
    }
    return tip;
  }

  dur(s) {
    return s.ms || { circle: 420, x: 360, tick: 300, dot: 140, line: 300, arrow: 420, fill: 200 }[s.k] || Math.min(900, 140 + (s.s?.length || 1) * 110);
  }

  penAt(t) {
    if (t) hold(this.st.pen, this.o.x + t[0], this.o.z + t[1], 0.02);
  }

  dispose() {
    this.st.s.remove(this.g);
    this.g.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) {
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    this.st.s.remove(this.ink);
    this.ink.geometry.dispose();
    this.it.dispose();
    this.ink.material.dispose();
    if (this.hm) {
      this.st.s.remove(this.hm);
      this.hm.geometry.dispose();
      this.ht?.dispose();
      this.hm.material.dispose();
    }
  }
}
