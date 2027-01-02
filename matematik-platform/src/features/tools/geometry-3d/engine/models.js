// 3B modeller: kağıttan kalkan çizimler, kesilip katlanan açınımlar, düzlemle kesilen katılar.
import { T, cv, tex, COL } from './stage.js';
import * as G from './geo.js';
import { SOL, HOL } from './solids.js';
import { sym, txt, OBF, OBR, isRound, INK, pen } from './draw.js';

const V3 = T.Vector3;
const Q4 = T.Quaternion;
const M4 = T.Matrix4;
export { V3, Q4, M4 };

const CL = [...Object.keys(G.SYM), '?', 'blk', 'grey', 'A', 'B', 'C', 'D', 'no'];
const AN = 5;
const AP = 256;
const PD = 14;
let AT = null;

export function disposeAtlas() {
  if (AT) {
    AT.dispose();
    AT = null;
  }
}

export function atlas() {
  if (AT) return AT;
  const c = cv(AN * AP, AN * AP);
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  CL.forEach((s, i) => {
    const S = AP - 2 * PD;
    x.save();
    x.beginPath();
    x.rect((i % AN) * AP, ((i / AN) | 0) * AP, AP, AP);
    x.clip();
    x.translate(((i % AN) + 0.5) * AP, (((i / AN) | 0) + 0.5) * AP);
    if (s === 'grey') {
      x.fillStyle = '#8d8b86';
      x.fillRect(-AP / 2, -AP / 2, AP, AP);
    }
    x.scale(S, S);
    const bl = ['blk', 'grey', 'A', 'B', 'C', 'D'].includes(s);
    if (G.SYM[s]) sym(x, s, 0, 0.028);
    if (/^[A-D]$/.test(s)) txt(x, s, 0, 0.2, 0.6, { a: 'center', w: 700 });
    if (s !== 'no') {
      pen(x, bl ? 0.052 : 0.028);
      x.strokeRect(-0.5, -0.5, 1, 1);
      x.lineWidth = 0.2;
      x.strokeRect(-0.6, -0.6, 1.2, 1.2);
    }
    x.restore();
  });
  AT = tex(c);
  return AT;
}

const uvAt = (k, a, b, rot = 0) => {
  let na = a;
  let nb = b;
  for (let i = 0; i < (((rot % 4) + 4) % 4); i++) [na, nb] = [-nb, na];
  const i = CL.indexOf(k);
  const S = (AP - 2 * PD) / AP / AN;
  return [((i % AN) + 0.5) / AN + (na * S) / 2, 1 - (((i / AN) | 0) + 0.5) / AN + (nb * S) / 2];
};

const geom = (p, n, t, ix) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  if (t) g.setAttribute('uv', new T.Float32BufferAttribute(t, 2));
  if (ix) g.setIndex(ix);
  return g;
};

export function quads(L) {
  const p = [];
  const n = [];
  const t = [];
  const ix = [];
  for (const f of L) {
    const o = p.length / 3;
    const h = (f.s || 1) / 2;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.push(...f.c.map((v, i) => v + f.r[i] * a * h + f.u[i] * b * h));
      n.push(...f.n);
      t.push(...uvAt(f.k, a, b, f.rot));
    }
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return geom(p, n, t, ix);
}

export const card = (o = {}) => new T.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.86, envMapIntensity: 0.9, ...o });
const sh = (m, r = true) => {
  m.castShadow = m.receiveShadow = r;
  m.frustumCulled = false;
  return m;
};

const F6 = [
  ...G.VIEW,
  { n: [0, 0, -1], u: [0, 1, 0], r: [-1, 0, 0] },
  { n: [0, -1, 0], u: [0, 0, 1], r: [1, 0, 0] },
  { n: [-1, 0, 0], u: [0, 1, 0], r: [0, 0, 1] },
];

export const cubeGeo = (o) =>
  quads(F6.map((v, k) => ({ c: v.n.map((a) => 0.5 + a / 2), ...v, k: k < 3 ? o[k].s : 'blank', rot: k < 3 ? o[k].rot : 0 })));

export function blockGeo(cells, grey, lab, shrink = 0) {
  const S = G.pset(cells);
  const L = [];
  for (const p of cells) {
    for (const v of F6) {
      if (!shrink && S.has(G.K(G.add(p, v.n)))) continue;
      const k = G.K(p);
      L.push({
        c: p.map((a, i) => a + 0.5 + (v.n[i] * (1 - shrink)) / 2),
        ...v,
        s: 1 - shrink,
        k: grey?.has(k) ? 'grey' : lab?.get(k) && v.n[2] === 1 ? lab.get(k) : 'blk',
      });
    }
  }
  return quads(L);
}

export function bodyGeo(cells) {
  const S = G.pset(cells);
  const L = [];
  for (const p of cells) {
    for (const v of F6) {
      if (!S.has(G.K(G.add(p, v.n)))) L.push({ c: p.map((a, i) => a + 0.5 + v.n[i] / 2), ...v, k: 'no' });
    }
  }
  return quads(L);
}

export function bodyEdges(cells) {
  const S = G.pset(cells);
  const has = (p) => S.has(G.K(p));
  const m = new Map();
  for (const p of cells) {
    for (const v of F6) {
      if (has(G.add(p, v.n))) continue;
      const ct = p.map((a, i) => a + 0.5 + v.n[i] / 2);
      for (const [d, e] of [[v.r, v.u], [G.neg(v.r), v.u], [v.u, v.r], [G.neg(v.u), v.r]]) {
        const q = G.add(p, d);
        if (has(q) && !has(G.add(q, v.n))) continue;
        const a = ct.map((c, i) => c + d[i] / 2 + e[i] / 2);
        const b = ct.map((c, i) => c + d[i] / 2 - e[i] / 2);
        m.set([G.K(a), G.K(b)].sort().join('|'), [a, b]);
      }
    }
  }
  return [...m.values()];
}

export function edgeGeo(segs, r) {
  const p = [];
  const ix = [];
  for (const [a, b] of segs) {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    if (d.lengthSq() < 1e-10) continue;
    d.normalize();
    const x = (Math.abs(d.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0)).cross(d).normalize();
    const y = d.clone().cross(x);
    const o = p.length / 3;
    A.addScaledVector(d, -r * 0.6);
    B.addScaledVector(d, r * 0.6);
    for (const E of [A, B]) {
      for (let i = 0; i < 5; i++) {
        const t = (i / 5) * Math.PI * 2;
        p.push(
          E.x + (x.x * Math.cos(t) + y.x * Math.sin(t)) * r,
          E.y + (x.y * Math.cos(t) + y.y * Math.sin(t)) * r,
          E.z + (x.z * Math.cos(t) + y.z * Math.sin(t)) * r,
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5;
      ix.push(o + i, o + 5 + i, o + 5 + j, o + i, o + 5 + j, o + j);
    }
  }
  const g = geom(p, null, null, ix);
  g.computeVertexNormals();
  return g;
}

export const inkMat = (o = {}) => new T.MeshStandardMaterial({ color: INK, roughness: 0.9, envMapIntensity: 0.4, ...o });

const flat = (F) => {
  const p = [];
  const c = [0, 0.9, 0];
  for (const f of F) {
    const n = G.cross(G.sub(f[1], f[0]), G.sub(f[2], f[0]));
    const w = G.dot(n, G.sub(f[0], c)) < 0 ? [...f].reverse() : f;
    for (let i = 1; i < w.length - 1; i++) p.push(...w[0], ...w[i], ...w[i + 1]);
  }
  const g = geom(p);
  g.computeVertexNormals();
  return g;
};

const rg = (R, y, n = 72) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const b = ((i + 1) / n) * Math.PI * 2;
    return [
      [R * Math.cos(a), y, R * Math.sin(a)],
      [R * Math.cos(b), y, R * Math.sin(b)],
    ];
  });

export function solidParts(k) {
  const S = SOL[k] || HOL[k];
  let g;
  let E = [];
  const la = (p) => new T.LatheGeometry(p.map((a) => new T.Vector2(...a)), 96).toNonIndexed();
  const segs = (ps) => {
    const o = [];
    const ns = [];
    for (const p of ps) {
      const gg = la(p);
      o.push(...gg.attributes.position.array);
      ns.push(...gg.attributes.normal.array);
      gg.dispose();
    }
    return geom(o, ns);
  };
  const bowl = Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * (Math.PI / 2);
    return [Math.max(0.0001, 0.75 * Math.sin(a)), 2 - 0.75 * Math.cos(a)];
  });
  if (k === 'cyl') {
    g = segs([[[0, 0], [1, 0]], [[1, 0], [1, 2]], [[1, 2], [0, 2]]]);
    E = [...rg(1, 0), ...rg(1, 2)];
  } else if (k === 'cone') {
    g = segs([[[0, 0], [1.1, 0]], [[1.1, 0], [0.0001, 2.2]]]);
    E = rg(1.1, 0);
  } else if (k === 'tube') {
    g = segs([[[0.55, 0], [1, 0]], [[1, 0], [1, 2]], [[1, 2], [0.55, 2]], [[0.55, 2], [0.55, 0]]]);
    E = [...rg(1, 0), ...rg(1, 2), ...rg(0.55, 2), ...rg(0.55, 0)];
  } else if (k === 'funnel') {
    g = segs([[[0, 0], [1, 0]], [[1, 0], [1, 2]], [[1, 2], [0.78, 2]], [[0.78, 2], [0.0001, 0.6]]]);
    E = [...rg(1, 0), ...rg(1, 2), ...rg(0.78, 2)];
  } else if (k === 'bowl') {
    g = segs([[[0, 0], [1, 0]], [[1, 0], [1, 2]], [[1, 2], [0.75, 2]], [...bowl].reverse()]);
    E = [...rg(1, 0), ...rg(1, 2), ...rg(0.75, 2)];
  } else {
    const fe = (F) => {
      const m = new Map();
      for (const f of F) {
        f.forEach((a, i) => {
          const b = f[(i + 1) % f.length];
          m.set([a, b].map((p) => p.map((v) => v.toFixed(3)).join()).sort().join('|'), [a, b]);
        });
      }
      return [...m.values()];
    };
    E = fe(S.out);
    if (k === 'block') {
      const s = new T.Shape().moveTo(-1, -1).lineTo(1, -1).lineTo(1, 1).lineTo(-1, 1).lineTo(-1, -1);
      s.holes.push(new T.Path().absarc(0, 0, 0.6, 0, Math.PI * 2));
      g = new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 48 });
      g.rotateX(-Math.PI / 2);
      E.push(...rg(0.6, 2), ...rg(0.6, 0));
    } else {
      g = flat(S.out);
    }
  }
  return { g, E, S };
}

const box3 = (p) => {
  const b = new T.Box3();
  b.setFromBufferAttribute(p.attributes.position);
  return b;
};

export class Pop {
  constructor(st, geo, { u, ob = OBF, ox, oz, edges, mat }) {
    this.st = st;
    this.u = u;
    this.ob = ob;
    this.o = [ox, oz];
    const g = (this.g = new T.Group());
    g.matrixAutoUpdate = false;
    this.mat = mat || card({ map: atlas() });
    this.m = sh(new T.Mesh(geo, this.mat));
    g.add(this.m);
    if (edges) {
      this.em = inkMat();
      this.e = sh(new T.Mesh(edgeGeo(edges, 0.02 / u), this.em), false);
      g.add(this.e);
    }
    const b = box3(geo);
    this.c = b.getCenter(new V3());
    this.zf = b.max.z;
    this.b = b;
    st.s.add(g);
    this.pose();
  }

  pose({ t = 0, p = [0, 0, 0], q = [0, 0, 0, 1], s = 1, show, sq = 0, tint } = {}) {
    if (tint) this.mat.color.set(tint);
    const a = this.ob[0];
    const b = this.ob[1];
    const u = this.u;
    const th = (t * Math.PI) / 2;
    const e = (1 - t) * 0.012;
    const l = (x, y) => x + (y - x) * t;
    const X = [u, e * a * u, 0];
    const Y = [0, (Math.sin(th) + e * b) * u, -Math.cos(th) * u];
    const Z = [l(-a, 0) * u, e * u, l(b, 1) * u];
    const m = new M4().set(
      X[0], Y[0], Z[0], this.o[0] - a * this.zf * u * t,
      X[1], Y[1], Z[1], 0.012,
      X[2], Y[2], Z[2], this.o[1] + (b - 1) * this.zf * u * t,
      0, 0, 0, 1,
    );
    if (sq || q[3] !== 1 || s !== 1 || p[0] || p[1] || p[2]) {
      const w = this.c.clone().applyMatrix4(m);
      const k = new M4()
        .compose(new V3(w.x + p[0], w.y + p[1], w.z + p[2]), new Q4(...q), new V3(s, s, s))
        .multiply(new M4().makeTranslation(-w.x, -w.y, -w.z));
      m.premultiply(k);
      if (sq) {
        const y = w.y + p[1];
        const f = 1 - sq * 0.985;
        m.premultiply(
          new M4().makeTranslation(0, y, 0).multiply(new M4().makeScale(1, f, 1)).multiply(new M4().makeTranslation(0, -y, 0)),
        );
      }
    }
    this.g.matrix.copy(m);
    this.g.matrixWorldNeedsUpdate = true;
    this.g.visible = show ?? t > 0.002;
    this.t = t;
  }

  at(p) {
    return new V3(
      this.o[0] + (p[0] - this.ob[0] * this.zf) * this.u,
      p[1] * this.u + 0.012,
      this.o[1] + (p[2] + (this.ob[1] - 1) * this.zf) * this.u,
    );
  }

  get ctr() {
    return this.at(this.c.toArray());
  }

  free() {
    this.st.s.remove(this.g);
    this.g.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose?.();
    });
  }
}

export function ghost(st, f, o, hole) {
  const S = st.lite ? 80 : 120;
  const p = 0.12;
  const w = f.w + 2 * p;
  const h = f.h + 2 * p;
  const c = cv(Math.ceil(w * S), Math.ceil(h * S));
  const x = c.getContext('2d');
  x.scale(S, S);
  if (hole) {
    x.translate(p, p);
    hole(x);
  } else {
    x.fillStyle = COL.paper;
    x.fillRect(0, 0, w, h);
    x.globalAlpha = 0.16;
    x.translate(p + f.org[0], p + f.org[1]);
    f.draw(x);
  }
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshStandardMaterial({
      map: tex(c),
      transparent: true,
      roughness: 0.93,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(o.x + f.x + f.w / 2, 0.006, o.z + f.y + f.h / 2);
  m.receiveShadow = true;
  m.renderOrder = 1;
  m.visible = false;
  st.s.add(m);
  return {
    m,
    set(a) {
      m.visible = a > 0.01;
      m.material.opacity = Math.min(1, a);
    },
    free() {
      st.s.remove(m);
      m.geometry.dispose();
      m.material.map.dispose();
      m.material.dispose();
    },
  };
}

export class Net {
  constructor(st, panels, { u, ox, oz, w, h, ang, cen, paint }) {
    this.st = st;
    this.u = u;
    this.o = [ox, oz];
    this.P = panels;
    this.ang = ang;
    this.cen = new V3(...cen);
    const S = (this.S = st.lite ? 110 : 170);
    this.cv = cv(Math.ceil(w * u * S), Math.ceil(h * u * S));
    this.w = w;
    this.h = h;
    this.tx = tex(this.cv);
    this.paintFn = paint;
    this.g = new T.Group();
    this.g.matrixAutoUpdate = false;
    st.s.add(this.g);
    this.mat = card({ map: this.tx });
    this.mb = card({ color: '#f3efe6' });
    const th = 0.03 / u;
    this.M = panels.map((q) => {
      const n = q.p.length;
      const ps = [];
      const uv = [];
      const ix = [];
      const pb = [];
      const ib = [];
      const c = [0, 1].map((k) => q.p.reduce((s, p) => s + p[k], 0) / n);
      const ar = q.p.reduce((s, a, i) => {
        const b = q.p[(i + 1) % n];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0);
      const R = ar > 0 ? [...q.p].reverse() : q.p;
      for (const [x, z] of R) {
        ps.push(x, 0, z);
        uv.push(x / w, 1 - z / h);
      }
      for (let k = 1; k < n - 1; k++) ix.push(0, k, k + 1);
      for (const [x, z] of R) pb.push(x, -0.0005, z);
      for (const [x, z] of R) {
        const f = 1 - (th * 1.6) / Math.hypot(x - c[0], z - c[1]);
        pb.push(c[0] + (x - c[0]) * f, -th, c[1] + (z - c[1]) * f);
      }
      for (let k = 1; k < n - 1; k++) ib.push(n, n + k + 1, n + k);
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n;
        ib.push(k, n + k, n + j, k, n + j, j);
      }
      const gb = geom(pb, null, null, ib).toNonIndexed();
      gb.computeVertexNormals();
      const gt = geom(ps, ps.map((_, k) => (k % 3 === 1 ? 1 : 0)), uv, ix);
      const g = new T.Group();
      g.matrixAutoUpdate = false;
      const top = sh(new T.Mesh(gt, this.mat));
      const bk = sh(new T.Mesh(gb, this.mb));
      g.add(top, bk);
      this.g.add(g);
      g.top = top;
      g.bk = bk;
      return g;
    });
    this.sg = panels.map((q) => {
      if (q.par == null || q.par < 0) return 0;
      const [A, B] = q.e;
      const c = [0, 1].map((k) => q.p.reduce((s, p) => s + p[k], 0) / q.p.length);
      const ax = [B[0] - A[0], 0, B[1] - A[1]];
      const r = [c[0] - A[0], 0, c[1] - A[1]];
      return ax[2] * r[0] - ax[0] * r[2] > 0 ? -1 : 1;
    });
    this.ord = [];
    const seen = new Set();
    while (this.ord.length < panels.length) {
      panels.forEach((q, i) => {
        if (!seen.has(i) && (q.par == null || q.par < 0 || seen.has(q.par))) {
          seen.add(i);
          this.ord.push(i);
        }
      });
    }
    this.paint();
    this.pose();
  }

  paint(marks) {
    const x = this.cv.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#fffdf8';
    x.fillRect(0, 0, this.cv.width, this.cv.height);
    x.scale(this.S, this.S);
    this.paintFn(x);
    marks?.(x);
    this.tx.needsUpdate = true;
    this.st.touch();
  }

  mats(f) {
    const o = [];
    for (const i of this.ord) {
      const q = this.P[i];
      if (q.par == null || q.par < 0) {
        o[i] = new M4();
        continue;
      }
      const [A, B] = q.e;
      const ax = new V3(B[0] - A[0], 0, B[1] - A[1]).normalize();
      const ff = Array.isArray(f) ? f[i] : f;
      o[i] = o[q.par]
        .clone()
        .multiply(new M4().makeTranslation(A[0], 0, A[1]))
        .multiply(new M4().makeRotationAxis(ax, this.sg[i] * ff * (q.ang ?? this.ang)))
        .multiply(new M4().makeTranslation(-A[0], 0, -A[1]));
    }
    return o;
  }

  get flatC() {
    return [this.o[0] + this.cen.x * this.u, this.cen.y * this.u + 0.012, this.o[1] + this.cen.z * this.u];
  }

  pose({ f = 0, c, q = [0, 0, 0, 1], s = 1, show = false, hide } = {}) {
    this.g.visible = show;
    if (!show) return;
    const C = c || this.flatC;
    this.g.matrix
      .compose(new V3(...C), new Q4(...q), new V3().setScalar(this.u * s))
      .multiply(new M4().makeTranslation(-this.cen.x, -this.cen.y, -this.cen.z));
    this.g.matrixWorldNeedsUpdate = true;
    this.mats(f).forEach((m, i) => {
      this.M[i].matrix.copy(m);
      this.M[i].matrixWorldNeedsUpdate = true;
      this.M[i].visible = hide !== i;
    });
  }

  free() {
    this.st.s.remove(this.g);
    this.tx.dispose();
    this.mat.dispose();
    this.mb.dispose();
    for (const g of this.M) g.children.forEach((m) => m.geometry.dispose());
  }
}

export const cubePanels = (cells) => {
  const F = G.fold(cells);
  return cells.map(([x, y], i) => {
    const p = F.par[i];
    const d = F.dir[i];
    let e;
    if (p >= 0) {
      const cx = x + 0.5 - d[0] / 2;
      const cy = y + 0.5 - d[1] / 2;
      e = d[0] ? [[cx, cy - 0.5], [cx, cy + 0.5]] : [[cx - 0.5, cy], [cx + 0.5, cy]];
    }
    return { p: [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], par: p, e };
  });
};

export const cubeCen = (cells) => {
  const b = cells[G.fold(cells).base];
  return [b[0] + 0.5, -0.5, b[1] + 0.5];
};

export class Cut {
  constructor(st, k, { u, ox, oz }) {
    const { g, E, S } = solidParts(k);
    this.S = S;
    this.k = k;
    this.st = st;
    this.u = u;
    this.ob = isRound(k) ? OBR : OBF;
    this.o = [ox, oz];
    const b = box3(g);
    this.b = b;
    this.zf = b.max.z;
    this.c = b.getCenter(new V3());
    this.gr = new T.Group();
    st.s.add(this.gr);
    const eg = edgeGeo(E, 0.0145 / u);
    this.pl = [new T.Plane(), new T.Plane()];
    this.h = [0, 1].map((i) => {
      const G0 = new T.Group();
      G0.matrixAutoUpdate = false;
      const m = card({ side: T.DoubleSide, shadowSide: T.DoubleSide, clippingPlanes: [this.pl[i]], clipShadows: true });
      const e = inkMat({ clippingPlanes: [this.pl[i]] });
      const cm = new T.MeshStandardMaterial({
        color: COL.red,
        roughness: 0.72,
        side: T.DoubleSide,
        envMapIntensity: 0.7,
        emissive: COL.red,
        emissiveIntensity: 0.38,
      });
      const cap = sh(new T.Mesh(new T.BufferGeometry(), cm));
      const ce = sh(new T.Mesh(new T.BufferGeometry(), inkMat({ color: '#5c120a' })), false);
      const cg = new T.Group();
      cg.matrixAutoUpdate = false;
      cg.add(cap, ce);
      G0.add(sh(new T.Mesh(g, m)), sh(new T.Mesh(eg, e), false), cg);
      if (isRound(k)) {
        const w = 0.021 / u;
        const sg =
          k === 'cone'
            ? new T.LatheGeometry([new T.Vector2(1.1 + w * 1.12, 0), new T.Vector2(0.0001, 2.2 + w * 2.2)], 96)
            : new T.LatheGeometry([new T.Vector2(1 + w, 0), new T.Vector2(1 + w, 2)], 96);
        const hm = new T.MeshBasicMaterial({ color: '#24211f', side: T.BackSide, clippingPlanes: [this.pl[i]] });
        const o = sh(new T.Mesh(sg, hm), false);
        G0.add(o);
        e.shell = hm;
      }
      this.gr.add(G0);
      return { G0, m, e, cap, ce, cg };
    });
    const fr = [];
    const q = 1;
    for (const [a, b] of [[[-q, -q], [q, -q]], [[q, -q], [q, q]], [[q, q], [-q, q]], [[-q, q], [-q, -q]]]) {
      fr.push([[...a, 0], [...b, 0]]);
    }
    this.fr = sh(
      new T.Mesh(
        edgeGeo(fr, 0.012),
        new T.MeshStandardMaterial({ color: COL.red, roughness: 0.5, emissive: COL.red, emissiveIntensity: 0.6 }),
      ),
      false,
    );
    this.fm = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({ color: COL.red, transparent: true, opacity: 0.09, side: T.DoubleSide, depthWrite: false }),
    );
    this.fg = new T.Group();
    this.fg.matrixAutoUpdate = false;
    this.fg.add(this.fr, this.fm);
    this.gr.add(this.fg);
    this.fly = sh(
      new T.Mesh(
        new T.BufferGeometry(),
        new T.MeshStandardMaterial({ color: COL.red, roughness: 0.72, side: T.DoubleSide, envMapIntensity: 0.7 }),
      ),
    );
    this.fly.matrixAutoUpdate = false;
    this.gr.add(this.fly);
    this.pose({});
  }

  cap(pl) {
    const id = JSON.stringify(pl);
    if (this.id === id) return this.poly;
    this.id = id;
    const P = (this.poly = G.sect(this.S, pl));
    const sg = [];
    const sp = P.map((g) => {
      const s = new T.Shape(g[0].map((p) => new T.Vector2(...p)));
      for (const h of g.slice(1)) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p))));
      for (const r of g) r.forEach((a, i) => sg.push([[...a, 0], [...r[(i + 1) % r.length], 0]]));
      return s;
    });
    this.geoC?.dispose();
    this.geoE?.dispose();
    this.geoC = new T.ShapeGeometry(sp);
    this.geoE = edgeGeo(sg, 0.012 / this.u);
    for (const h of this.h) {
      h.cap.geometry = this.geoC;
      h.ce.geometry = this.geoE;
    }
    this.fly.geometry = this.geoC;
    return P;
  }

  frame(pl) {
    const { n, u, v } = G.basis(pl.n);
    const L = G.len(pl.n);
    const d = pl.d / L;
    return new M4().set(u[0], v[0], n[0], n[0] * d, u[1], v[1], n[1], n[1] * d, u[2], v[2], n[2], n[2] * d, 0, 0, 0, 1);
  }

  pose({ t = 0, pl, cut = 0, gap = 0, plane = 0, p = [0, 0, 0], q = [0, 0, 0, 1], s = 1, fly = 0, to, fs = 1, side = [0.8, 0.25, -0.55] } = {}) {
    Pop.prototype.pose.call(
      (this.pp ??= Object.assign(Object.create(Pop.prototype), {
        u: this.u,
        ob: this.ob,
        o: this.o,
        zf: this.zf,
        c: this.c,
        g: { matrix: new M4() },
      })),
      { t, p, q, s },
    );
    const M = this.pp.g.matrix;
    this.gr.visible = t > 0.002;
    if (!this.gr.visible) return;
    const on = cut > 0.001 && pl;
    if (pl) this.cap(pl);
    const n = pl ? G.basis(pl.n).n : [0, 1, 0];
    this.h.forEach((h, i) => {
      const sg = i ? -1 : 1;
      let of = [0, 0, 0];
      if (on && i === 0) {
        const k = G.dot(side, n) < 0 ? -1 : 1;
        of = G.add(G.mul(n, Math.min(gap, 0.3)), G.mul([side[0] * k, Math.abs(side[1]), side[2] * k], Math.max(0, gap - 0.3)));
      }
      h.G0.matrix.copy(M).multiply(new M4().makeTranslation(...of));
      h.G0.matrixWorldNeedsUpdate = true;
      h.G0.visible = i === 0 || on;
      h.m.clippingPlanes = h.e.clippingPlanes = on ? [this.pl[i]] : null;
      if (h.e.shell) h.e.shell.clippingPlanes = h.m.clippingPlanes;
      h.cg.visible = !!on;
      if (on) {
        h.cg.matrix.copy(this.frame(pl));
        h.cg.matrixWorldNeedsUpdate = true;
        const L = G.len(pl.n);
        const nn = new V3(...n).multiplyScalar(sg);
        this.pl[i].normal.copy(nn);
        this.pl[i].constant = (-pl.d / L) * sg;
        this.pl[i].applyMatrix4(h.G0.matrix);
      }
    });
    this.fg.visible = plane > 0.01 && !!pl;
    if (this.fg.visible) {
      const cc = this.c.toArray();
      const nn = n;
      const d = pl.d / G.len(pl.n);
      const k = d - G.dot(nn, cc);
      const o = G.add(cc, G.mul(nn, k));
      const { u, v } = G.basis(pl.n);
      const z = 1.75;
      this.fg.matrix
        .copy(M)
        .multiply(new M4().set(u[0] * z, v[0] * z, nn[0], o[0], u[1] * z, v[1] * z, nn[1], o[1], u[2] * z, v[2] * z, nn[2], o[2], 0, 0, 0, 1));
      this.fg.matrixWorldNeedsUpdate = true;
      this.fm.material.opacity = 0.1 * plane;
      this.fr.visible = plane > 0.3;
    }
    this.fly.visible = fly > 0.002 && !!on;
    if (this.fly.visible) {
      const a = M.clone().multiply(this.frame(pl));
      const A = new V3();
      const B = new Q4();
      const C = new V3();
      a.decompose(A, B, C);
      const b = new M4().makeBasis(new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0));
      const q2 = new Q4().setFromRotationMatrix(b);
      const P = A.clone().lerp(new V3(to[0], 0.03, to[1]), fly);
      P.y += Math.sin(fly * Math.PI) * 1.6;
      this.fly.matrix.compose(P, B.slerp(q2, fly), C.lerp(new V3(fs, fs, fs), fly));
      this.fly.matrixWorldNeedsUpdate = true;
    }
  }

  at(p) {
    return Pop.prototype.at.call(this, p);
  }

  get ctr() {
    return this.at(this.c.toArray());
  }

  free() {
    this.st.s.remove(this.gr);
    this.geoC?.dispose();
    this.geoE?.dispose();
    this.gr.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose?.();
    });
  }
}

export const dot = (st, r = 0.07) => {
  const m = sh(new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ color: COL.red, roughness: 0.4 })));
  m.visible = false;
  st.s.add(m);
  return m;
};

export function frameGeo(w = 0.09) {
  const s = new T.Shape().moveTo(-0.5, -0.5).lineTo(0.5, -0.5).lineTo(0.5, 0.5).lineTo(-0.5, 0.5).lineTo(-0.5, -0.5);
  const i = 0.5 - w;
  s.holes.push(new T.Path().moveTo(-i, -i).lineTo(-i, i).lineTo(i, i).lineTo(i, -i).lineTo(-i, -i));
  return new T.ShapeGeometry(s);
}

export const redMat = (o = {}) =>
  new T.MeshStandardMaterial({ color: COL.red, roughness: 0.7, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, ...o });

export const qOf = (R) => {
  const m = new M4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1);
  return new Q4().setFromRotationMatrix(m).toArray();
};

export function popsOf(st, q, L, o) {
  const out = {};
  for (const f of L) {
    const b = { u: f.u, ob: f.ob, ox: o.x + f.ox, oz: o.z + f.oy };
    const T0 = q.type;
    let m = null;
    if ((T0 === 'fold' || T0 === 'turn') && f.k !== undefined) m = new Pop(st, cubeGeo(q.opts[f.k]), b);
    if (T0 === 'patch' && f.id === 'pic') m = new Pop(st, cubeGeo(q.pic), b);
    if ((T0 === 'sect' || T0 === 'hol') && f.id === 'solid') m = new Cut(st, q.sol, b);
    if (T0 === 'prism' && f.id === 'solid') {
      const sk = q.kind === 'triprism' ? 'tri' : q.kind === 'sqpyr' ? 'pyr' : 'cube';
      const { g, E } = solidParts(sk);
      m = new Pop(st, g, { ...b, edges: E, mat: card() });
    }
    if (T0 === 'round' && f.id === 'solid') {
      const { g, E } = solidParts(q.shape);
      m = new Pop(st, g, { ...b, edges: E, mat: card() });
    }
    if (T0 === 'paint' && f.id === 'solid') {
      const allCells = q.cells.map((x) => x.p);
      m = new Pop(st, blockGeo(allCells), b);
    }
    if (T0 === 'view' && f.id === 'solid') m = new Pop(st, bodyGeo(q.c), { ...b, edges: bodyEdges(q.c) });
    if (T0 === 'pack') m = new Pop(st, blockGeo(f.k !== undefined ? q.opts[f.k].c : q.pic[+f.id[1]]), b);
    if (T0 === 'grey') {
      m = new Pop(
        st,
        f.id === 'S'
          ? blockGeo(q.S, new Set([G.K(q.ga), G.K(q.gb)]))
          : f.id === 'p0'
            ? blockGeo(q.pa, new Set([G.K(q.gpa)]))
            : blockGeo(q.pb, null, new Map(q.opts.map((p, k) => [G.K(p), 'ABCD'[k]]))),
        b,
      );
    }
    if (m) {
      m.f = f;
      m.gh = ghost(st, f, o);
      out[f.id] = m;
    }
  }
  return out;
}
