-- Giriş, Güvenlik ve KVKK Onarım Planı v2.1 — Paket A (DB, RLS & Saklama)
--
-- 1. consent_records           : veli/yetişkin aydınlatma onayı kaydı (yazma yalnız service_role)
-- 2. password_reset_requests   : öğrencinin "şifremi unuttum" talebi (yalnız admin okur/çözer)
-- 3. auth_event_counts         : kişisel verisiz günlük giriş aşaması sayaçları + atomik RPC
-- 4. resolve_student_auth      : sunucu tarafı öğrenci giriş çözümleyici (yalnız service_role)
-- 5. purge_expired_personal_data: saklama süresi dolan kişisel verilerin (dry-run destekli) silinmesi
--
-- Dosya idempotenttir; tekrar çalıştırıldığında mevcut satırlara dokunmaz.
-- Yönetici politikaları initplan kalıbıyla (SELECT public.is_admin_email()) yazılır;
-- politikalarda doğrudan JWT/e-posta kullanılmaz (migration_chain_contract.sql).

-- ------------------------------------------------------------------------------
-- 1. consent_records
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consent_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_type text NOT NULL CHECK (consent_type IN ('parental_ack', 'adult_ack')),
  text_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz NULL
);

CREATE INDEX IF NOT EXISTS consent_records_user_version_idx
  ON public.consent_records (user_id, text_version)
  WHERE revoked_at IS NULL;

ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.consent_records FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.consent_records TO authenticated;
GRANT ALL ON public.consent_records TO service_role;

DROP POLICY IF EXISTS "consent_records_select_own_or_admin" ON public.consent_records;
CREATE POLICY "consent_records_select_own_or_admin" ON public.consent_records
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_admin_email()));

COMMENT ON TABLE public.consent_records IS
  'KVKK aydınlatma onay kayıtları. Hesap aktifken saklanır; yalnız auth.users silinince CASCADE ile silinir. INSERT/UPDATE/DELETE yalnız service_role.';

-- ------------------------------------------------------------------------------
-- 2. password_reset_requests
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.password_reset_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS password_reset_requests_open_student_uidx
  ON public.password_reset_requests (student_id)
  WHERE resolved_at IS NULL;

ALTER TABLE public.password_reset_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.password_reset_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.password_reset_requests TO authenticated;
GRANT ALL ON public.password_reset_requests TO service_role;

DROP POLICY IF EXISTS "password_reset_requests_select_admin" ON public.password_reset_requests;
CREATE POLICY "password_reset_requests_select_admin" ON public.password_reset_requests
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()));

DROP POLICY IF EXISTS "password_reset_requests_update_admin" ON public.password_reset_requests;
CREATE POLICY "password_reset_requests_update_admin" ON public.password_reset_requests
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin_email()))
  WITH CHECK ((SELECT public.is_admin_email()));

COMMENT ON TABLE public.password_reset_requests IS
  'Öğrenci şifre sıfırlama talepleri. Öğrenci başına tek açık talep. Okuma/çözme yalnız admin; INSERT/DELETE yalnız service_role. 90 gün sonra purge_expired_personal_data ile silinir.';

-- ------------------------------------------------------------------------------
-- 3. auth_event_counts + increment_auth_event_count
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auth_event_counts (
  day date NOT NULL,
  stage text NOT NULL,
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (day, stage)
);

ALTER TABLE public.auth_event_counts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.auth_event_counts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.auth_event_counts TO authenticated;
GRANT ALL ON public.auth_event_counts TO service_role;

DROP POLICY IF EXISTS "auth_event_counts_select_admin" ON public.auth_event_counts;
CREATE POLICY "auth_event_counts_select_admin" ON public.auth_event_counts
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()));

COMMENT ON TABLE public.auth_event_counts IS
  'Kişisel verisiz günlük giriş aşaması sayaçları (gün, aşama, adet). Yazma yalnız service_role / increment_auth_event_count.';

CREATE OR REPLACE FUNCTION public.increment_auth_event_count(
  p_stage text,
  p_day date DEFAULT (now() AT TIME ZONE 'Europe/Istanbul')::date
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_stage IS NULL OR btrim(p_stage) = '' THEN
    RAISE EXCEPTION 'stage boş olamaz';
  END IF;
  INSERT INTO public.auth_event_counts (day, stage, count)
  VALUES (COALESCE(p_day, (now() AT TIME ZONE 'Europe/Istanbul')::date), btrim(p_stage), 1)
  ON CONFLICT (day, stage)
  DO UPDATE SET count = public.auth_event_counts.count + 1;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_auth_event_count(text, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_auth_event_count(text, date) TO service_role;

-- ------------------------------------------------------------------------------
-- 4. resolve_student_auth
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resolve_student_auth(
  p_name_normalized text,
  p_display_name text,
  p_fallback_email text DEFAULT NULL
) RETURNS TABLE(
  id uuid,
  email text,
  name text,
  name_normalized text,
  match_kind text
)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_norm text := btrim(coalesce(p_name_normalized, ''));
  v_disp text := btrim(coalesce(p_display_name, ''));
  v_email text := lower(btrim(coalesce(p_fallback_email, '')));
  v_escaped_norm text;
BEGIN
  -- 1. Exact name_normalized match
  IF v_norm <> '' THEN
    RETURN QUERY
    SELECT p.id, p.email, p.name, p.name_normalized, 'exact_normalized'::text
    FROM public.profiles p
    WHERE p.name_normalized = v_norm;
    IF FOUND THEN RETURN; END IF;
  END IF;

  -- 2. Exact case-insensitive display name match (no LIKE wildcard injection)
  IF v_disp <> '' THEN
    RETURN QUERY
    SELECT p.id, p.email, p.name, p.name_normalized, 'exact_display'::text
    FROM public.profiles p
    WHERE lower(btrim(p.name)) = lower(v_disp);
    IF FOUND THEN RETURN; END IF;
  END IF;

  -- 3. ASCII-folded technical email fallback (e.g. "Şükrü" <-> "Sukru")
  IF v_email <> '' THEN
    RETURN QUERY
    SELECT p.id, p.email, p.name, p.name_normalized, 'ascii_email'::text
    FROM public.profiles p
    WHERE lower(p.email) = v_email;
    IF FOUND THEN RETURN; END IF;
  END IF;

  -- 4. Legacy K-1234 suffix fallback: "<ad> k-NNNN" (returns all matches; caller requires count === 1)
  IF v_norm <> '' THEN
    v_escaped_norm := regexp_replace(v_norm, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g');
    RETURN QUERY
    SELECT p.id, p.email, p.name, p.name_normalized, 'legacy_code'::text
    FROM public.profiles p
    WHERE p.name_normalized ~ ('^' || v_escaped_norm || ' k-[0-9]{4}$');
    IF FOUND THEN RETURN; END IF;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_student_auth(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_student_auth(text, text, text) TO service_role;

-- ------------------------------------------------------------------------------
-- 5. purge_expired_personal_data
-- ------------------------------------------------------------------------------
-- Saklama eşikleri:
--   password_reset_requests.created_at   < now() - 90 gün
--   student_activity_events.created_at   < now() - 12 takvim ayı (artık yılda da tam 12 ay)
--   quiz_results.completed_at            < içinde bulunulan akademik yılın (1 Eylül,
--   assignment_submissions.submitted_at     Europe/Istanbul) başlangıcından 2 yıl önce
--   consent_records                       : hesap aktifken asla silinmez.
-- dry_run = true yalnız sayar; false siler ve silinen satır sayılarını döndürür.
CREATE OR REPLACE FUNCTION public.purge_expired_personal_data(dry_run boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_dry_run boolean := coalesce(dry_run, true);
  v_reset_cutoff timestamptz := now() - interval '90 days';
  v_activity_cutoff timestamptz := now() - interval '12 months';
  v_now_istanbul timestamp := now() AT TIME ZONE 'Europe/Istanbul';
  v_acad_start_year integer;
  v_academic_cutoff timestamptz;
  v_reset_count bigint := 0;
  v_activity_count bigint := 0;
  v_quiz_count bigint := 0;
  v_submission_count bigint := 0;
BEGIN
  v_acad_start_year := CASE
    WHEN extract(month FROM v_now_istanbul) >= 9 THEN extract(year FROM v_now_istanbul)::int
    ELSE extract(year FROM v_now_istanbul)::int - 1
  END;
  v_academic_cutoff := make_timestamptz(v_acad_start_year - 2, 9, 1, 0, 0, 0, 'Europe/Istanbul');

  IF v_dry_run THEN
    SELECT count(*) INTO v_reset_count
      FROM public.password_reset_requests WHERE created_at < v_reset_cutoff;
    SELECT count(*) INTO v_activity_count
      FROM public.student_activity_events WHERE created_at < v_activity_cutoff;
    SELECT count(*) INTO v_quiz_count
      FROM public.quiz_results WHERE completed_at < v_academic_cutoff;
    SELECT count(*) INTO v_submission_count
      FROM public.assignment_submissions WHERE submitted_at < v_academic_cutoff;
  ELSE
    DELETE FROM public.password_reset_requests WHERE created_at < v_reset_cutoff;
    GET DIAGNOSTICS v_reset_count = ROW_COUNT;
    DELETE FROM public.student_activity_events WHERE created_at < v_activity_cutoff;
    GET DIAGNOSTICS v_activity_count = ROW_COUNT;
    DELETE FROM public.quiz_results WHERE completed_at < v_academic_cutoff;
    GET DIAGNOSTICS v_quiz_count = ROW_COUNT;
    DELETE FROM public.assignment_submissions WHERE submitted_at < v_academic_cutoff;
    GET DIAGNOSTICS v_submission_count = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'dry_run', v_dry_run,
    'cutoffs', jsonb_build_object(
      'password_reset_requests', v_reset_cutoff,
      'student_activity_events', v_activity_cutoff,
      'academic_records', v_academic_cutoff
    ),
    'counts', jsonb_build_object(
      'password_reset_requests', v_reset_count,
      'student_activity_events', v_activity_count,
      'quiz_results', v_quiz_count,
      'assignment_submissions', v_submission_count
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.purge_expired_personal_data(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_personal_data(boolean) TO service_role;
