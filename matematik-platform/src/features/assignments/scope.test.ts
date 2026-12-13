import { describe, expect, it, vi } from 'vitest';
import { applyAssignmentScope } from './scope';

const createQuerySpy = () => {
  const query = {
    or: vi.fn(() => query),
    eq: vi.fn(() => query),
  };
  return query;
};

describe('applyAssignmentScope', () => {
  it.each([null, undefined, '', '   ', 'abc', -1, 7.5, false, {}])(
    'geçersiz veya boş sınıf (%p) için yalnızca student_id eşitliği uygular',
    (rawGrade) => {
      const query = createQuerySpy();

      const result = applyAssignmentScope(query, 'student-1', rawGrade);

      expect(result).toBe(query);
      expect(query.eq).toHaveBeenCalledWith('student_id', 'student-1');
      expect(query.or).not.toHaveBeenCalled();
    },
  );

  it.each([
    [5, 5],
    ['7', 7],
    ['08', 8],
    [0, 0],
    ['Mezun', 0],
  ])(
    'geçerli sınıf (%p) için bireysel veya sınıf kapsamı uygular (grade=%i)',
    (rawGrade, expectedStoredGrade) => {
      const query = createQuerySpy();

      const result = applyAssignmentScope(query, 'student-2', rawGrade);

      expect(result).toBe(query);
      expect(query.or).toHaveBeenCalledWith(
        `student_id.eq.student-2,and(student_id.is.null,grade.eq.${expectedStoredGrade})`,
      );
      expect(query.eq).not.toHaveBeenCalled();
    },
  );
});
