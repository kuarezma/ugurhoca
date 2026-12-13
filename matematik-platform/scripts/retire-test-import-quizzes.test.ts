// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  MIN_QUIZ_AGE_MS,
  fetchQuestionCountsByQuizId,
  isPdfTestImportQuiz,
  partitionQuizzesToRetire,
  resolveRetireWriteMode,
  retireQuizzes,
  selectQuizzesToRetire,
} from './retire-test-import-quizzes.mjs';

const NOW = Date.parse('2026-12-13T10:00:00.000Z');
const OLD_CREATED_AT = new Date(NOW - MIN_QUIZ_AGE_MS - 60_000).toISOString();
const RECENT_CREATED_AT = new Date(NOW - 60 * 60 * 1000).toISOString();

describe('retire-test-import-quizzes', () => {
  describe('isPdfTestImportQuiz', () => {
    it('matches only quizzes whose trimmed title is exact "PDF Test Import"', () => {
      expect(isPdfTestImportQuiz({ id: '1', title: 'PDF Test Import' })).toBe(
        true,
      );
      expect(
        isPdfTestImportQuiz({ id: '2', title: '  PDF Test Import  ' }),
      ).toBe(true);
    });

    it('protects quizzes with different titles, casing, or only matching description/source', () => {
      expect(
        isPdfTestImportQuiz({
          id: '3',
          title: 'PDF Test Import - Taslak',
        }),
      ).toBe(false);
      expect(
        isPdfTestImportQuiz({
          id: '4',
          title: 'pdf test import',
        }),
      ).toBe(false);
      expect(
        isPdfTestImportQuiz({
          id: '5',
          title: '8. Sınıf Üslü İfadeler Yaprak Test',
          source: 'PDF Test Import',
          description: 'Kaynak: PDF Test Import',
        }),
      ).toBe(false);
    });
  });

  describe('selectQuizzesToRetire & partitionQuizzesToRetire', () => {
    it('selects only active exact "PDF Test Import" quizzes older than 24h with at most 1 question and skips newer/missing created_at', () => {
      const quizzes = [
        {
          id: 'q-zero',
          title: 'PDF Test Import',
          grade: 8,
          is_active: true,
          created_at: OLD_CREATED_AT,
        },
        {
          id: 'q-one-trimmed',
          title: '  PDF Test Import ',
          grade: 8,
          is_active: true,
          created_at: OLD_CREATED_AT,
        },
        {
          id: 'q-recent',
          title: 'PDF Test Import',
          grade: 8,
          is_active: true,
          created_at: RECENT_CREATED_AT,
        },
        {
          id: 'q-no-created',
          title: 'PDF Test Import',
          grade: 8,
          is_active: true,
          created_at: null,
        },
        {
          id: 'q-two',
          title: 'PDF Test Import',
          grade: 6,
          is_active: true,
          created_at: OLD_CREATED_AT,
        },
        {
          id: 'q-inactive',
          title: 'PDF Test Import',
          grade: 5,
          is_active: false,
          created_at: OLD_CREATED_AT,
        },
        {
          id: 'q-different-title',
          title: 'Gerçek Sınav Hazırlığı',
          description: 'PDF Test Import',
          grade: 8,
          is_active: true,
          created_at: OLD_CREATED_AT,
        },
      ];

      const questionCounts = new Map<string, number>([
        ['q-one-trimmed', 1],
        ['q-recent', 1],
        ['q-no-created', 0],
        ['q-two', 2],
        ['q-inactive', 0],
        ['q-different-title', 0],
      ]);

      const { selected, skipped } = partitionQuizzesToRetire(
        quizzes,
        questionCounts,
        { now: NOW },
      );

      expect(selected).toEqual([
        {
          id: 'q-zero',
          title: 'PDF Test Import',
          grade: 8,
          created_at: OLD_CREATED_AT,
          questionCount: 0,
        },
        {
          id: 'q-one-trimmed',
          title: '  PDF Test Import ',
          grade: 8,
          created_at: OLD_CREATED_AT,
          questionCount: 1,
        },
      ]);
      expect(
        selectQuizzesToRetire(quizzes, questionCounts, { now: NOW }),
      ).toEqual(selected);
      expect(skipped).toEqual([
        {
          id: 'q-recent',
          title: 'PDF Test Import',
          grade: 8,
          reason: '24 saatten yeni',
        },
        {
          id: 'q-no-created',
          title: 'PDF Test Import',
          grade: 8,
          reason: 'created_at eksik',
        },
      ]);
    });
  });

  describe('fetchQuestionCountsByQuizId ordered pagination', () => {
    it('orders quiz_questions by id across 1000-row pages', async () => {
      const rows = Array.from({ length: 1003 }, (_, idx) => ({
        id: `qq-${String(idx).padStart(4, '0')}`,
        quiz_id: 'quiz-1',
      }));

      const orderCalls: Array<{ column: string; ascending: boolean }> = [];
      const rangeCalls: Array<{ from: number; to: number }> = [];

      const supabaseMock = {
        from: () => {
          const builder = {
            select: () => builder,
            in: () => builder,
            order: (column: string, opts?: { ascending?: boolean }) => {
              orderCalls.push({ column, ascending: opts?.ascending ?? true });
              return builder;
            },
            range: async (from: number, to: number) => {
              rangeCalls.push({ from, to });
              return { data: rows.slice(from, to + 1), error: null };
            },
          };
          return builder;
        },
      };

      const counts = await fetchQuestionCountsByQuizId(supabaseMock as never, [
        'quiz-1',
      ]);

      expect(counts.get('quiz-1')).toBe(1003);
      expect(orderCalls).toEqual([
        { column: 'id', ascending: true },
        { column: 'id', ascending: true },
      ]);
      expect(rangeCalls).toEqual([
        { from: 0, to: 999 },
        { from: 1000, to: 1999 },
      ]);
    });
  });

  describe('retireQuizzes pre-write re-count and conditional update', () => {
    it('re-counts questions before updating, skips if > 1, and updates with is_active=true and title filters', async () => {
      const eqCalls: Array<Array<[string, unknown]>> = [];
      const updatePayloads: unknown[] = [];

      const questionRowsByQuiz: Record<
        string,
        Array<{ id: string; quiz_id: string }>
      > = {
        'quiz-still-1': [{ id: 'q1', quiz_id: 'quiz-still-1' }],
        'quiz-grew': [
          { id: 'q2', quiz_id: 'quiz-grew' },
          { id: 'q3', quiz_id: 'quiz-grew' },
        ],
      };

      const supabaseMock = {
        from: (table: string) => {
          if (table === 'quiz_questions') {
            let targetIds: string[] = [];
            const builder = {
              select: () => builder,
              in: (_col: string, ids: string[]) => {
                targetIds = ids;
                return builder;
              },
              order: () => builder,
              range: async () => ({
                data: targetIds.flatMap((id) => questionRowsByQuiz[id] || []),
                error: null,
              }),
            };
            return builder;
          }

          const currentEqs: Array<[string, unknown]> = [];
          const updateBuilder = {
            update: (payload: unknown) => {
              updatePayloads.push(payload);
              return updateBuilder;
            },
            eq: (col: string, val: unknown) => {
              currentEqs.push([col, val]);
              if (currentEqs.length === 3) {
                eqCalls.push(currentEqs);
                return Promise.resolve({ error: null });
              }
              return updateBuilder;
            },
          };
          return updateBuilder;
        },
      };

      const logger = { log: vi.fn() };
      const result = await retireQuizzes(
        supabaseMock as never,
        [
          {
            id: 'quiz-still-1',
            title: 'PDF Test Import',
            grade: 8,
            questionCount: 1,
          },
          {
            id: 'quiz-grew',
            title: 'PDF Test Import',
            grade: 8,
            questionCount: 1,
          },
        ],
        { logger },
      );

      expect(result).toEqual({
        retiredIds: ['quiz-still-1'],
        skippedIds: ['quiz-grew'],
      });
      expect(updatePayloads).toEqual([{ is_active: false }]);
      expect(eqCalls).toEqual([
        [
          ['id', 'quiz-still-1'],
          ['is_active', true],
          ['title', 'PDF Test Import'],
        ],
      ]);
      expect(logger.log).toHaveBeenCalledWith(
        expect.stringContaining('quiz-grew'),
      );
    });
  });

  describe('resolveRetireWriteMode', () => {
    it('defaults to dry-run and writes only with --apply (unless --dry-run is present)', () => {
      expect(resolveRetireWriteMode([])).toEqual({
        dryRun: true,
        confirmed: false,
      });
      expect(
        resolveRetireWriteMode(['node', 'script.mjs', '--confirm']),
      ).toEqual({
        dryRun: true,
        confirmed: false,
      });
      expect(resolveRetireWriteMode(['node', 'script.mjs', '--apply'])).toEqual(
        {
          dryRun: false,
          confirmed: true,
        },
      );
      expect(
        resolveRetireWriteMode(['node', 'script.mjs', '--apply', '--dry-run']),
      ).toEqual({
        dryRun: true,
        confirmed: false,
      });
    });
  });
});
