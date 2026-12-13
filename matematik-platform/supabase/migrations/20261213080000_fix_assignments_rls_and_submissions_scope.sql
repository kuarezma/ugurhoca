-- Bireysel ödev izolasyonu: aynı sınıfta olsa bile student_id IS NOT NULL olan
-- bir ödevi yalnızca ilgili öğrenci (ve admin) görebilir ve yalnız görünür
-- ödevlere teslim eklenebilir.

DROP POLICY IF EXISTS "assignments_select_scoped" ON public.assignments;
DROP POLICY IF EXISTS "assignments_select_own_grade_or_admin" ON public.assignments;

CREATE POLICY "assignments_select_own_grade_or_admin" ON public.assignments
  FOR SELECT TO authenticated
  USING (
    student_id = (SELECT auth.uid())
    OR (
      student_id IS NULL
      AND grade = (SELECT p.grade FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    )
    OR (SELECT public.is_admin_email())
  );

DROP POLICY IF EXISTS "submissions_insert_own" ON public.assignment_submissions;
DROP POLICY IF EXISTS "submissions_insert_own_or_admin" ON public.assignment_submissions;

CREATE POLICY "submissions_insert_own_or_admin" ON public.assignment_submissions
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.is_admin_email())
    OR (
      student_id = (SELECT auth.uid())
      AND EXISTS (
        SELECT 1
        FROM public.assignments a
        WHERE a.id = assignment_id
          AND (
            a.student_id = (SELECT auth.uid())
            OR (
              a.student_id IS NULL
              AND a.grade = (SELECT p.grade FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
            )
          )
      )
    )
  );

CREATE OR REPLACE FUNCTION public.set_assignment_submission_late()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.late := coalesce((
    SELECT a.due_date IS NOT NULL AND now() > a.due_date
    FROM public.assignments a
    WHERE a.id = NEW.assignment_id
  ), false);
  IF NOT public.is_admin_email() THEN
    NEW.status := 'pending';
    NEW.grade := NULL;
    NEW.feedback := NULL;
    NEW.annotated_feedback_url := NULL;
    NEW.submitted_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assignment_submission_late ON public.assignment_submissions;
CREATE TRIGGER assignment_submission_late
BEFORE INSERT ON public.assignment_submissions
FOR EACH ROW EXECUTE FUNCTION public.set_assignment_submission_late();
