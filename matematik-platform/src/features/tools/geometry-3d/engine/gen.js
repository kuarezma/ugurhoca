// Soru üreticisi: seed → soru. Her soru döndürülmeden önce tek doğru şık garantisiyle kod tarafından doğrulanır.
import * as G from './geo.js';
import { SOL, HOL } from './solids.js';
import { prismQuestion, roundQuestion, paintQuestion } from './meb-solids.js';

const { rng, K, add, sub, app } = G;
export const AL = 'ABCD';

export const TYPES = {
  fold: 'Küp Açınımı',
  turn: 'Küp Döndürme',
  patch: 'Eksik Yüz',
  prism: 'Prizma & Piramit',
  round: 'Silindir & Koni',
  paint: 'Boyalı Küpler',
  tet: 'Dörtyüzlü Açınımı',
  sect: 'Düzlem Kesiti',
  hol: 'Boşluklu Kesit',
  view: 'Üç Görünüm',
  top: 'Üstten Görünüm',
  pack: 'Birim Küp Tamamlama',
  grey: 'Gri Blok Takibi',
};

// Eski paylaşım bağlantılarıyla (#p=...) %100 geriye dönük uyum için Faz 1 ilk 10 sıra korunur, Faz 2 tipleri sona eklenir.
export const ORDER = [
  'fold',
  'turn',
  'patch',
  'tet',
  'sect',
  'hol',
  'view',
  'top',
  'pack',
  'grey',
  'prism',
  'round',
  'paint',
];

const qt = (s) => `“${s}”`;
const nm = (s) => qt(G.SYM[s].n);

const place = (r, good, bad) => {
  const a = r.i(4);
  const o = r.shuf(bad).slice(0, 3);
  o.splice(a, 0, good);
  return { opts: o, ans: a };
};

const listTr = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`);

const until = (r, f) => {
  for (let i = 0; i < 4000; i++) {
    const at = r.get();
    const x = f();
    if (x) {
      if (r.top) x.at = at;
      return x;
    }
  }
  throw Error('Soru üretilemedi');
};

function mkNet(r, strong) {
  const ni = r.i(11);
  const cells = until(r, () => {
    const c = G.varNet(G.NETS[ni], r.i(4), r.i(2));
    return Math.max(...c.map((p) => p[1])) <= 2 && c;
  });
  const o1 = r.shuf(['tri', 'dot', 'half', 'arrow', 'tee', 'ell']);
  const o2 = r.shuf(['dia', 'bars']);
  const o4 = r.shuf(['cir', 'plus', 'sq', 'blank']);
  const sym = r.shuf(
    strong
      ? [...o1.slice(0, 4), o2[0], o4[0]]
      : [...o1.slice(0, 3), o2[0], ...o4.slice(0, 2)],
  );
  return { cells, sym, rot: sym.map(() => r.i(4)), ni };
}

function bads(r, cube, want) {
  const V = G.views(cube);
  const all = G.ROT.map((R) => G.look(cube, R));
  const out = [];
  const used = new Set();
  for (const w of want) {
    out.push(
      until(r, () => {
        const v = r.pick(all).map((f) => ({ s: f.s, rot: f.rot }));
        if (w === 'opp') {
          const i = r.i(3);
          const j = (i + 1 + r.i(2)) % 3;
          const c = cube.find((x) => x.s === v[i].s);
          const o = cube.find((x) => G.eq(x.n, G.neg(c.n)));
          v[j] = { s: o.s, rot: r.i(4) };
        }
        if (w === 'rot') {
          const c = [0, 1, 2].filter((i) => G.SYM[v[i].s].o < 4);
          if (!c.length) return;
          const i = r.pick(c);
          v[i].rot += G.SYM[v[i].s].o === 2 ? 1 : 1 + r.i(3);
          v[i].rot %= 4;
        }
        if (w === 'mir') {
          const i = r.i(3);
          const j = (i + 1) % 3;
          [v[i], v[j]] = [v[j], v[i]];
        }
        const k = G.vkey(v);
        if (V.has(k) || used.has(k) || new Set(v.map((f) => f.s)).size < 3) return;
        const J = G.judge(cube, v);
        if (J.ok || J.why !== w || (w === 'rot' && J.bad.length !== 1)) return;
        used.add(k);
        return v;
      }),
    );
  }
  return out;
}

function whyFold(cube, o, k) {
  const J = G.judge(cube, o);
  const L = AL[k];
  if (J.ok) return 'Üç yüzün hem desenleri hem yönleri açınımla birebir örtüşüyor.';
  if (J.why === 'opp') {
    return `${nm(o[J.pair[0]].s)} ile ${nm(o[J.pair[1]].s)} karşılıklı yüzlerdir, aynı anda görünemez.`;
  }
  if (J.why === 'mir') {
    return `Ortak köşe (kırmızı nokta) etrafında saat yönünde okununca açınımda ${nm(o[0].s)} → ${nm(o[2].s)} → ${nm(o[1].s)} sırası varken, ${L} şıkkında sıra ters dönmüş (${nm(o[0].s)} → ${nm(o[1].s)} → ${nm(o[2].s)}).`;
  }
  const b = J.bad[0];
  const g = [0, 1, 2].filter((i) => i !== b);
  return `${G.VN[g[0]]} ve ${G.VN[g[1]]} doğru, ancak ${G.VN[b]} üzerindeki ${nm(o[b].s)} yanlış yöne dönmüş. Kırmızı noktaya göre konumu açınımla uyuşmuyor.`;
}

const cubeOf = G.cubeOf;

function foldQ(r, hard) {
  const net = mkNet(r, hard);
  const cube = cubeOf(net);
  const V = G.ROT.map((R) => G.look(cube, R)).map((v) =>
    v.map((f) => ({ s: f.s, rot: f.rot })),
  );
  const good = r.pick(V.filter((v) => v.filter((f) => G.SYM[f.s].o < 4).length >= 2));
  const { opts, ans } = place(
    r,
    good,
    bads(
      r,
      cube,
      hard
        ? r.pick([['rot', 'rot', 'mir'], ['rot', 'rot', 'rot'], ['rot', 'mir', 'opp']])
        : ['opp', 'opp', 'rot'],
    ),
  );
  const J = opts.map((o) => G.judge(cube, o));
  const opp = [0, 1, 2, 3].filter((k) => !J[k].ok && J[k].why === 'opp');
  const rest = [0, 1, 2, 3].filter((k) => !J[k].ok && J[k].why !== 'opp');
  const why = opts.map((o, k) => whyFold(cube, o, k));
  const steps = [
    {
      id: 'opp',
      t: 'Karşılıklı yüzleri işaretle',
      s: 'Aynı sırada bir kare atlayarak duranlar ve Z harfinin iki ucundakiler karşılıklıdır. Üç çifti 1, 2, 3 diye numarala.',
    },
  ];
  if (opp.length) {
    steps.push({
      id: 'kill',
      ks: opp,
      t: `${opp.map((k) => AL[k]).join(' ve ')} şıkkını ele`,
      s: opp.map((k) => `${AL[k]}: ${why[k]}`).join(' '),
    });
  } else {
    steps.push({
      id: 'kill',
      ks: [],
      t: 'Karşılıklı yüzden elenen yok',
      s: 'Dört şıkta da karşılıklı yüzler yan yana gelmemiş; desen yönlerini karşılaştıralım.',
    });
  }
  for (const k of rest) {
    steps.push({ id: 'opt', k, t: `${AL[k]} şıkkının yönüne bak`, s: why[k] });
  }
  steps.push({
    id: 'fit',
    k: ans,
    t: `${AL[ans]} tam örtüşüyor`,
    s: `Küpü ${AL[ans]} açısına döndürdüğümüzde üç yüzün deseni ve yönü birebir eşleşir. Doğru cevap ${AL[ans]}.`,
  });
  return {
    net,
    cube,
    opts,
    ans,
    why,
    steps,
    stem: 'Solda bir küpün dış yüzey açınımı verilmiştir. Bu açınım katlandığında sağdaki küplerden hangisi elde edilebilir?',
  };
}

function patchQ(r) {
  return until(r, () => {
    const net = mkNet(r, true);
    const cube = cubeOf(net);
    const miss = r.pick([0, 1, 2, 3, 4, 5].filter((i) => G.SYM[net.sym[i]].o === 1));
    const R = r.pick(
      G.ROT.filter((rotM) => {
        const v = G.look(cube, rotM);
        return (
          v.some((f) => f.i === miss) &&
          v.filter((f) => f.i !== miss && G.SYM[f.s].o < 4).length >= 1
        );
      }),
    );
    if (!R) return;
    const pic = G.look(cube, R);
    const a = r.i(4);
    const st = net.rot[miss];
    const opts = [0, 1, 2, 3].map((k) => ({
      s: net.sym[miss],
      rot: (st + (k - a) * 1 + 8) % 4,
    }));
    const oth = pic.filter((f) => f.i !== miss);
    const at = G.VN[pic.findIndex((f) => f.i === miss)];
    const turn = (k) => (((k - a) % 4) + 4) % 4;
    const why = opts.map((_, k) =>
      k === a
        ? 'Katlandığında verilen küp görünümüyle birebir örtüşür.'
        : `Doğru yöne göre ${['', 'saat yönünde 90° fazla dönmüş', '180° ters dönmüş', 'saat yönünün tersine 90° dönmüş'][turn(k)]}; katlandığında ${at} uyuşmaz.`,
    );
    return {
      net,
      cube,
      miss,
      R,
      pic,
      opts,
      ans: a,
      why,
      steps: [
        {
          id: 'dot',
          t: 'Ortak köşeyi işaretle',
          s: `Katlanmış küpte eksik yüz ${at} konumunda. ${nm(oth[0].s)} ve ${nm(oth[1].s)} ile birleştiği ortak köşeye kırmızı nokta koyalım.`,
        },
        {
          id: 'back',
          t: 'Açınımda aynı köşeyi bul',
          s: `Açınımda ${nm(oth[0].s)} ve ${nm(oth[1].s)} yüzlerinde aynı köşeyi bul. Ortak kenardan geçince kırmızı noktanın eksik yüzün hangi köşesine düştüğü belirlenir.`,
        },
        {
          id: 'fold',
          t: 'Katlayıp doğrula',
          s: `${AL[a]} şıkkındaki deseni yerine koyup açınımı katlayalım ve verilen açıya çevirelim.`,
        },
        {
          id: 'fit',
          k: a,
          t: `Doğru cevap ${AL[a]}`,
          s: `${nm(net.sym[miss])} deseninin kırmızı noktaya göre yönü verilen küple birebir örtüşür.`,
        },
      ],
      stem: 'Solda bir yüzü eksik küp açınımı, ortada ise katlanmış hâli verilmiştir. Soru işareti (?) yerine hangi yüz gelmelidir?',
    };
  });
}

export const TP = {
  cor: { n: 'siyah köşe', o: 1 },
  hol: { n: 'boş küçük üçgen', o: 1 },
  mid: { n: 'kenarortay çizgisi', o: 1 },
  dot: { n: 'siyah nokta', o: 1 },
  ctr: { n: 'çember', o: 0 },
  bl: { n: 'boş yüz', o: 0 },
};

function tetQ(r) {
  return until(r, () => {
    const s = r.shuf([...r.shuf(['cor', 'hol', 'mid', 'dot']).slice(0, 3), r.pick(['ctr', 'bl'])]);
    const T = s.map((k, f) => ({
      s: k,
      p: TP[k].o ? r.pick([0, 1, 2, 3].filter((v) => v !== f)) : null,
    }));
    const B = T.map((c) => ({ ...c }));
    let kind;
    if (r() < 0.6) {
      kind = 'pt';
      const f = r.pick([0, 1, 2, 3].filter((x) => T[x].p != null));
      B[f].p = r.pick([0, 1, 2, 3].filter((v) => v !== f && v !== T[f].p));
      B.odd = f;
    } else {
      kind = 'sw';
      const [f, g] = r.shuf([0, 1, 2, 3].filter((x) => T[x].p != null));
      const sw = (v) => (v === f ? g : v === g ? f : v);
      [B[f], B[g]] = [
        { s: T[g].s, p: sw(T[g].p) },
        { s: T[f].s, p: sw(T[f].p) },
      ];
      for (const h of [0, 1, 2, 3]) {
        if (h !== f && h !== g && B[h].p != null) B[h].p = T[h].p;
      }
      B.odd = f;
    }
    if (G.tkey(T) === G.tkey(B)) return;
    const a = r.i(4);
    const sh = r.shuf(['tri', 'strip', 'tri', 'strip']);
    const nets = sh.map((shape, k) => {
      const t = k === a ? B : T;
      const g = r.pick(G.TROT);
      const turn = r.i(2);
      const n = G.tetNet(shape, g, turn);
      return { shape, turn, g, tris: n, w: n.w, h: n.h, face: t };
    });
    if (
      new Set(
        nets.map(
          (n) =>
            n.shape +
            n.turn +
            n.tris
              .map(
                (t) =>
                  n.face[t.f].s +
                  (n.face[t.f].p == null ? '' : t.v.indexOf(n.face[t.f].p)),
              )
              .join(),
        ),
      ).size < 4
    ) {
      return;
    }
    const keep = [0, 1, 2, 3].find(
      (f) => T[f].p != null && T[f].s === B[f].s && T[f].p === B[f].p,
    );
    if (keep === undefined) return;
    const fn = (f) => qt(TP[T[f].s].n);
    const df = [0, 1, 2, 3].filter((f) => T[f].s !== B[f].s || T[f].p !== B[f].p);
    const w =
      kind === 'pt'
        ? `${fn(df[0])} farklı bir köşeye bakıyor`
        : `${listTr(df.map(fn))} yüzleri yer değiştirmiş`;
    return {
      T,
      B,
      kind,
      keep,
      df,
      opts: nets,
      ans: a,
      why: nets.map((_, k) =>
        k === a
          ? `${fn(keep)} taban alındığında ${w}; farklı bir dörtyüzlü oluşturur.`
          : 'Diğer iki şıkla katlandığında birebir aynı dörtyüzlüyü oluşturur.',
      ),
      steps: [
        {
          id: 'corner',
          t: 'Birleşen köşe ve ayrıtları tanı',
          s: 'Büyük üçgen açınımın üç dış köşesi katlanınca aynı tepe noktasında birleşir. Paralelkenarın iki ucundaki kısa eğik kenarlar da aynı ayrıt olur.',
        },
        {
          id: 'fold',
          t: 'Dörtyüzlüde karşılıklı yüz yoktur',
          s: 'Her yüz diğer üç yüzle komşudur; bu yüzden bir yüzü sabitleyip diğer yüzlerin yönlerini kıyaslamak gerekir.',
        },
        {
          id: 'align',
          t: `Hepsini ${fn(keep)} tabanıyla aç`,
          s: `Dört dörtyüzlüyü de ${fn(keep)} yüzü ortada ve aynı yöne bakacak biçimde açtığımızda diğer üç yüz doğrudan karşılaştırılır.`,
        },
        {
          id: 'fit',
          k: a,
          t: `${AL[a]} farklıdır`,
          s: `Diğer üç şık tamamen özdeştir; ${AL[a]} şıkkında ${w}. Doğru cevap ${AL[a]}.`,
        },
      ],
      stem: 'Aşağıdaki açınımlardan üçü aynı düzgün dörtyüzlüye aittir. Farklı dörtyüzlüye ait olan hangisidir?',
    };
  });
}

function cutQ(r, D, keys, key) {
  const k = key || r.pick(keys);
  const S = D[k];
  const can = r.shuf(S.can).slice(0, 3);
  const bad = r.pick(S.cant);
  const o = can.map((c) => ({ n: c.n, pl: c.pl, g: G.sect(S, c.pl), how: c.how }));
  const { opts, ans } = place(r, { n: bad.n, g: bad.g, why: bad.why }, o);
  return {
    sol: k,
    D: D === HOL ? 'hol' : 'sol',
    name: S.n,
    opts,
    ans,
    why: opts.map((x, i) => (i === ans ? `${x.n}: ${x.why}` : `${x.n} oluşabilir: ${x.how}`)),
    steps: [
      {
        id: 'rule',
        t: D === HOL ? 'Dış ve iç aynı düzlemle kesilir' : S.f > 3 ? 'Önce yüz sayısına bak' : 'Yanal yüzeyi incele',
        s: S.rule,
      },
      ...opts
        .map((x, i) =>
          i === ans ? null : { id: 'cut', k: i, t: `${AL[i]} oluşabilir`, s: `${x.n}: ${x.how}` },
        )
        .filter(Boolean),
      {
        id: 'fit',
        k: ans,
        t: `${AL[ans]} oluşamaz`,
        s: `${opts[ans].why} Doğru cevap ${AL[ans]}.`,
      },
    ],
    stem: `Solda verilen ${S.n.toLowerCase()} bir düzlemle kesildiğinde oluşan ara kesit aşağıdakilerden hangisi olamaz?`,
  };
}

function viewQ(r) {
  return until(r, () => {
    const h = [0, 1, 2].map(() => [0, 1, 2].map(() => 1 + r.i(3)));
    for (let x = 0; x < 3; x++) if (r() < 0.35) h[x][2] = 0;
    const c = [];
    h.forEach((row, x) =>
      row.forEach((n, z) => {
        for (let y = 0; y < n; y++) c.push([x, y, z]);
      }),
    );
    if (c.length < 12 || c.length > 19 || !G.linked(c) || Math.max(...c.map((p) => p[1])) !== 2) return;
    const seen = G.allSeen(c);
    if (c.some((p, i) => h[p[0]][p[2]] === p[1] + 1 && seen[i] < 9)) return;
    if (Math.max(...c.map((p) => p[2])) !== 2 || Math.max(...c.map((p) => p[0])) !== 2) return;

    const dir = r.pick([2, 2, 2, 0, 1]);
    const vn = ['önden görünümü', 'üstten görünümü', 'soldan görünümü'][dir];
    const g = G.project(c, dir);
    const k0 = G.vlk(g);
    const flip = (gr) => gr.map((row) => [...row].reverse());
    const cand = [];
    const used = new Set([k0]);
    const push = (gr, t, w) => {
      const k = G.vlk(gr);
      if (used.has(k)) return;
      used.add(k);
      cand.push({ g: gr, t, w });
    };
    push(
      flip(g),
      'mir',
      dir === 2
        ? 'Sağ-sol ters çizilmiş. Soldan görünümde sağ kenar cismin ön tarafıdır.'
        : 'Sağ-sol simetrisi ters çizilmiş.',
    );
    const od = dir === 2 ? 0 : 2;
    const og = G.project(c, od);
    push(og, 'oth', `Bu çizim ${['önden görünüm', 'üstten görünüm', 'soldan görünüm'][od]}dür; bakış yönü yanlış.`);
    for (let i = 0; i < 14 && cand.length < 9; i++) {
      const m = g.map((row) => [...row]);
      const y = r.i(m.length);
      const x = r.i(m[0].length);
      if (m[y][x] == null) continue;
      const nb = [[0, 1], [0, -1], [1, 0], [-1, 0]]
        .map(([a, b]) => m[y + a]?.[x + b])
        .filter((v) => v != null && v !== m[y][x]);
      if (!nb.length) continue;
      const was = G.vlines(m).length;
      m[y][x] = r.pick(nb);
      const now = G.vlines(m).length;
      push(
        m,
        'line',
        now < was
          ? 'İç çizgi eksik. Farklı derinlikteki iki komşu blok arasında ayrıt çizgisi olmalıdır.'
          : 'İç çizgi yeri hatalı. Aynı hizada olan bloklar arasında çizgi bulunmaz.',
      );
    }
    const o = cand.find((x) => x.t === 'mir');
    const l = cand.filter((x) => x.t === 'line');
    const b = [...(o ? [o] : []), ...l].slice(0, 2);
    const e = cand.find((x) => x.t === 'oth');
    if (e) b.push(e);
    for (const x of l) if (b.length < 3 && !b.includes(x)) b.push(x);
    if (b.length < 3) return;

    const { opts, ans } = place(r, { g, t: 'ok', w: 'Dış çerçeve ve iç ayrıt çizgileri birebir doğru.' }, b);
    const tip = [
      'Tam karşıdan (ok yönünden) baktığımızda her sütundaki en yüksek blok dış sınırı belirler.',
      'Tam tepeden aşağı baktığımızda çizimin alt kenarı cismin ön tarafına karşılık gelir.',
      'Cismin soluna geçip baktığımızda çizimin sağ kenarı cismin ön tarafıdır.',
    ][dir];
    const bad = [0, 1, 2, 3].filter((k) => k !== ans);
    return {
      c,
      h,
      dir,
      vn,
      opts,
      ans,
      why: opts.map((x) => x.w),
      steps: [
        { id: 'side', t: 'Ön tarafı ve bakış yönünü sabitle', s: tip },
        { id: 'flat', t: `Düzleme izdüşür (${vn})`, s: 'Dış çerçeve her sütundaki en yüksek kat sayısını gösterir.' },
        { id: 'line', t: 'İç ayrıt çizgilerini kontrol et', s: 'Komşu iki blok derinlik olarak farklı hizadaysa arada çizgi vardır; aynı düzlemdeyse çizgi yoktur.' },
        { id: 'fit', k: ans, t: `Doğru cevap ${AL[ans]}`, s: bad.map((k) => `${AL[k]}: ${opts[k].w}`).join(' ') },
      ],
      stem: `Solda eş birim küplerden oluşan yapı ve ön yön oku verilmiştir. Bu yapının ${vn} hangisidir?`,
    };
  });
}

export function topFail(F, L, occ) {
  for (let x = 0; x < F.length; x++) {
    const m = Math.max(0, ...L.map((l, z) => (occ[z][x] ? Math.min(l, F[x]) : 0)));
    if (m < F[x]) return { ax: 'x', i: x, need: F[x], got: m };
  }
  for (let z = 0; z < L.length; z++) {
    const m = Math.max(0, ...F.map((f, x) => (occ[z][x] ? Math.min(f, L[z]) : 0)));
    if (m < L[z]) return { ax: 'z', i: z, need: L[z], got: m };
  }
  return null;
}

function topQ(r) {
  return until(r, () => {
    const F = [0, 1, 2].map(() => 1 + r.i(3));
    const L = [0, 1, 2].map(() => 1 + r.i(3));
    if (Math.max(...F) !== 3 || Math.max(...L) !== 3 || new Set(F).size < 2 || new Set(L).size < 2) return;
    const pats = r
      .shuf(Array.from({ length: 511 }, (_, i) => i + 1))
      .map((b) => [0, 1, 2].map((z) => [0, 1, 2].map((x) => (b >> (z * 3 + x)) & 1)));
    const ok = (o) =>
      o.flat().reduce((a, b) => a + b) >= 5 &&
      o.flat().reduce((a, b) => a + b) <= 7 &&
      o.every((row) => row.some(Boolean)) &&
      [0, 1, 2].every((x) => o.some((row) => row[x])) &&
      G.linked(o.flatMap((row, z) => row.map((v, x) => (v ? [x, 0, z] : 0))).filter(Boolean));
    const P = pats.filter(ok);
    const good = P.find((o) => !topFail(F, L, o));
    const bd = [];
    for (const o of P) {
      const f = topFail(F, L, o);
      if (f && bd.filter((b) => b.f.ax === f.ax && b.f.i === f.i).length < (bd.length < 2 ? 1 : 2)) {
        bd.push({ o, f });
      }
      if (bd.length === 3) break;
    }
    if (!good || bd.length < 3) return;
    const w = (f) =>
      f.ax === 'x'
        ? `Önden görünümün ${f.i + 1}. sütunu ${f.need} kat gerektiriyor; üstten görünümde bu sütundaki kareler en fazla ${f.got} kata çıkabiliyor.`
        : `Soldan görünümün ${f.i + 1}. sütunu ${f.need} kat gerektiriyor; üstten görünümün ${['en arka', 'orta', 'en ön'][f.i]} satırı en fazla ${f.got} kata çıkabiliyor.`;
    const { opts, ans } = place(r, { o: good, f: null }, bd);
    const bad = [0, 1, 2, 3].filter((k) => k !== ans);
    const why = opts.map((x) =>
      x.f ? w(x.f) : 'Her satır ve sütunda istenen yüksekliğe ulaşabilen kare mevcut; yapı kurulabilir.',
    );
    return {
      F,
      L,
      opts,
      ans,
      why,
      steps: [
        {
          id: 'num',
          t: 'Kat sayılarını kenarlara yaz',
          s: 'Önden görünüm yüksekliklerini üst kenara, soldan görünüm yüksekliklerini (soldan sağa → arkadan öne) sol kenara yazalım.',
        },
        {
          id: 'min',
          t: 'Her kareye küçük olanı yaz',
          s: 'Dolu bir karenin çıkabileceği en büyük yükseklik, üstündeki ve yanındaki iki sayıdan küçük olanıdır.',
        },
        ...bad.map((k) => ({ id: 'try', k, t: `${AL[k]} kurulamaz`, s: why[k] })),
        { id: 'fit', k: ans, t: `${AL[ans]} kurulabilir`, s: `${why[ans]} Doğru cevap ${AL[ans]}.` },
      ],
      stem: 'Solda eş birim küplerden oluşan bir yapının önden ve soldan görünümü verilmiştir. Üstten görünümü hangisi olabilir?',
    };
  });
}

const SEEN = 5;
function grow(r, pool, n) {
  const s = new Set(pool.map(K));
  const st = r.pick(pool);
  const out = [st];
  s.delete(K(st));
  while (out.length < n) {
    const c = [];
    for (const p of out) {
      for (const d of G.DIR) {
        const m = add(p, d);
        if (s.has(K(m))) c.push(m);
      }
    }
    if (!c.length) return null;
    const m = r.pick(c);
    out.push(m);
    s.delete(K(m));
  }
  return out;
}

const clear = (c) => {
  const s = G.pset(c);
  if (
    c.some(
      (p) =>
        s.has(K(add(p, [1, 0, 0]))) &&
        s.has(K(add(p, [0, 1, 0]))) &&
        s.has(K(add(p, [0, 0, 1]))),
    )
  ) {
    return false;
  }
  return G.allSeen(c).every((n) => n >= SEEN);
};

const show = (r, c) => {
  const o = r
    .shuf(G.orients(c).map((R) => ({ R, c: G.pnorm(c.map((p) => app(R, p))) })))
    .sort((a, b) => (G.pdim(a.c)[1] > 2) - (G.pdim(b.c)[1] > 2));
  return o.find((x) => clear(x.c)) || null;
};

const CUBE3 = [];
for (let x = 0; x < 3; x++) {
  for (let y = 0; y < 3; y++) {
    for (let z = 0; z < 3; z++) CUBE3.push([x, y, z]);
  }
}

function packQ(r) {
  return until(r, () => {
    const sz = r.pick([[7, 7, 7, 6], [8, 7, 6, 6], [7, 8, 6, 6]]);
    let left = CUBE3;
    const P = [];
    for (const n of sz.slice(0, 3)) {
      const g = grow(r, left, n);
      if (!g) return;
      P.push(g);
      const s = G.pset(g);
      left = left.filter((p) => !s.has(K(p)));
    }
    if (!G.linked(left) || new Set([0, 1, 2].map((k) => new Set(left.map((p) => p[k])).size)).size < 1) return;
    const pic = P.map((p) => show(r, p));
    const good = show(r, left);
    if (!good || pic.some((p) => !p)) return;
    const ck = G.pcanon(left);
    const used = new Set([ck]);
    const bd = [];
    const n = left.length;
    const tryAdd = (szT, t) => {
      for (let i = 0; i < 60; i++) {
        const c = [...left];
        if (szT === n) c.splice(r.i(c.length), 1);
        else if (szT < n) {
          c.splice(r.i(c.length), 1);
          if (!G.linked(c)) continue;
        }
        while (c.length < szT) {
          const m = add(r.pick(c), r.pick(G.DIR));
          if (!c.some((p) => G.eq(p, m))) c.push(m);
        }
        if (!G.linked(c) || G.pdim(G.pnorm(c)).some((d) => d > 3)) continue;
        const k = G.pcanon(c);
        if (used.has(k)) continue;
        if (szT === n && G.pack(CUBE3, [...P, c])) continue;
        const s = show(r, c);
        if (!s) continue;
        used.add(k);
        bd.push({ c: s.c, t, n: szT });
        return true;
      }
      return false;
    };
    if (!tryAdd(n + (r() < 0.5 ? 1 : -1), 'n') || !tryAdd(n, 's') || !tryAdd(n, 's')) return;
    const { opts, ans } = place(r, { c: good.c, t: 'ok', n, src: left }, bd);
    const cnt = [0, 1, 2, 3].filter((k) => opts[k].t === 'n');
    const same = [0, 1, 2, 3].filter((k) => opts[k].t === 's');
    const why = opts.map((o) =>
      o.t === 'ok'
        ? `Tam ${n} birim küpten oluşuyor ve kalan boşluğu eksiksiz dolduruyor.`
        : o.t === 'n'
          ? `${o.n} birim küp içeriyor; oysa eksik parça ${n} küplü olmalı.`
          : 'Birim küp sayısı doğru ancak nasıl döndürülürse döndürülsün boşluğa oturmuyor.',
    );
    return {
      P,
      pic: pic.map((p) => p.c),
      n,
      opts,
      ans,
      why,
      steps: [
        {
          id: 'count',
          t: 'Önce birim küpleri say',
          s: `3×3×3 küp toplam 27 birim küptür. 27 − ${P.map((p) => p.length).join(' − ')} = ${n}. ${cnt.map((k) => `${AL[k]} şıkkında ${opts[k].n} küp var, elenir.`).join(' ')}`,
        },
        {
          id: 'put',
          t: 'Verilen üç parçayı yerleştir',
          s: 'En büyük parçadan başlayarak üç parçayı birleştirdiğimizde aradaki boşluk aranan parçayı verir.',
        },
        {
          id: 'hole',
          t: 'Boşluğun biçimini incele',
          s: `Kalan boşluk ${n} birim küplü. En uzun koluna ve kıvrım yönüne bakıp şıklarla eşleştir.`,
        },
        {
          id: 'fit',
          k: ans,
          t: `${AL[ans]} tam oturuyor`,
          s: `${same.map((k) => AL[k]).join(' ve ')} şıklarının küp sayısı doğru ama biçimi uymuyor. Doğru cevap ${AL[ans]}.`,
        },
      ],
      stem: 'Soldaki üç parça, sağdaki hangi parça ile birleştirilirse 3×3×3’lük tam bir küp oluşur? (Gizli küp yoktur.)',
    };
  });
}

function greyQ(r) {
  return until(r, () => {
    const S = grow(r, CUBE3, 13);
    if (!S || !clear(S)) return;
    const s0 = G.allSeen(S);
    const A = grow(r, S, 6);
    if (!A) return;
    const as = G.pset(A);
    const B = S.filter((p) => !as.has(K(p)));
    if (!G.linked(B)) return;
    const pa = G.pnorm(A);
    const sA = G.allSeen(pa);
    if (sA.some((n) => n < SEEN)) return;
    const sb = show(r, B);
    if (!sb || sb.c.filter((p) => G.frontClear(sb.c, p)).length < 4 || G.eq(sb.R.flat(), [1, 0, 0, 0, 1, 0, 0, 0, 1])) return;
    const vis = (p) => s0[S.findIndex((q) => G.eq(q, p))] > 45;
    const ga = r.pick(A.filter(vis));
    const gb = r.pick(B.filter(vis));
    if (!ga || !gb) return;
    const mn = [0, 1, 2].map((k) => Math.min(...A.map((p) => p[k])));
    const gpa = sub(ga, mn);
    if (sA[pa.findIndex((p) => G.eq(p, gpa))] < 20) return;

    const bm = [0, 1, 2].map((k) => Math.min(...B.map((p) => app(sb.R, p)[k])));
    const pos = (p) => sub(app(sb.R, p), bm);
    const gb2 = pos(gb);
    const front = sb.c.filter((p) => G.frontClear(sb.c, p));
    if (!front.some((p) => G.eq(p, gb2))) return;
    const others = r.shuf(front.filter((p) => !G.eq(p, gb2))).slice(0, 3);
    if (others.length < 3) return;

    const all = G.pack(S, [pa, sb.c], 400) || [];
    const hit = new Set();
    const greys = [K(ga), K(gb)];
    for (const [aP, bP] of all) {
      const g = K(add(app(aP.R, gpa), aP.t));
      const i = greys.indexOf(g);
      if (i < 0) continue;
      const tgt = greys[1 - i];
      const m = sb.c.find((p) => K(add(app(bP.R, p), bP.t)) === tgt);
      if (m) hit.add(K(m));
    }
    if (hit.size !== 1 || !hit.has(K(gb2))) return;

    const { opts, ans } = place(r, gb2, others);
    const nb = (p, c) => G.DIR.filter((d) => c.some((q) => G.eq(q, add(p, d)))).length;
    const nn = opts.map((p) => nb(p, sb.c));
    const ng = nn[ans];
    const uniq = nn.filter((n) => n === ng).length === 1;
    const end = ng === 1 ? 'uç noktada ve yalnız 1 küpe komşu' : `${ng} küpe komşu`;
    return {
      S,
      A,
      B,
      ga,
      gb,
      pa,
      gpa,
      pb: sb.c,
      RB: sb.R,
      bm,
      opts,
      ans,
      why: opts.map((_, k) =>
        k === ans
          ? `Soldaki ikinci gri küple birebir örtüşüyor (${end}).`
          : nn[k] !== ng
            ? `Bu küp ${nn[k]} küpe komşu; oysa gri küp ${ng} küpe komşu olmalı.`
            : 'Komşu sayısı tutuyor ancak dönme yönü uyuşmuyor.',
      ),
      steps: [
        {
          id: 'one',
          t: 'Önce ① parçasını yerine oturt',
          s: '① üzerindeki gri küpü soldaki gri küple hizaladığımızda ① parçasının yeri kesinleşir.',
        },
        {
          id: 'two',
          t: '① parçasını ayır, geriye ② kalır',
          s: 'Soldaki ikinci gri küp mutlaka ② parçasının üzerinde yer alır.',
        },
        {
          id: 'mark',
          t: 'Gri küpün komşularını say',
          s: `② içinde gri küp ${end}. ${uniq ? `Şıklarda yalnız ${AL[ans]} bu koşulu sağlıyor.` : `${ng} komşulu olanlar: ${nn.map((n, k) => (n === ng ? AL[k] : '')).filter(Boolean).join(', ')}; yönüne bakarak ayıralım.`}`,
        },
        {
          id: 'fit',
          k: ans,
          t: `Döndürünce cevap ${AL[ans]}`,
          s: `② parçasını sorudaki açıya döndürdüğümüzde gri küp ${AL[ans]} konumuna gelir. Doğru cevap ${AL[ans]}.`,
        },
      ],
      stem: `Soldaki yapı ${S.length - 2} beyaz ve 2 gri birim küpten oluşup ① ve ② parçalarına ayrılmıştır. ② parçasında hangi harfli küp gridir?`,
    };
  });
}

const MK = {
  fold: (r) => foldQ(r, 0),
  turn: (r) => foldQ(r, 1),
  patch: patchQ,
  prism: prismQuestion,
  round: roundQuestion,
  paint: paintQuestion,
  tet: tetQ,
  sect: (r, k) => cutQ(r, SOL, Object.keys(SOL), k),
  hol: (r, k) => cutQ(r, HOL, Object.keys(HOL), k),
  view: viewQ,
  top: topQ,
  pack: packQ,
  grey: greyQ,
};

const SLOW = { pack: 1, grey: 1 };

export const make = (type, seed, key) => {
  const r = rng(
    SLOW[type]
      ? seed >>> 0
      : ((seed * 2654435761) >>> 0) ^ (type.length * 977 + type.charCodeAt(0) * 131),
  );
  r.top = !!SLOW[type];
  const q = MK[type](r, key);
  return { type, seed, ...q };
};
