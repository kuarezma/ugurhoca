import { describe, expect, it } from 'vitest';
import type { ContentDocument } from '@/types';
import { WORKSHEET_OUTCOME_CATALOG } from './worksheet-catalog';
import {
  groupWorksheetsByTopic,
  type WorksheetTopic,
} from './worksheet-topics';

const topic = (
  id: string,
  codes: string[],
  status: WorksheetTopic['status'],
): WorksheetTopic => ({
  id,
  title: id,
  codes,
  status,
  dateLabel: null,
  scene: null,
});

const topics = [
  topic('kareler', ['M.8.1.3.1', 'M.8.1.3.2'], 'past'),
  topic('veri', ['M.8.4.1.1', 'M.8.4.1.2'], 'past'),
  topic('olasilik', ['M.8.5.1.1', 'M.8.5.1.3'], 'current'),
  topic('cebir', ['M.8.2.1.1'], 'upcoming'),
];

const worksheet = (
  id: string,
  outcome: string,
  title = `8. Sınıf Matematik - ${id} - Yaprak Test 01`,
): ContentDocument => ({
  id,
  title,
  type: 'yaprak-test',
  grade: [8],
  description: `__WS_META__${JSON.stringify({ outcome, order: 1 })}\n`,
});

const shape = (sections: ReturnType<typeof groupWorksheetsByTopic>) =>
  sections.map((section) => [
    section.id,
    section.documents.map((document) => document.id),
  ]);

describe('groupWorksheetsByTopic', () => {
  it('testleri konu sırasına dizer ve boş konuları atlar', () => {
    const sections = groupWorksheetsByTopic(
      [
        worksheet('c', 'M.8.2.1.1. Basit cebirsel ifadeler'),
        worksheet('o', 'M.8.5.1.3. Eşit şans'),
        worksheet('k', 'M.8.1.3.1. Tam kare'),
      ],
      8,
      topics,
    );
    expect(shape(sections)).toEqual([
      ['kareler', ['k']],
      ['olasilik', ['o']],
      ['cebir', ['c']],
    ]);
  });

  it('istenirse testi olmayan güncel konuyu da gösterir', () => {
    const documents = [worksheet('k', 'M.8.1.3.1. Tam kare')];
    expect(shape(groupWorksheetsByTopic(documents, 8, topics))).toEqual([
      ['kareler', ['k']],
    ]);
    expect(
      shape(
        groupWorksheetsByTopic(documents, 8, topics, {
          keepEmptyCurrent: true,
        }),
      ),
    ).toEqual([
      ['kareler', ['k']],
      ['olasilik', []],
    ]);
  });

  it('yazılıya hazırlık testlerini konuya karıştırmadan ayrı bölümde toplar', () => {
    const sections = groupWorksheetsByTopic(
      [
        worksheet(
          'y',
          'M.8.1.3.1. Tam kare',
          '8. Sınıf Matematik - 1. Dönem 1. Yazılıya Hazırlık (El Yazısı Çözümlü) - Yaprak Test 01',
        ),
        worksheet(
          'c',
          'M.8.1.3.1. Tam kare',
          '8. Sınıf Matematik - Kareköklü İfadeler (El Yazısı Çözümlü) - Yaprak Test 02',
        ),
      ],
      8,
      topics,
    );
    expect(shape(sections)).toEqual([
      ['kareler', ['c']],
      ['yaziliya-hazirlik', ['y']],
    ]);
  });

  it('kodu yazılmamış kazanımı metninden tanır, tanıyamadığını sona koyar', () => {
    const item = WORKSHEET_OUTCOME_CATALOG[8].find(
      (entry) => entry.code === 'M.8.4.1.2.',
    )!;
    const sections = groupWorksheetsByTopic(
      [worksheet('x', 'Bilinmeyen konu'), worksheet('v', item.label)],
      8,
      topics,
    );
    expect(shape(sections)).toEqual([
      ['veri', ['v']],
      ['diger', ['x']],
    ]);
  });
});
