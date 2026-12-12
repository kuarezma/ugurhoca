-- Drop exact duplicate indexes flagged by Supabase performance advisor.
-- Keeps canonical `<table>_<col>_idx` names (`student_activity_events_user_created_idx`
-- and `study_sessions_user_id_idx`).

DROP INDEX IF EXISTS public.idx_student_activity_user_created;
DROP INDEX IF EXISTS public.idx_study_sessions_user_id;
