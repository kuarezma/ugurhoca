-- Consolidate 37 multiple_permissive_policies performance advisor warnings
-- across 18 public tables without altering any effective access rule.
-- Every table keeps exact logical equivalence: (admin) OR (owner/student rule),
-- with initPlan-wrapped `(SELECT public.is_admin_email())` and `(SELECT auth.uid())`.

-- 1. assignment_submissions
DROP POLICY IF EXISTS "submissions_admin_all" ON public.assignment_submissions;
DROP POLICY IF EXISTS "submissions_select_own" ON public.assignment_submissions;
DROP POLICY IF EXISTS "submissions_insert_own" ON public.assignment_submissions;
CREATE POLICY "submissions_select_own_or_admin" ON public.assignment_submissions
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = student_id);
CREATE POLICY "submissions_insert_own_or_admin" ON public.assignment_submissions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = student_id);
CREATE POLICY "submissions_update_admin" ON public.assignment_submissions
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "submissions_delete_admin" ON public.assignment_submissions
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 2. assignments
DROP POLICY IF EXISTS "assignments_admin_write" ON public.assignments;
DROP POLICY IF EXISTS "assignments_select_own_grade_or_admin" ON public.assignments;
CREATE POLICY "assignments_select_own_grade_or_admin" ON public.assignments
  FOR SELECT TO authenticated
  USING (
    student_id = (SELECT auth.uid())
    OR grade = (SELECT p.grade FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    OR (SELECT public.is_admin_email())
  );
CREATE POLICY "assignments_insert_admin" ON public.assignments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "assignments_update_admin" ON public.assignments
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "assignments_delete_admin" ON public.assignments
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 3. live_lesson_questions
DROP POLICY IF EXISTS "live_lesson_questions_admin_all" ON public.live_lesson_questions;
DROP POLICY IF EXISTS "live_lesson_questions_student_select_own" ON public.live_lesson_questions;
DROP POLICY IF EXISTS "live_lesson_questions_student_insert_own" ON public.live_lesson_questions;
CREATE POLICY "live_lesson_questions_select_own_or_admin" ON public.live_lesson_questions
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR student_id = (SELECT auth.uid()));
CREATE POLICY "live_lesson_questions_insert_own_or_admin" ON public.live_lesson_questions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR student_id = (SELECT auth.uid()));
CREATE POLICY "live_lesson_questions_update_admin" ON public.live_lesson_questions
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "live_lesson_questions_delete_admin" ON public.live_lesson_questions
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 4. note_categories
DROP POLICY IF EXISTS "note_categories_admin_all" ON public.note_categories;
DROP POLICY IF EXISTS "note_categories_select" ON public.note_categories;
DROP POLICY IF EXISTS "note_categories_insert" ON public.note_categories;
DROP POLICY IF EXISTS "note_categories_update" ON public.note_categories;
DROP POLICY IF EXISTS "note_categories_delete" ON public.note_categories;
CREATE POLICY "note_categories_select" ON public.note_categories
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "note_categories_insert" ON public.note_categories
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "note_categories_update" ON public.note_categories
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()))
  WITH CHECK ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "note_categories_delete" ON public.note_categories
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));

-- 5. notes
DROP POLICY IF EXISTS "notes_admin_all" ON public.notes;
DROP POLICY IF EXISTS "notes_select" ON public.notes;
DROP POLICY IF EXISTS "notes_insert" ON public.notes;
DROP POLICY IF EXISTS "notes_update" ON public.notes;
DROP POLICY IF EXISTS "notes_delete" ON public.notes;
CREATE POLICY "notes_select" ON public.notes
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "notes_insert" ON public.notes
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "notes_update" ON public.notes
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()))
  WITH CHECK ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));
CREATE POLICY "notes_delete" ON public.notes
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()) OR user_id = (SELECT auth.uid()));

-- 6. notifications
DROP POLICY IF EXISTS "notifications_admin_all" ON public.notifications;
DROP POLICY IF EXISTS "notifications_own_select" ON public.notifications;
DROP POLICY IF EXISTS "notifications_insert_own_or_support" ON public.notifications;
DROP POLICY IF EXISTS "notifications_own_update" ON public.notifications;
DROP POLICY IF EXISTS "notifications_own_delete" ON public.notifications;
CREATE POLICY "notifications_own_select" ON public.notifications
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "notifications_insert_own_or_support" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.is_admin_email())
    OR user_id = (SELECT auth.uid())
    OR (
      type = 'message'::text
      AND user_id = (SELECT public.get_admin_profile_id())
      AND CASE
        WHEN pg_input_is_valid(message, 'jsonb'::text)
          THEN ((message::jsonb ->> 'sender_id'::text) = ((SELECT auth.uid()))::text)
        ELSE false
      END
    )
  );
CREATE POLICY "notifications_own_update" ON public.notifications
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "notifications_own_delete" ON public.notifications
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);

-- 7. profiles
DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = id);
CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = id);
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = id)
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = id);
CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 8. quiz_questions (public readable, admin writable)
DROP POLICY IF EXISTS "quiz_questions_admin_write" ON public.quiz_questions;
DROP POLICY IF EXISTS "quiz_questions_select" ON public.quiz_questions;
CREATE POLICY "quiz_questions_select" ON public.quiz_questions
  FOR SELECT TO public
  USING (true);
CREATE POLICY "quiz_questions_insert_admin" ON public.quiz_questions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "quiz_questions_update_admin" ON public.quiz_questions
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "quiz_questions_delete_admin" ON public.quiz_questions
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 9. quizzes (public readable, admin writable)
DROP POLICY IF EXISTS "quizzes_admin_write" ON public.quizzes;
DROP POLICY IF EXISTS "quizzes_select" ON public.quizzes;
CREATE POLICY "quizzes_select" ON public.quizzes
  FOR SELECT TO public
  USING (true);
CREATE POLICY "quizzes_insert_admin" ON public.quizzes
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "quizzes_update_admin" ON public.quizzes
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "quizzes_delete_admin" ON public.quizzes
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 10. shared_documents
DROP POLICY IF EXISTS "shared_documents_admin_write" ON public.shared_documents;
DROP POLICY IF EXISTS "shared_documents_select_own" ON public.shared_documents;
DROP POLICY IF EXISTS "shared_documents_delete_own" ON public.shared_documents;
CREATE POLICY "shared_documents_select_own" ON public.shared_documents
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR student_id = (SELECT auth.uid()));
CREATE POLICY "shared_documents_insert_admin" ON public.shared_documents
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "shared_documents_update_admin" ON public.shared_documents
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "shared_documents_delete_own" ON public.shared_documents
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()) OR student_id = (SELECT auth.uid()));

-- 11. student_group_members
DROP POLICY IF EXISTS "student_group_members_admin_all" ON public.student_group_members;
DROP POLICY IF EXISTS "student_group_members_select" ON public.student_group_members;
CREATE POLICY "student_group_members_select" ON public.student_group_members
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "student_group_members_insert_admin" ON public.student_group_members
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_group_members_update_admin" ON public.student_group_members
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_group_members_delete_admin" ON public.student_group_members
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 12. student_groups
DROP POLICY IF EXISTS "student_groups_admin_all" ON public.student_groups;
DROP POLICY IF EXISTS "student_groups_select" ON public.student_groups;
CREATE POLICY "student_groups_select" ON public.student_groups
  FOR SELECT TO authenticated
  USING (
    (SELECT public.is_admin_email())
    OR EXISTS (
      SELECT 1
      FROM public.student_group_members m
      WHERE m.group_id = student_groups.id
        AND m.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY "student_groups_insert_admin" ON public.student_groups
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_groups_update_admin" ON public.student_groups
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_groups_delete_admin" ON public.student_groups
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 13. student_weekly_plan_items
DROP POLICY IF EXISTS "student_weekly_plan_items_admin_write" ON public.student_weekly_plan_items;
DROP POLICY IF EXISTS "student_weekly_plan_items_select_own" ON public.student_weekly_plan_items;
CREATE POLICY "student_weekly_plan_items_select_own" ON public.student_weekly_plan_items
  FOR SELECT TO authenticated
  USING (
    (SELECT public.is_admin_email())
    OR EXISTS (
      SELECT 1
      FROM public.student_weekly_plans plan
      WHERE plan.id = student_weekly_plan_items.plan_id
        AND plan.student_id = (SELECT auth.uid())
    )
  );
CREATE POLICY "student_weekly_plan_items_insert_admin" ON public.student_weekly_plan_items
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_weekly_plan_items_update_admin" ON public.student_weekly_plan_items
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_weekly_plan_items_delete_admin" ON public.student_weekly_plan_items
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 14. student_weekly_plans
DROP POLICY IF EXISTS "student_weekly_plans_admin_write" ON public.student_weekly_plans;
DROP POLICY IF EXISTS "student_weekly_plans_select_own" ON public.student_weekly_plans;
CREATE POLICY "student_weekly_plans_select_own" ON public.student_weekly_plans
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = student_id);
CREATE POLICY "student_weekly_plans_insert_admin" ON public.student_weekly_plans
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_weekly_plans_update_admin" ON public.student_weekly_plans
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "student_weekly_plans_delete_admin" ON public.student_weekly_plans
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 15. study_goals
DROP POLICY IF EXISTS "study_goals_admin_all" ON public.study_goals;
DROP POLICY IF EXISTS "study_goals_select_own" ON public.study_goals;
DROP POLICY IF EXISTS "study_goals_upsert_own" ON public.study_goals;
DROP POLICY IF EXISTS "study_goals_update_own" ON public.study_goals;
CREATE POLICY "study_goals_select_own" ON public.study_goals
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "study_goals_upsert_own" ON public.study_goals
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "study_goals_update_own" ON public.study_goals
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "study_goals_delete_admin" ON public.study_goals
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 16. study_sessions
DROP POLICY IF EXISTS "study_sessions_admin_all" ON public.study_sessions;
DROP POLICY IF EXISTS "study_sessions_select_own" ON public.study_sessions;
DROP POLICY IF EXISTS "study_sessions_insert_own" ON public.study_sessions;
CREATE POLICY "study_sessions_select_own" ON public.study_sessions
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "study_sessions_insert_own" ON public.study_sessions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "study_sessions_update_admin" ON public.study_sessions
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "study_sessions_delete_admin" ON public.study_sessions
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 17. user_badges
DROP POLICY IF EXISTS "user_badges_admin_all" ON public.user_badges;
DROP POLICY IF EXISTS "user_badges_select_own" ON public.user_badges;
CREATE POLICY "user_badges_select_own" ON public.user_badges
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "user_badges_insert_admin" ON public.user_badges
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "user_badges_update_admin" ON public.user_badges
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));
CREATE POLICY "user_badges_delete_admin" ON public.user_badges
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));

-- 18. user_progress
DROP POLICY IF EXISTS "user_progress_admin_all" ON public.user_progress;
DROP POLICY IF EXISTS "user_progress_select_own" ON public.user_progress;
DROP POLICY IF EXISTS "user_progress_upsert_own" ON public.user_progress;
DROP POLICY IF EXISTS "user_progress_update_own" ON public.user_progress;
CREATE POLICY "user_progress_select_own" ON public.user_progress
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "user_progress_upsert_own" ON public.user_progress
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "user_progress_update_own" ON public.user_progress
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = user_id);
CREATE POLICY "user_progress_delete_admin" ON public.user_progress
  FOR DELETE TO authenticated
  USING ((SELECT public.is_admin_email()));
