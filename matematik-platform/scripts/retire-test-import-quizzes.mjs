import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  chunk,
  createAdminClient,
  loadEnv,
  printSummary,
} from './import/utils.mjs';
import { resolveWriteMode } from './lib/privacy-guard.mjs';

export const TARGET_QUIZ_TITLE = 'PDF Test Import';
export const MIN_QUIZ_AGE_MS = 24 * 60 * 60 * 1000;
export const SUPABASE_PAGE_SIZE = 1000;

export function isPdfTestImportQuiz(quiz) {
  if (!quiz || typeof quiz !== 'object' || typeof quiz.title !== 'string') {
    return false;
  }

  return quiz.title.trim() === TARGET_QUIZ_TITLE;
}

export function checkQuizAgeEligibility(
  quiz,
  { now = Date.now(), minAgeMs = MIN_QUIZ_AGE_MS } = {},
) {
  if (!quiz?.created_at) {
    return { eligible: false, reason: 'created_at eksik' };
  }

  const createdAtMs = Date.parse(quiz.created_at);
  if (Number.isNaN(createdAtMs)) {
    return { eligible: false, reason: 'created_at geçersiz' };
  }

  if (now - createdAtMs < minAgeMs) {
    return { eligible: false, reason: '24 saatten yeni' };
  }

  return { eligible: true, reason: null };
}

export function partitionQuizzesToRetire(
  quizzes,
  questionCountByQuizId,
  options = {},
) {
  const counts =
    questionCountByQuizId instanceof Map
      ? questionCountByQuizId
      : new Map(Object.entries(questionCountByQuizId || {}));

  const selected = [];
  const skipped = [];

  for (const quiz of quizzes || []) {
    if (!quiz || quiz.is_active !== true) {
      continue;
    }

    if (!isPdfTestImportQuiz(quiz)) {
      continue;
    }

    const ageCheck = checkQuizAgeEligibility(quiz, options);
    if (!ageCheck.eligible) {
      skipped.push({
        id: quiz.id,
        title: quiz.title,
        grade: quiz.grade,
        reason: ageCheck.reason,
      });
      continue;
    }

    const questionCount = Number(counts.get(quiz.id) ?? 0);
    if (!Number.isFinite(questionCount) || questionCount > 1) {
      continue;
    }

    selected.push({
      id: quiz.id,
      title: quiz.title,
      grade: quiz.grade,
      created_at: quiz.created_at,
      questionCount,
    });
  }

  return { selected, skipped };
}

export function selectQuizzesToRetire(
  quizzes,
  questionCountByQuizId,
  options = {},
) {
  return partitionQuizzesToRetire(quizzes, questionCountByQuizId, options)
    .selected;
}

export function resolveRetireWriteMode(argv = process.argv) {
  const args = Array.isArray(argv) ? argv : [];
  // privacy-guard.mjs'deki resolveWriteMode --confirm beklediği için --apply bayrağını ona eşle;
  // --confirm tek başına yazma yetkisi vermez.
  const mappedArgs = args
    .filter((arg) => arg !== '--confirm')
    .map((arg) => (arg === '--apply' ? '--confirm' : arg));

  return resolveWriteMode(mappedArgs);
}

export async function fetchActiveQuizzes(supabase) {
  const allQuizzes = [];
  const pageSize = SUPABASE_PAGE_SIZE;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('quizzes')
      .select('id, title, grade, is_active, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`quizzes sorgusu başarısız: ${error.message}`);
    }

    const batch = data || [];
    allQuizzes.push(...batch);
    if (batch.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return allQuizzes;
}

export async function fetchQuestionCountsByQuizId(supabase, quizIds) {
  const counts = new Map();
  if (!quizIds.length) return counts;

  for (const idBatch of chunk(quizIds, 100)) {
    let from = 0;
    const pageSize = SUPABASE_PAGE_SIZE;

    while (true) {
      const { data, error } = await supabase
        .from('quiz_questions')
        .select('id, quiz_id')
        .in('quiz_id', idBatch)
        .order('id', { ascending: true })
        .range(from, from + pageSize - 1);

      if (error) {
        throw new Error(`quiz_questions sorgusu başarısız: ${error.message}`);
      }

      const rows = data || [];
      for (const row of rows) {
        counts.set(row.quiz_id, (counts.get(row.quiz_id) ?? 0) + 1);
      }

      if (rows.length < pageSize) {
        break;
      }
      from += pageSize;
    }
  }

  return counts;
}

/**
 * @param {any} supabase
 * @param {Array<{ id: string; title: string; [key: string]: any }>} targets
 * @param {{ logger?: { log: (...args: any[]) => void } }} [options]
 */
export async function retireQuizzes(
  supabase,
  targets,
  { logger = console } = {},
) {
  const retiredIds = [];
  const skippedIds = [];

  for (const target of targets || []) {
    const freshCounts = await fetchQuestionCountsByQuizId(supabase, [
      target.id,
    ]);
    const freshCount = Number(freshCounts.get(target.id) ?? 0);

    if (!Number.isFinite(freshCount) || freshCount > 1) {
      skippedIds.push(target.id);
      logger.log(
        `[atlandı] [${target.id}] ${target.title}: yazma öncesi soru sayısı ${freshCount} olduğu için korundu.`,
      );
      continue;
    }

    const { error } = await supabase
      .from('quizzes')
      .update({ is_active: false })
      .eq('id', target.id)
      .eq('is_active', true)
      .eq('title', target.title);

    if (error) {
      throw new Error(`quizzes güncellemesi başarısız: ${error.message}`);
    }

    retiredIds.push(target.id);
  }

  return { retiredIds, skippedIds };
}

async function main() {
  const { dryRun, confirmed } = resolveRetireWriteMode(process.argv);
  loadEnv();
  const supabase = createAdminClient();

  const activeQuizzes = await fetchActiveQuizzes(supabase);
  const candidateIds = activeQuizzes
    .filter((quiz) => isPdfTestImportQuiz(quiz))
    .map((quiz) => quiz.id);
  const questionCounts = await fetchQuestionCountsByQuizId(
    supabase,
    candidateIds,
  );
  const { selected: targets, skipped } = partitionQuizzesToRetire(
    activeQuizzes,
    questionCounts,
  );

  printSummary(
    dryRun
      ? 'PDF Test Import Pasifleştirme (Kuru Çalışma)'
      : 'PDF Test Import Pasifleştirme (--apply)',
    targets,
    {
      extra: [
        `Etkin test sayısı: ${activeQuizzes.length}`,
        `Ölçütü karşılayan test sayısı: ${targets.length}`,
        `Atlanan aday sayısı: ${skipped.length}`,
        ...skipped.map(
          (item) =>
            `- [atlandı] [${item.id}] ${item.title} (${item.grade}. Sınıf): ${item.reason}`,
        ),
        ...targets.map(
          (item) =>
            `- [${item.id}] ${item.title} (${item.grade}. Sınıf, ${item.questionCount} soru)`,
        ),
      ],
    },
  );

  if (dryRun || !confirmed || targets.length === 0) {
    if (dryRun && targets.length > 0) {
      console.log('\nDeğişiklik uygulanmadı. Uygulamak için --apply ekleyin.');
    }
    return;
  }

  const { retiredIds } = await retireQuizzes(supabase, targets);

  console.log(
    `\n${retiredIds.length} test pasifleştirildi (is_active = false).`,
  );
}

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  await main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
