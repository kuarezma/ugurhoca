// Adım adım 3B animasyon hareketleri ve el-ile-dene etkileşimleri.
import { T, io, out, back, hold, COL } from './stage.js';
import { tilePos } from './paper.js';
import * as G from './geo.js';
import { W, H, sym, tpat, netPic, pen, path, OBF } from './draw.js';
import {
  V3, Q4, M4, Pop, Net, Cut, popsOf, ghost, dot, frameGeo, redMat, qOf,
  cubePanels, cubeCen, blockGeo, bodyEdges, edgeGeo, quads, card, atlas,
} from './models.js';
import { SOL, HOL } from './solids.js';

const Q0 = [0, 0, 0, 1];
const clone = (v) => (Array.isArray(v) ? [...v] : v);
const EASE = { io, out, back, lin: (t) => t };
const mix = (a, b, t) => {
  if (!Array.isArray(b)) return typeof b === 'number' ? (a ?? 0) + (b - (a ?? 0)) * t : t < 0.5 ? a : b;
  if (b.length === 4) return new Q4(...a).slerp(new Q4(...b), t).toArray();
  return b.map((v, i) => a[i] + (v - a[i]) * t);
};
const TINT = ['#fffdf8', '#d9d5cb', '#a9a59b'];
const OPN = [[0.5 - OBF[0], -0.5 + OBF[1]], [0.5 - OBF[0] / 2, -1 + OBF[1] / 2], [1 - OBF[0] / 2, -0.5 + OBF[1] / 2]];
const VX = [1 - OBF[0], -1 + OBF[1]];

export const camOf = (o, x, y, w, el = 60, az = 0, h, yy = 0) => ({
  cx: o.x + x,
  cz: o.z + y,
  cw: w,
  ch: h || w * 0.5,
  el,
  az,
  cy: yy,
});

export class Act {
  constructor(st, paper, i, q) {
    this.st = st;
    this.pp = paper;
    this.i = i;
    this.q = q;
    const o = (this.o = tilePos(i));
    this.L = paper.L[i];
    this.F = Object.fromEntries(this.L.map((f) => [f.id, f]));
    this.m = popsOf(st, q, this.L, o);
    this.extra = [];
    this.P = {};
    this.base = { ...camOf(o, W / 2, H / 2 + 0.05, W + 1.2, 66, 0, H + 1.6) };
    for (const k in this.m) this.base['t_' + k] = 0;
    this['b_' + q.type]();
    this.P = { ...structuredClone(this.base) };
    this.n = -1;
    this.items = [];
    this.stk = [];
  }

  own(...a) {
    this.extra.push(...a);
    return a[0];
  }

  state(n) {
    const s = structuredClone(this.base);
    for (let j = 0; j <= n; j++) {
      for (const [, , to] of this.def(j).seq || []) Object.assign(s, structuredClone(to));
    }
    return s;
  }

  def(j) {
    this.defs ??= this.q.steps.map((s, idx) => this['s_' + this.q.type](s, idx));
    return this.defs[j];
  }

  go(n, instant) {
    this.n = n;
    const d = n >= 0 ? this.def(n) : { seq: [] };
    const prev = n > 0 ? this.state(n - 1) : structuredClone(this.base);
    this.t = 0;
    this.inkDone = [];
    for (let j = 0; j < n; j++) this.inkDone.push(...(this.def(j).ink || []));
    this.ink = [...(d.ink || [])];
    this.inkAt = d.inkAt ?? 650;
    this.items = [];
    if (instant) {
      this.P = this.state(n);
      this.inkDone.push(...this.ink);
      this.ink = [];
      this.dur = 0;
    } else {
      const lead = n < 0 ? 750 : 600;
      const at = {};
      for (const [t0, , to] of d.seq || []) {
        for (const k in to) at[k] = Math.min(at[k] ?? 1e9, t0);
      }
      for (const k in prev) {
        const dd = Math.min(lead, at[k] ?? lead);
        if (dd > 40 && JSON.stringify(prev[k]) !== JSON.stringify(this.P[k])) {
          this.items.push({ t0: 0, d: dd, k, to: prev[k], e: io });
        }
      }
      let end = lead;
      for (const [t0, dd, to, e] of d.seq || []) {
        for (const k in to) this.items.push({ t0, d: dd, k, to: to[k], e: EASE[e] || io });
        end = Math.max(end, t0 + dd);
      }
      let ti = this.inkAt;
      for (const s of this.ink) {
        if (s.at != null) ti = Math.max(ti, s.at);
        s.t0 = ti + 130;
        s.d = this.pp.dur(s);
        ti = s.t0 + s.d;
      }
      this.inkEnd = this.ink.length ? ti + 200 : 0;
      this.dur = Math.max(end, this.inkEnd);
    }
    this.items.sort((a, b) => a.t0 - b.t0);
    this.pp.clear(this.i);
    this.showInk();
    this.apply();
    return this.dur;
  }

  showInk(extra) {
    const cut = this.P.n_show > 0.5;
    this.pp.strokes = [...this.inkDone, ...(extra || [])].filter((s) => !(cut && s.net));
    this.cutWas = cut;
  }

  run(seq) {
    this.idle = false;
    this.t = 0;
    this.items = [];
    this.ink = [];
    this.inkEnd = 0;
    for (const [t0, d, to, e] of seq) {
      for (const k in to) this.items.push({ t0, d, k, to: to[k], e: EASE[e] || io });
    }
    this.items.sort((a, b) => a.t0 - b.t0);
    if (this.st.pen.busy) this.st.rest();
  }

  set(o) {
    Object.assign(this.P, o);
    this.items = this.items.filter((i) => !(i.k in o));
    this.apply();
  }

  step(dt) {
    if (this.idle) return false;
    this.t += dt;
    const t = this.t;
    let busy = false;
    for (const it of this.items) {
      if (t < it.t0) {
        busy = true;
        continue;
      }
      if (!it.on) {
        it.on = 1;
        this.fx?.(it.k, it.to);
        it.from = clone(this.P[it.k]) ?? clone(it.to);
      }
      const u = Math.min(1, (t - it.t0) / it.d);
      if (it.done) continue;
      this.P[it.k] = u >= 1 ? clone(it.to) : mix(it.from, it.to, it.e(u));
      if (u >= 1) it.done = 1;
      else busy = true;
    }
    if (this.ink.length) {
      const done = this.ink.filter((s) => t >= s.t0 + s.d);
      const cur = this.ink.find((s) => t >= s.t0 && t < s.t0 + s.d);
      const nx = this.ink.find((s) => t < s.t0);
      if (cur && !cur.on) {
        cur.on = 1;
        this.fx?.('ink', cur.d);
      }
      if (done.length !== this.nd || cur || (this.P.n_show > 0.5) !== this.cutWas) {
        this.showInk(done);
        const tip = this.pp.paint(cur ? { s: cur, t: (t - cur.t0) / cur.d } : null);
        if (tip) this.tip = tip;
        this.nd = done.length;
      }
      if (!cur && nx) {
        const a = this.tip;
        const b = this.start(nx);
        const u = Math.max(0, Math.min(1, 1 - (nx.t0 - t) / 130));
        if (a) {
          const h = Math.sin(u * Math.PI) * 0.35;
          this.hold(this.o.x + a[0] + (b[0] - a[0]) * u, this.o.z + a[1] + (b[1] - a[1]) * u, 0.02 + h);
        } else {
          const v = Math.max(0, Math.min(1, 1 - (nx.t0 - t) / 600));
          this.hold(this.o.x + b[0] + (1 - v) * 6, this.o.z + b[1] + (1 - v) * 4, 0.02 + (1 - v) * 5);
        }
      } else if (cur) {
        this.hold(this.o.x + this.tip[0], this.o.z + this.tip[1], 0.02);
      } else if (this.st.pen.busy) {
        const u = Math.min(1, (t - this.inkEnd + 200) / 420);
        if (u >= 1) {
          this.st.rest();
          this.tip = null;
        } else {
          this.hold(this.o.x + this.tip[0] + u * 7, this.o.z + this.tip[1] + u * 4, 0.02 + u * 6);
        }
      }
      if (t < this.inkEnd + 420) busy = true;
    } else if (this.cutWas !== (this.P.n_show > 0.5)) {
      this.showInk();
      this.pp.paint();
    }
    this.apply();
    if (!busy) {
      this.idle = true;
      if (this.st.pen.busy) this.st.rest();
      this.tip = null;
    }
    return true;
  }

  hold(x, z, y) {
    const v = this.st.view;
    hold(this.st.pen, x, z, y, 0.62, 0.75 - (v.az * Math.PI) / 180, Math.max(0.42, Math.min(1, v.w / 15)));
  }

  start(s) {
    const p = this.pp.pts(s)[0][0];
    return s.k === 'text' && s.a === 'center' ? [s.x - 0.1, s.y] : p;
  }

  play(n, instant) {
    this.idle = false;
    this.tip = null;
    this.nd = -1;
    return this.go(n, instant);
  }

  apply() {
    const P = this.P;
    const v = this.st.view;
    v.x = P.cx;
    v.z = P.cz;
    v.y = P.cy;
    v.w = P.cw;
    v.h = P.ch;
    v.el = P.el;
    v.az = P.az;
    for (const k in this.m) {
      const m = this.m[k];
      const t = P['t_' + k];
      if (!(m instanceof Cut)) {
        m.pose({
          t,
          p: P['p_' + k],
          q: P['q_' + k],
          s: P['s_' + k],
          sq: P['f_' + k],
          tint: P['c_' + k],
          show: P['v_' + k] === 0 ? false : undefined,
        });
      }
      m.gh.set(Math.min(1, t * 3));
    }
    this['a_' + this.q.type]?.(P);
    this.st.touch();
  }

  free() {
    for (const m of Object.values(this.m)) {
      m.free();
      m.gh.free();
    }
    for (const e of this.extra) {
      if (e.free) e.free();
      else {
        e.parent?.remove(e);
        e.geometry?.dispose();
        e.material?.dispose?.();
      }
    }
    this.pp.ink.visible = false;
    if (this.st.pen.busy) this.st.rest();
  }

  cam(x, y, w, el, az, h, yy) {
    return camOf(this.o, x, y, w, el, az, h, yy);
  }

  W3(x, y, h = 0) {
    return [this.o.x + x, h, this.o.z + y];
  }

  optMid(k) {
    const f = this.F['o' + k];
    return [f.x + f.w / 2, f.y + f.h / 2];
  }

  X(k, r = 0.55) {
    const [x, y] = this.optMid(k);
    return { k: 'x', x, y, r };
  }

  tick(k) {
    const f = this.F['o' + k];
    return { k: 'tick', x: f.x + f.w / 2 + 0.62, y: 4.3, r: 0.36, w: 0.075 };
  }

  box() {
    const m = new T.Mesh(frameGeo(), redMat());
    m.castShadow = false;
    m.visible = false;
    this.st.s.add(m);
    return this.own(m);
  }

  onFace(m, C, s, k, on) {
    m.visible = on > 0.02;
    if (!m.visible) return;
    const v = G.VIEW[k];
    const M = new M4().makeBasis(new V3(...v.r), new V3(...v.u), new V3(...v.n));
    m.matrixAutoUpdate = true;
    m.quaternion.setFromRotationMatrix(M);
    m.position.set(C[0] + v.n[0] * s * 0.505, C[1] + v.n[1] * s * 0.505, C[2] + v.n[2] * s * 0.505);
    m.scale.setScalar(s * (0.7 + 0.3 * on));
  }

  mkNet(net, f) {
    const w = Math.max(...net.cells.map((c) => c[0])) + 1;
    const h = Math.max(...net.cells.map((c) => c[1])) + 1;
    const n = this.own(
      new Net(this.st, cubePanels(net.cells), {
        u: f.u,
        ox: this.o.x + f.ox,
        oz: this.o.z + f.oy,
        w,
        h,
        ang: Math.PI / 2,
        cen: cubeCen(net.cells),
        paint: (x) => netPic(x, net, f.u, { fill: () => '#fffdf8' }),
      }),
    );
    this.hole(f, (x) => {
      x.beginPath();
      for (const [a, b] of net.cells) x.rect(a * f.u, b * f.u, f.u, f.u);
    });
    return n;
  }

  hole(f, shapeFn) {
    const gh = this.own(
      ghost(this.st, f, this.o, (x) => {
        shapeFn(x);
        x.save();
        x.clip();
        x.fillStyle = '#17423a';
        x.fillRect(-1, -1, 30, 30);
        x.strokeStyle = 'rgba(206,228,196,.42)';
        x.lineWidth = 0.03;
        const sx = (((this.o.x + f.x) % 1) + 1) % 1;
        const sy = (((this.o.z + f.y) % 1) + 1) % 1;
        for (let i = -1; i < 24; i++) {
          x.beginPath();
          x.moveTo(i - sx, -1);
          x.lineTo(i - sx, 20);
          x.moveTo(-1, i - sy);
          x.lineTo(28, i - sy);
          x.stroke();
        }
        x.shadowColor = 'rgba(0,0,0,.75)';
        x.shadowBlur = 16;
        x.shadowOffsetX = 7;
        x.shadowOffsetY = 5;
        x.lineWidth = 0.05;
        x.strokeStyle = '#0c2722';
        shapeFn(x);
        x.stroke();
        x.restore();
      }),
    );
    this.holes = (this.holes || []).concat(gh);
    return gh;
  }

  cellAt(net, i, u) {
    const s = net.sym[i];
    let [a, b] = s === 'cir' ? [0, 0] : s === 'ell' ? [0.2, -0.17] : [0.25, 0.25];
    for (let k = 0; k < (((net.rot[i] % 4) + 4) % 4); k++) [a, b] = [-b, a];
    return [(net.cells[i][0] + 0.5 + a) * u, (net.cells[i][1] + 0.5 + b) * u];
  }

  vtx(cells, ids) {
    const F = G.fold(cells);
    const p = ids.reduce((s, i) => G.add(s, F.f[i].n), [0, 0, 0]);
    return ids.map((i) => {
      const g = F.f[i];
      return [cells[i][0] + 0.5 + G.dot(g.r, p) * 0.5, cells[i][1] + 0.5 - G.dot(g.u, p) * 0.5];
    });
  }

  inkNet(marks) {
    const f = this.F.net;
    return (x) => {
      x.save();
      x.translate(-f.ox, -f.oy);
      for (const s of marks) if (s.net) this.pp.one(x, s, 1);
      x.restore();
    };
  }

  // Küp açınımı & döndürme
  b_fold() {
    const f = this.F.net;
    this.net = this.mkNet(this.q.net, f);
    Object.assign(this.base, { n_show: 0, n_f: 0, n_c: this.net.flatC, n_q: Q0, n_s: 1, hl: 0, d: 0, ho: 0, hk: 0 });
    this.fr = [this.box(), this.box(), this.box(), this.box()];
    this.ds = [0, 1].map(() => this.own(dot(this.st, 0.075)));
    this.J = this.q.opts.map((o) => G.judge(this.q.cube, o));
  }
  get b_turn() {
    return this.b_fold;
  }
  get s_turn() {
    return this.s_fold;
  }
  get a_turn() {
    return this.a_fold;
  }

  beside(k) {
    const c = this.m['o' + k].ctr;
    return [c.x + (k < 3 ? 2.12 : -2.12), c.y, c.z];
  }

  foldSeq(k, first, merge) {
    const J = this.J[k];
    const c = this.m['o' + k].ctr.toArray();
    const b = this.beside(k);
    const sc = this.F['o' + k].u / this.F.net.u;
    const ox = (c[0] + b[0]) / 2 - this.o.x;
    const oy = c[2] - this.o.z;
    const L = this.net.flatC;
    const q = qOf(J.R);
    const S = [];
    const T0 = first ? 1500 : 0;
    if (first) {
      S.push(
        [0, 700, this.cam(L[0] - this.o.x + 0.6, L[2] - this.o.z, 7.2, 44, 14, 3.8, 0.5)],
        [250, 60, { n_show: 1 }, 'lin'],
        [300, 600, { n_c: [L[0], 1.5, L[2]] }],
        [850, 1000, { n_f: 1 }],
      );
    }
    S.push(
      [T0 + 350, 1000, this.cam(ox, oy, 6.6, 27, 25, 3.2, 0.62)],
      [T0 + 350, 900, { n_c: [b[0], 2.2, b[2] - 0.3], n_q: q, n_s: sc }],
      [T0 + 1250, 420, { n_c: b }, 'out'],
      [T0 + 500, 700, { ['t_o' + k]: 1 }],
      [T0, 300, { hl: 0, d: 0 }],
    );
    if (merge) {
      S.push(
        [T0 + 2100, 650, { n_c: [c[0], c[1] + 1.5, c[2]] }],
        [T0 + 2750, 380, { n_c: c, ['v_o' + k]: 0 }, 'out'],
      );
    } else {
      S.push([T0 + 1750, 350, { hl: 1, d: 1, hk: k, ho: k }, 'back']);
    }
    return S;
  }

  s_fold(s, j) {
    const q = this.q;
    const u = this.F.net.u;
    const n = this.F.net;
    const op = G.opposite(q.net.cells);
    if (s.id === 'opp') {
      return {
        seq: [[0, 900, this.cam(n.x + n.w / 2, n.y + n.h / 2, Math.max(5.4, n.w + 2.6), 72, 0, 3.6)]],
        ink: op.flatMap(([a, b], i) =>
          [a, b].map((c) => {
            const p = this.cellAt(q.net, c, u);
            return { k: 'text', net: 1, s: String(i + 1), x: n.ox + p[0], y: n.oy + p[1] + 0.13, z: 0.46, a: 'center', ms: 240 };
          }),
        ),
      };
    }
    if (s.id === 'kill') {
      const ink = [];
      for (const k of s.ks) {
        const f = this.F['o' + k];
        const J = this.J[k];
        const cid = q.net.sym.indexOf(q.opts[k][J.pair[0]].s);
        const num = op.findIndex((p) => p.includes(cid)) + 1;
        for (const p of J.pair) {
          ink.push({ k: 'text', s: String(num), x: f.ox + OPN[p][0] * f.u + 0.02, y: f.oy + OPN[p][1] * f.u + 0.17, z: 0.56, a: 'center', ms: 240 });
        }
        ink.push(this.X(k, 0.62));
      }
      return { seq: [[0, 900, this.cam(11.6, 3, 10.6, 68, 0, 4.4)]], ink };
    }
    const R = q.steps.map((x, i) => (x.id === 'opt' || x.id === 'fit' ? i : -1)).filter((i) => i >= 0);
    const first = R[0] === j;
    const pv = q.steps[j - 1];
    const ink = [];
    const lie = pv?.id === 'opt';
    const seq = this.foldSeq(s.k, first, s.id === 'fit');
    if (lie) {
      seq.push([0, 420, { ['t_o' + pv.k]: 0 }]);
      ink.push({ ...this.X(pv.k, 0.62), at: 480 });
    }
    const ids = q.opts[s.k].map((o) => q.net.sym.indexOf(o.s));
    if (first && ids.every((i) => i >= 0)) {
      for (const p of this.vtx(q.net.cells, ids)) {
        ink.push({ k: 'dot', net: 1, x: n.ox + p[0] * u, y: n.oy + p[1] * u, at: 0, ms: 90 });
      }
    }
    if (first) {
      for (const it of seq) it[0] += 900;
      seq.push([0, 800, this.cam(n.x + n.w / 2 + 0.3, n.y + n.h / 2, 6.4, 66, 0, 3.6)]);
    }
    if (s.id === 'fit') ink.push({ ...this.tick(s.k), at: (first ? 900 : 0) + (first ? 1500 : 0) + 2700 });
    return { seq, ink, inkAt: first ? 500 : 350 };
  }

  a_fold(P) {
    this.net.pose({ f: P.n_f, c: P.n_c, q: P.n_q, s: P.n_s, show: P.n_show > 0.5 });
    this.holes[0].set(P.n_show > 0.5 ? 1 : 0);
    if (P.n_show > 0.5 && !this.mk) {
      this.mk = 1;
      this.net.paint(this.inkNet([...this.inkDone, ...this.ink].filter((s) => s.k === 'text')));
    }
    if (P.n_show < 0.5) this.mk = 0;
    const k = Math.round(P.hk);
    const J = this.J[k];
    const s = this.F['o' + k].u;
    const c = this.m['o' + k].ctr.toArray();
    const b = this.beside(k);
    this.fr.forEach((f, i) => {
      const bad = J.bad[i % 2];
      this.onFace(f, i < 2 ? c : b, s, bad ?? 0, bad == null ? 0 : P.hl);
    });
    this.ds.forEach((d, i) => {
      const C = i ? b : c;
      d.visible = P.d > 0.1;
      d.position.set(C[0] + s / 2, C[1] + s / 2, C[2] + s / 2);
      d.scale.setScalar(Math.max(0.01, P.d));
    });
  }

  // Eksik yüz tamamlama
  b_patch() {
    const q = this.q;
    const f = this.F.net;
    this.full = { ...q.net };
    this.net = this.mkNet(q.net, f);
    Object.assign(this.base, { n_show: 0, n_f: 0, n_c: this.net.flatC, n_q: Q0, n_s: 1, d: 0, sq: 0 });
    const a = this.F['o' + q.ans];
    this.sq = this.own(
      new Net(this.st, [{ p: [[0, 0], [1, 0], [1, 1], [0, 1]] }], {
        u: a.u,
        ox: 0,
        oz: 0,
        w: 1,
        h: 1,
        ang: 0,
        cen: [0.5, 0, 0.5],
        paint: (x) => {
          x.save();
          x.scale(a.u, a.u);
          x.translate(0.5, 0.5);
          sym(x, q.opts[q.ans].s, q.opts[q.ans].rot, 0.03);
          pen(x, 0.028);
          x.strokeRect(-0.5, -0.5, 1, 1);
          x.restore();
        },
      }),
    );
    this.ds = [this.own(dot(this.st, 0.075)), this.own(dot(this.st, 0.075))];
  }

  s_patch(s) {
    const q = this.q;
    const n = this.F.net;
    const p = this.F.pic;
    const u = n.u;
    const three = q.pic.map((f) => f.i);
    const V = this.vtx(q.net.cells, three);
    if (s.id === 'dot') {
      return {
        seq: [[0, 900, this.cam(p.x + p.w / 2 - 0.4, p.y + p.h / 2, 6, 66, 0, 3.4)]],
        ink: [
          { k: 'dot', x: p.ox + VX[0] * p.u, y: p.oy + VX[1] * p.u, ms: 260 },
          { k: 'circle', x: p.ox + VX[0] * p.u, y: p.oy + VX[1] * p.u, r: 0.27 },
        ],
      };
    }
    if (s.id === 'back') {
      return {
        seq: [[0, 900, this.cam(n.x + n.w / 2 + 0.3, n.y + n.h / 2, Math.max(5.4, n.w + 2.4), 70, 0, 3.6)]],
        ink: three
          .map((i, k) => ({ i, k }))
          .sort((a, b) => (a.i === q.miss) - (b.i === q.miss))
          .flatMap(({ i, k }) => [
            { k: 'dot', net: 1, x: n.ox + V[k][0] * u, y: n.oy + V[k][1] * u, ms: 200 },
            ...(i === q.miss ? [{ k: 'circle', net: 1, x: n.ox + V[k][0] * u, y: n.oy + V[k][1] * u, r: 0.27 }] : []),
          ]),
      };
    }
    const c = this.m.pic.ctr.toArray();
    const b = [c[0] + 2.15, c[1], c[2]];
    const L = this.net.flatC;
    const sc = p.u / u;
    if (s.id === 'fold') {
      return {
        seq: [
          [0, 800, this.cam(9, 3, 15.5, 60, 0, 5)],
          [500, 1100, { sq: 1 }],
          [1600, 40, { n_show: 1 }, 'lin'],
          [1500, 800, this.cam(n.x + n.w / 2 + 0.6, n.y + n.h / 2, 7.2, 42, 14, 3.8, 0.5)],
          [1750, 600, { n_c: [L[0], 1.5, L[2]] }],
          [2300, 1000, { n_f: 1 }],
          [3400, 900, { n_c: [b[0], 2.2, b[2] - 0.3], n_q: qOf(q.R), n_s: sc }],
          [3400, 1000, this.cam((c[0] + b[0]) / 2 - this.o.x, c[2] - this.o.z, 6.6, 27, 25, 3.2, 0.62)],
          [3500, 700, { t_pic: 1 }],
          [4300, 420, { n_c: b }, 'out'],
          [4700, 300, { d: 1 }, 'back'],
        ],
      };
    }
    return {
      seq: [
        [0, 300, { d: 0 }],
        [200, 650, { n_c: [c[0], c[1] + 1.5, c[2]] }],
        [850, 380, { n_c: c, v_pic: 0 }, 'out'],
        [1500, 900, this.cam((p.x + this.optMid(q.ans)[0]) / 2 + 0.6, 3, Math.max(9, this.optMid(q.ans)[0] - p.x + 4), 58, 0, 4)],
      ],
      ink: [{ k: 'circle', x: this.optMid(q.ans)[0], y: this.optMid(q.ans)[1], r: 0.82, at: 2300 }, this.tick(q.ans)],
    };
  }

  a_patch(P) {
    const q = this.q;
    const f = this.F.net;
    const has = P.n_show > 0.5;
    if (has && !this.mk) {
      this.mk = 1;
      const net = { ...q.net, rot: [...q.net.rot] };
      net.rot[q.miss] = q.opts[q.ans].rot;
      this.net.paintFn = (x) => netPic(x, net, f.u, { fill: () => '#fffdf8' });
      this.net.paint();
    }
    if (!has) this.mk = 0;
    this.net.pose({ f: P.n_f, c: P.n_c, q: P.n_q, s: P.n_s, show: has });
    this.holes[0].set(has ? 1 : 0);
    const a = this.F['o' + q.ans];
    const A = this.W3(...this.optMid(q.ans));
    const c = q.net.cells[q.miss];
    const B = this.W3(f.ox + (c[0] + 0.5) * f.u, f.oy + (c[1] + 0.5) * f.u);
    const t = P.sq;
    this.sq.pose({
      c: [A[0] + (B[0] - A[0]) * t, 0.03 + Math.sin(t * Math.PI) * 2.2, A[2] + (B[2] - A[2]) * t],
      s: 1 + (f.u / a.u - 1) * t,
      show: t > 0.002 && !has,
    });
    const pc = this.m.pic.ctr.toArray();
    this.ds.forEach((d, i) => {
      const s = this.F.pic.u;
      d.visible = P.d > 0.1;
      d.position.set(pc[0] + (i ? 2.15 : 0) + s / 2, pc[1] + s / 2, pc[2] + s / 2);
      d.scale.setScalar(Math.max(0.01, P.d));
    });
  }

  // Düzgün dörtyüzlü
  tetN(n, f) {
    const h = Math.sqrt(2 / 3);
    const B = n.tris[0].pts;
    const cx = (B[0][0] + B[1][0] + B[2][0]) / 3;
    const cy = (B[0][1] + B[1][1] + B[2][1]) / 3;
    const z = (p) => [p[0], n.h - p[1]];
    const N = this.own(
      new Net(
        this.st,
        n.tris.map((t) => ({ p: t.pts.map(z), par: t.par ?? -1, e: t.edge?.map(z) })),
        {
          u: f.u,
          ox: this.o.x + f.x,
          oz: this.o.z + f.y,
          w: n.w,
          h: n.h,
          ang: Math.PI - Math.acos(1 / 3),
          cen: [cx, -h / 4, n.h - cy],
          paint: (x) => {
            for (const t of n.tris) {
              const p = t.pts.map(z).map((a) => [a[0] * f.u, a[1] * f.u]);
              const c = n.face[t.f];
              tpat(x, c.s, p, c.p == null ? null : t.v.indexOf(c.p));
              pen(x);
              x.beginPath();
              path(x, p);
              x.stroke();
            }
          },
        },
      ),
    );
    this.hole(f, (x) => {
      x.beginPath();
      for (const t of n.tris) {
        const p = t.pts.map(z).map((a) => [a[0] * f.u, a[1] * f.u]);
        path(x, p);
      }
    });
    return N;
  }

  b_tet() {
    const q = this.q;
    const h = Math.sqrt(2 / 3);
    this.N = q.opts.map((n, k) => {
      const f = this.F['o' + k];
      const N = this.tetN(n, f);
      const z = (p) => [p[0], n.h - p[1]];
      const M = N.mats(1);
      const pos = [];
      n.tris.forEach((t, i) =>
        t.v.forEach((v, a) => {
          const p = z(t.pts[a]);
          pos[v] = new V3(p[0], 0, p[1]).applyMatrix4(M[i]).sub(N.cen);
        }),
      );
      N.pos = pos;
      Object.assign(this.base, { ['nc' + k]: N.flatC, ['nq' + k]: Q0 });
      return N;
    });
    Object.assign(this.base, { n_show: 0, n_f: 0, hl: 0, m_f: 1, sw: 0 });
    const g = G.TROT.find((x) => x[3] === q.keep);
    const std = G.tetNet('tri', g, 0);
    const U = this.F.o0.u;
    const z = (p) => [p[0], std.h - p[1]];
    const B = std[0].pts;
    const cx = (B[0][0] + B[1][0] + B[2][0]) / 3;
    const cy = (B[0][1] + B[1][1] + B[2][1]) / 3;
    const bas = (pos) => {
      const y = pos[q.keep].clone().normalize();
      const v = [0, 1, 2, 3].find((idx) => idx !== q.keep);
      const x = pos[v].clone();
      x.addScaledVector(y, -x.dot(y)).normalize();
      return new M4().makeBasis(new V3().crossVectors(y, x), y, x);
    };
    this.N2 = q.opts.map((n, k) => {
      const f = this.F['o' + k];
      const N = this.own(
        new Net(
          this.st,
          std.map((t) => ({ p: t.pts.map(z), par: t.par ?? -1, e: t.edge?.map(z) })),
          {
            u: f.u,
            ox: 0,
            oz: 0,
            w: std.w,
            h: std.h,
            ang: Math.PI - Math.acos(1 / 3),
            cen: [cx, -h / 4, std.h - cy],
            paint: (x) => {
              for (const t of std) {
                const p = t.pts.map(z).map((a) => [a[0] * f.u, a[1] * f.u]);
                const c = n.face[t.f];
                tpat(x, c.s, p, c.p == null ? null : t.v.indexOf(c.p));
                pen(x);
                x.beginPath();
                path(x, p);
                x.stroke();
              }
            },
          },
        ),
      );
      const M = N.mats(1);
      const pos = [];
      std.forEach((t, i) =>
        t.v.forEach((v, a) => {
          const p = z(t.pts[a]);
          pos[v] = new V3(p[0], 0, p[1]).applyMatrix4(M[i]).sub(N.cen);
        }),
      );
      this.N[k].q = new Q4().setFromRotationMatrix(bas(pos).multiply(bas(this.N[k].pos).invert())).toArray();
      return N;
    });
    this.std = std;
    this.stdz = (t) => t.pts.map(z);
    this.stdC = [cx, std.h - cy];
    this.tf = this.own(new T.Mesh(new T.BufferGeometry(), redMat()));
    const p = [];
    for (const t of std) {
      if (q.df.includes(t.f)) {
        const v = t.pts.map(z);
        const c = [0, 1].map((i) => (v[0][i] + v[1][i] + v[2][i]) / 3);
        const inn = v.map((a) => [c[0] + (a[0] - c[0]) * 0.86, c[1] + (a[1] - c[1]) * 0.86]);
        for (let k = 0; k < 3; k++) {
          const j = (k + 1) % 3;
          for (const a of [v[k], v[j], inn[j], v[k], inn[j], inn[k]]) {
            p.push((a[0] - cx) * U, 0.012, (a[1] - this.stdC[1]) * U);
          }
        }
      }
    }
    this.tf.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    this.tf.geometry.computeVertexNormals();
    this.tf.frustumCulled = false;
    this.tf.visible = false;
    this.st.s.add(this.tf);
  }

  s_tet(s) {
    const q = this.q;
    const all = (f, t0, d, e) => q.opts.map((_, k) => [t0 + k * 110, d, f(k), e]);
    if (s.id === 'corner') {
      return {
        seq: [[0, 900, this.cam(W / 2, 2.9, W + 0.4, 72, 0, 5)]],
        ink: q.opts.flatMap((n, k) => {
          const f = this.F['o' + k];
          const P = (p) => [f.x + p[0] * f.u, f.y + (n.h - p[1]) * f.u];
          if (n.shape === 'tri') {
            return n.tris.slice(1).map((t) => {
              const b = n.tris[0].pts;
              const tip = t.pts.find((p) => !b.some((a) => Math.hypot(a[0] - p[0], a[1] - p[1]) < 0.01));
              const [x, y] = P(tip);
              return { k: 'dot', net: 1, x, y, ms: 110 };
            });
          }
          const e = [];
          for (const t of n.tris) {
            for (let i = 0; i < 3; i++) {
              const a = t.pts[i];
              const b = t.pts[(i + 1) % 3];
              const sh = n.tris.filter((z) =>
                [a, b].every((p) => z.pts.some((r) => Math.hypot(r[0] - p[0], r[1] - p[1]) < 0.01)),
              ).length;
              if (sh === 1 && Math.abs(a[1] - b[1]) > 0.3) e.push([P(a), P(b)]);
            }
          }
          return e.map((p) => ({ k: 'line', net: 1, p, w: 0.09, ms: 260 }));
        }),
      };
    }
    if (s.id === 'fold') {
      return {
        seq: [
          [0, 900, this.cam(W / 2, 2.6, W, 44, 0, 6, 0.7)],
          [500, 40, { n_show: 1 }, 'lin'],
          ...all((k) => ({ ['nc' + k]: G.add(this.N[k].flatC, [0, 1.9, 0]) }), 550, 700),
          [1300, 1300, { n_f: 1 }],
        ],
      };
    }
    const fl = (k) => this.W3(this.optMid(k)[0], 2.95 + (this.stdC[1] - this.std.h / 2) * this.F.o0.u, 0.5);
    if (s.id === 'align') {
      return {
        seq: [
          [0, 1000, this.cam(W / 2, 2.75, W - 0.2, 56, 0, 6, 0.6)],
          ...all((k) => ({ ['nc' + k]: G.add(fl(k), [0, 1.1, 0]), ['nq' + k]: this.N[k].q }), 200, 1000),
          [1560, 30, { sw: 1 }, 'lin'],
          [1650, 1100, { m_f: 0 }],
          ...all((k) => ({ ['nc' + k]: fl(k) }), 2300, 600),
        ],
      };
    }
    const f = this.F['o' + s.k];
    return {
      seq: [
        [0, 1000, this.cam(W / 2, 2.9, W - 0.2, 64, 0, 6, 0.4)],
        [500, 400, { hl: 1 }, 'back'],
        [300, 600, { ['nc' + s.k]: G.add(fl(s.k), [0, 0.7, 0]) }],
      ],
      ink: [
        { k: 'circle', x: f.x + f.w / 2, y: 4.4, r: 0.34, at: 1200 },
        { k: 'tick', x: f.x + f.w / 2 + 0.95, y: 4.32, r: 0.36, w: 0.075 },
      ],
    };
  }

  a_tet(P) {
    const on = P.n_show > 0.5;
    const sw = P.sw > 0.5;
    this.N.forEach((N, k) => {
      N.pose({ f: P.n_f, c: P['nc' + k], q: P['nq' + k], show: on && !sw });
      this.N2[k].pose({ f: P.m_f, c: P['nc' + k], show: on && sw });
      this.holes[k].set(on ? 1 : 0);
    });
    if (on && !this.mk) {
      this.mk = 1;
      this.N.forEach((N, k) => {
        const f = this.F['o' + k];
        N.paint((x) => {
          x.save();
          x.translate(-f.x, -f.y);
          for (const s of [...this.inkDone, ...this.ink]) if (s.net) this.pp.one(x, s, 1);
          x.restore();
        });
      });
    }
    if (!on) this.mk = 0;
    this.tf.visible = P.hl > 0.05 && sw;
    if (this.tf.visible) {
      const c = P['nc' + this.q.ans];
      this.tf.position.set(c[0], c[1] + (Math.sqrt(2 / 3) / 4) * this.F.o0.u + 0.004, c[2]);
      this.tf.scale.setScalar(0.96 + 0.04 * P.hl);
    }
  }

  // Düzlem kesitleri
  b_sect() {
    this.SS = (this.q.D === 'hol' ? HOL : SOL)[this.q.sol];
    this.up = this.F.solid;
    Object.assign(this.base, { pn: [0, 1, 0], pd: 1, cut: 0, gap: 0, plane: 0, fly: 0, fk: 0, sz: 1, rq: Q0, sp: [0, 0, 0] });
    for (let k = 0; k < 4; k++) this.base['lk' + k] = 0;
  }
  get b_hol() {
    return this.b_sect;
  }
  get s_hol() {
    return this.s_sect;
  }
  get a_hol() {
    return this.a_sect;
  }

  azOf(pl) {
    const n = G.basis(pl.n).n;
    return n[1] > 0.95 ? 24 : n[0] < -0.1 ? -30 : n[0] > 0.9 ? 46 : 34;
  }

  s_sect(s, j) {
    const q = this.q;
    const f = this.F.solid;
    const mx = f.x + f.w / 2;
    const my = f.y + f.h / 2 + 0.2;
    if (s.id === 'rule') {
      return {
        seq: [
          [0, 1000, this.cam(mx + 0.5, my, 6.4, 28, 20, 3.9, 1)],
          [200, 900, { t_solid: 1 }],
          [900, 900, { sp: [0.1, 0.55, 0], sz: 1.12 }],
        ],
      };
    }
    const first = q.steps.findIndex((x) => x.id === 'cut') === j;
    if (s.id === 'cut') {
      const o = q.opts[s.k];
      const pl = o.pl;
      const az = this.azOf(pl);
      const L = G.len(pl.n);
      const [ox] = this.optMid(s.k);
      const pn = G.mul(pl.n, 1 / L);
      const w = Math.max(8.6, ox - mx + 4.4);
      return {
        seq: [
          [0, 900, this.cam(mx + 1.5, my, 8, 30, az, 4, 1)],
          [0, 450, { gap: 0, fly: 0 }],
          [450, 30, { cut: 0, fk: s.k }, 'lin'],
          [450, 600, { plane: 1 }],
          [460, first ? 30 : 650, { pn, pd: pl.d / L }, first ? 'lin' : 'io'],
          [1200, 30, { cut: 1 }, 'lin'],
          [1350, 900, { gap: 2.5 }],
          [1900, 400, { plane: 0 }],
          [2500, 1000, { fly: 1 }],
          [2500, 900, this.cam((mx + ox) / 2 + 0.5, 3, w, 46, az * 0.35, 4.6, 0.4)],
        ],
        ink: [{ k: 'text', s: 'Olur', x: ox + 0.68, y: 4.52, z: 0.42, at: 3500 }],
      };
    }
    const [x, y] = this.optMid(s.k);
    const C = this.SS.can.filter((c) => !q.opts.includes(c)).map((c) => c.pl);
    const sw = [];
    let t = 900;
    for (const pl of [...C, ...q.opts.filter((o) => o.pl).map((o) => o.pl)].slice(0, 4)) {
      const L = G.len(pl.n);
      sw.push([t, 420, { pn: G.mul(pl.n, 1 / L), pd: pl.d / L }]);
      t += 520;
    }
    return {
      seq: [
        [0, 450, { gap: 0, fly: 0 }],
        [450, 30, { cut: 1 }, 'lin'],
        [300, 900, this.cam((mx + x) / 2 + 0.4, 3, Math.max(9, x - mx + 4.6), 44, 14, 4.6, 0.5)],
        [500, 300, { plane: 1, gap: 0.32 }],
        ...sw,
        [t, 400, { plane: 0, gap: 0 }],
        [t + 400, 30, { cut: 0 }, 'lin'],
      ],
      ink: [
        { k: 'circle', x, y, r: Math.max(this.F['o' + s.k].w, this.F['o' + s.k].h) * 0.5 + 0.28, at: t - 300 },
        { k: 'text', s: 'Olamaz', x: x - 0.1, y: 1.32, z: 0.46, a: 'center' },
        { ...this.tick(s.k) },
      ],
    };
  }

  a_sect(P) {
    const f = this.F['o' + Math.round(P.fk)];
    this.m.solid.pose({
      t: P.t_solid,
      pl: { n: P.pn, d: P.pd },
      cut: P.cut > 0.5 ? 1 : 0,
      gap: P.gap,
      plane: P.plane,
      p: P.sp,
      s: P.sz,
      q: P.rq,
      fly: P.fly,
      to: [this.o.x + f.ox, this.o.z + f.oy],
      fs: f.u,
    });
  }

  // Üç görünüm
  b_view() {
    Object.assign(this.base, { p_solid: [0, 0, 0], q_solid: Q0, s_solid: 1, f_solid: 0 });
    const D = [
      [[1, 0, 0], [0, 0, 1], [0, -1, 0]],
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
      [[0, 0, 1], [-1, 0, 0], [0, -1, 0]],
    ];
    this.vq = qOf(D[this.q.dir]);
  }

  s_view(s) {
    const q = this.q;
    const f = this.F.solid;
    const mx = f.x + f.w / 2;
    const my = f.y + f.h / 2 + 0.3;
    const c = this.m.solid.ctr;
    const go = (x, y, h) => [x + this.o.x - c.x, h - c.y, y + this.o.z - c.z];
    const v = [[0, 14], [0, 86], [-74, 16]][q.dir];
    if (s.id === 'side') {
      return {
        seq: [
          [0, 900, this.cam(mx, my, 7, 34, 22, 4, 0.8)],
          [200, 900, { t_solid: 1 }],
          [1300, 1700, this.cam(mx + 0.2, my - 0.2, 6.4, v[1], v[0], 3.9, 0.85)],
        ],
      };
    }
    if (s.id === 'flat') {
      return {
        seq: [
          [0, 1300, this.cam(mx + 1.4, my - 0.3, 8.6, 74, 0, 4.4, 0.5)],
          [100, 1300, { p_solid: go(mx + 0.4, my - 0.5, 2.2), q_solid: this.vq }],
          [1500, 900, { f_solid: 1 }],
          [1700, 900, { p_solid: go(5.52, 2.75, 0.5) }],
        ],
      };
    }
    const a = this.F['o' + q.ans];
    const A = G.vlines(a ? q.opts[q.ans].g : []).map(String);
    if (s.id === 'line') {
      const ink = [];
      q.opts.forEach((o, k) => {
        if (k === q.ans) return;
        const g = this.F['o' + k];
        if (o.t !== 'line') {
          ink.push(this.X(k, 0.7));
          return;
        }
        const B = G.vlines(o.g).map(String);
        for (const l of [...A.filter((z) => !B.includes(z)), ...B.filter((z) => !A.includes(z))]) {
          const [x1, y1, x2, y2] = l.split(',').map(Number);
          ink.push({ k: 'line', p: [[g.x + x1 * g.u, g.y + y1 * g.u], [g.x + x2 * g.u, g.y + y2 * g.u]], w: 0.085, ms: 220 });
        }
        ink.push(this.X(k, 0.7));
      });
      return { seq: [[0, 1000, this.cam(10.6, 3, 13, 72, 0, 4.6)]], ink };
    }
    return {
      seq: [
        [0, 900, this.cam(10.6, 3, 13, 70, 0, 4.6)],
        [300, 1100, { p_solid: go(a.x + a.w / 2, a.y + a.h / 2, 0.9), s_solid: a.u / f.u }],
        [1400, 350, { p_solid: go(a.x + a.w / 2, a.y + a.h / 2, 0.06) }, 'out'],
      ],
      ink: [{ ...this.tick(q.ans), at: 1500 }],
    };
  }

  // Üstten görünüm çıkarımı
  b_top() {
    const q = this.q;
    Object.assign(this.base, { gk: 0, gr: 0, wl: 0, fl: 0 });
    this.cols = q.opts.map((o, k) => {
      const f = this.F['o' + k];
      const g = new T.Group();
      g.visible = false;
      this.st.s.add(g);
      this.own({
        free: () => {
          this.st.s.remove(g);
          g.traverse((m) => {
            m.geometry?.dispose();
            m.material?.dispose?.();
          });
        },
      });
      g.C = [];
      o.o.forEach((r, z) =>
        r.forEach((v, x) => {
          if (!v) return;
          const n = Math.min(q.F[x], q.L[z]);
          const m = new T.Mesh(blockGeo(Array.from({ length: n }, (_, y) => [0, y, 0])), card({ map: atlas() }));
          m.castShadow = m.receiveShadow = true;
          m.position.set(x, 0, z);
          m.n = n;
          m.x = x;
          m.z = z;
          g.add(m);
          g.C.push(m);
        }),
      );
      const need = (ax, i, y) => {
        const fail = o.f;
        return fail && fail.ax === ax && fail.i === i && y >= fail.got;
      };
      const wall = (h, ax) => {
        const w = new T.Group();
        h.forEach((n, i) => {
          for (const red of [0, 1]) {
            const L = [];
            for (let y = 0; y < n; y++) {
              if (!!need(ax, i, y) === !!red) L.push({ c: [i + 0.5, y + 0.5, 0], n: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0], k: 'blk' });
            }
            if (!L.length) continue;
            const m = new T.Mesh(quads(L), card({ map: atlas(), side: T.DoubleSide, color: red ? '#e2553f' : '#fffdf8' }));
            m.castShadow = m.receiveShadow = true;
            w.add(m);
          }
        });
        g.add(w);
        return w;
      };
      g.A = wall(q.F, 'x');
      g.B = wall(q.L, 'z');
      if (o.f) {
        const c = g.C.filter((m) => (o.f.ax === 'x' ? m.x === o.f.i : m.z === o.f.i)).sort((a, b) => b.n - a.n)[0];
        const L = [];
        for (let y = c.n; y < o.f.need; y++) L.push([c.x, y, c.z]);
        g.R = new T.Mesh(
          edgeGeo(bodyEdges(L), 0.03),
          new T.MeshStandardMaterial({ color: COL.red, emissive: COL.red, emissiveIntensity: 0.5 }),
        );
        g.add(g.R);
      }
      g.position.set(this.o.x + f.x, 0.01, this.o.z + f.y);
      g.scale.setScalar(f.u);
      return g;
    });
  }

  s_top(s, j) {
    const q = this.q;
    const ks = [0, 1, 2, 3];
    if (s.id === 'num') {
      return {
        seq: [[0, 900, this.cam(W / 2 + 0.2, 3, W + 0.2, 70, 0, 5)]],
        ink: [
          ...['main', 'left'].flatMap((id) => {
            const f = this.F[id];
            const h = id === 'main' ? q.F : q.L;
            return h.map((n, i) => ({ k: 'text', s: String(n), x: f.x + (i + 0.5) * f.u, y: f.y - 0.1, z: 0.42, a: 'center', ms: 110 }));
          }),
          ...ks.flatMap((k) => {
            const f = this.F['o' + k];
            return [
              ...q.F.map((n, i) => ({ k: 'text', s: String(n), x: f.x + (i + 0.5) * f.u, y: f.y - 0.1, z: 0.42, a: 'center', ms: 70 })),
              ...q.L.map((n, i) => ({ k: 'text', s: String(n), x: f.x - 0.17, y: f.y + (i + 0.5) * f.u + 0.13, z: 0.42, a: 'center', ms: 70 })),
            ];
          }),
        ],
      };
    }
    if (s.id === 'min') {
      return {
        seq: [[0, 900, this.cam(11.9, 3, 11.6, 72, 0, 4.8)]],
        ink: ks.flatMap((k) => {
          const f = this.F['o' + k];
          return q.opts[k].o.flatMap((r, z) =>
            r
              .map((v, x) => v && { k: 'text', s: String(Math.min(q.F[x], q.L[z])), x: f.x + (x + 0.5) * f.u, y: f.y + (z + 0.5) * f.u + 0.15, z: 0.5, a: 'center', ms: 70 })
              .filter(Boolean),
          );
        }),
      };
    }
    const f = this.F['o' + s.k];
    const pv = q.steps[j - 1];
    const c = [f.x + f.w / 2, f.y + f.h / 2];
    const ink = pv?.id === 'try' ? [{ ...this.X(pv.k, 0.8), at: 250 }] : [];
    if (s.id === 'fit') ink.push({ ...this.tick(s.k), at: 2300 });
    return {
      seq: [
        [0, 250, { gr: 0, wl: 0, fl: 0 }],
        [260, 20, { gk: s.k }, 'lin'],
        [0, 1000, this.cam(c[0] + 0.1, c[1] - 0.2, 6.4, 36, -32, 3.8, 0.8)],
        [600, 800, { wl: 1 }, 'io'],
        [1300, 900, { gr: 1 }, 'back'],
        [2200, 300, { fl: 1 }],
      ],
      ink,
    };
  }

  a_top(P) {
    const k = Math.round(P.gk);
    this.cols.forEach((g, i) => {
      g.visible = i === k && (P.wl > 0.01 || P.gr > 0.01);
      if (!g.visible) return;
      if (g.R) g.R.visible = P.fl > 0.5;
      g.A.position.set(0, 0, -0.6);
      g.A.rotation.x = (-(1 - P.wl) * Math.PI) / 2;
      g.B.rotation.order = 'YXZ';
      g.B.position.set(3.6, 0, 0);
      g.B.rotation.set((-(1 - P.wl) * Math.PI) / 2, -Math.PI / 2, 0);
      for (const m of g.C) {
        const a = Math.max(0, Math.min(1.2, P.gr * 1.8 - (m.x + m.z) * 0.16));
        m.scale.y = Math.max(0.001, Math.min(a, 1.06));
        m.visible = a > 0.01;
      }
    });
  }

  // Birim küp tamamlama
  b_pack() {
    const q = this.q;
    const U = this.F.p0.u;
    this.U = U * 1.35;
    this.asm = [7.55, 3.72];
    const S = [...q.P.map((c, i) => [c, q.pic[i], 'p' + i]), [q.opts[q.ans].src, q.opts[q.ans].c, 'o' + q.ans]];
    this.to = {};
    for (const [c, pic, id] of S) {
      const R = G.ROT.find((rotM) => G.pkey(c.map((p) => G.app(rotM, p))) === G.pkey(pic));
      const r = c.map((p) => G.app(R, p));
      const mn = [0, 1, 2].map((k) => Math.min(...r.map((p) => p[k])));
      const cc = this.m[id].c.toArray();
      const Ri = G.inv(R);
      const w = [0, 1, 2].map((i) => Ri[i][0] * (cc[0] + mn[0]) + Ri[i][1] * (cc[1] + mn[1]) + Ri[i][2] * (cc[2] + mn[2]));
      const h = [0.5, 0.5, 0.5];
      const Rh = [0, 1, 2].map((i) => R[i][0] * 0.5 + R[i][1] * 0.5 + R[i][2] * 0.5);
      const dl = G.sub(h, Rh);
      const w2 = [0, 1, 2].map((i) => w[i] - (Ri[i][0] * dl[0] + Ri[i][1] * dl[1] + Ri[i][2] * dl[2]));
      this.to[id] = { w: w2, q: qOf(Ri) };
      Object.assign(this.base, { ['p_' + id]: [0, 0, 0], ['q_' + id]: Q0, ['s_' + id]: 1, ['c_' + id]: '#fffdf8' });
    }
    this.he = this.own(
      new T.Mesh(
        edgeGeo(bodyEdges(q.opts[q.ans].src), 0.022),
        new T.MeshStandardMaterial({ color: COL.red, roughness: 0.5, emissive: COL.red, emissiveIntensity: 0.3 }),
      ),
    );
    this.he.visible = false;
    this.st.s.add(this.he);
    this.base.he = 0;
  }

  asmPos(id) {
    const t = this.to[id];
    const U = this.U;
    const o = this.W3(this.asm[0] - 1.5 * U, this.asm[1] - 3 * U);
    const c = this.m[id].ctr;
    return [o[0] + t.w[0] * U - c.x, o[1] + t.w[1] * U - c.y + 0.02, o[2] + t.w[2] * U - c.z];
  }

  s_pack(s) {
    const q = this.q;
    const U = this.U;
    const z = U / this.F.p0.u;
    const bad = [0, 1, 2, 3].filter((k) => q.opts[k].t === 'n');
    if (s.id === 'count') {
      return {
        seq: [[0, 900, this.cam(W / 2, 3, W + 0.2, 70, 0, 5)]],
        ink: [
          ...[0, 1, 2].map((i) => {
            const f = this.F['p' + i];
            return { k: 'text', s: String(q.P[i].length), x: f.x + f.w / 2 + 0.3, y: 4.55, z: 0.52, ms: 170 };
          }),
          { k: 'text', s: `27-${q.P.map((p) => p.length).join('-')}=${q.n}`, x: 0.8, y: 1.95, z: 0.56, ms: 900 },
          ...q.opts.map((o, k) => {
            const f = this.F['o' + k];
            return { k: 'text', s: String(o.n), x: f.x + f.w / 2 + 0.28, y: 4.55, z: 0.52, ms: 170 };
          }),
          ...bad.map((k) => this.X(k, 0.7)),
        ],
      };
    }
    const fly = (id, t0, pre) => {
      const p = this.asmPos(id);
      return [
        [t0, 850, { ['p_' + id]: G.add(p, pre), ['q_' + id]: this.to[id].q, ['s_' + id]: z }],
        [t0 + 850, 360, { ['p_' + id]: p }, 'out'],
      ];
    };
    const cam = (az, el, w = 6.4) => this.cam(this.asm[0], this.asm[1] - 1, w, el, az, 3.9, 0.95);
    if (s.id === 'put') {
      return {
        seq: [
          [0, 900, this.cam(5.6, 2.9, 11.2, 42, 10, 4.8, 0.6)],
          [100, 700, { t_p0: 1, t_p1: 1, t_p2: 1 }],
          ...[0, 1, 2].flatMap((i) => [[700 + i * 950, 400, { ['c_p' + i]: TINT[i] }, 'lin'], ...fly('p' + i, 700 + i * 950, [0, 1.9, 0])]),
          [2600, 1200, cam(28, 34)],
        ],
      };
    }
    const hd = (this.hd ??= (() => {
      const S = q.opts[q.ans].src;
      const c = [0, 1, 2].map((k) => S.reduce((sum, p) => sum + p[k] + 0.5, 0) / S.length - 1.5);
      return [c[0] >= 0 ? 34 : -34, c[2] >= 0 ? 0 : 1];
    })());
    const az = hd[1] ? (hd[0] > 0 ? 146 : -146) : hd[0];
    this.hz = az;
    if (s.id === 'hole') return { seq: [[0, 1500, cam(az, 32)], [1300, 500, { he: 1 }]] };
    const a = 'o' + q.ans;
    const pr = G.basis([Math.sin((az * Math.PI) / 180), 0.55, Math.cos((az * Math.PI) / 180)]).n;
    return {
      seq: [
        [0, 600, this.cam(9.6, 2.9, 11, 40, az * 0.3, 5, 0.6)],
        [0, 500, { ['t_' + a]: 1, ['c_' + a]: '#e0624d' }],
        ...fly(a, 600, G.mul(pr, 2.2)),
        [1300, 900, cam(az, 32)],
        [1800, 200, { he: 0 }],
        [2400, 2600, cam(az + (az > 0 ? -1 : 1) * 70, 30)],
      ],
      ink: [{ ...this.tick(q.ans), at: 2300 }],
    };
  }

  a_pack(P) {
    const o = this.W3(this.asm[0] - 1.5 * this.U, this.asm[1] - 3 * this.U);
    this.he.visible = P.he > 0.05;
    this.he.position.set(o[0], 0.02, o[2]);
    this.he.scale.setScalar(this.U);
  }

  // Gri blok takibi
  b_grey() {
    const q = this.q;
    const f = this.F.S;
    const b = { u: f.u, ob: f.ob, ox: this.o.x + f.ox, oz: this.o.z + f.oy };
    const mk = (c, g) => {
      const p = this.own(new Pop(this.st, blockGeo(c, new Set([G.K(g)])), b));
      p.zf = this.m.S.zf;
      return p;
    };
    this.A = mk(q.A, q.ga);
    this.B = mk(q.B, q.gb);
    Object.assign(this.base, { p_p0: [0, 0, 0], v_p0: 1, sp: 0, a_p: [0, 0, 0], a_c: '#fffdf8', b_p: [0, 0, 0], b_q: Q0, b_c: '#fffdf8', ring: 0, p_p1: [0, 0, 0] });
    const c = this.A.ctr;
    const d = this.m.p0.ctr;
    this.dA = [c.x - d.x, c.y - d.y, c.z - d.z];
    const e = this.B.ctr;
    const g = this.m.p1.ctr;
    this.dB = [g.x - e.x, g.y - e.y, g.z - e.z];
  }

  s_grey(s) {
    const q = this.q;
    const f = this.F;
    const mid = (id) => f[id].x + f[id].w / 2;
    if (s.id === 'one') {
      return {
        seq: [
          [0, 900, this.cam((mid('S') + mid('p0')) / 2, 2.9, 10.4, 42, 8, 4.8, 0.7)],
          [200, 800, { t_S: 1, t_p0: 1 }],
          [1300, 900, { p_p0: G.add(this.dA, [0.25, 0.9, 0.35]) }],
          [2200, 350, { p_p0: this.dA }, 'out'],
          [2550, 30, { sp: 1, v_p0: 0, a_c: '#c9c4b8' }, 'lin'],
        ],
        ink: [],
      };
    }
    if (s.id === 'two') {
      return {
        seq: [
          [0, 900, this.cam(mid('S') + 1.2, 2.8, 8.2, 38, 14, 4.4, 0.9)],
          [300, 900, { a_p: [2.2, 1.6, -0.4] }],
          [1100, 900, { a_p: G.mul(this.dA, -1) }],
          [1000, 800, this.cam(mid('S') + 0.2, 2.9, 5.8, 34, 20, 3.6, 0.9)],
        ],
      };
    }
    const nb = (p) => G.DIR.filter((d) => q.pb.some((z) => G.eq(z, G.add(p, d)))).length;
    if (s.id === 'mark') {
      const g = f.p1;
      const P = (p) => [g.ox + g.u * (p[0] + 0.5 - OBF[0] * (p[2] + 1)), g.oy - g.u * (p[1] + 0.5 - OBF[1] * (p[2] + 1))];
      return {
        seq: [[0, 1000, this.cam(mid('p1'), 3, 6.4, 66, 0, 4)]],
        ink: q.opts.flatMap((p) => {
          const [x, y] = P(p);
          return [{ k: 'text', s: String(nb(p)), x: x + 0.13, y: y - 0.06, z: 0.36, ms: 200 }];
        }),
      };
    }
    const c = this.dB;
    return {
      seq: [
        [0, 800, this.cam((mid('S') + mid('p1')) / 2, 2.8, 15, 48, 6, 5.2, 0.8)],
        [300, 1400, { b_p: G.add(c, [0, 2, -0.2]), b_q: qOf(q.RB) }],
        [900, 1000, this.cam(mid('p1') - 0.2, 2.9, 6.4, 36, 14, 3.8, 0.8)],
        [1900, 450, { b_p: c }, 'out'],
      ],
      ink: [{ k: 'text', s: `Cevap ${'ABCD'[q.ans]}`, x: mid('p1') + 0.45, y: 4.55, z: 0.48, at: 2500 }],
    };
  }

  a_grey(P) {
    const sp = P.sp > 0.5;
    if (sp) this.m.S.g.visible = false;
    this.A.pose({ t: P.t_S, p: P.a_p, tint: P.a_c, show: sp });
    this.B.pose({ t: P.t_S, p: P.b_p, q: P.b_q, show: sp });
  }

  // Prizma & Piramit açınımları (gerçek 3B katlama)
  b_prism() {
    const q = this.q;
    const f = this.F['o' + q.ans];
    let panels;
    let w;
    let h;
    let ang;
    let cen;
    if (q.kind === 'sqpyr') {
      const s = 0.72;
      const th = 0.78;
      w = 2 * th + s;
      h = 2 * th + s;
      ang = Math.PI - Math.acos(s / 2 / th);
      cen = [th + s / 2, -0.35, th + s / 2];
      panels = [
        { p: [[th, th], [th + s, th], [th + s, th + s], [th, th + s]], par: -1 },
        { p: [[th, th], [th + s, th], [th + s / 2, 0]], par: 0, e: [[th, th], [th + s, th]] },
        { p: [[th + s, th], [th + s, th + s], [2 * th + s, th + s / 2]], par: 0, e: [[th + s, th], [th + s, th + s]] },
        { p: [[th, th + s], [th + s, th + s], [th + s / 2, 2 * th + s]], par: 0, e: [[th, th + s], [th + s, th + s]] },
        { p: [[th, th], [th, th + s], [0, th + s / 2]], par: 0, e: [[th, th], [th, th + s]] },
      ];
    } else if (q.kind === 'triprism') {
      const s = 0.66;
      const th = s * 0.866;
      const hh = 0.95;
      w = 3 * s;
      h = hh + 2 * th;
      ang = (2 * Math.PI) / 3;
      cen = [1.5 * s, -0.25, th + hh / 2];
      panels = [
        { p: [[s, th], [2 * s, th], [2 * s, th + hh], [s, th + hh]], par: -1 },
        { p: [[0, th], [s, th], [s, th + hh], [0, th + hh]], par: 0, e: [[s, th], [s, th + hh]] },
        { p: [[2 * s, th], [3 * s, th], [3 * s, th + hh], [2 * s, th + hh]], par: 0, e: [[2 * s, th], [2 * s, th + hh]] },
        { p: [[s, th], [2 * s, th], [1.5 * s, 0]], par: 0, e: [[s, th], [2 * s, th]], ang: Math.PI / 2 },
        { p: [[s, th + hh], [2 * s, th + hh], [1.5 * s, th + hh + th]], par: 0, e: [[s, th + hh], [2 * s, th + hh]], ang: Math.PI / 2 },
      ];
    } else {
      const bw = q.kind === 'sqprism' ? 0.56 : 0.62;
      const sw = q.kind === 'sqprism' ? 0.56 : 0.42;
      const hh = 0.85;
      w = 2 * bw + 2 * sw;
      h = hh + 2 * sw;
      ang = Math.PI / 2;
      cen = [bw / 2, -sw / 2, sw + hh / 2];
      panels = [
        { p: [[0, sw], [bw, sw], [bw, sw + hh], [0, sw + hh]], par: -1 },
        { p: [[bw, sw], [bw + sw, sw], [bw + sw, sw + hh], [bw, sw + hh]], par: 0, e: [[bw, sw], [bw, sw + hh]] },
        { p: [[bw + sw, sw], [2 * bw + sw, sw], [2 * bw + sw, sw + hh], [bw + sw, sw + hh]], par: 1, e: [[bw + sw, sw], [bw + sw, sw + hh]] },
        { p: [[2 * bw + sw, sw], [w, sw], [w, sw + hh], [2 * bw + sw, sw + hh]], par: 2, e: [[2 * bw + sw, sw], [2 * bw + sw, sw + hh]] },
        { p: [[0, 0], [bw, 0], [bw, sw], [0, sw]], par: 0, e: [[0, sw], [bw, sw]] },
        { p: [[0, sw + hh], [bw, sw + hh], [bw, sw + hh + sw], [0, sw + hh + sw]], par: 0, e: [[0, sw + hh], [bw, sw + hh]] },
      ];
    }
    this.pNet = this.own(
      new Net(this.st, panels, {
        u: f.u,
        ox: this.o.x + f.x,
        oz: this.o.z + f.y,
        w,
        h,
        ang,
        cen,
        paint: (x) => {
          pen(x, 0.036);
          panels.forEach((pn, idx) => {
            x.beginPath();
            path(x, pn.p.map(([px, py]) => [px * f.u, py * f.u]));
            x.fillStyle = idx === 0 || idx >= panels.length - 2 ? '#f4efe6' : '#fffdf8';
            x.fill();
            x.stroke();
          });
        },
      }),
    );
    Object.assign(this.base, { p_solid: [0, 0, 0], q_solid: Q0, n_show: 0, n_f: 0, n_c: this.pNet.flatC, n_q: Q0 });
  }

  s_prism(s) {
    const q = this.q;
    const f = this.F.solid;
    const a = this.F['o' + q.ans];
    const bad = [0, 1, 2, 3].filter((k) => k !== q.ans);
    if (s.id === 'faces') {
      return {
        seq: [
          [0, 900, this.cam(f.x + f.w / 2 + 0.3, f.y + f.h / 2, 6.8, 34, 24, 4, 0.9)],
          [200, 800, { t_solid: 1 }],
        ],
      };
    }
    if (s.id === 'elim') {
      return {
        seq: [[0, 900, this.cam(11.2, 2.9, 12.2, 68, 0, 4.6)]],
        ink: bad.map((k) => this.X(k, 0.65)),
      };
    }
    const L = this.pNet.flatC;
    if (s.id === 'fold') {
      return {
        seq: [
          [0, 900, this.cam(a.x + a.w / 2, a.y + a.h / 2, 6.6, 38, 22, 3.8, 0.7)],
          [250, 40, { n_show: 1 }, 'lin'],
          [300, 650, { n_c: [L[0], 1.45, L[2]] }],
          [900, 1100, { n_f: 1 }],
        ],
      };
    }
    return {
      seq: [[0, 900, this.cam(a.x + a.w / 2, a.y + a.h / 2, 7.2, 44, -22, 4.0, 0.75)]],
      ink: [{ ...this.tick(q.ans), at: 500 }],
    };
  }

  a_prism(P) {
    this.pNet.pose({ f: P.n_f, c: P.n_c, q: P.n_q, show: P.n_show > 0.5 });
  }

  // Silindir & Koni açınımları
  b_round() {
    Object.assign(this.base, { p_solid: [0, 0, 0], q_solid: Q0, s_solid: 1 });
  }

  s_round(s) {
    const q = this.q;
    const f = this.F.solid;
    const a = this.F['o' + q.ans];
    const bad = [0, 1, 2, 3].filter((k) => k !== q.ans);
    if (s.id === 'circ') {
      return {
        seq: [
          [0, 900, this.cam(f.x + f.w / 2 + 0.3, f.y + f.h / 2, 6.4, 30, 22, 3.9, 1.0)],
          [200, 800, { t_solid: 1 }],
        ],
      };
    }
    if (s.id === 'check') {
      return {
        seq: [[0, 900, this.cam(11.2, 2.9, 12.2, 68, 0, 4.6)]],
        ink: bad.map((k) => this.X(k, 0.65)),
      };
    }
    if (s.id === 'wrap') {
      return {
        seq: [
          [0, 900, this.cam(f.x + f.w / 2 + 0.4, f.y + f.h / 2, 6.0, 28, -28, 3.8, 1.0)],
          [200, 1200, { q_solid: [0, 0.707, 0, 0.707], s_solid: 1.15 }],
        ],
      };
    }
    return {
      seq: [[0, 900, this.cam((f.x + a.x) / 2 + 1.2, 2.9, Math.max(9.5, a.x - f.x + 4.8), 52, 8, 4.6, 0.5)]],
      ink: [{ k: 'circle', x: this.optMid(q.ans)[0], y: this.optMid(q.ans)[1], r: 0.95, at: 350 }, { ...this.tick(q.ans), at: 750 }],
    };
  }

  a_round() {}

  // Boyalı birim küpler (3B patlatma + hedef yüz vurgulama)
  b_paint() {
    const q = this.q;
    const f = this.F.solid;
    const g = new T.Group();
    g.visible = false;
    this.st.s.add(g);
    this.own({
      free: () => {
        this.st.s.remove(g);
        g.traverse((o) => {
          o.geometry?.dispose();
          o.material?.dispose?.();
        });
      },
    });
    const cx = (q.dims[0] - 1) / 2;
    const cy = (q.dims[1] - 1) / 2;
    const cz = (q.dims[2] - 1) / 2;
    this.pCells = q.cells.map((cell) => {
      const m = new T.Mesh(blockGeo([[0, 0, 0]]), card({ map: atlas() }));
      m.castShadow = m.receiveShadow = true;
      m.basePos = cell.p;
      m.offset = [cell.p[0] - cx, cell.p[1] - cy, cell.p[2] - cz];
      m.faces = cell.f;
      g.add(m);
      return m;
    });
    const c0 = this.m.solid.at([0, 0, 0]);
    g.position.set(c0.x, c0.y, c0.z);
    g.scale.setScalar(f.u);
    this.pGroup = g;
    this.paintFilter = -1;
    Object.assign(this.base, { p_exp: 0, p_hl: 0, p_show: 0 });
  }

  s_paint(s) {
    const q = this.q;
    const f = this.F.solid;
    const mx = f.x + f.w / 2;
    const my = f.y + f.h / 2;
    if (s.id === 'total') {
      return {
        seq: [
          [0, 900, this.cam(mx + 0.3, my, 6.8, 34, 24, 4.1, 0.9)],
          [200, 800, { t_solid: 1 }],
        ],
      };
    }
    if (s.id === 'split') {
      return {
        seq: [
          [0, 900, this.cam(mx + 0.4, my, 7.6, 32, 32, 4.4, 1.0)],
          [200, 40, { p_show: 1, v_solid: 0 }, 'lin'],
          [250, 1000, { p_exp: 0.72 }],
        ],
      };
    }
    if (s.id === 'focus') {
      return {
        seq: [
          [0, 900, this.cam(mx + 0.4, my, 7.8, 34, -28, 4.4, 1.0)],
          [200, 600, { p_show: 1, v_solid: 0, p_exp: 0.85, p_hl: 1 }],
        ],
      };
    }
    return {
      seq: [[0, 900, this.cam(10.5, 3, 13.5, 62, 0, 4.6, 0.4)]],
      ink: [{ ...this.tick(q.ans), at: 500 }],
    };
  }

  a_paint(P) {
    const on = P.p_show > 0.5;
    this.pGroup.visible = on;
    if (!on) return;
    const exp = P.p_exp || 0;
    const hl = P.p_hl > 0.4;
    const targetF = this.paintFilter >= 0 ? this.paintFilter : this.q.target;
    for (const m of this.pCells) {
      m.position.set(
        m.basePos[0] + m.offset[0] * exp * 0.65,
        m.basePos[1] + Math.max(0, m.offset[1] + 1) * exp * 0.55,
        m.basePos[2] + m.offset[2] * exp * 0.65,
      );
      if (hl) {
        if (m.faces === targetF) {
          m.material.color.set('#e04b38');
          m.material.opacity = 1;
          m.material.transparent = false;
        } else {
          m.material.color.set('#d5d0c5');
          m.material.opacity = 0.25;
          m.material.transparent = true;
        }
      } else {
        m.material.color.set('#fffdf8');
        m.material.opacity = 1;
        m.material.transparent = false;
      }
    }
  }

  // Kendin Dene (etkileşimli laboratuvar)
  toy() {
    const q = this.q;
    const t = q.type;
    const near = (...a) => [0, 900, this.cam(...a)];
    if (t === 'fold' || t === 'turn' || t === 'patch') {
      const f = this.F.net;
      const L = this.net.flatC;
      const c = [L[0], 1.55, L[2]];
      const backState = {};
      for (const k in this.m) {
        backState['t_' + k] = 0;
        backState['v_' + k] = 1;
      }
      return {
        init: () =>
          this.run([
            [0, 700, { ...backState, hl: 0, d: 0, sq: t === 'patch' ? 1 : 0 }],
            near(f.x + f.w / 2 + 0.3, f.y + f.h / 2, 6.6, 40, 18, 3.9, 0.8),
            [0, 30, { n_show: 1 }, 'lin'],
            [0, 800, { n_c: c, n_q: Q0, n_s: 1 }],
            [800, 1100, { n_f: 1 }],
            [2000, 900, { n_f: 0.35 }],
          ]),
        sl: [{ n: 'Açık', m: 'Katlı', v: 0.35, f: (x) => this.set({ n_f: x, n_c: c, n_q: Q0, n_show: 1 }) }],
      };
    }
    if (t === 'tet') {
      const at = (k) => G.add(this.W3(this.optMid(k)[0], 3, 1.2), [0, 0, 0]);
      const z = () => Object.fromEntries(q.opts.flatMap((_, k) => [['nc' + k, at(k)], ['nq' + k, Q0]]));
      return {
        init: () =>
          this.run([
            near(W / 2, 2.8, W, 44, 0, 6, 0.9),
            [0, 30, { n_show: 1, sw: 0, hl: 0 }, 'lin'],
            [0, 800, z()],
            [800, 1100, { n_f: 1 }],
            [2000, 900, { n_f: 0.4 }],
          ]),
        sl: [{ n: 'Açık', m: 'Katlı', v: 0.4, f: (x) => this.set({ n_show: 1, sw: 0, hl: 0, n_f: x, ...z() }) }],
      };
    }
    if (t === 'sect' || t === 'hol') {
      const f = this.F.solid;
      const mx = f.x + f.w / 2;
      const my = f.y + f.h / 2 + 0.2;
      const st = { a: 0.6, b: 0.6, d: 0.5 };
      const pl = () => {
        const a = (st.a * Math.PI) / 2;
        const b = st.b * Math.PI * 2;
        const n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)].map((x) => (Math.abs(x) < 1e-6 ? 0 : x));
        const ds = this.SS.out.flat().map((p) => G.dot(p, n));
        const lo = Math.min(...ds);
        const hi = Math.max(...ds);
        return { n, d: lo + (hi - lo) * (0.03 + 0.94 * st.d) };
      };
      const upd = () => {
        const p = pl();
        this.set({ t_solid: 1, cut: 1, gap: 0.9, plane: 1, fly: 0, pn: p.n, pd: p.d, sp: [0.1, 0.55, 0], sz: 1.12, ...this.cam(mx + 0.7, my, 7.4, 32, 34, 4.2, 1.05) });
        return p;
      };
      const go = (p) => {
        const L = G.len(p.n);
        this.run([
          [0, 250, { gap: 0.02 }],
          [0, 900, this.cam(mx + 0.7, my, 7.4, 32, this.azOf(p), 4.2, 1.05)],
          [250, 650, { pn: G.mul(p.n, 1 / L), pd: p.d / L }],
          [0, 300, { plane: 1, t_solid: 1, sp: [0.1, 0.55, 0], sz: 1.12, fly: 0 }],
          [0, 30, { cut: 1 }, 'lin'],
          [950, 700, { gap: 1.5 }],
        ]);
      };
      return {
        init: () => go(this.SS.can[0].pl),
        cut: {
          st,
          upd,
          go,
          S: this.SS,
          inv: ({ n, d }) => {
            const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1);
            const m = n.map((x) => x / l);
            const D = d / l;
            const ds = this.SS.out.flat().map((p) => G.dot(p, m));
            const lo = Math.min(...ds);
            const hi = Math.max(...ds);
            const cl = (x) => Math.max(0, Math.min(1, x));
            st.a = cl(Math.acos(cl(m[1])) / (Math.PI / 2));
            st.b = ((Math.atan2(m[2], m[0]) / (Math.PI * 2)) % 1 + 1) % 1;
            st.d = cl(((D - lo) / (hi - lo) - 0.03) / 0.94);
            return st;
          },
        },
      };
    }
    if (t === 'view') {
      const f = this.F.solid;
      const mx = f.x + f.w / 2;
      const my = f.y + f.h / 2;
      const D = { Önden: [0, 10], Soldan: [-88, 10], Sağdan: [88, 10], Üstten: [0, 88], Eğik: [30, 34] };
      return {
        init: () =>
          this.run([
            [0, 600, { p_solid: [0, 0, 0], q_solid: Q0, s_solid: 1, f_solid: 0, t_solid: 1 }],
            near(mx, my, 6.6, 34, 30, 4, 0.85),
          ]),
        chips: Object.keys(D).map((n) => ({
          n,
          f: () => this.run([[0, 1000, this.cam(mx, my - 0.2, 6.2, D[n][1], D[n][0], 4, 0.85)]]),
        })),
      };
    }
    if (t === 'top') {
      const g = (k) => () => {
        const f = this.F['o' + k];
        this.run([
          [0, 250, { gr: 0, wl: 0, fl: 0 }],
          [260, 20, { gk: k }, 'lin'],
          [0, 900, this.cam(f.x + f.w / 2 + 0.1, f.y + f.h / 2 - 0.2, 6.4, 36, -32, 3.8, 0.8)],
          [500, 700, { wl: 1 }],
          [1100, 900, { gr: 1 }, 'back'],
          [1900, 200, { fl: 1 }],
        ]);
      };
      return { init: g(q.ans), chips: [0, 1, 2, 3].map((k) => ({ n: 'ABCD'[k], f: g(k) })) };
    }
    if (t === 'pack') {
      const ids = ['p0', 'p1', 'p2', 'o' + q.ans];
      const z = this.U / this.F.p0.u;
      const S = [...q.P, q.opts[q.ans].src].map((P) => [0, 1, 2].map((i) => P.reduce((sum, p) => sum + p[i] + 0.5, 0) / P.length - 1.5));
      const at = (x) =>
        Object.fromEntries(
          ids.flatMap((id, i) => [
            ['p_' + id, G.add(this.asmPos(id), [S[i][0] * x * 2.1, Math.max(-0.2, S[i][1]) * x * 2.1 + x * 0.5, S[i][2] * x * 2.1])],
            ['q_' + id, this.to[id].q],
            ['s_' + id, z],
            ['t_' + id, 1],
            ['c_' + id, i < 3 ? TINT[i] : '#e0624d'],
          ]),
        );
      return {
        init: () => this.run([[0, 900, { ...at(0.55), he: 0 }], near(this.asm[0], this.asm[1] - 1, 8, 30, 30, 4.8, 1.1)]),
        sl: [{ n: 'Birleşik', m: 'Ayrık', v: 0.55, f: (x) => this.set({ ...at(x), he: 0 }) }],
      };
    }
    if (t === 'prism') {
      const a = this.F['o' + q.ans];
      const L = this.pNet.flatC;
      const c = [L[0], 1.45, L[2]];
      return {
        init: () =>
          this.run([
            near(a.x + a.w / 2, a.y + a.h / 2, 6.8, 38, 22, 4, 0.8),
            [0, 30, { n_show: 1, t_solid: 0 }, 'lin'],
            [0, 800, { n_c: c, n_q: Q0 }],
            [800, 1000, { n_f: 1 }],
            [1900, 800, { n_f: 0.4 }],
          ]),
        sl: [{ n: 'Açık', m: 'Katlı', v: 0.4, f: (x) => this.set({ n_show: 1, n_c: c, n_q: Q0, n_f: x }) }],
      };
    }
    if (t === 'round') {
      const f = this.F.solid;
      const mx = f.x + f.w / 2;
      const my = f.y + f.h / 2;
      const D = { Önden: [0, 14], Üstten: [0, 84], Eğik: [30, 32], Arka: [150, 26] };
      return {
        init: () =>
          this.run([
            [0, 600, { t_solid: 1, s_solid: 1.15, q_solid: Q0 }],
            near(mx, my, 6.2, 32, 30, 3.9, 1.0),
          ]),
        chips: Object.keys(D).map((n) => ({
          n,
          f: () => this.run([[0, 900, this.cam(mx, my, 6.2, D[n][1], D[n][0], 3.9, 1.0)]]),
        })),
      };
    }
    if (t === 'paint') {
      const f = this.F.solid;
      const mx = f.x + f.w / 2;
      const my = f.y + f.h / 2;
      const setF = (fv) => () => {
        this.paintFilter = fv;
        this.set({ p_show: 1, v_solid: 0, p_hl: 1 });
      };
      return {
        init: () => {
          this.paintFilter = q.target;
          this.run([
            [0, 30, { p_show: 1, v_solid: 0, p_hl: 1 }, 'lin'],
            [30, 900, { p_exp: 0.72 }],
            near(mx + 0.4, my, 7.6, 34, 28, 4.4, 1.0),
          ]);
        },
        sl: [{ n: 'Birleşik', m: 'Ayrık', v: 0.72, f: (x) => this.set({ p_show: 1, v_solid: 0, p_hl: 1, p_exp: x }) }],
        chips: [3, 2, 1, 0].map((fv) => ({ n: `${fv} Yüz (${q.counts[fv]})`, f: setF(fv) })),
      };
    }
    if (t === 'grey') {
      const f = this.F.S;
      const at = (x) => ({ t_S: 1, sp: 1, v_p0: 0, a_p: [1.9 * x, 1.5 * x, 0.5 * x], a_c: '#c9c4b8', b_p: [0, 0, 0], b_q: Q0 });
      return {
        init: () =>
          this.run([
            [0, 500, { t_S: 1 }],
            [500, 20, { sp: 1, v_p0: 0 }, 'lin'],
            [520, 900, at(0.7)],
            near(f.x + f.w / 2 + 0.8, f.y + f.h / 2, 7, 34, 26, 4.2, 1),
          ]),
        sl: [{ n: 'Birleşik', m: 'Ayrık', v: 0.7, f: (x) => this.set(at(x)) }],
      };
    }
  }
}

export function homeNet(st, q, L, i) {
  if (!/fold|turn|patch|tet/.test(q.type)) return null;
  const a = Object.create(Act.prototype);
  Object.assign(a, { st, q, o: tilePos(i), extra: [], F: Object.fromEntries(L.map((f) => [f.id, f])) });
  const N = q.type === 'tet' ? q.opts.map((n, k) => a.tetN(n, a.F['o' + k])) : [a.mkNet(q.net, a.F.net)];
  return {
    pose(f) {
      const on = f > 0.004;
      N.forEach((n, k) => {
        a.holes[k].set(on ? 1 : 0);
        let y = 0;
        if (on) {
          n.mats(f).forEach((m, j) => {
            for (const p of n.P[j].p) y = Math.min(y, new V3(p[0], 0, p[1]).applyMatrix4(m).y);
          });
        }
        const c = n.flatC;
        c[1] = 0.03 - y * n.u;
        n.pose({ f, c, show: on });
      });
    },
    free() {
      for (const e of a.extra) e.free();
    },
  };
}
