import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import * as G from './engine/geo.js';
import { SOL, HOL } from './engine/solids.js';
import { BANK } from './engine/bank.js';
import { make, ORDER, TYPES, topFail } from './engine/gen.js';
import { MEB_PACKS, pickPaper, makePackList } from './engine/meb-packs.js';
import { qrMatrix, buildPublicLabUrl } from './engine/qr.js';

const FEATURE_DIR = path.resolve(__dirname);
const OFFLINE_SCRIPT = path.resolve(__dirname, '../../../../scripts/build-geometry-offline.mjs');

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

describe('3B Geometri Motoru — Determinizm ve Matematiksel Doğruluk', () => {
  it('13 soru tipinin tamamında sabit seed ile tek doğru cevap üretir', () => {
    const perType = 12;
    const bankMap = BANK as Record<string, number[]>;
    for (const t of ORDER) {
      for (let i = 0; i < perType; i++) {
        const seed = bankMap[t] ? bankMap[t][i] : i + 1;
        const q = make(t, seed);
        expect(q.opts.length, `${t}#${seed} 4 şık`).toBe(4);
        expect(q.why.length, `${t}#${seed} 4 açıklama`).toBe(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThan(4);
        for (const w of q.why) {
          expect(w).toBeTruthy();
          expect(w).not.toMatch(/undefined|NaN/);
        }
        for (const st of q.steps) {
          expect(st.t + st.s).not.toMatch(/undefined|NaN/);
        }

        if (t === 'fold' || t === 'turn') {
          const V = G.views(q.cube);
          q.opts.forEach((o: unknown, k: number) => {
            expect(V.has(G.vkey(o))).toBe(k === q.ans);
          });
          expect(new Set(q.opts.map(G.vkey)).size).toBe(4);
        }

        if (t === 'patch') {
          q.opts.forEach((o: { rot: number }, k: number) => {
            const net = {
              ...q.net,
              rot: q.net.rot.map((r: number, idx: number) => (idx === q.miss ? o.rot : r)),
            };
            const hit = G.views(G.cubeOf(net)).has(G.vkey(q.pic));
            expect(hit).toBe(k === q.ans);
          });
        }

        if (t === 'tet') {
          const read = (n: {
            tris: Array<{ pts: number[][]; par?: number; f: number; v: number[]; _v?: number[] }>;
            face: Array<{ s: string; p: number | null }>;
          }) => {
            const g = n.tris;
            g.forEach((x, idx) => {
              if (idx === 0) {
                x._v = [0, 1, 2];
              } else {
                const p = g[x.par!];
                const lab = (pt: number[]) =>
                  p._v![p.pts.findIndex((qp) => Math.hypot(qp[0] - pt[0], qp[1] - pt[1]) < 1e-6)];
                const known = x.pts.map((pt) => {
                  const l = lab(pt);
                  return l === undefined ? null : l;
                });
                const opp = [0, 1, 2, 3].find((v) => !p._v!.includes(v))!;
                x._v = known.map((v) => (v == null ? opp : v));
              }
            });
            const T: Array<{ s: string; p: number | null }> = [];
            g.forEach((x) => {
              const f = [0, 1, 2, 3].find((v) => !x._v!.includes(v))!;
              const c = n.face[x.f];
              T[f] = { s: c.s, p: c.p == null ? null : x._v![x.v.indexOf(c.p)] };
            });
            return G.tkey(T);
          };
          const ks = q.opts.map(read);
          const counts: Record<string, number> = {};
          ks.forEach((k: string) => {
            counts[k] = (counts[k] || 0) + 1;
          });
          expect(Object.keys(counts).length).toBe(2);
          expect(counts[ks[q.ans]]).toBe(1);
        }

        if (t === 'view') {
          const k0 = G.vlk(G.project(q.c, q.dir));
          q.opts.forEach((o: { g: number[][] }, idx: number) => {
            expect(G.vlk(o.g) === k0).toBe(idx === q.ans);
          });
        }

        if (t === 'top') {
          q.opts.forEach((o: { o: number[][] }, k: number) => {
            expect(!topFail(q.F, q.L, o.o)).toBe(k === q.ans);
          });
        }

        if (t === 'pack') {
          const C: number[][] = [];
          for (let x = 0; x < 3; x++) {
            for (let y = 0; y < 3; y++) {
              for (let z = 0; z < 3; z++) C.push([x, y, z]);
            }
          }
          q.opts.forEach((o: { c: number[][] }, k: number) => {
            expect(Boolean(G.pack(C, [...q.pic, o.c]))).toBe(k === q.ans);
          });
        }

        if (t === 'grey') {
          expect(new Set(q.opts.map(G.K)).size).toBe(4);
          expect(q.opts.every((p: number[]) => q.pb.some((b: number[]) => G.eq(b, p)))).toBe(true);
        }
      }
    }
  });

  it('katı cisim ve boşluklu cisim kesit tabloları geçerli çokgen üretir', () => {
    for (const [k, S] of Object.entries(SOL)) {
      for (const c of S.can) {
        const g = G.sect(S, c.pl);
        expect(g.length, `SOL.${k}.${c.n}`).toBeGreaterThan(0);
        const name = G.nameOf(g[0][0]);
        expect(name).toBeTruthy();
      }
    }
    for (const [k, S] of Object.entries(HOL)) {
      for (const c of S.can) {
        const g = G.sect(S, c.pl);
        expect(g.length, `HOL.${k}.${c.n}`).toBeGreaterThan(0);
      }
    }
  });

  it('4 MEB kademesi ve karma seti deterministik sorular üretir (13 soru tipi)', () => {
    expect(MEB_PACKS.map((p) => p.id)).toEqual(['sinif5', 'sinif7', 'sinif8', 'ileri', 'karma']);
    for (const pk of MEB_PACKS) {
      const expectedCount = Object.values(pk.counts).reduce((sum, n) => sum + n, 0);
      const a = pickPaper(pk.counts, pk.seed);
      const b = pickPaper(pk.counts, pk.seed);
      expect(a.list.length).toBe(expectedCount);
      expect(a.p).toBe(b.p);
      expect(makePackList(pk.id).length).toBe(expectedCount);
    }
    expect(Object.keys(TYPES).length).toBe(13);
    const qr = qrMatrix(buildPublicLabUrl('p=0l'));
    expect(qr.size).toBeGreaterThan(20);
  });
});

describe('3B Geometri — Sızıntı, CJK, Gizlilik ve Tema Kapısı', () => {
  it('kaynak dosyalarda CJK, dış URL, floflo/flowith telemetrisi veya gizlilik ihlali yoktur', () => {
    const files = [...walkFiles(FEATURE_DIR), OFFLINE_SCRIPT].filter(
      (f) => !f.endsWith('LICENSE-MIT.txt') && !f.endsWith('geometry-3d.test.ts'),
    );
    expect(files.length).toBeGreaterThan(10);

    for (const file of files) {
      const content = fs
        .readFileSync(file, 'utf8')
        .replace(/const FORBIDDEN_ORG_RE = [^\n]+;/g, '');
      const rel = path.relative(FEATURE_DIR, file);
      expect(content, `${rel} CJK içermemeli`).not.toMatch(/[\u4e00-\u9fff]/);
      expect(content, `${rel} floflo/flowith içermemeli`).not.toMatch(/floflo|flowith/i);
      const externalUrls = (content.match(/https?:\/\/[^\s'"`<>)]+/gi) || []).filter(
        (u) => !u.startsWith('https://ugurhoca.com'),
      );
      expect(externalUrls, `${rel} ugurhoca.com dışında HTTP/HTTPS URL içermemeli`).toEqual([]);
      expect(content, `${rel} Okul Müdürü veya PII içermemeli`).not.toMatch(
        /Okul Müdürü|Mustafa ÖZKAN|Ali Rıza HACIOĞLU|özel ders|abonelik|ücretli plan|satın al/i,
      );
    }
  });

  it('React sarmalayıcıları CLAUDE.md tema kuralına uyar (çıplak text-white veya koyu slate yok)', () => {
    for (const name of ['Geometry3DLabClient.tsx', 'Geometry3DLabLoader.tsx']) {
      const content = fs.readFileSync(path.join(FEATURE_DIR, name), 'utf8');
      expect(content).not.toMatch(/\btext-white\b/);
      expect(content).not.toMatch(/\bbg-slate-(950|900|800|700)\b/);
    }
  });
});
