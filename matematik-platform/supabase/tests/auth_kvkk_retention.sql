-- Paket A (Giriş, Güvenlik ve KVKK Onarım Planı v2.1) sözleşmesi:
-- consent_records, password_reset_requests, auth_event_counts,
-- increment_auth_event_count, resolve_student_auth, purge_expired_personal_data.
-- Tam migration zinciri kurulu PGlite üzerinde gerçek API rolleriyle çalışır.
-- Sentetik satırlar ROLLBACK edilir; production üzerinde çalıştırılmaz.
BEGIN;

CREATE FUNCTION pg_temp.expect_count(p_label text, p_actual bigint, p_expected bigint)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF p_actual IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'FAILURE: % (beklenen %, gelen %)', p_label, p_expected, p_actual;
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION pg_temp.expect_count(text, bigint, bigint) TO anon, authenticated, service_role;

CREATE FUNCTION pg_temp.expect_eq(p_label text, p_actual text, p_expected text)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF p_actual IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'FAILURE: % (beklenen %, gelen %)', p_label, p_expected, p_actual;
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION pg_temp.expect_eq(text, text, text) TO anon, authenticated, service_role;

CREATE FUNCTION pg_temp.expect_denied(p_label text, p_sql text)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_caught boolean := false;
  v_errm text;
  v_state text;
BEGIN
  BEGIN
    EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN
    v_caught := true;
    v_errm := SQLERRM;
    v_state := SQLSTATE;
  END;
  IF NOT v_caught THEN
    RAISE EXCEPTION 'FAILURE: % (reddedilmeliydi, başarılı oldu)', p_label;
  END IF;
  IF v_state <> '42501' AND v_errm !~* '(permission denied|row-level security)' THEN
    RAISE EXCEPTION 'FAILURE: % (beklenmeyen hata: [%] %)', p_label, v_state, v_errm;
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION pg_temp.expect_denied(text, text) TO anon, authenticated, service_role;

CREATE FUNCTION pg_temp.expect_rows_changed(p_label text, p_sql text, p_expected integer)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_changed integer;
BEGIN
  EXECUTE p_sql;
  GET DIAGNOSTICS v_changed = ROW_COUNT;
  IF v_changed IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'FAILURE: % (beklenen % satır, gelen %)', p_label, p_expected, v_changed;
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION pg_temp.expect_rows_changed(text, text, integer) TO anon, authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 0. Katalog ve ACL sözleşmesi
-- ------------------------------------------------------------------------------
DO $$
DECLARE
  v_table text;
  v_fn text;
  v_role text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['consent_records', 'password_reset_requests', 'auth_event_counts'] LOOP
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('public.' || v_table)) THEN
      RAISE EXCEPTION 'FAILURE: % RLS kapalı', v_table;
    END IF;
    IF has_table_privilege('anon', 'public.' || v_table, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') THEN
      RAISE EXCEPTION 'FAILURE: anon % ACL açık', v_table;
    END IF;
    IF has_table_privilege('authenticated', 'public.' || v_table, 'INSERT,DELETE,TRUNCATE,REFERENCES,TRIGGER') THEN
      RAISE EXCEPTION 'FAILURE: authenticated % yazma ACL açık', v_table;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = v_table
      AND cmd IN ('ALL', 'INSERT', 'DELETE')) THEN
      RAISE EXCEPTION 'FAILURE: % istemci INSERT/DELETE politikası olmamalı', v_table;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = v_table
      AND ((qual IS NOT NULL AND qual NOT LIKE '%SELECT is_admin_email()%')
        OR (with_check IS NOT NULL AND with_check NOT LIKE '%SELECT is_admin_email()%'))) THEN
      RAISE EXCEPTION 'FAILURE: % politikaları initplan admin helper kullanmalı', v_table;
    END IF;
  END LOOP;
  IF has_table_privilege('authenticated', 'public.consent_records', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.auth_event_counts', 'UPDATE') THEN
    RAISE EXCEPTION 'FAILURE: consent_records/auth_event_counts istemci UPDATE ACL açık';
  END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public'
      AND tablename = 'consent_records' AND cmd = 'SELECT' AND permissive = 'PERMISSIVE') <> 1
     OR (SELECT count(*) FROM pg_policies WHERE schemaname = 'public'
      AND tablename = 'consent_records') <> 1 THEN
    RAISE EXCEPTION 'FAILURE: consent_records tam 1 permissive SELECT politikası taşımalı';
  END IF;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public'
      AND tablename = 'password_reset_requests') <> 2 THEN
    RAISE EXCEPTION 'FAILURE: password_reset_requests yalnız admin SELECT+UPDATE politikası taşımalı';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY[
    'public.increment_auth_event_count(text,date)',
    'public.resolve_student_auth(text,text,text)',
    'public.purge_expired_personal_data(boolean)'
  ] LOOP
    FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF has_function_privilege(v_role, v_fn, 'EXECUTE') THEN
        RAISE EXCEPTION 'FAILURE: % % çalıştırabiliyor', v_role, v_fn;
      END IF;
    END LOOP;
    IF NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
      RAISE EXCEPTION 'FAILURE: service_role % çalıştıramıyor', v_fn;
    END IF;
    IF NOT (SELECT prosecdef FROM pg_proc WHERE oid = to_regprocedure(v_fn)) THEN
      RAISE EXCEPTION 'FAILURE: % SECURITY DEFINER olmalı', v_fn;
    END IF;
  END LOOP;
END;
$$;

-- ------------------------------------------------------------------------------
-- Fixture (superuser)
-- ------------------------------------------------------------------------------
INSERT INTO auth.users (id, email) VALUES
  ('62000000-0000-4000-8000-00000000000a', 'kvkk-a@example.com'),
  ('62000000-0000-4000-8000-00000000000b', 'kvkk-b@example.com'),
  ('62000000-0000-4000-8000-00000000000c', 'kvkk-c@example.com'),
  ('62000000-0000-4000-8000-0000000000ad', 'admin@ugurhoca.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, name, email, grade, name_normalized) VALUES
  ('62000000-0000-4000-8000-00000000000a', 'Kvkk A', 'kvkk-a@example.com', 7, 'kvkk a'),
  ('62000000-0000-4000-8000-00000000000b', 'Kvkk B', 'kvkk-b@example.com', 8, 'kvkk b'),
  ('62000000-0000-4000-8000-00000000000c', 'Kvkk C', 'kvkk-c@example.com', 6, 'kvkk c')
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 1. consent_records
-- ------------------------------------------------------------------------------
SET LOCAL ROLE service_role;
INSERT INTO public.consent_records (user_id, consent_type, text_version, accepted_at) VALUES
  ('62000000-0000-4000-8000-00000000000a', 'parental_ack', 'v1', '2020-01-01T00:00:00Z'),
  ('62000000-0000-4000-8000-00000000000b', 'adult_ack', 'v1', now()),
  ('62000000-0000-4000-8000-00000000000c', 'parental_ack', 'v1', now());
SELECT pg_temp.expect_rows_changed('service_role consent_records UPDATE yapabilir',
  'UPDATE public.consent_records SET text_version = ''v1''
   WHERE user_id = ''62000000-0000-4000-8000-00000000000c''', 1);
RESET ROLE;

DO $$
BEGIN
  BEGIN
    INSERT INTO public.consent_records (user_id, consent_type, text_version)
    VALUES ('62000000-0000-4000-8000-00000000000a', 'marketing', 'v1');
    RAISE EXCEPTION 'FAILURE: geçersiz consent_type kabul edildi';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END;
$$;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-00000000000a","email":"kvkk-a@example.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Öğrenci A yalnız kendi onayını görür',
  (SELECT count(*) FROM public.consent_records), 1);
SELECT pg_temp.expect_count('Öğrenci A, B onayını göremez',
  (SELECT count(*) FROM public.consent_records
   WHERE user_id = '62000000-0000-4000-8000-00000000000b'), 0);
SELECT pg_temp.expect_denied('Öğrenci A consent_records INSERT reddedilir',
  'INSERT INTO public.consent_records (user_id, consent_type, text_version)
   VALUES (''62000000-0000-4000-8000-00000000000a'', ''adult_ack'', ''v2'')');
SELECT pg_temp.expect_denied('Öğrenci A consent_records UPDATE reddedilir',
  'UPDATE public.consent_records SET revoked_at = now()');
SELECT pg_temp.expect_denied('Öğrenci A consent_records DELETE reddedilir',
  'DELETE FROM public.consent_records');

SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-00000000000b","email":"kvkk-b@example.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Öğrenci B yalnız kendi onayını görür',
  (SELECT count(*) FROM public.consent_records
   WHERE user_id = '62000000-0000-4000-8000-00000000000b'), 1);
SELECT pg_temp.expect_count('Öğrenci B, A onayını göremez',
  (SELECT count(*) FROM public.consent_records
   WHERE user_id = '62000000-0000-4000-8000-00000000000a'), 0);

SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-0000000000ad","email":"admin@ugurhoca.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Admin tüm onayları görür',
  (SELECT count(*) FROM public.consent_records
   WHERE user_id::text LIKE '62000000-%'), 3);
SELECT pg_temp.expect_denied('Admin istemciden consent_records INSERT yapamaz (yalnız service_role)',
  'INSERT INTO public.consent_records (user_id, consent_type, text_version)
   VALUES (''62000000-0000-4000-8000-00000000000a'', ''adult_ack'', ''v2'')');
RESET ROLE;

SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SELECT pg_temp.expect_denied('Anon consent_records okuyamaz',
  'SELECT count(*) FROM public.consent_records');
RESET ROLE;

-- ------------------------------------------------------------------------------
-- 2. password_reset_requests
-- ------------------------------------------------------------------------------
SET LOCAL ROLE service_role;
INSERT INTO public.password_reset_requests (id, student_id) VALUES
  ('62000000-0000-4000-8000-0000000001a1', '62000000-0000-4000-8000-00000000000a'),
  ('62000000-0000-4000-8000-0000000001b1', '62000000-0000-4000-8000-00000000000b');
RESET ROLE;

DO $$
BEGIN
  BEGIN
    INSERT INTO public.password_reset_requests (student_id)
    VALUES ('62000000-0000-4000-8000-00000000000a');
    RAISE EXCEPTION 'FAILURE: aynı öğrenci için 2. açık talep kabul edildi';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END;
$$;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-00000000000a","email":"kvkk-a@example.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Öğrenci A şifre taleplerini (kendisininki dahil) göremez',
  (SELECT count(*) FROM public.password_reset_requests), 0);
SELECT pg_temp.expect_rows_changed('Öğrenci A talep güncelleyemez (0 satır)',
  'UPDATE public.password_reset_requests SET resolved_at = now()', 0);
SELECT pg_temp.expect_denied('Öğrenci A talep ekleyemez',
  'INSERT INTO public.password_reset_requests (student_id)
   VALUES (''62000000-0000-4000-8000-00000000000a'')');
SELECT pg_temp.expect_denied('Öğrenci A talep silemez',
  'DELETE FROM public.password_reset_requests');

SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-00000000000b","email":"kvkk-b@example.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Öğrenci B şifre taleplerini göremez',
  (SELECT count(*) FROM public.password_reset_requests), 0);
SELECT pg_temp.expect_rows_changed('Öğrenci B talep güncelleyemez (0 satır)',
  'UPDATE public.password_reset_requests SET resolved_at = now()', 0);

SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-0000000000ad","email":"admin@ugurhoca.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Admin açık talepleri görür',
  (SELECT count(*) FROM public.password_reset_requests
   WHERE id IN ('62000000-0000-4000-8000-0000000001a1', '62000000-0000-4000-8000-0000000001b1')), 2);
SELECT pg_temp.expect_rows_changed('Admin A talebini çözer',
  'UPDATE public.password_reset_requests SET resolved_at = now()
   WHERE id = ''62000000-0000-4000-8000-0000000001a1''', 1);
SELECT pg_temp.expect_denied('Admin istemciden talep ekleyemez (yalnız service_role)',
  'INSERT INTO public.password_reset_requests (student_id)
   VALUES (''62000000-0000-4000-8000-00000000000c'')');
RESET ROLE;

SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SELECT pg_temp.expect_denied('Anon şifre taleplerini okuyamaz',
  'SELECT count(*) FROM public.password_reset_requests');
RESET ROLE;

-- Çözülen talepten sonra aynı öğrenci yeni talep açabilir.
SET LOCAL ROLE service_role;
INSERT INTO public.password_reset_requests (id, student_id) VALUES
  ('62000000-0000-4000-8000-0000000001a2', '62000000-0000-4000-8000-00000000000a');
RESET ROLE;
SELECT pg_temp.expect_count('A için çözülen talepten sonra tek açık talep var',
  (SELECT count(*) FROM public.password_reset_requests
   WHERE student_id = '62000000-0000-4000-8000-00000000000a' AND resolved_at IS NULL), 1);
SELECT pg_temp.expect_count('A için toplam 2 talep (1 çözülmüş + 1 açık)',
  (SELECT count(*) FROM public.password_reset_requests
   WHERE student_id = '62000000-0000-4000-8000-00000000000a'), 2);

-- ------------------------------------------------------------------------------
-- 3. auth_event_counts + increment_auth_event_count
-- ------------------------------------------------------------------------------
SET LOCAL ROLE service_role;
SELECT public.increment_auth_event_count('kvkk_login_success', '2027-01-01');
SELECT public.increment_auth_event_count('  kvkk_login_success ', '2027-01-01');
SELECT public.increment_auth_event_count('kvkk_login_failed');
RESET ROLE;

SELECT pg_temp.expect_count('increment_auth_event_count atomik +1 (btrim ile aynı aşama)',
  (SELECT count FROM public.auth_event_counts
   WHERE day = '2027-01-01' AND stage = 'kvkk_login_success'), 2);
SELECT pg_temp.expect_count('Varsayılan gün Europe/Istanbul tarihidir',
  (SELECT count FROM public.auth_event_counts
   WHERE day = (now() AT TIME ZONE 'Europe/Istanbul')::date AND stage = 'kvkk_login_failed'), 1);
DO $$
BEGIN
  BEGIN
    PERFORM public.increment_auth_event_count('   ');
    RAISE EXCEPTION 'FAILURE: boş aşama kabul edildi';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE 'stage boş olamaz%' THEN RAISE; END IF;
  END;
END;
$$;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-00000000000a","email":"kvkk-a@example.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Öğrenci auth_event_counts okuyamaz',
  (SELECT count(*) FROM public.auth_event_counts), 0);
SELECT pg_temp.expect_denied('Öğrenci increment_auth_event_count çağıramaz',
  'SELECT public.increment_auth_event_count(''kvkk_login_success'')');
SELECT pg_temp.expect_denied('Öğrenci auth_event_counts yazamaz',
  'INSERT INTO public.auth_event_counts (day, stage, count) VALUES (current_date, ''x'', 1)');
SELECT pg_temp.expect_denied('Öğrenci resolve_student_auth çağıramaz',
  'SELECT * FROM public.resolve_student_auth(''kvkk a'', ''Kvkk A'', NULL)');
SELECT pg_temp.expect_denied('Öğrenci purge_expired_personal_data çağıramaz',
  'SELECT public.purge_expired_personal_data(true)');

SELECT set_config('request.jwt.claims',
  '{"sub":"62000000-0000-4000-8000-0000000000ad","email":"admin@ugurhoca.com","role":"authenticated"}', true);
SELECT pg_temp.expect_count('Admin auth_event_counts okur',
  (SELECT count(*) FROM public.auth_event_counts WHERE stage LIKE 'kvkk_login_%'), 2);
SELECT pg_temp.expect_denied('Admin istemciden increment_auth_event_count çağıramaz',
  'SELECT public.increment_auth_event_count(''kvkk_login_success'')');
RESET ROLE;

SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SELECT pg_temp.expect_denied('Anon auth_event_counts okuyamaz',
  'SELECT count(*) FROM public.auth_event_counts');
SELECT pg_temp.expect_denied('Anon increment_auth_event_count çağıramaz',
  'SELECT public.increment_auth_event_count(''kvkk_login_success'')');
SELECT pg_temp.expect_denied('Anon resolve_student_auth çağıramaz',
  'SELECT * FROM public.resolve_student_auth(''kvkk a'', ''Kvkk A'', NULL)');
RESET ROLE;

-- ------------------------------------------------------------------------------
-- 4. resolve_student_auth
-- ------------------------------------------------------------------------------
INSERT INTO auth.users (id, email) VALUES
  ('62000000-0000-4000-8000-000000000201', 'ayse.kvkktest@ugurhoca.local'),
  ('62000000-0000-4000-8000-000000000202', 'mehmet.kvkktest@ugurhoca.local'),
  ('62000000-0000-4000-8000-000000000203', 'sukru@ugurhoca.local'),
  ('62000000-0000-4000-8000-000000000204', 'aliveli.kvkktest@ugurhoca.local'),
  ('62000000-0000-4000-8000-000000000205', 'candemir1.kvkktest@ugurhoca.local'),
  ('62000000-0000-4000-8000-000000000206', 'candemir2.kvkktest@ugurhoca.local')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.profiles (id, name, email, grade, name_normalized) VALUES
  ('62000000-0000-4000-8000-000000000201', 'Ayşe Kvkktest', 'ayse.kvkktest@ugurhoca.local', 5, 'ayşe kvkktest'),
  ('62000000-0000-4000-8000-000000000202', 'Mehmet Kvkktest', 'mehmet.kvkktest@ugurhoca.local', 6, NULL),
  ('62000000-0000-4000-8000-000000000203', 'Şükrü Kvkktest', 'sukru@ugurhoca.local', 7, NULL),
  ('62000000-0000-4000-8000-000000000204', 'Ali Veli K-1234', 'aliveli.kvkktest@ugurhoca.local', 8, 'ali veli k-1234'),
  ('62000000-0000-4000-8000-000000000205', 'Can Demir K-1111', 'candemir1.kvkktest@ugurhoca.local', 8, 'can demir k-1111'),
  ('62000000-0000-4000-8000-000000000206', 'Can Demir K-2222', 'candemir2.kvkktest@ugurhoca.local', 8, 'can demir k-2222')
ON CONFLICT (id) DO NOTHING;

SET LOCAL ROLE service_role;
SELECT pg_temp.expect_eq('resolve_student_auth exact_normalized',
  (SELECT string_agg(id::text || ':' || match_kind, ',')
   FROM public.resolve_student_auth('ayşe kvkktest', 'Bambaşka Ad', 'yok@ugurhoca.local')),
  '62000000-0000-4000-8000-000000000201:exact_normalized');
SELECT pg_temp.expect_eq('resolve_student_auth exact_display (büyük/küçük harf ve boşluk duyarsız)',
  (SELECT string_agg(id::text || ':' || match_kind, ',')
   FROM public.resolve_student_auth('eşleşmeyen ad', '  MEHMET KVKKTEST ', NULL)),
  '62000000-0000-4000-8000-000000000202:exact_display');
SELECT pg_temp.expect_eq('resolve_student_auth ascii_email (Şükrü -> sukru@ugurhoca.local)',
  (SELECT string_agg(id::text || ':' || match_kind || ':' || email, ',')
   FROM public.resolve_student_auth('şükrü', 'Sukru', '  SUKRU@ugurhoca.local ')),
  '62000000-0000-4000-8000-000000000203:ascii_email:sukru@ugurhoca.local');
SELECT pg_temp.expect_eq('resolve_student_auth legacy_code (ali veli -> ali veli k-1234)',
  (SELECT string_agg(id::text || ':' || match_kind || ':' || name_normalized, ',')
   FROM public.resolve_student_auth('ali veli', 'Ali Veli', NULL)),
  '62000000-0000-4000-8000-000000000204:legacy_code:ali veli k-1234');
SELECT pg_temp.expect_eq('resolve_student_auth birden fazla legacy eşleşmesinde tüm satırları döndürür',
  (SELECT string_agg(id::text || ':' || match_kind, ',' ORDER BY id)
   FROM public.resolve_student_auth('can demir', 'Can Demir', NULL)),
  '62000000-0000-4000-8000-000000000205:legacy_code,62000000-0000-4000-8000-000000000206:legacy_code');
SELECT pg_temp.expect_count('resolve_student_auth regex/LIKE jokerlerini kaçışlar',
  (SELECT count(*) FROM public.resolve_student_auth('ali.veli', 'Ali%', NULL)), 0);
SELECT pg_temp.expect_count('resolve_student_auth regex özel karakterinde hata vermez',
  (SELECT count(*) FROM public.resolve_student_auth('ali veli (', 'Ali_Veli', NULL)), 0);
SELECT pg_temp.expect_count('resolve_student_auth legacy son eki tam 4 hane ister',
  (SELECT count(*) FROM public.resolve_student_auth('ali vel', '', NULL)), 0);
SELECT pg_temp.expect_count('resolve_student_auth boş girdide satır döndürmez',
  (SELECT count(*) FROM public.resolve_student_auth(NULL, '   ', NULL)), 0);
RESET ROLE;

-- ------------------------------------------------------------------------------
-- 5. purge_expired_personal_data
-- ------------------------------------------------------------------------------
-- Beklenen akademik sınır: içinde bulunulan akademik yılın (1 Eylül,
-- Europe/Istanbul) başlangıcından 2 yıl önce.
CREATE TEMP TABLE kvkk_expected AS
SELECT make_timestamptz(
  CASE WHEN extract(month FROM now() AT TIME ZONE 'Europe/Istanbul') >= 9
    THEN extract(year FROM now() AT TIME ZONE 'Europe/Istanbul')::int
    ELSE extract(year FROM now() AT TIME ZONE 'Europe/Istanbul')::int - 1
  END - 2, 9, 1, 0, 0, 0, 'Europe/Istanbul') AS academic_cutoff;

DO $$
DECLARE v_cutoff timestamptz := (SELECT academic_cutoff FROM kvkk_expected);
BEGIN
  IF to_char(v_cutoff AT TIME ZONE 'Europe/Istanbul', 'MM-DD HH24:MI:SS') <> '09-01 00:00:00'
     OR v_cutoff > now() - interval '2 years'
     OR v_cutoff < now() - interval '3 years' THEN
    RAISE EXCEPTION 'FAILURE: beklenen akademik sınır tutarsız: %', v_cutoff;
  END IF;
  IF now() >= '2027-01-01T00:00:00+03' AND now() < '2027-09-01T00:00:00+03'
     AND v_cutoff <> '2024-09-01T00:00:00+03'::timestamptz THEN
    RAISE EXCEPTION 'FAILURE: 2026-27 akademik yılında sınır 2024-09-01 olmalı: %', v_cutoff;
  END IF;
END;
$$;

-- 90 günden eski (çözülmüş) şifre talebi; A'nın yeni talepleri korunur.
INSERT INTO public.password_reset_requests (id, student_id, created_at, resolved_at) VALUES
  ('62000000-0000-4000-8000-0000000001c1', '62000000-0000-4000-8000-00000000000c',
   now() - interval '100 days', now() - interval '99 days');

INSERT INTO public.student_activity_events (id, user_id, event_type, created_at) VALUES
  ('62000000-0000-4000-8000-000000000301', '62000000-0000-4000-8000-00000000000a', 'kvkk_old', now() - interval '400 days'),
  ('62000000-0000-4000-8000-000000000302', '62000000-0000-4000-8000-00000000000a', 'kvkk_new', now() - interval '10 days');

INSERT INTO public.quizzes (id, title, grade, difficulty, time_limit) VALUES
  ('62000000-0000-4000-8000-000000000401', 'KVKK Saklama Testi', 7, 'Orta', 20);
INSERT INTO public.quiz_results (id, user_id, quiz_id, score, total_questions, answers, time_spent) VALUES
  ('62000000-0000-4000-8000-000000000411', '62000000-0000-4000-8000-00000000000a', '62000000-0000-4000-8000-000000000401', 50, 10, '{}', 100),
  ('62000000-0000-4000-8000-000000000412', '62000000-0000-4000-8000-00000000000a', '62000000-0000-4000-8000-000000000401', 60, 10, '{}', 100),
  ('62000000-0000-4000-8000-000000000413', '62000000-0000-4000-8000-00000000000a', '62000000-0000-4000-8000-000000000401', 70, 10, '{}', 100);
UPDATE public.quiz_results SET completed_at = (SELECT academic_cutoff - interval '1 second' FROM kvkk_expected)
  WHERE id = '62000000-0000-4000-8000-000000000411';
UPDATE public.quiz_results SET completed_at = (SELECT academic_cutoff FROM kvkk_expected)
  WHERE id = '62000000-0000-4000-8000-000000000412';
UPDATE public.quiz_results SET completed_at = now()
  WHERE id = '62000000-0000-4000-8000-000000000413';

INSERT INTO public.assignments (id, title, grade) VALUES
  ('62000000-0000-4000-8000-000000000501', 'KVKK Ödev 1', 7),
  ('62000000-0000-4000-8000-000000000502', 'KVKK Ödev 2', 7),
  ('62000000-0000-4000-8000-000000000503', 'KVKK Ödev 3', 7);
INSERT INTO public.assignment_submissions (id, assignment_id, student_id, student_name, file_url) VALUES
  ('62000000-0000-4000-8000-000000000511', '62000000-0000-4000-8000-000000000501', '62000000-0000-4000-8000-00000000000a', 'Kvkk A', '62000000-0000-4000-8000-00000000000a/eski.jpg'),
  ('62000000-0000-4000-8000-000000000512', '62000000-0000-4000-8000-000000000502', '62000000-0000-4000-8000-00000000000a', 'Kvkk A', '62000000-0000-4000-8000-00000000000a/sinir.jpg'),
  ('62000000-0000-4000-8000-000000000513', '62000000-0000-4000-8000-000000000503', '62000000-0000-4000-8000-00000000000a', 'Kvkk A', '62000000-0000-4000-8000-00000000000a/yeni.jpg');
UPDATE public.assignment_submissions SET submitted_at = (SELECT academic_cutoff - interval '1 second' FROM kvkk_expected)
  WHERE id = '62000000-0000-4000-8000-000000000511';
UPDATE public.assignment_submissions SET submitted_at = (SELECT academic_cutoff FROM kvkk_expected)
  WHERE id = '62000000-0000-4000-8000-000000000512';

-- Bu dosya tam zincirin boş veritabanında çalışır; başka satır yoktur.
CREATE TEMP TABLE kvkk_baseline AS SELECT
  (SELECT count(*) FROM public.password_reset_requests) AS resets,
  (SELECT count(*) FROM public.student_activity_events) AS activities,
  (SELECT count(*) FROM public.quiz_results) AS quizzes,
  (SELECT count(*) FROM public.assignment_submissions) AS submissions,
  (SELECT count(*) FROM public.consent_records) AS consents;
SELECT pg_temp.expect_count('Temel: 4 şifre talebi', (SELECT resets FROM kvkk_baseline), 4);
SELECT pg_temp.expect_count('Temel: 2 etkinlik', (SELECT activities FROM kvkk_baseline), 2);
SELECT pg_temp.expect_count('Temel: 3 test sonucu', (SELECT quizzes FROM kvkk_baseline), 3);
SELECT pg_temp.expect_count('Temel: 3 ödev teslimi', (SELECT submissions FROM kvkk_baseline), 3);
SELECT pg_temp.expect_count('Temel: 3 onay', (SELECT consents FROM kvkk_baseline), 3);

CREATE TEMP TABLE kvkk_purge (kind text PRIMARY KEY, result jsonb NOT NULL);
-- Sonuç superuser bağlamında tutulur; çağrı service_role ile yapılır.
SET LOCAL ROLE service_role;
SELECT set_config('kvkk.dry', public.purge_expired_personal_data(true)::text, true);
SELECT set_config('kvkk.default', public.purge_expired_personal_data()::text, true);
RESET ROLE;
INSERT INTO kvkk_purge VALUES
  ('dry', current_setting('kvkk.dry')::jsonb),
  ('default', current_setting('kvkk.default')::jsonb);

SELECT pg_temp.expect_eq('dry_run=true sonucu dry_run bayrağını taşır',
  (SELECT result ->> 'dry_run' FROM kvkk_purge WHERE kind = 'dry'), 'true');
SELECT pg_temp.expect_eq('Varsayılan çağrı dry_run=true olur',
  (SELECT result ->> 'dry_run' FROM kvkk_purge WHERE kind = 'default'), 'true');
SELECT pg_temp.expect_eq('dry_run sayımları doğru',
  (SELECT (result -> 'counts')::text FROM kvkk_purge WHERE kind = 'dry'),
  '{"quiz_results": 1, "password_reset_requests": 1, "assignment_submissions": 1, "student_activity_events": 1}'::jsonb::text);
SELECT pg_temp.expect_count('dry_run akademik sınırı beklenenle aynı',
  (SELECT count(*) FROM kvkk_purge, kvkk_expected
   WHERE kind = 'dry' AND (result -> 'cutoffs' ->> 'academic_records')::timestamptz = academic_cutoff), 1);
SELECT pg_temp.expect_count('dry_run şifre talebi sınırı 90 gün',
  (SELECT count(*) FROM kvkk_purge
   WHERE kind = 'dry' AND (result -> 'cutoffs' ->> 'password_reset_requests')::timestamptz = now() - interval '90 days'), 1);
SELECT pg_temp.expect_count('dry_run etkinlik sınırı 12 takvim ayı',
  (SELECT count(*) FROM kvkk_purge
   WHERE kind = 'dry' AND (result -> 'cutoffs' ->> 'student_activity_events')::timestamptz = now() - interval '12 months'), 1);
-- 2027-01-01'de 365 gün ile 12 ay aynı güne düşer; artık yıl (29 Şubat) farkını
-- yakalamak için fonksiyon gövdesi de doğrulanır (365 gün 1 gün erken silerdi).
SELECT pg_temp.expect_count('Etkinlik sınırı interval ''12 months'' kullanır (365 days değil)',
  (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public' AND p.proname = 'purge_expired_personal_data'
     AND p.prosrc LIKE '%v_activity_cutoff timestamptz := now() - interval ''12 months''%'
     AND p.prosrc NOT LIKE '%365 days%'), 1);
SELECT pg_temp.expect_eq('29 Şubat 2028''de 12 ay geriye 28 Şubat 2027 olur',
  (timestamptz '2028-02-29 12:00:00+00' - interval '12 months')::text,
  (timestamptz '2027-02-28 12:00:00+00')::text);
SELECT pg_temp.expect_count('dry_run hiçbir satırı silmez',
  (SELECT count(*) FROM kvkk_baseline b WHERE
     b.resets = (SELECT count(*) FROM public.password_reset_requests)
     AND b.activities = (SELECT count(*) FROM public.student_activity_events)
     AND b.quizzes = (SELECT count(*) FROM public.quiz_results)
     AND b.submissions = (SELECT count(*) FROM public.assignment_submissions)
     AND b.consents = (SELECT count(*) FROM public.consent_records)), 1);

SET LOCAL ROLE service_role;
SELECT set_config('kvkk.real', public.purge_expired_personal_data(false)::text, true);
SELECT set_config('kvkk.again', public.purge_expired_personal_data(true)::text, true);
RESET ROLE;
INSERT INTO kvkk_purge VALUES
  ('real', current_setting('kvkk.real')::jsonb),
  ('again', current_setting('kvkk.again')::jsonb);

SELECT pg_temp.expect_eq('dry_run=false sonucu dry_run=false taşır',
  (SELECT result ->> 'dry_run' FROM kvkk_purge WHERE kind = 'real'), 'false');
SELECT pg_temp.expect_eq('dry_run=false silinen satır sayıları',
  (SELECT (result -> 'counts')::text FROM kvkk_purge WHERE kind = 'real'),
  '{"quiz_results": 1, "password_reset_requests": 1, "assignment_submissions": 1, "student_activity_events": 1}'::jsonb::text);
SELECT pg_temp.expect_eq('İkinci dry_run silinecek satır bulmaz',
  (SELECT (result -> 'counts')::text FROM kvkk_purge WHERE kind = 'again'),
  '{"quiz_results": 0, "password_reset_requests": 0, "assignment_submissions": 0, "student_activity_events": 0}'::jsonb::text);

SELECT pg_temp.expect_eq('Eski şifre talebi silindi, yeniler korundu',
  (SELECT string_agg(id::text, ',' ORDER BY id) FROM public.password_reset_requests),
  '62000000-0000-4000-8000-0000000001a1,62000000-0000-4000-8000-0000000001a2,62000000-0000-4000-8000-0000000001b1');
SELECT pg_temp.expect_eq('12 aydan eski etkinlik silindi, yenisi korundu',
  (SELECT string_agg(event_type, ',') FROM public.student_activity_events), 'kvkk_new');
SELECT pg_temp.expect_eq('Akademik sınırdan eski test sonucu silindi; sınır ve yeni korundu',
  (SELECT string_agg(id::text, ',' ORDER BY id) FROM public.quiz_results),
  '62000000-0000-4000-8000-000000000412,62000000-0000-4000-8000-000000000413');
SELECT pg_temp.expect_eq('Akademik sınırdan eski teslim silindi; sınır ve yeni korundu',
  (SELECT string_agg(id::text, ',' ORDER BY id) FROM public.assignment_submissions),
  '62000000-0000-4000-8000-000000000512,62000000-0000-4000-8000-000000000513');
SELECT pg_temp.expect_count('consent_records (2020 tarihli dahil) hesap aktifken korunur',
  (SELECT count(*) FROM public.consent_records), 3);

-- ------------------------------------------------------------------------------
-- 6. Hesap silinince consent_records CASCADE ile silinir
-- ------------------------------------------------------------------------------
-- profiles_id_fkey CASCADE taşımaz; hesap silme akışı önce profili siler.
DELETE FROM public.profiles WHERE id = '62000000-0000-4000-8000-00000000000c';
DELETE FROM auth.users WHERE id = '62000000-0000-4000-8000-00000000000c';
SELECT pg_temp.expect_count('auth.users silinince onay kaydı CASCADE ile silinir',
  (SELECT count(*) FROM public.consent_records
   WHERE user_id = '62000000-0000-4000-8000-00000000000c'), 0);
SELECT pg_temp.expect_count('Diğer hesapların onayları korunur',
  (SELECT count(*) FROM public.consent_records), 2);

ROLLBACK;
