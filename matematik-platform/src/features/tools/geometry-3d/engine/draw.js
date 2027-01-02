// 2B düzlem çizimleri (sorular, şıklar ve baskı için ortak). Birim: cm, y aşağı doğru.
import * as G from './geo.js';
import { SOL, HOL } from './solids.js';

export const INK = '#1c1b1a';
export const RED = '#c8321f';
export const W = 17.4;
export const H = 4.75;
const LW = 0.036;

export const SERIF = 'Georgia, "Times New Roman", "Liberation Serif", serif';
export const SANS = '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
export const HAND = '"Baloo 2", Georgia, cursive';

export function txt(c, s, x, y, size, o = {}) {
  c.save();
  c.translate(x, y);
  c.scale(0.01, 0.01);
  c.font = `${o.w || 400} ${size * 100}px ${o.f || SANS}`;
  c.fillStyle = o.c || INK;
  c.textAlign = o.a || 'left';
  c.textBaseline = o.b || 'alphabetic';
  c.fillText(s, 0, 0);
  c.restore();
}

export const tw = (c, s, size, f = SANS, w = 400) => {
  c.save();
  c.font = `${w} ${size * 100}px ${f}`;
  const n = c.measureText(s).width / 100;
  c.restore();
  return n;
};

// Türkçe kelime tabanlı satır kırma (kelime ortasından bölmez)
export function wrap(c, s, size, w, first = 0) {
  const words = String(s).split(/\s+/).filter(Boolean);
  const out = [];
  let lineStr = '';
  let maxW = w - first;
  for (const word of words) {
    const test = lineStr ? `${lineStr} ${word}` : word;
    if (tw(c, test, size) > maxW && lineStr) {
      out.push(lineStr);
      lineStr = word;
      maxW = w;
    } else {
      lineStr = test;
    }
  }
  if (lineStr) out.push(lineStr);
  return out;
}

const path = (c, p, close = 1) => {
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  if (close) c.closePath();
};
const line = (c, ...p) => {
  c.beginPath();
  path(c, p, 0);
  c.stroke();
};
const pen = (c, w = LW, col = INK) => {
  c.lineWidth = w;
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineJoin = 'round';
  c.lineCap = 'round';
};

export function sym(c, s, rot = 0, lw = 0.034, col = INK, base) {
  c.save();
  c.rotate((rot * Math.PI) / 2);
  pen(c, lw, col);
  const st = () => {
    if (!base) return c.stroke();
    c.save();
    c.setTransform(base);
    c.lineWidth = LW;
    c.stroke();
    c.restore();
  };
  const ln = (ctx, ...p) => {
    ctx.beginPath();
    path(ctx, p, 0);
    st();
  };
  const f = (...p) => {
    c.beginPath();
    path(c, p);
    c.fill();
  };
  if (s === 'tri') f([-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]);
  if (s === 'dia') ln(c, [-0.5, 0.5], [0.5, -0.5]);
  if (s === 'dot') {
    c.beginPath();
    c.arc(-0.25, -0.25, 0.115, 0, 7);
    c.fill();
  }
  if (s === 'cir') {
    c.beginPath();
    c.arc(0, 0, 0.25, 0, 7);
    st();
  }
  if (s === 'plus') {
    ln(c, [0, -0.5], [0, 0.5]);
    ln(c, [-0.5, 0], [0.5, 0]);
  }
  if (s === 'bars') {
    ln(c, [-0.5, -0.16], [0.5, -0.16]);
    ln(c, [-0.5, 0.16], [0.5, 0.16]);
  }
  if (s === 'half') f([-0.5, -0.5], [0.5, -0.5], [0.5, 0], [-0.5, 0]);
  if (s === 'arrow') {
    ln(c, [0, 0.32], [0, -0.1]);
    f([0, -0.36], [0.17, -0.05], [-0.17, -0.05]);
  }
  if (s === 'tee') {
    ln(c, [-0.5, -0.12], [0.5, -0.12]);
    ln(c, [0, -0.12], [0, 0.5]);
  }
  if (s === 'sq') f([-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]);
  if (s === 'ell') ln(c, [-0.17, -0.5], [-0.17, 0.17], [0.5, 0.17]);
  if (s === '?') txt(c, '?', 0, 0.2, 0.6, { a: 'center', c: RED, w: 700 });
  c.restore();
}

export function tpat(c, s, pts, k, lw = 0.03, col = INK) {
  const m = [0, 1].map((i) => (pts[0][i] + pts[1][i] + pts[2][i]) / 3);
  const P = pts[k ?? 0];
  const A = pts[((k ?? 0) + 1) % 3];
  const B = pts[((k ?? 0) + 2) % 3];
  const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  pen(c, lw, col);
  if (s === 'cor') {
    c.beginPath();
    path(c, [P, L(P, A, 0.46), L(P, B, 0.46)]);
    c.fill();
  }
  if (s === 'hol') {
    const q = L(m, P, 0.38);
    const t = [P, A, B].map((p) => [q[0] + (p[0] - m[0]) * 0.26, q[1] + (p[1] - m[1]) * 0.26]);
    c.beginPath();
    path(c, t);
    c.stroke();
  }
  if (s === 'mid') line(c, P, L(A, B, 0.5));
  const e = Math.hypot(P[0] - A[0], P[1] - A[1]);
  if (s === 'dot') {
    const q = L(m, P, 0.5);
    c.beginPath();
    c.arc(q[0], q[1], e * 0.075, 0, 7);
    c.fill();
  }
  if (s === 'ctr') {
    c.beginPath();
    c.arc(m[0], m[1], e * 0.13, 0, 7);
    c.stroke();
  }
}

export const OBF = G.OB;
export const OBR = [0, 0.34];
const pj = (ob, u) => (x, y, z) => [u * (x - ob[0] * z), -u * (y - ob[1] * z)];

export function blocks(c, cells, u, o = {}) {
  const S = G.pset(cells);
  const P = pj(OBF, u);
  const L = [...cells].sort(
    (a, b) => a[0] * OBF[0] + a[1] * OBF[1] + a[2] - (b[0] * OBF[0] + b[1] * OBF[1] + b[2]),
  );
  const has = (p) => S.has(G.K(p));
  for (const p of L) {
    const [x, y, z] = p;
    for (const v of G.VIEW) {
      if (has(G.add(p, v.n))) continue;
      const o0 = [x + 0.5, y + 0.5, z + 0.5];
      const ct = G.add(o0, G.mul(v.n, 0.5));
      const cn = (a, b) => P(...G.add(ct, G.add(G.mul(v.r, a / 2), G.mul(v.u, b / 2))));
      c.beginPath();
      path(c, [cn(-1, -1), cn(1, -1), cn(1, 1), cn(-1, 1)]);
      c.fillStyle = o.grey?.has(G.K(p)) ? '#8f8d89' : '#fff';
      c.fill();
      pen(c, o.lw || LW);
      for (const [d, a, b] of [
        [v.r, [1, -1], [1, 1]],
        [G.neg(v.r), [-1, -1], [-1, 1]],
        [v.u, [-1, 1], [1, 1]],
        [G.neg(v.u), [-1, -1], [1, -1]],
      ]) {
        const q = G.add(p, d);
        if (o.seam === false && has(q) && !has(G.add(q, v.n))) continue;
        line(c, cn(...a), cn(...b));
      }
      if (o.lab?.has(G.K(p)) && v.n[2] === 1) {
        const m = P(...ct);
        txt(c, o.lab.get(G.K(p)), m[0], m[1] + u * 0.2, u * 0.6, { a: 'center', w: 600 });
      }
    }
  }
  if (o.lab) {
    for (const [k, l] of o.lab) {
      const p = k.split(',').map(Number);
      if (has(G.add(p, [0, 0, 1]))) {
        const v = !has(G.add(p, [0, 1, 0])) ? G.VIEW[1] : G.VIEW[2];
        const m = P(...G.add([p[0] + 0.5, p[1] + 0.5, p[2] + 0.5], G.mul(v.n, 0.5)));
        txt(c, l, m[0], m[1] + u * 0.13, u * 0.42, { a: 'center', w: 600 });
      }
    }
  }
}

const hull = (p) => {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const h = (q) => {
    const o = [];
    for (const x of q) {
      while (o.length > 1 && cr(o.at(-2), o.at(-1), x) <= 1e-9) o.pop();
      o.push(x);
    }
    o.pop();
    return o;
  };
  return [...h(s), ...h([...s].reverse())];
};

const dash = (c, on) => c.setLineDash(on ? [0.07, 0.06] : []);
const RG = (P, R, y, a = 0, b = 360, n = 72) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return P(R * Math.cos(t), y, R * Math.sin(t));
  });

export const isRound = (k) => ['cyl', 'cone', 'tube', 'funnel', 'bowl'].includes(k);

export function solid(c, k, u, o = {}) {
  const ob = isRound(k) ? OBR : OBF;
  const P = pj(ob, u);
  const S = SOL[k] || HOL[k];
  pen(c, o.lw || LW);
  if (isRound(k)) {
    const base = k === 'cone' ? [[1.1, 0]] : [[1, 0], [1, 2]];
    const pts = base.flatMap(([R, y]) => RG(P, R, y));
    if (k === 'cone') pts.push(P(0, 2.2, 0));
    c.beginPath();
    path(c, hull(pts));
    c.fillStyle = '#fff';
    c.fill();
    c.stroke();
    if (k !== 'cone') {
      c.beginPath();
      path(c, RG(P, 1, 2));
      c.stroke();
    }
    dash(c, 1);
    line(c, ...RG(P, base[0][0], 0, 180, 360));
    if (k === 'tube') {
      line(c, P(-0.55, 2, 0), P(-0.55, 0, 0));
      line(c, P(0.55, 2, 0), P(0.55, 0, 0));
      line(c, ...RG(P, 0.55, 0));
      dash(c);
      line(c, ...RG(P, 0.55, 2));
    }
    if (k === 'funnel') {
      line(c, P(-0.78, 2, 0), P(0, 0.6, 0), P(0.78, 2, 0));
      dash(c);
      line(c, ...RG(P, 0.78, 2));
    }
    if (k === 'bowl') {
      line(
        c,
        ...Array.from({ length: 41 }, (_, i) =>
          P(0.75 * Math.cos(Math.PI * (1 + i / 40)), 2 + 0.75 * Math.sin(Math.PI * (1 + i / 40)), 0),
        ),
      );
      dash(c);
      line(c, ...RG(P, 0.75, 2));
    }
    dash(c);
    return;
  }
  const F = S.out;
  const ed = new Map();
  const vd = [ob[0], ob[1], 1];
  const ctr = [0, 0.8, 0];
  for (const f of F) {
    let n = G.cross(G.sub(f[1], f[0]), G.sub(f[2], f[0]));
    if (G.dot(n, G.sub(f[0], ctr)) < 0) n = G.neg(n);
    const vis = G.dot(n, vd) > 1e-9;
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const key = [a, b].map((p) => p.map((v) => v.toFixed(3)).join()).sort().join('|');
      const e = ed.get(key) || { a, b, v: 0 };
      e.v |= vis;
      ed.set(key, e);
    });
  }
  c.beginPath();
  path(c, hull(F.flat().map((p) => P(...p))));
  c.fillStyle = '#fff';
  c.fill();
  for (const pass of [0, 1]) {
    for (const e of ed.values()) {
      if (!!e.v === !!pass) {
        dash(c, !pass);
        line(c, P(...e.a), P(...e.b));
      }
    }
  }
  dash(c);
  if (k === 'block') {
    dash(c, 1);
    line(c, ...RG(P, 0.6, 0));
    for (const t of [[-0.6 * Math.cos(0.38), 0.6 * Math.sin(0.38)], [0.6 * Math.cos(0.38), -0.6 * Math.sin(0.38)]]) {
      line(c, P(t[0], 2, t[1]), P(t[0], 0, t[1]));
    }
    dash(c);
    line(c, ...RG(P, 0.6, 2));
  }
}

export function shape(c, g, s, o = {}) {
  pen(c, o.lw || LW, o.c || INK);
  c.beginPath();
  for (const poly of g) {
    for (const r of poly) path(c, r.map((p) => [p[0] * s, -p[1] * s]));
  }
  c.fillStyle = o.fill || '#e4e2dc';
  c.fill('evenodd');
  c.stroke();
}

export const gbox = (g) => {
  const p = g.flat(2);
  const x = p.map((q) => q[0]);
  const y = p.map((q) => q[1]);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};

export function cubePic(c, o, u) {
  const P = pj(OBF, u);
  G.VIEW.forEach((v, k) => {
    const ct = G.add([0.5, 0.5, 0.5], G.mul(v.n, 0.5));
    const m = P(...ct);
    const r = P(...v.r);
    const up = P(...v.u);
    const base = c.getTransform();
    c.save();
    c.transform(r[0], r[1], -up[0], -up[1], m[0], m[1]);
    c.fillStyle = '#fff';
    c.fillRect(-0.5, -0.5, 1, 1);
    sym(c, o[k].s, o[k].rot, 0.03, INK, base);
    c.restore();
    const cn = (a, b) => P(...G.add(ct, G.add(G.mul(v.r, a / 2), G.mul(v.u, b / 2))));
    pen(c);
    c.beginPath();
    path(c, [cn(-1, -1), cn(1, -1), cn(1, 1), cn(-1, 1)]);
    c.stroke();
  });
}

export function netPic(c, net, u, o = {}) {
  net.cells.forEach(([x, y], i) => {
    c.save();
    c.translate((x + 0.5) * u, (y + 0.5) * u);
    c.scale(u, u);
    if (!o.clear) {
      c.fillStyle = o.fill?.(i) || '#fff';
      c.fillRect(-0.5, -0.5, 1, 1);
    }
    if (o.sym !== false) {
      if (i === o.q) {
        if (!o.noq) sym(c, '?');
      } else {
        sym(c, net.sym[i], net.rot[i], 0.036 / u);
      }
    }
    pen(c, LW / u);
    c.strokeRect(-0.5, -0.5, 1, 1);
    c.restore();
  });
}

export function viewPic(c, g, u, grid) {
  pen(c, LW * 1.35);
  const L = grid ? [] : G.vlines(g);
  if (grid) {
    g.forEach((r, y) =>
      r.forEach((v, x) => {
        if (v != null) c.strokeRect(x * u, y * u, u, u);
      }),
    );
  }
  for (const [a, b, d, e] of L) line(c, [a * u, b * u], [d * u, e * u]);
}

const hist = (h, HH = 3) => Array.from({ length: HH }, (_, r) => h.map((n) => (HH - r <= n ? 1 : null)));

function box3(cells, u) {
  const d = G.pdim(cells);
  return { w: u * (d[0] + OBF[0] * d[2]), h: u * (d[1] + OBF[1] * d[2]), org: [u * OBF[0] * d[2], u * d[1]] };
}

function solidBox(k, u) {
  const ob = isRound(k) ? OBR : OBF;
  const P = pj(ob, u);
  const p = (SOL[k] || HOL[k]).out.flat().map((v) => P(...v));
  const x = p.map((q) => q[0]);
  const y = p.map((q) => q[1]);
  return {
    w: Math.max(...x) - Math.min(...x),
    h: Math.max(...y) - Math.min(...y),
    org: [-Math.min(...x), -Math.min(...y)],
    ob,
  };
}

export function prismNetDraw(c, o, u) {
  const { shape: sh, variant } = o;
  pen(c, LW * 1.05);
  const rect = (x, y, w, h, fill = '#fff') => {
    c.fillStyle = fill;
    c.fillRect(x * u, y * u, w * u, h * u);
    c.strokeRect(x * u, y * u, w * u, h * u);
  };
  const tri = (pts, fill = '#fff') => {
    c.beginPath();
    path(c, pts.map(([x, y]) => [x * u, y * u]));
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  };
  if (sh === 'rect' || sh === 'sqprism') {
    const bw = sh === 'sqprism' ? 0.56 : 0.62;
    const sw = sh === 'sqprism' ? 0.56 : 0.42;
    const hh = 0.85;
    const cols = variant === 'missing' ? 3 : 4;
    let cx = 0;
    const xs = [];
    for (let i = 0; i < cols; i++) {
      const w = i % 2 === 0 ? bw : sw;
      xs.push([cx, w]);
      rect(cx, sw, w, hh, '#fff');
      cx += w;
    }
    const bh = variant === 'wrongBase' ? hh : sw;
    // Üst taban
    rect(xs[0][0], sw - bh, xs[0][1], bh, '#f4efe6');
    // Alt taban
    if (variant === 'sameSide') {
      rect(xs[2][0], sw - sw, xs[2][1], sw, '#f4efe6');
    } else if (variant !== 'missing' || cols === 3) {
      rect(xs[0][0], sw + hh, xs[0][1], sw, '#f4efe6');
    }
    return;
  }
  if (sh === 'triprism') {
    const s = 0.66;
    const th = s * 0.866;
    const hh = 0.95;
    const cols = variant === 'extraSide' ? 4 : 3;
    for (let i = 0; i < cols; i++) rect(i * s, th, s, hh, '#fff');
    // Üst üçgen
    tri([[s, th], [2 * s, th], [1.5 * s, 0]], '#f4efe6');
    // Alt üçgen
    if (variant === 'sameSide') {
      tri([[0, th], [s, th], [0.5 * s, 0]], '#f4efe6');
    } else if (variant !== 'missing') {
      tri([[s, th + hh], [2 * s, th + hh], [1.5 * s, th + hh + th]], '#f4efe6');
    }
    return;
  }
  // sqpyr
  const s = 0.72;
  const th = 0.78;
  if (variant === 'wrongBase') {
    const t0 = [[s, th], [2 * s, th], [1.5 * s, th + s * 0.866]];
    tri(t0, '#f4efe6');
    tri([[s, th], [2 * s, th], [1.5 * s, 0]], '#fff');
    tri([[s, th], [1.5 * s, th + s * 0.866], [0.35 * s, th + 0.7 * s]], '#fff');
    tri([[2 * s, th], [1.5 * s, th + s * 0.866], [2.65 * s, th + 0.7 * s]], '#fff');
    return;
  }
  rect(th, th, s, s, '#f4efe6');
  const tris = [
    [[th, th], [th + s, th], [th + s / 2, 0]],
    [[th + s, th], [th + s, th + s], [2 * th + s, th + s / 2]],
    [[th, th + s], [th + s, th + s], [th + s / 2, 2 * th + s]],
    [[th, th], [th, th + s], [0, th + s / 2]],
  ];
  const count = variant === 'missing' ? 3 : 4;
  for (let i = 0; i < count; i++) tri(tris[i], '#fff');
  if (variant === 'extraSide') {
    tri([[th + s, th], [th + s / 2, 0], [2 * th + s, 0.12]], '#fff');
  }
}

export function roundNetDraw(c, o, u) {
  pen(c, LW * 1.1);
  if (o.shape === 'cyl') {
    const rw = 1.65 * u;
    const rh = 0.9 * u;
    const rad = 0.34 * u;
    const ox = 0.1 * u;
    const oy = rad * 2 + 0.08 * u;
    c.fillStyle = '#fff';
    c.fillRect(ox, oy, rw, rh);
    c.strokeRect(ox, oy, rw, rh);
    const drawCir = (cx, cy) => {
      c.beginPath();
      c.arc(cx, cy, rad, 0, Math.PI * 2);
      c.fillStyle = '#f4efe6';
      c.fill();
      c.stroke();
    };
    drawCir(ox + rw * 0.3, oy - rad);
    if (o.pos === 'same') drawCir(ox + rw * 0.74, oy - rad);
    else drawCir(ox + rw * 0.68, oy + rh + rad);
    txt(c, `${o.w} cm`, ox + rw / 2, oy + rh / 2 + 0.08 * u, 0.28 * u, { a: 'center', w: 700, c: RED });
    txt(c, `${o.h}`, ox + rw + 0.1 * u, oy + rh / 2 + 0.08 * u, 0.24 * u, { w: 600 });
    return;
  }
  // Koni açınımı (daire dilimi + taban dairesi)
  const rad = 0.92 * u;
  const cx = 1.05 * u;
  const cy = 0.98 * u;
  const a0 = ((-90 - o.deg / 2) * Math.PI) / 180;
  const a1 = ((-90 + o.deg / 2) * Math.PI) / 180;
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, rad, a0, a1);
  c.closePath();
  c.fillStyle = '#fff';
  c.fill();
  c.stroke();
  const tr = 0.26 * u;
  c.beginPath();
  c.arc(cx, cy + tr + 0.12 * u, tr, 0, Math.PI * 2);
  c.fillStyle = '#f4efe6';
  c.fill();
  c.stroke();
  txt(c, `${o.deg}°`, cx, cy - 0.38 * u, 0.28 * u, { a: 'center', w: 700, c: RED });
  txt(c, `a=${o.a}`, cx + 0.56 * u, cy - 0.04 * u, 0.22 * u, { w: 600 });
}

export function figs(q, big = 1) {
  const F = [];
  const opt = (k, f) => F.push({ id: 'o' + k, k, label: 'ABCD'[k], ...f });
  const stem = (id, f) => F.push({ id, ...f });
  const T = q.type;
  if (T === 'fold' || T === 'turn') {
    const u = 0.82 * big;
    stem('net', netBox(q.net, u, {}));
    q.opts.forEach((o, k) => opt(k, cubeBox(o, 1.08 * big)));
  }
  if (T === 'patch') {
    stem('net', netBox(q.net, 0.82 * big, { q: q.miss }));
    stem('pic', { ...cubeBox(q.pic, 1.08 * big) });
    q.opts.forEach((o, k) => {
      const u = 1.08 * big;
      opt(k, {
        w: u,
        h: u,
        org: [u / 2, u / 2],
        u,
        draw: (c) => {
          c.save();
          c.scale(u, u);
          c.fillStyle = '#fff';
          c.fillRect(-0.5, -0.5, 1, 1);
          sym(c, o.s, o.rot, 0.036 / u);
          pen(c, LW / u);
          c.strokeRect(-0.5, -0.5, 1, 1);
          c.restore();
        },
      });
    });
  }
  if (T === 'tet') {
    q.opts.forEach((n, k) => {
      const u = 1.42 * big;
      opt(k, {
        w: n.w * u,
        h: n.h * u,
        org: [0, n.h * u],
        u,
        draw: (c) => {
          for (const t of n.tris) {
            const p = t.pts.map(([x, y]) => [x * u, -y * u]);
            c.beginPath();
            path(c, p);
            c.fillStyle = '#fff';
            c.fill();
            const f = n.face[t.f];
            tpat(c, f.s, p, f.p == null ? null : t.v.indexOf(f.p));
            pen(c);
            c.beginPath();
            path(c, p);
            c.stroke();
          }
        },
      });
    });
  }
  if (T === 'sect' || T === 'hol') {
    const u = 0.92 * big;
    stem('solid', { ...solidBox(q.sol, u), u, draw: (c) => solid(c, q.sol, u) });
    q.opts.forEach((o, k) => {
      const b = gbox(o.g);
      const w = b[2] - b[0];
      const h = b[3] - b[1];
      const s = Math.min(0.9, 2.15 / w, 2 / h) * big;
      opt(k, { w: w * s, h: h * s, org: [-b[0] * s, b[3] * s], u: s, draw: (c) => shape(c, o.g, s) });
    });
  }
  if (T === 'view') {
    const u = 0.6 * big;
    const b = box3(q.c, u);
    const pad = 0.98 * big;
    stem('solid', {
      w: b.w + pad,
      h: b.h + 0.52 * big,
      org: [b.org[0] + pad, b.org[1]],
      ob: OBF,
      u,
      draw: (c) => {
        blocks(c, q.c, u, { seam: false });
        const P = pj(OBF, u);
        const a = P(-0.15, 0.2, 4.15);
        const e = P(-0.15, 0.2, 3.1);
        pen(c, 0.035);
        const d = G.norm([e[0] - a[0], e[1] - a[1], 0]);
        line(c, a, e);
        c.beginPath();
        path(c, [
          e,
          [e[0] - d[0] * 0.2 - d[1] * 0.08, e[1] - d[1] * 0.2 + d[0] * 0.08],
          [e[0] - d[0] * 0.2 + d[1] * 0.08, e[1] - d[1] * 0.2 - d[0] * 0.08],
        ]);
        c.fill();
        txt(c, 'Ön', a[0] - 0.08, a[1] + 0.04, 0.26 * big, { a: 'right', w: 600 });
      },
    });
    q.opts.forEach((o, k) => {
      const v = 0.62 * big;
      opt(k, { w: o.g[0].length * v, h: o.g.length * v, org: [0, 0], u: v, draw: (c) => viewPic(c, o.g, v) });
    });
  }
  if (T === 'top') {
    const u = 0.66 * big;
    [
      ['main', q.F, 'Önden'],
      ['left', q.L, 'Soldan'],
    ].forEach(([id, h, l]) =>
      stem(id, { w: 3 * u, h: 3 * u, org: [0, 0], u, label: l, small: 1, draw: (c) => viewPic(c, hist(h), u, 1) }),
    );
    q.opts.forEach((o, k) =>
      opt(k, {
        w: 3 * u,
        h: 3 * u,
        org: [0, 0],
        u,
        draw: (c) => viewPic(c, o.o.map((r) => r.map((v) => (v ? 1 : null))), u, 1),
      }),
    );
  }
  if (T === 'pack') {
    const u = 0.5 * big;
    q.pic.forEach((p, i) =>
      stem('p' + i, { ...box3(p, u), u, ob: OBF, label: '①②③'[i], draw: (c) => blocks(c, p, u) }),
    );
    q.opts.forEach((o, k) => opt(k, { ...box3(o.c, u), u, ob: OBF, draw: (c) => blocks(c, o.c, u) }));
  }
  if (T === 'prism') {
    const u = 0.88 * big;
    const solidKey = q.kind === 'triprism' ? 'tri' : q.kind === 'sqpyr' ? 'pyr' : 'cube';
    stem('solid', {
      ...solidBox(solidKey, u),
      u,
      draw: (c) => {
        solid(c, solidKey, u);
        txt(c, `${q.a}×${q.b}×${q.h}`, 0, 0.35 * u, 0.24 * big, { a: 'center', w: 700, c: RED });
      },
    });
    q.opts.forEach((o, k) => {
      const pu = 0.84 * big;
      const w = (o.shape === 'sqpyr' ? 2.28 : o.shape === 'triprism' ? 2.65 : 2.3) * pu;
      const h = (o.shape === 'sqpyr' ? 2.28 : o.shape === 'triprism' ? 2.15 : 2.05) * pu;
      opt(k, { w, h, org: [0, 0], u: pu, draw: (c) => prismNetDraw(c, o, pu) });
    });
  }
  if (T === 'round') {
    const u = 0.9 * big;
    stem('solid', {
      ...solidBox(q.shape, u),
      u,
      draw: (c) => {
        solid(c, q.shape, u);
        const dim = q.shape === 'cyl' ? `r=${q.r}, h=${q.h}` : `r=${q.r}, a=${q.a}`;
        txt(c, dim, 0, 0.34 * u, 0.25 * big, { a: 'center', w: 700, c: RED });
      },
    });
    q.opts.forEach((o, k) => {
      const ru = 0.88 * big;
      opt(k, { w: 2.1 * ru, h: 2.42 * ru, org: [0, 0], u: ru, draw: (c) => roundNetDraw(c, o, ru) });
    });
  }
  if (T === 'paint') {
    const allCells = q.cells.map((x) => x.p);
    const u = 0.44 * big;
    const b = box3(allCells, u);
    stem('solid', {
      w: b.w,
      h: b.h + 0.36 * big,
      org: b.org,
      ob: OBF,
      u,
      draw: (c) => {
        blocks(c, allCells, u, { grey: new Set(q.cells.filter((x) => x.f === q.target).map((x) => G.K(x.p))) });
        txt(c, `${q.dims.join('×')}`, (b.w - b.org[0]) / 2, 0.32 * big, 0.26 * big, { a: 'center', w: 700, c: RED });
      },
    });
    q.opts.forEach((o, k) => {
      const s = 1.15 * big;
      opt(k, {
        w: s,
        h: s * 0.85,
        org: [s / 2, s * 0.48],
        u: s,
        draw: (c) => {
          pen(c, LW);
          c.fillStyle = '#fff';
          c.fillRect(-s * 0.45, -s * 0.38, s * 0.9, s * 0.72);
          c.strokeRect(-s * 0.45, -s * 0.38, s * 0.9, s * 0.72);
          txt(c, String(o.val), 0, 0.14 * big, 0.46 * big, { a: 'center', w: 700, c: INK });
        },
      });
    });
  }
  if (T === 'grey') {
    const u = 0.62 * big;
    stem('S', {
      ...box3(q.S, u),
      u,
      ob: OBF,
      draw: (c) => blocks(c, q.S, u, { grey: new Set([G.K(q.ga), G.K(q.gb)]) }),
    });
    stem('p0', {
      ...box3(q.pa, u),
      u,
      ob: OBF,
      label: '①',
      draw: (c) => blocks(c, q.pa, u, { grey: new Set([G.K(q.gpa)]) }),
    });
    stem('p1', {
      ...box3(q.pb, u),
      u,
      ob: OBF,
      label: '②',
      draw: (c) => blocks(c, q.pb, u, { lab: new Map(q.opts.map((p, k) => [G.K(p), 'ABCD'[k]])) }),
    });
  }
  return F;
}

export function netBox(net, u, o) {
  const w = Math.max(...net.cells.map((c) => c[0])) + 1;
  const h = Math.max(...net.cells.map((c) => c[1])) + 1;
  return { w: w * u, h: h * u, org: [0, 0], u, draw: (c) => netPic(c, net, u, o) };
}

function cubeBox(o, u) {
  return { w: u * (1 + OBF[0]), h: u * (1 + OBF[1]), org: [u * OBF[0], u], u, ob: OBF, draw: (c) => cubePic(c, o, u) };
}

const ZT = 1.5;
const ZB = 4.02;

export function layout(q) {
  const F = figs(q);
  const st = F.filter((f) => f.k === undefined);
  const op = F.filter((f) => f.k !== undefined);
  const put = (f, cx) => {
    f.x = cx - f.w / 2;
    f.y = (ZT + ZB) / 2 - f.h / 2;
    if (['pack', 'grey', 'fold', 'turn', 'patch', 'view', 'sect', 'hol', 'prism', 'round', 'paint'].includes(q.type) && f.ob) {
      f.y = ZB - f.h;
    }
    if (f.y + f.h > ZB) f.y = ZB - f.h;
    f.ox = f.x + f.org[0];
    f.oy = f.y + f.org[1];
  };
  const C = {
    fold: [[3], [7.8, 10.35, 12.9, 15.45]],
    turn: [[3], [7.8, 10.35, 12.9, 15.45]],
    patch: [[2.7, 6.6], [9.6, 11.6, 13.6, 15.6]],
    prism: [[2.6], [6.9, 9.8, 12.7, 15.6]],
    round: [[2.6], [6.9, 9.8, 12.7, 15.6]],
    paint: [[3.1], [7.9, 10.45, 13.0, 15.55]],
    tet: [[], [2.45, 6.7, 10.95, 15.2]],
    sect: [[2.7], [6.9, 9.8, 12.7, 15.6]],
    hol: [[2.7], [6.9, 9.8, 12.7, 15.6]],
    view: [[2.9], [7.6, 10.2, 12.8, 15.4]],
    top: [[1.95, 4.7], [8.2, 10.7, 13.2, 15.7]],
    pack: [[1.75, 4.05, 6.35], [9.2, 11.45, 13.7, 15.95]],
    grey: [[2.9, 8.4, 13.6], []],
  }[q.type];
  st.forEach((f, i) => put(f, C[0][i]));
  op.forEach((f, i) => put(f, C[1][i]));
  return F;
}

export function drawQ(c, q, n) {
  const L = layout(q);
  const fs = 0.35;
  const ind = 0.72;
  txt(c, `${n}.`, 0, 0.56, fs, { w: 700 });
  wrap(c, q.stem, fs, W - ind - 0.1)
    .slice(0, 2)
    .forEach((l, i) => txt(c, l, ind, 0.56 + i * 0.5, fs));
  for (const f of L) {
    c.save();
    c.translate(f.ox, f.oy);
    f.draw(c);
    c.restore();
    if (f.label) txt(c, f.label, f.x + f.w / 2, ZB + 0.48, f.small ? 0.29 : 0.36, { a: 'center', w: 600 });
  }
  return L;
}

export { hist, path, line, pen };
