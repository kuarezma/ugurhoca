import { normalizeGrade, toStoredGrade } from '@/lib/grade';

type AssignmentScopeFilterable = {
  or(filters: string): unknown;
  eq(column: string, value: string): unknown;
};

/**
 * Ödev sorgularında öğrenci kapsamını uygular: öğrenci kendisine bireysel atanan
 * ödevleri ve yalnızca geçerli bir sınıf düzeyi varsa sınıfının genel ödevlerini
 * görür. Görüntüleme varsayılanı (5) hiçbir zaman yetki filtresine girmez.
 */
export function applyAssignmentScope<Q>(
  query: Q,
  userId: string,
  rawGrade: unknown,
): Q {
  const filterable = query as unknown as AssignmentScopeFilterable;
  const normalized = normalizeGrade(rawGrade);
  return (
    normalized === null
      ? filterable.eq('student_id', userId)
      : filterable.or(
          `student_id.eq.${userId},and(student_id.is.null,grade.eq.${toStoredGrade(normalized)})`,
        )
  ) as Q;
}
