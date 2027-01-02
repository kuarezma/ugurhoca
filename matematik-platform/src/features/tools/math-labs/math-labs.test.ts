import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyTransformPoint,
  generateTransformationQuestion,
  interpolatePoint,
} from './transformation/math';
import {
  computeSlope,
  formatLinearEquation,
  generateSlopeQuestion,
} from './slope-3d/math';
import {
  analyzeFraction,
  compareFractions,
  computePrismMetrics,
} from './fractions-volume/math';
import {
  bagToBuckets,
  computeTheoreticalPct,
  DIE_BUCKETS,
  generateProbabilityQuestion,
  runBatchTrials,
} from './probability-3d/math';

describe('Etkileşimli Matematik Laboratuvarları — Matematiksel Doğruluk', () => {
  it('Dönüşüm Geometrisi tüm eksen/dönme kurallarını ve deterministik LGS sorularını doğru üretir', () => {
    const p = { x: 2, y: 5, label: 'A' };
    expect(applyTransformPoint(p, { kind: 'translate', dx: -3, dy: 4 })).toEqual({
      x: -1,
      y: 9,
      label: "A'",
    });
    expect(applyTransformPoint(p, { kind: 'reflect-x', dx: 0, dy: 0 })).toEqual({
      x: 2,
      y: -5,
      label: "A'",
    });
    expect(applyTransformPoint(p, { kind: 'reflect-y', dx: 0, dy: 0 })).toEqual({
      x: -2,
      y: 5,
      label: "A'",
    });
    expect(applyTransformPoint(p, { kind: 'rotate-90-cw', dx: 0, dy: 0 })).toEqual({
      x: 5,
      y: -2,
      label: "A'",
    });
    expect(applyTransformPoint(p, { kind: 'rotate-90-ccw', dx: 0, dy: 0 })).toEqual({
      x: -5,
      y: 2,
      label: "A'",
    });
    const endInterp = interpolatePoint(p, { kind: 'rotate-180', dx: 0, dy: 0 }, 1);
    expect(Math.round(endInterp.x)).toBe(-2);
    expect(Math.round(endInterp.y)).toBe(-5);

    for (let s = 10; s < 30; s++) {
      const q = generateTransformationQuestion(s);
      expect(q.options.length).toBe(4);
      expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.options[q.correctIndex].x).toBe(q.answer.x);
      expect(q.options[q.correctIndex].y).toBe(q.answer.y);
    }
  });

  it('3B Eğim ve Doğrusal İlişkiler kesir sadeleştirme, denklem ve soru üretimini doğru yapar', () => {
    const sl = computeSlope(6, 8);
    expect(sl.text).toBe('3/4');
    expect(sl.percent).toBe(75);
    expect(formatLinearEquation(6, 8, -2)).toBe('y = (3/4)x − 2');
    expect(formatLinearEquation(0, 5, 3)).toBe('y = 3');

    for (let s = 100; s < 120; s++) {
      const q = generateSlopeQuestion(s);
      expect(q.options.length).toBe(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('Kesir karşılaştırma ve 3B birim küp hacim/yüzey alanı hesabı doğrudur', () => {
    const f = analyzeFraction(6, 8);
    expect(f.simpleNum).toBe(3);
    expect(f.simpleDen).toBe(4);
    expect(f.percent).toBe(75);

    const eq = compareFractions(2, 3, 4, 6);
    expect(eq.symbol).toBe('=');
    const gt = compareFractions(3, 4, 5, 8);
    expect(gt.symbol).toBe('>');
    expect(gt.commonDen).toBe(8);

    const m = computePrismMetrics(4, 3, 2);
    expect(m.baseArea).toBe(12);
    expect(m.volume).toBe(24);
    expect(m.surfaceArea).toBe(52);
  });

  it('3B Olasılık simülatörü teorik/deneysel toplamları ve LGS sorularını tutarlı üretir', () => {
    const buckets = bagToBuckets({ red: 4, blue: 3, green: 2, amber: 1 });
    expect(computeTheoreticalPct(buckets, 'red')).toBeCloseTo(40, 5);
    const batch = runBatchTrials(DIE_BUCKETS, 600);
    const total = Object.values(batch.counts).reduce((a, b) => a + b, 0);
    expect(total).toBe(600);

    for (let s = 200; s < 220; s++) {
      const q = generateProbabilityQuestion(s);
      expect(q.options.length).toBe(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('Yeni laboratuvar dosyaları gizlilik kilidine uyar ve dış ağ çağrısı içermez', () => {
    const root = path.resolve(__dirname);
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
          files.push(full);
        }
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThanOrEqual(10);
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).not.toMatch(/Okul Müdürü|Mustafa ÖZKAN|Ali Rıza HACIOĞLU|özel ders/i);
      expect(src).not.toMatch(/https?:\/\//i);
    }
  });
});
