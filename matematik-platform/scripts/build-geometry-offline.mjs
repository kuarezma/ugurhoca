#!/usr/bin/env node
// İnternetsiz sınıfta / akıllı tahtada çift tıklamayla açılan tek-dosya 3B Geometri HTML üreticisi.
// Tek kaynak (SSOT): src/features/tools/geometry-3d/engine + standalone (React runtime içermez, sıfır dış bağlantı).
//
// Kullanım:
//   node scripts/build-geometry-offline.mjs --pack sinif5
//   node scripts/build-geometry-offline.mjs --all --out ../out/3b-geometri-tahta
//   node scripts/build-geometry-offline.mjs --pack sinif7 --seed 702 --org "Uğur YAŞAYAN • Matematik Öğretmeni"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { MEB_PACKS, PACK_MAP, DEFAULT_ORG, pickPaper } from '../src/features/tools/geometry-3d/engine/meb-packs.js';
import { AL, TYPES } from '../src/features/tools/geometry-3d/engine/gen.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const featureRoot = path.join(projectRoot, 'src/features/tools/geometry-3d');

const args = process.argv.slice(2);
const argVal = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const buildAll = args.includes('--all');
const packArg = argVal('--pack', 'sinif5');
const outDir = path.resolve(projectRoot, argVal('--out', 'out/3b-geometri-tahta'));
const org = argVal('--org', DEFAULT_ORG);
const customTitle = argVal('--title', '');
const customSeedRaw = argVal('--seed', '');

const result = await build({
  entryPoints: [path.join(featureRoot, 'standalone/offline-entry.js')],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  legalComments: 'none',
  target: 'es2022',
  logLevel: 'warning',
});

const jsBundle = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const cssText = fs.readFileSync(path.join(featureRoot, 'standalone/styles.css'), 'utf8');
const mitLicense = fs.readFileSync(path.join(featureRoot, 'engine/LICENSE-MIT.txt'), 'utf8').trim();

const escHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const targets = buildAll ? MEB_PACKS : [PACK_MAP[packArg] || PACK_MAP.sinif5];
fs.mkdirSync(outDir, { recursive: true });

const report = [];

for (const pk of targets) {
  const title = customTitle || pk.title;
  const seed = customSeedRaw ? Number(customSeedRaw) : pk.seed;
  const { p, list } = pickPaper(pk.counts, seed);
  const cfg = JSON.stringify({ org, title, packId: pk.id, p }).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html lang="tr">
<!--
${mitLicense}
-->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escHtml(title)} — ${escHtml(org)}</title>
<style>
html,body,#app{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#191511}
${cssText}
</style>
</head>
<body>
<div id="app"></div>
<script>window.PAPER=${cfg};</script>
<script>${jsBundle}</script>
</body>
</html>`;

  const slug = `${pk.id}-3b-geometri-tahta`;
  const htmlPath = path.join(outDir, `${slug}.html`);
  const mdPath = path.join(outDir, `${slug}-cevap-anahtari.md`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  const answersMd =
    `# ${title}\n\n` +
    `**Künye:** ${org}  \n` +
    `**Soru Sayısı:** ${list.length} · **Tohum (Seed):** ${seed}\n\n` +
    `## Hızlı Cevap Anahtarı\n\n` +
    list.map((q) => `${q.no}. **${AL[q.ans]}** (${TYPES[q.type]})`).join(' · ') +
    `\n\n## Adım Adım Çözümler\n\n` +
    list
      .map(
        (q) =>
          `### ${q.no}. ${TYPES[q.type]} — Cevap: ${AL[q.ans]}\n` +
          `${q.steps.map((s, i) => `${i + 1}. **${s.t}:** ${s.s}`).join('\n')}`,
      )
      .join('\n\n') +
    '\n';

  fs.writeFileSync(mdPath, answersMd, 'utf8');
  report.push({
    pack: pk.id,
    title,
    questions: list.length,
    htmlFile: htmlPath,
    sizeKB: Math.round(Buffer.byteLength(html, 'utf8') / 1024),
    answersFile: mdPath,
  });
}

console.log(JSON.stringify({ ok: true, outDir, files: report }, null, 2));
