// Hızlı Başvuru Kartı ve soru içi etkileşim yardımcıları (%100 Türkçe).
import * as G from './geo.js';
import { SOL, HOL } from './solids.js';
import { make, ORDER, TYPES } from './gen.js';
import {
  shape, gbox, solid, isRound, OBR, OBF, netPic, cubePic, viewPic, blocks,
  txt, pen, path, RED, HAND,
} from './draw.js';
import { METHOD, SOLN, HOLN } from './content.js';

export function pic(w, h, s, draw, cap) {
  const f = document.createElement('figure');
  const c = document.createElement('canvas');
  const d = Math.max(2, Math.min(3, devicePixelRatio || 1));
  const p = 0.08;
  c.className = 'f';
  c.width = Math.ceil((w + 2 * p) * s * d);
  c.height = Math.ceil((h + 2 * p) * s * d);
  c.style.width = (w + 2 * p) * s + 'px';
  const x = c.getContext('2d');
  x.scale(s * d, s * d);
  x.translate(p, p);
  draw(x);
  f.append(c);
  if (cap) {
    const t = document.createElement('figcaption');
    t.innerHTML = cap;
    f.append(t);
  }
  return f;
}

const FILL = ['#ffffff', '#dcd8ce', '#f0b9ad'];

export function net11(i, s = 26) {
  const c = G.NETS[i];
  const w = Math.max(...c.map((p) => p[0])) + 1;
  const h = Math.max(...c.map((p) => p[1])) + 1;
  const op = G.opposite(c);
  return pic(
    w,
    h,
    s,
    (x) =>
      c.forEach(([a, b], k) => {
        const n = op.findIndex((p) => p.includes(k));
        x.fillStyle = FILL[n];
        x.fillRect(a, b, 1, 1);
        pen(x, 0.06);
        x.strokeRect(a, b, 1, 1);
        txt(x, String(n + 1), a + 0.5, b + 0.74, 0.7, { a: 'center', w: 800, c: '#1c1b1a' });
      }),
    G.NETK[i],
  );
}

export const cutPic = (g, s = 26, bad, cap) => {
  const b = gbox(g);
  const w = b[2] - b[0];
  const h = b[3] - b[1];
  const k = Math.min(1, 2.2 / w, 2 / h);
  return pic(
    w * k,
    h * k,
    s,
    (x) => {
      x.translate(-b[0] * k, b[3] * k);
      shape(x, g, k, { lw: 0.05, fill: bad ? '#f7d9d2' : '#e4e2dc', c: bad ? RED : undefined });
    },
    cap,
  );
};

export const solidPic = (k, s = 30, cap) => {
  const ob = isRound(k) ? OBR : OBF;
  const S = SOL[k] || HOL[k];
  const p = S.out.flat().map(([x, y, z]) => [x - ob[0] * z, -(y - ob[1] * z)]);
  const x0 = Math.min(...p.map((q) => q[0]));
  const x1 = Math.max(...p.map((q) => q[0]));
  const y0 = Math.min(...p.map((q) => q[1]));
  const y1 = Math.max(...p.map((q) => q[1]));
  return pic(
    x1 - x0,
    y1 - y0,
    s,
    (x) => {
      x.translate(-x0, -y0);
      solid(x, k, 1, { lw: 0.045 });
    },
    cap,
  );
};

const el = (t, h, ...k) => {
  const e = document.createElement(t);
  if (h) e.innerHTML = h;
  e.append(...k);
  return e;
};
const row = (...k) => {
  const e = el('div', '', ...k);
  e.className = 'figs';
  return e;
};
const dots = (x, p, r = 0.12) => {
  x.fillStyle = RED;
  for (const [a, b] of p) {
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
  }
};

const tetSec = () =>
  el(
    'section',
    '<h3>Düzgün Dörtyüzlünün 2 Açınımı</h3>',
    row(
      ...['tri', 'strip'].map((sh) => {
        const t = G.tetNet(sh, [0, 1, 2, 3], 0);
        const z = (p) => [p[0], t.h - p[1]];
        return pic(
          t.w,
          t.h,
          62,
          (x) => {
            pen(x, 0.03);
            for (const a of t) {
              x.beginPath();
              path(x, a.pts.map(z));
              x.stroke();
            }
            if (sh === 'tri') {
              const all = t.flatMap((a) => a.pts);
              dots(
                x,
                all
                  .filter((p) => all.filter((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01).length === 1)
                  .map(z),
                0.09,
              );
            } else {
              const e = [];
              for (const a of t) {
                for (let i = 0; i < 3; i++) {
                  const p = a.pts[i];
                  const s = a.pts[(i + 1) % 3];
                  if (
                    Math.abs(p[1] - s[1]) > 0.3 &&
                    t.filter((b) =>
                      [p, s].every((c) => b.pts.some((d) => Math.hypot(d[0] - c[0], d[1] - c[1]) < 0.01)),
                    ).length === 1
                  ) {
                    e.push([z(p), z(s)]);
                  }
                }
              }
              pen(x, 0.09, RED);
              for (const l of e) {
                x.beginPath();
                path(x, l, 0);
                x.stroke();
              }
            }
          },
          sh === 'tri' ? 'Üç dış köşe tek tepe olur' : 'İki kırmızı kenar tek ayrıt olur',
        );
      }),
    ),
    el('p', 'Dörtyüzlüde karşılıklı yüz yoktur; her yüz diğer üç yüzle komşudur. Karşılaştırmak için aynı yüzü taban alıp açın.'),
  );

export const topPic = (q, k, s = 34) => {
  const o = q.opts[k].o;
  const h = (z, b) => (o[z][b] ? Math.min(q.F[b], q.L[z]) : 0);
  const bf = q.F.map((n, b) => Math.max(...o.map((_, z) => h(z, b))) < n);
  const bl = q.L.map((n, z) => Math.max(...o[z].map((_, b) => h(z, b))) < n);
  return pic(q.F.length + 0.5, q.L.length + 0.5, s, (x) => {
    x.translate(0.5, 0.5);
    viewPic(x, o.map((r) => r.map((v) => (v ? 1 : null))), 1, 1);
    const ring = (a, b) => {
      x.strokeStyle = RED;
      x.lineWidth = 0.05;
      x.beginPath();
      x.arc(a, b, 0.23, 0, 7);
      x.stroke();
    };
    q.F.forEach((n, i) => {
      txt(x, String(n), i + 0.5, -0.12, 0.5, { a: 'center', c: RED, f: HAND, w: 700 });
      if (bf[i]) ring(i + 0.5, -0.27);
    });
    q.L.forEach((n, i) => {
      txt(x, String(n), -0.25, i + 0.68, 0.5, { a: 'center', c: RED, f: HAND, w: 700 });
      if (bl[i]) ring(-0.25, i + 0.52);
    });
    o.forEach((r, z) =>
      r.forEach((a, b) => a && txt(x, String(h(z, b)), b + 0.5, z + 0.72, 0.62, { a: 'center', c: RED, f: HAND, w: 700 })),
    );
  });
};

const nbr = (B, p) =>
  B.filter((z) => Math.abs(z[0] - p[0]) + Math.abs(z[1] - p[1]) + Math.abs(z[2] - p[2]) === 1).length;

export function aid(q, k = q.ans, ph) {
  const r = el('div');
  const ul = (a) => el('ul', a.map((s) => `<li>${s}</li>`).join(''));
  const tab = (h, b) => {
    const t = el(
      'table',
      `<thead><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${b
        .map((c) => `<tr class="${c.c || ''}">${c.v.map((x) => `<td>${x}</td>`).join('')}</tr>`)
        .join('')}</tbody>`,
    );
    t.className = 'aid';
    return t;
  };
  if (q.type === 'tet') r.append(tetSec());
  if (q.type === 'view') {
    r.append(
      el('h3', 'Bu Yapının Üç Görünümü'),
      row(
        ...[0, 2, 1].map((d) => {
          const g = G.project(q.c, d);
          const n = Math.max(g.length, g[0].length);
          return pic(g[0].length, g.length, Math.min(30, (ph ? 100 : 112) / n), (x) => viewPic(x, g, 1), ['Önden', 'Üstten', 'Soldan'][d]);
        }),
      ),
      ul([
        'Soldan görünümün sağ kenarı ön yüzdür; üstten görünümün alt kenarı ön yüzdür.',
        'Önden ve soldan görünüm aynı yükseklikte, önden ve üstten görünüm aynı genişliktedir.',
        'Derinlik farkı olan komşu bloklar arasında iç çizgi vardır; aynı düzlemde çizgi yoktur.',
      ]),
    );
  }
  if (q.type === 'top') {
    r.append(
      el('h3', `${'ABCD'[k]} Şıkkı · Kare Başına En Yüksek Kat`),
      row(topPic(q, k, ph ? 34 : 42)),
      el('p', k === q.ans ? 'Her satır ve sütunda en büyük sayı kenardaki yüksekliğe ulaşıyor; yapı kurulabilir.' : q.why[k]),
      ul([
        'Dış sayılar: Üst kenar önden görünümü, sol kenar soldan görünümü gösterir.',
        'Her dolu kareye üstündeki ve yanındaki iki sayıdan küçük olanı yazılır.',
        'Daire içine alınan sütun veya satır hedef yüksekliğe ulaşamaz; bu şık elenir.',
      ]),
    );
  }
  if (q.type === 'pack') {
    const all = q.P.reduce((s, p) => s + p.length, 0);
    const need = q.opts[q.ans].n;
    r.append(
      el('h3', 'Önce Birim Küp Sayısını Kontrol Et'),
      tab(
        ['Parça', 'Küp', 'Sonuç'],
        [
          ...q.P.map((p, i) => ({ v: ['①②③'[i], p.length, 'Verilen'] })),
          { c: 'k', v: ['Eksik', need, `${all + need} − ${q.P.map((p) => p.length).join(' − ')}`] },
          ...q.opts.map((o, i) => ({
            c: i === q.ans ? 'ok' : '',
            v: [
              'ABCD'[i],
              o.n,
              o.n === need ? (i === q.ans ? 'Sayı ve biçim doğru' : 'Sayı doğru, biçim uymuyor') : 'Küp sayısı yanlış, elenir',
            ],
          })),
        ],
      ),
    );
  }
  if (q.type === 'prism') {
    r.append(
      el('h3', `${q.name} — Yüz ve Ölçü Özeti`),
      tab(
        ['Özellik', 'Değer'],
        [
          { v: ['Cisim', q.name] },
          { v: ['Ölçüler', `${q.a} × ${q.b} × ${q.h} cm`] },
          { c: 'ok', v: ['Doğru Açınım', 'ABCD'[q.ans]] },
        ],
      ),
    );
  }
  if (q.type === 'round') {
    r.append(
      el('h3', q.shape === 'cyl' ? 'Silindir Açınımı (π = 3)' : 'Koni Açınımı (r / a = α / 360)'),
      tab(
        ['Formül / Değer', 'Sonuç'],
        q.shape === 'cyl'
          ? [
              { v: ['Yarıçap (r) · Yükseklik (h)', `${q.r} cm · ${q.h} cm`] },
              { c: 'k', v: ['Taban Çevresi (2·π·r)', `${q.circ} cm`] },
              { c: 'ok', v: ['Yanal Alan (2·π·r·h)', `${q.circ * q.h} cm²`] },
            ]
          : [
              { v: ['Taban Yarıçapı (r) · Ana Doğru (a)', `${q.r} cm · ${q.a} cm`] },
              { c: 'k', v: ['Merkez Açı (360°·r/a)', `${q.deg}°`] },
              { c: 'ok', v: ['Taban Çevresi / Yay Uzunluğu', `${q.arcLen} cm`] },
            ],
      ),
    );
  }
  if (q.type === 'paint') {
    r.append(
      el('h3', `${q.dims.join('×')} Blokta Boyalı Yüz Dağılımı`),
      tab(
        ['Boyalı Yüz', 'Konum', 'Adet'],
        [
          { c: q.target === 3 ? 'ok' : '', v: ['3 Yüz', 'Köşeler', q.counts[3]] },
          { c: q.target === 2 ? 'ok' : '', v: ['2 Yüz', 'Ayrıt ortaları', q.counts[2]] },
          { c: q.target === 1 ? 'ok' : '', v: ['1 Yüz', 'Yüz ortaları', q.counts[1]] },
          { c: q.target === 0 ? 'ok' : '', v: ['0 Yüz', 'İç çekirdek', q.counts[0]] },
          { c: 'k', v: ['Toplam', `${q.dims.join('×')}`, q.total] },
        ],
      ),
    );
  }
  if (q.type === 'grey') {
    const g = nbr(q.pb, q.opts[q.ans]);
    r.append(
      el('h3', 'Gri Küpün Komşu Sayısı Analizi'),
      tab(
        ['Konum', 'Komşu', 'Sonuç'],
        [
          { c: 'k', v: ['Gri küp', g, g === 1 ? 'Uç nokta' : g === 2 ? 'Düz ara veya L köşe' : 'Kavşak (3+ komşu)'] },
          ...q.opts.map((p, i) => {
            const n = nbr(q.pb, p);
            return {
              c: i === q.ans ? 'ok' : '',
              v: [
                'ABCD'[i],
                n,
                n !== g ? 'Komşu sayısı tutmuyor, elenir' : i === q.ans ? 'Komşu sayısı ve yönü doğru' : 'Sayı doğru, dönüş yönü ters',
              ],
            };
          }),
        ],
      ),
    );
  }
  return r;
}

export function buildSheet() {
  const r = el('div');
  const tb = el(
    'table',
    '<thead><tr><th>Soru Tipi</th><th>Soru Biçimi</th><th>İlk Adım</th><th>Hemen Elenenler</th><th>Süre</th></tr></thead><tbody>' +
      ORDER.map((t) => {
        const m = METHOD[t];
        return `<tr><td>${TYPES[t]}</td><td>${m.see}</td><td>${m.first}</td><td>${m.kill}</td><td>${m.t} sn</td></tr>`;
      }).join('') +
      '</tbody>',
  );
  tb.className = 'see';
  r.append(
    el('h3', 'Soru Tipine Göre Hızlı Çözüm Stratejisi'),
    tb,
    el('h3', 'Küpün 11 Farklı Açınımı (Aynı Numaralar Karşılıklı Yüzlerdir)'),
  );
  const n = el('div');
  n.className = 'nets';
  for (let i = 0; i < 11; i++) n.append(net11(i, 26));
  r.append(n, el('p', '2×2 kare blok (pencere), U şekli veya aynı sırada 4’ten fazla kare içeren şekiller küp oluşturmaz.'));

  const q = make('fold', 21);
  const ids = q.opts[q.ans].map((o) => q.net.sym.indexOf(o.s));
  const F = G.fold(q.net.cells);
  const P = ids.reduce((s, i) => G.add(s, F.f[i].n), [0, 0, 0]);
  const V = ids.map((i) => [q.net.cells[i][0] + 0.5 + G.dot(F.f[i].r, P) * 0.5, q.net.cells[i][1] + 0.5 - G.dot(F.f[i].u, P) * 0.5]);
  const w = Math.max(...q.net.cells.map((c) => c[0])) + 1;
  const h = Math.max(...q.net.cells.map((c) => c[1])) + 1;

  const two = el('div');
  two.className = 'two';
  two.append(
    el(
      'section',
      '<h3>Ortak Köşe (Kırmızı Nokta) Yöntemi</h3>',
      row(
        pic(w, h, 40, (x) => {
          netPic(x, q.net, 1);
          dots(x, V);
        }),
        pic(1.4, 1.36, 62, (x) => {
          x.translate(OBF[0], 1);
          cubePic(x, q.opts[q.ans], 1);
          dots(x, [[1 - OBF[0], -1 + OBF[1]]], 0.09);
        }),
      ),
      el(
        'p',
        'Üç yüzün birleştiği köşeye kırmızı nokta koyun. Açınımda iki-üç ayrı noktada görünse de katlanınca tek köşe olur. Kırmızı nokta etrafında saat yönünde yüz sırası açınım ile katlanmış küpte aynı olmalıdır.',
      ),
    ),
    tetSec(),
  );
  r.append(two);

  r.append(el('h3', 'Düzlem Kesitleri (Gri: Oluşabilir · Kırmızı: Oluşamaz)'));
  for (const [D, ks] of [[SOL, SOLN], [HOL, HOLN]]) {
    for (const k of ks) {
      const S = D[k];
      const d = el('div');
      d.className = 'cut';
      const L = el('div');
      for (const c of S.can) L.append(cutPic(G.sect(S, c.pl), 24, 0, c.n));
      for (const c of S.cant) L.append(cutPic(c.g, 24, 1, `<span class="n">${c.n}</span>`));
      d.append(solidPic(k, 34, S.n), L);
      r.append(d);
    }
  }

  const v = make('view', 5);
  const d3 = G.pdim(v.c);
  const t2 = el('div');
  t2.className = 'two';
  const V3 = [0, 1, 2].map((d) => {
    const g = G.project(v.c, d);
    return pic(g[0].length, g.length, 24, (x) => viewPic(x, g, 1), ['Önden', 'Üstten', 'Soldan'][d]);
  });
  const T = make('top', 3);
  t2.append(
    el(
      'section',
      '<h3>Üç Görünüm (7. Sınıf)</h3>',
      row(
        pic(d3[0] + 0.4 * d3[2], d3[1] + 0.36 * d3[2], 24, (x) => {
          x.translate(0.4 * d3[2], d3[1]);
          blocks(x, v.c, 1, { seam: false, lw: 0.045 });
        }, 'Eğik Bakış'),
        ...V3,
      ),
      el(
        'ul',
        '<li>Soldan görünümün sağ kenarı ön taraftır; üstten görünümün alt kenarı ön taraftır.</li><li>Önden ve soldan görünüm aynı yükseklikte, önden ve üstten görünüm aynı genişliktedir.</li><li>Derinliği farklı iki komşu blok arasında iç çizgi vardır; aynı hizadaysa çizgi yoktur.</li>',
      ),
    ),
    el(
      'section',
      '<h3>İki Görünümden Üstten Görünüm Bulma</h3>',
      row(topPic(T, T.ans, 34)),
      el(
        'ul',
        '<li>Önden görünüm kat sayılarını üst kenara, soldan görünüm kat sayılarını (soldan sağa → arkadan öne) sol kenara yazın.</li><li>Dolu karelere üst ve yan sayının küçük olanını yazın.</li><li>Her satır ve sütundaki en büyük sayı kenar sayısına eşit olmalıdır.</li>',
      ),
    ),
  );
  r.append(t2);

  const t3 = el('div');
  t3.className = 'two';
  t3.append(
    el('section', '<h3>Birim Küp Tamamlama</h3><ul>' + [...METHOD.pack.how, ...METHOD.pack.fact].map((s) => `<li>${s}</li>`).join('') + '</ul>'),
    el('section', '<h3>Gri Blok Takibi</h3><ul>' + [...METHOD.grey.how, ...METHOD.grey.fact].map((s) => `<li>${s}</li>`).join('') + '</ul>'),
  );
  r.append(t3);
  return r;
}
