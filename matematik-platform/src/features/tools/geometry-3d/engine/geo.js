// Geometri çekirdeği: 3B döndürmeler, küp ve dörtyüzlü açınımları, birim küpler ve düzlem kesitleri.
// Upstream MIT çekirdeğinden uyarlanmıştır (bkz. LICENSE-MIT.txt).
import pc from 'polygon-clipping';

export const rng = (s) => {
  let a = s >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.get = () => a >>> 0;
  r.i = (n) => Math.floor(r() * n);
  r.pick = (arr) => arr[r.i(arr.length)];
  r.shuf = (arr) => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = r.i(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return r;
};

export const add = (a, b) => a.map((v, i) => v + b[i]);
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const mul = (a, k) => a.map((v) => v * k);
export const neg = (a) => a.map((v) => -v || 0);
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a) => Math.hypot(...a);
export const norm = (a) => mul(a, 1 / len(a));
export const eq = (a, b) => a.every((v, i) => v === b[i]);
export const K = (a) => a.join();

// 24 küp döndürme matrisi (tam sayı matrisleri, satır biçiminde: R[i]·v)
export const ROT = (() => {
  const ax = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const o = [];
  for (const x of ax) {
    for (const y of ax) {
      if (!dot(x, y)) {
        const z = cross(x, y).map((v) => v || 0);
        o.push([
          [x[0], y[0], z[0]],
          [x[1], y[1], z[1]],
          [x[2], y[2], z[2]],
        ]);
      }
    }
  }
  return o;
})();

export const app = (R, v) =>
  [0, 1, 2].map((i) => R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2] || 0);
export const matMul = (A, B) =>
  A.map((r) =>
    [0, 1, 2].map(
      (j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j] || 0,
    ),
  );
export const inv = (R) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => R[j][i]));

// Yüz desenleri: o = dönme simetrisi derecesi (1: 4 yön farklı; 2: 180° dönünce aynı; 4: her yönde aynı)
export const SYM = {
  tri: { n: 'siyah üçgen', o: 1 },
  dia: { n: 'köşegen çizgi', o: 2 },
  dot: { n: 'köşedeki nokta', o: 1 },
  cir: { n: 'çember', o: 4 },
  plus: { n: 'artı', o: 4 },
  bars: { n: 'çift paralel çizgi', o: 2 },
  half: { n: 'yarı boyalı yüz', o: 1 },
  arrow: { n: 'ok', o: 1 },
  tee: { n: 'T şekli', o: 1 },
  sq: { n: 'siyah kare', o: 4 },
  blank: { n: 'boş yüz', o: 4 },
  ell: { n: 'L köşesi', o: 1 },
};

const rk = (s, r) => s + ((((r % 4) + 4) % 4) % { 1: 4, 2: 2, 4: 1 }[SYM[s].o]);

// Küpün 11 farklı açınımı (x sağa, y aşağı)
export const NETS = [
  [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];

export const NETK = [
  '1-4-1', '1-4-1', '1-4-1', '1-4-1', '1-4-1', '1-4-1',
  '2-3-1', '2-3-1', '2-3-1', '2-2-2', '3-3',
];

export function varNet(cells, q, flip) {
  const c = cells.map(([x, y]) => {
    let nx = x;
    let ny = y;
    if (flip) nx = -nx;
    for (let i = 0; i < q; i++) [nx, ny] = [-ny, nx];
    return [nx, ny];
  });
  const mx = Math.min(...c.map((p) => p[0]));
  const my = Math.min(...c.map((p) => p[1]));
  return c.map(([x, y]) => [x - mx, y - my]);
}

// Açınımı dış yüzey dışta kalacak biçimde aşağı katlar
export function fold(cells) {
  const at = new Map(cells.map((c, i) => [K(c), i]));
  const base = cells
    .map((c, i) => [
      i,
      [[1, 0], [-1, 0], [0, 1], [0, -1]].filter((d) => at.has(K(add(c, d)))).length,
    ])
    .sort((a, b) => b[1] - a[1])[0][0];
  const f = Array(6);
  const par = Array(6).fill(-1);
  const dir = Array(6);
  f[base] = { n: [0, 1, 0], r: [1, 0, 0], u: [0, 0, -1] };
  const q = [base];
  const ord = [base];
  while (q.length) {
    const i = q.shift();
    const { n, r, u } = f[i];
    for (const [d, g] of [
      [[1, 0], { n: r, r: neg(n), u }],
      [[-1, 0], { n: neg(r), r: n, u }],
      [[0, -1], { n: u, r, u: neg(n) }],
      [[0, 1], { n: neg(u), r, u: n }],
    ]) {
      const j = at.get(K(add(cells[i], d)));
      if (j === undefined || f[j]) continue;
      f[j] = g;
      par[j] = i;
      dir[j] = d;
      q.push(j);
      ord.push(j);
    }
  }
  return { f, par, dir, base, ord };
}

export const upVec = (fr, rot) => [fr.u, fr.r, neg(fr.u), neg(fr.r)][((rot % 4) + 4) % 4];

// Görünen üç yüz: ön, üst, sağ
export const VIEW = [
  { n: [0, 0, 1], u: [0, 1, 0], r: [1, 0, 0] },
  { n: [0, 1, 0], u: [0, 0, -1], r: [1, 0, 0] },
  { n: [1, 0, 0], u: [0, 1, 0], r: [0, 0, -1] },
];
export const VN = ['ön yüz', 'üst yüz', 'sağ yüz'];

export function cubeOf(net) {
  const F = fold(net.cells);
  return net.cells.map((_, i) => ({
    s: net.sym[i],
    n: F.f[i].n,
    up: upVec(F.f[i], net.rot[i]),
    i,
  }));
}

export function look(cube, R) {
  return VIEW.map((v) => {
    const c = cube.find((x) => eq(app(R, x.n), v.n));
    const up = app(R, c.up);
    const rot = eq(up, v.u) ? 0 : eq(up, v.r) ? 1 : eq(up, neg(v.u)) ? 2 : 3;
    return { s: c.s, rot, i: c.i };
  });
}

export const vkey = (v) => v.map((f) => rk(f.s, f.rot)).join('|');
export const views = (cube) => new Set(ROT.map((R) => vkey(look(cube, R))));

export function judge(cube, opt) {
  let best = null;
  for (const R of ROT) {
    const v = look(cube, R);
    const bad = [0, 1, 2].filter((k) => rk(v[k].s, v[k].rot) !== rk(opt[k].s, opt[k].rot));
    const same = v.filter((f, k) => f.s === opt[k].s).length;
    const sc = (3 - bad.length) * 10 + same;
    if (!best || sc > best.sc) best = { R, v, bad, sc };
  }
  if (!best.bad.length) return { ok: true, ...best };
  const byS = (s) => cube.find((c) => c.s === s);
  for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
    const A = byS(opt[a].s);
    const B = byS(opt[b].s);
    if (A && B && A !== B && eq(A.n, neg(B.n))) {
      return { ok: false, why: 'opp', pair: [a, b], ...best };
    }
  }
  const cs = opt.map((o) => byS(o.s));
  if (cs.every(Boolean) && new Set(cs).size === 3) {
    const d = dot(cross(cs[2].n, cs[1].n), cs[0].n);
    if (d < 0) return { ok: false, why: 'mir', ...best };
  }
  return { ok: false, why: 'rot', ...best };
}

export function corner(cells, R) {
  const F = fold(cells);
  const p = app(inv(R), [1, 1, 1]);
  return cells.map((_, i) => {
    const g = F.f[i];
    return dot(g.n, p) > 0 ? [dot(g.r, p), -dot(g.u, p)] : null;
  });
}

export const opposite = (cells) => {
  const F = fold(cells);
  const o = [];
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      if (eq(F.f[i].n, neg(F.f[j].n))) o.push([i, j]);
    }
  }
  return o;
};

// Düzgün dörtyüzlü: 0-3 köşeleri, dıştan saat yönünün tersine yüzler
export const TF = [[1, 2, 3], [0, 3, 2], [0, 1, 3], [0, 2, 1]];
export const TROT = (() => {
  const o = [];
  const P = (a, k) => {
    if (k === 4) {
      let invC = 0;
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) if (a[i] > a[j]) invC++;
      }
      if (invC % 2 === 0) o.push([...a]);
      return;
    }
    for (let i = k; i < 4; i++) {
      [a[k], a[i]] = [a[i], a[k]];
      P(a, k + 1);
      [a[k], a[i]] = [a[i], a[k]];
    }
  };
  P([0, 1, 2, 3], 0);
  return o;
})();

export const tkey = (t) =>
  TROT.map((g) => {
    const o = [];
    t.forEach((c, f) => {
      o[g[f]] = c.s + (c.p == null ? '' : g[c.p]);
    });
    return o.join('|');
  }).sort()[0];

const T3 = Math.sqrt(3) / 2;

export function tetNet(shape, g, turn) {
  const lab = TF[3].map((v) => g[v]);
  const tri = [];
  const mk = (pts, v) => {
    const f = [0, 1, 2, 3].find((x) => !v.includes(x));
    tri.push({ pts, v, f });
    return tri.length - 1;
  };
  mk([[0, 0], [1, 0], [0.5, T3]], lab);
  const ext = (i, e) => {
    const t = tri[i];
    const a = e;
    const b = (e + 1) % 3;
    const c = (e + 2) % 3;
    const A = t.pts[a];
    const B = t.pts[b];
    const C = t.pts[c];
    const D = [A[0] + B[0] - C[0], A[1] + B[1] - C[1]];
    const j = mk([B, A, D], [t.v[b], t.v[a], t.f]);
    tri[j].par = i;
    tri[j].edge = [A, B];
    return j;
  };
  if (shape === 'tri') {
    ext(0, 0);
    ext(0, 1);
    ext(0, 2);
  } else {
    const a = ext(0, 1);
    const t = tri[a];
    const e = [0, 1, 2].find((k) => {
      const P = t.pts[k];
      const Q = t.pts[(k + 1) % 3];
      return Math.abs(P[1] - Q[1]) > 0.1 && Math.abs(P[0] + Q[0] - 2.5) < 0.01;
    });
    const b = ext(a, e);
    const t2 = tri[b];
    const e2 = [0, 1, 2].find((k) => {
      const P = t2.pts[k];
      const Q = t2.pts[(k + 1) % 3];
      return Math.abs(P[1] - Q[1]) > 0.1 && P[0] + Q[0] > 3.4;
    });
    ext(b, e2);
  }
  const s = turn ? -1 : 1;
  for (const t of tri) {
    t.pts = t.pts.map((p) => mul(p, s));
    if (t.edge) t.edge = t.edge.map((p) => mul(p, s));
  }
  const all = tri.flatMap((t) => t.pts);
  const x0 = Math.min(...all.map((p) => p[0]));
  const y0 = Math.min(...all.map((p) => p[1]));
  const mv = (p) => [p[0] - x0, p[1] - y0];
  for (const t of tri) {
    t.pts = t.pts.map(mv);
    if (t.edge) t.edge = t.edge.map(mv);
  }
  tri.w = Math.max(...tri.flatMap((t) => t.pts.map((p) => p[0])));
  tri.h = Math.max(...tri.flatMap((t) => t.pts.map((p) => p[1])));
  return tri;
}

// Birim küpler
export const pset = (c) => new Set(c.map(K));
export const pnorm = (c) => {
  const m = [0, 1, 2].map((k) => Math.min(...c.map((p) => p[k])));
  return c
    .map((p) => sub(p, m))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
};
export const pdim = (c) => [0, 1, 2].map((k) => Math.max(...c.map((p) => p[k])) + 1);
export const pkey = (c) => pnorm(c).map(K).join(';');
export const orients = (c) => {
  const m = new Map();
  for (const R of ROT) {
    const q = c.map((p) => app(R, p));
    const k = pkey(q);
    if (!m.has(k)) m.set(k, R);
  }
  return [...m.values()];
};
export const pcanon = (c) => ROT.map((R) => pkey(c.map((p) => app(R, p)))).sort()[0];
export const DIR = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
export const linked = (c) => {
  const s = pset(c);
  const q = [c[0]];
  const v = new Set([K(c[0])]);
  while (q.length) {
    const p = q.pop();
    for (const d of DIR) {
      const n = add(p, d);
      const k = K(n);
      if (s.has(k) && !v.has(k)) {
        v.add(k);
        q.push(n);
      }
    }
  }
  return v.size === c.length;
};
export const OB = [0.4, 0.36];
export const obl = (x, y, z) => [x - OB[0] * z, y - OB[1] * z];

export function allSeen(c) {
  const s = pset(c);
  const hit = (px, py) => {
    let best = null;
    let bd = -1e9;
    for (const p of c) {
      for (let k = 0; k < 3; k++) {
        const v = VIEW[k];
        if (s.has(K(add(p, v.n)))) continue;
        let x;
        let y;
        let z;
        if (k === 0) {
          z = p[2] + 1;
          x = px + OB[0] * z;
          y = py + OB[1] * z;
        } else if (k === 1) {
          y = p[1] + 1;
          z = (y - py) / OB[1];
          x = px + OB[0] * z;
        } else {
          x = p[0] + 1;
          z = (x - px) / OB[0];
          y = py + OB[1] * z;
        }
        const e = 1e-6;
        if (
          x < p[0] - e || x > p[0] + 1 + e ||
          y < p[1] - e || y > p[1] + 1 + e ||
          z < p[2] - e || z > p[2] + 1 + e
        ) continue;
        const d = OB[0] * x + OB[1] * y + z;
        if (d > bd) {
          bd = d;
          best = p;
        }
      }
    }
    return best;
  };
  const seen = new Map();
  const d = pdim(c);
  for (let px = -OB[0] * d[2]; px < d[0]; px += 0.08) {
    for (let py = -OB[1] * d[2]; py < d[1]; py += 0.08) {
      const h = hit(px, py);
      if (h) seen.set(K(h), (seen.get(K(h)) || 0) + 1);
    }
  }
  return c.map((p) => seen.get(K(p)) || 0);
}

export function frontClear(c, p) {
  const s = pset(c);
  if (s.has(K(add(p, [0, 0, 1])))) return false;
  for (const fx of [0.12, 0.5, 0.88]) {
    for (const fy of [0.12, 0.5, 0.88]) {
      const q = [p[0] + fx, p[1] + fy, p[2] + 1];
      for (let t = 0.03; t < 5; t += 0.06) {
        const w = [q[0] + OB[0] * t, q[1] + OB[1] * t, q[2] + t].map(Math.floor);
        if (s.has(K(w))) return false;
      }
    }
  }
  return true;
}

export function pack(target, pieces, cap = 1) {
  const T = pset(target);
  const tl = pnorm(target).map(K);
  const pl = pieces.map((c) => {
    const o = [];
    const seen = new Set();
    for (const R of ROT) {
      const q = c.map((p) => app(R, p));
      for (const t of target) {
        const mv = sub(t, q[0]);
        const w = q.map((p) => add(p, mv));
        const ks = w.map(K);
        if (ks.every((k) => T.has(k))) {
          const id = [...ks].sort().join(';');
          if (!seen.has(id)) {
            seen.add(id);
            o.push({ R, t: mv, ks });
          }
        }
      }
    }
    return o;
  });
  const out = [];
  const used = new Set();
  const pick = Array(pieces.length);
  const left = () => tl.find((k) => !used.has(k));
  const go = (n) => {
    if (out.length >= cap) return;
    const k = left();
    if (k === undefined) {
      if (n === pieces.length) out.push(pick.slice());
      return;
    }
    for (let i = 0; i < pieces.length; i++) {
      if (!pick[i]) {
        for (const o of pl[i]) {
          if (o.ks.includes(k) && o.ks.every((x) => !used.has(x))) {
            o.ks.forEach((x) => used.add(x));
            pick[i] = o;
            go(n + 1);
            pick[i] = undefined;
            o.ks.forEach((x) => used.delete(x));
            if (out.length >= cap) return;
          }
        }
      }
    }
  };
  if (pieces.reduce((s, c) => s + c.length, 0) !== target.length) return null;
  go(0);
  return out.length ? out : null;
}

// Dik izdüşüm: dir 0 ön, 1 üst, 2 sol
export function project(c, dir) {
  const d = pdim(c);
  const W = dir === 2 ? d[2] : d[0];
  const H = dir === 1 ? d[2] : d[1];
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  for (const [x, y, z] of c) {
    let col;
    let row;
    let dep;
    if (dir === 0) {
      col = x;
      row = H - 1 - y;
      dep = z;
    } else if (dir === 1) {
      col = x;
      row = z;
      dep = y;
    } else {
      col = z;
      row = H - 1 - y;
      dep = -x;
    }
    if (g[row][col] == null || g[row][col] < dep) g[row][col] = dep;
  }
  return g;
}

export function vlines(g) {
  const L = [];
  const H = g.length;
  const W = g[0].length;
  const at = (r, c) => (r < 0 || c < 0 || r >= H || c >= W ? null : g[r][c]);
  for (let r = 0; r <= H; r++) {
    for (let c = 0; c < W; c++) if (at(r - 1, c) !== at(r, c)) L.push([c, r, c + 1, r]);
  }
  for (let c = 0; c <= W; c++) {
    for (let r = 0; r < H; r++) if (at(r, c - 1) !== at(r, c)) L.push([c, r, c, r + 1]);
  }
  return L;
}

export const vlk = (g) => {
  const l = vlines(g);
  const mx = Math.min(...l.map((s) => s[0]));
  const my = Math.min(...l.map((s) => s[1]));
  return l
    .map((s) => [s[0] - mx, s[1] - my, s[2] - mx, s[3] - my].join())
    .sort()
    .join(';');
};

// Düzlem kesitleri
const ring = (R, y, N = 96) =>
  Array.from({ length: N }, (_, i) => [
    R * Math.cos((i / N) * 2 * Math.PI),
    y,
    R * Math.sin((i / N) * 2 * Math.PI),
  ]);
const prism = (B, T) => {
  const f = [];
  const N = B.length;
  f.push(B.slice(), T.slice().reverse());
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    f.push([B[i], T[i], T[j], B[j]]);
  }
  return f;
};
const cone = (B, A) => {
  const f = [B.slice()];
  B.forEach((p, i) => f.push([p, A, B[(i + 1) % B.length]]));
  return f;
};
const box = (a, b) =>
  prism(
    [
      [a[0], a[1], a[2]],
      [b[0], a[1], a[2]],
      [b[0], a[1], b[2]],
      [a[0], a[1], b[2]],
    ],
    [
      [a[0], b[1], a[2]],
      [b[0], b[1], a[2]],
      [b[0], b[1], b[2]],
      [a[0], b[1], b[2]],
    ],
  );

export const HULL = {
  cube: () => box([-1, 0, -1], [1, 2, 1]),
  cyl: (R = 1, a = 0, b = 2) => prism(ring(R, a), ring(R, b)),
  cone: (R = 1.05, h = 2.2) => cone(ring(R, 0), [0, h, 0]),
  icone: (R, y1, y0) => {
    const k = 1.02;
    const h = y1 - y0;
    return cone(ring(R * k, y0 + h * k), [0, y0, 0]);
  },
  pyr: () => cone([[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]], [0, 1.9, 0]),
  tri: () => {
    const p = [0, 1, 2].map((i) => [
      1.15 * Math.sin((i * 2 * Math.PI) / 3),
      0,
      1.15 * Math.cos((i * 2 * Math.PI) / 3),
    ]);
    return prism(p, p.map((q) => [q[0], 2, q[2]]));
  },
  tet: () => {
    const p = [0, 1, 2].map((i) => [
      1.25 * Math.sin((i * 2 * Math.PI) / 3),
      0,
      1.25 * Math.cos((i * 2 * Math.PI) / 3),
    ]);
    return cone(p, [0, 1.25 * Math.SQRT2, 0]);
  },
  bowl: (R, y1) => {
    const N = 72;
    const M = 20;
    const f = [];
    const rg = [];
    for (let m = 0; m <= M; m++) {
      const a = (m / M) * (Math.PI / 2);
      rg.push(ring(R * Math.cos(a) || 1e-6, y1 - R * Math.sin(a), N));
    }
    const top = ring(R, y1 + 0.05, N);
    for (const [a, b] of [[top, rg[0]], ...rg.slice(1).map((r, i) => [rg[i], r])]) {
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        f.push([a[i], a[j], b[j], b[i]]);
      }
    }
    f.push(top);
    return f;
  },
};

export function basis(n) {
  const nn = norm(n);
  const ref = Math.abs(nn[1]) > 0.95 ? [0, 0, -1] : [0, 1, 0];
  const v = norm(sub(ref, mul(nn, dot(ref, nn))));
  const u = norm(cross(v, nn));
  return { n: nn, u, v };
}

export function slice(faces, pl) {
  const { n, u, v } = basis(pl.n);
  const L = len(pl.n);
  const d = pl.d / L;
  const pts = [];
  for (const f of faces) {
    for (let i = 0; i < f.length; i++) {
      const a = f[i];
      const b = f[(i + 1) % f.length];
      const da = dot(n, a) - d;
      const db = dot(n, b) - d;
      if (Math.abs(da) < 1e-9) pts.push(a);
      else if (da * db < 0) pts.push(add(a, mul(sub(b, a), da / (da - db))));
    }
  }
  const q = [];
  for (const p of pts) {
    const w = [dot(u, p), dot(v, p)];
    if (!q.some((z) => Math.hypot(z[0] - w[0], z[1] - w[1]) < 1e-5)) q.push(w);
  }
  if (q.length < 3) return [];
  const c = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / q.length);
  q.sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]));
  const N = q.length;
  const o = q.filter((p, i) => {
    const a = q[(i + N - 1) % N];
    const b = q[(i + 1) % N];
    return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > (N > 14 ? 1e-9 : 1e-6);
  });
  return o.length > 2 ? o : [];
}

export const area = (p) =>
  Math.abs(
    p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[1] - a[1] * b[0];
    }, 0),
  ) / 2;

export function sect(sol, pl) {
  const P = slice(sol.out, pl);
  if (!P.length || area(P) < 1e-4) return [];
  if (!sol.cut) return [[P]];
  const Q = slice(sol.cut, pl);
  if (!Q.length || area(Q) < 1e-4) return [[P]];
  const cl = (r) => r.map((g) => g.map((x) => x.slice(0, -1)));
  try {
    return cl(pc.difference([P], [Q])).filter((g) => area(g[0]) > 2e-3);
  } catch {
    return [[P]];
  }
}

export const angles = (p) =>
  p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const u = sub(a, b);
    const v = sub(c, b);
    return (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / len(u) / len(v)))) * 180) / Math.PI;
  });

export const sides = (p) => p.map((a, i) => len(sub(p[(i + 1) % p.length], a)));

export function nameOf(p) {
  const n = p.length;
  if (n > 14) return 'Eğri Kenarlı Şekil';
  const A = angles(p);
  const S = sides(p);
  const near = (a, b, t = 0.02) => Math.abs(a - b) < t * Math.max(a, b);
  const m = Math.max(...A);
  if (n === 3) {
    const e = near(S[0], S[1]) && near(S[1], S[2]);
    const iso = near(S[0], S[1]) || near(S[1], S[2]) || near(S[0], S[2]);
    const k = m > 90.8 ? 'Geniş Açılı' : m > 89.2 ? 'Dik' : 'Dar Açılı';
    return e ? 'Eşkenar Üçgen' : `${iso ? 'İkizkenar ' : ''}${k} Üçgen`;
  }
  if (n === 4) {
    const dir = (i) => norm(sub(p[(i + 1) % 4], p[i]));
    const par = (i, j) => Math.abs(dir(i)[0] * dir(j)[1] - dir(i)[1] * dir(j)[0]) < 0.012;
    const a = par(0, 2);
    const b = par(1, 3);
    const r = A.every((x) => Math.abs(x - 90) < 0.8);
    const eqs = near(S[0], S[1]) && near(S[1], S[2]) && near(S[2], S[3]);
    if (a && b) return r ? (eqs ? 'Kare' : 'Dikdörtgen') : eqs ? 'Eşkenar Dörtgen' : 'Paralelkenar';
    if (a || b) {
      const [l1, l2] = a ? [S[1], S[3]] : [S[0], S[2]];
      return A.filter((x) => Math.abs(x - 90) < 0.8).length === 2
        ? 'Dik Yamuk'
        : near(l1, l2)
          ? 'İkizkenar Yamuk'
          : 'Yamuk';
    }
    return 'Çeşitkenar Dörtgen';
  }
  if (n === 5) {
    return S.every((x) => near(x, S[0])) && A.every((x) => Math.abs(x - 108) < 1)
      ? 'Düzgün Beşgen'
      : 'Beşgen';
  }
  if (n === 6) {
    return S.every((x) => near(x, S[0])) && A.every((x) => Math.abs(x - 120) < 1)
      ? 'Düzgün Altıgen'
      : 'Altıgen';
  }
  return `${n} Kenarlı Çokgen`;
}
