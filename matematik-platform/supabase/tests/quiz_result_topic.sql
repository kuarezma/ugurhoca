-- handle_quiz_result_insert davranış sözleşmesi. Tam migration zinciri kurulu
-- PGlite üzerinde, quiz_results'a authenticated rolüyle gerçek INSERT yapılır.
-- Sentetik satırlar ROLLBACK edilir; production üzerinde çalıştırılmaz.
BEGIN;

CREATE FUNCTION pg_temp.expect_eq(p_label text, p_actual text, p_expected text)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF p_actual IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'FAILURE: % (beklenen %, gelen %)', p_label, p_expected, p_actual;
  END IF;
END;
$$;

INSERT INTO auth.users (id, email) VALUES
  ('61000000-0000-4000-8000-00000000000a', 'konu-a@example.com'),
  ('61000000-0000-4000-8000-00000000000b', 'konu-b@example.com'),
  ('61000000-0000-4000-8000-00000000000c', 'konu-c@example.com');
INSERT INTO public.profiles (id, email, name, grade) VALUES
  ('61000000-0000-4000-8000-00000000000a', 'konu-a@example.com', 'Konu A', 5),
  ('61000000-0000-4000-8000-00000000000b', 'konu-b@example.com', 'Konu B', 8),
  ('61000000-0000-4000-8000-00000000000c', 'konu-c@example.com', 'Konu C', 8)
ON CONFLICT (id) DO NOTHING;

-- A dün çalışmış, B bugün çalışmış, C ara vermiş.
UPDATE public.profiles SET current_streak = 4, last_active_date = CURRENT_DATE - 1
  WHERE id = '61000000-0000-4000-8000-00000000000a';
UPDATE public.profiles SET current_streak = 6, last_active_date = CURRENT_DATE
  WHERE id = '61000000-0000-4000-8000-00000000000b';
UPDATE public.profiles SET current_streak = 9, last_active_date = CURRENT_DATE - 5
  WHERE id = '61000000-0000-4000-8000-00000000000c';

-- Tanınmayan başlık bu eski kaydı değiştirmemeli.
INSERT INTO public.user_progress (user_id, topic, mastery_level, practice_count, last_practiced) VALUES
  ('61000000-0000-4000-8000-00000000000a', 'Doğrusal Denklemler', 40, 3, '2026-11-01 10:00:00+00');

INSERT INTO public.quizzes (id, title, grade, difficulty, time_limit) VALUES
  ('61000000-0000-4000-8000-000000000001', '5. Sınıf Matematik - Dikdörtgenin Çevre Uzunluğu ve Alanı - Çevrim İçi Test 01', 5, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000002', '8. Sınıf Matematik - Basit Olayların Olma Olasılığı - Çevrim İçi Test 01', 8, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000003', '6. Sınıf Matematik - Kategorik ve Nicel (Kesikli) Veri Dağılımları - Çevrim İçi Test 01', 6, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000004', '8. Sınıf Matematik - Doğrusal Denklemler - Çevrim İçi Test 01', 8, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000005', '6. Sınıf Matematik - Deneysel Olasılık - Çevrim İçi Test 01', 6, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000006', '8. Sınıf Matematik - Üslü İfadeler - Çevrim İçi Test 01', 8, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000007', '8. Sınıf Matematik - Kareköklü İfadeler - Çevrim İçi Test 01', 8, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000008', '8. Sınıf Matematik - Çarpanlar ve Katlar - Çevrim İçi Test 01', 8, 'Orta', 20),
  ('61000000-0000-4000-8000-000000000009', '8. Sınıf Matematik - Üçgenler - Çevrim İçi Test 01', 8, 'Orta', 20);

-- 1. Tanınmayan konu (5. sınıf çevre), öğrenci A --------------------------
SELECT set_config('request.jwt.claims',
  '{"sub":"61000000-0000-4000-8000-00000000000a","email":"konu-a@example.com","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
INSERT INTO public.quiz_results (user_id, quiz_id, score, total_questions, answers, time_spent) VALUES
  ('61000000-0000-4000-8000-00000000000a', '61000000-0000-4000-8000-000000000001', 80, 10, '{}', 300);
RESET ROLE;

SELECT pg_temp.expect_eq('5. sınıf çevre testi user_progress yazmaz, eski kayıt aynı kalır',
  (SELECT string_agg(concat_ws('|', topic, mastery_level, practice_count, last_practiced AT TIME ZONE 'UTC'), ',')
   FROM public.user_progress WHERE user_id = '61000000-0000-4000-8000-00000000000a'),
  'Doğrusal Denklemler|40|3|2026-11-01 10:00:00');
SELECT pg_temp.expect_eq('tanınmayan konuda çalışma oturumu konusuz yazılır',
  (SELECT string_agg(concat_ws('|', activity_type, duration, topics::text), ',')
   FROM public.study_sessions WHERE user_id = '61000000-0000-4000-8000-00000000000a'),
  'test|20|{}');
SELECT pg_temp.expect_eq('tanınmayan konuda seri artar',
  (SELECT current_streak || '|' || (last_active_date = CURRENT_DATE)
   FROM public.profiles WHERE id = '61000000-0000-4000-8000-00000000000a'), '5|true');
SELECT pg_temp.expect_eq('tanınmayan konuda ilk test rozeti verilir',
  (SELECT string_agg(badge_type, ',') FROM public.user_badges
   WHERE user_id = '61000000-0000-4000-8000-00000000000a'), 'first_blood');

-- 2. Olasılık (8. sınıf, "Olasılığı"), öğrenci B; iki çözüm ---------------
SELECT set_config('request.jwt.claims',
  '{"sub":"61000000-0000-4000-8000-00000000000b","email":"konu-b@example.com","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
INSERT INTO public.quiz_results (user_id, quiz_id, score, total_questions, answers, time_spent) VALUES
  ('61000000-0000-4000-8000-00000000000b', '61000000-0000-4000-8000-000000000002', 80, 10, '{}', 300);
INSERT INTO public.quiz_results (user_id, quiz_id, score, total_questions, answers, time_spent) VALUES
  ('61000000-0000-4000-8000-00000000000b', '61000000-0000-4000-8000-000000000002', 100, 10, '{}', 300);
RESET ROLE;

SELECT pg_temp.expect_eq('8. sınıf "Olasılığı" başlığı Olasılık ilerlemesini biriktirir',
  (SELECT string_agg(concat_ws('|', topic, mastery_level, practice_count), ',')
   FROM public.user_progress WHERE user_id = '61000000-0000-4000-8000-00000000000b'), 'Olasılık|36|2');
SELECT pg_temp.expect_eq('olasılık çalışma oturumları',
  (SELECT string_agg(concat_ws('|', activity_type, duration, topics::text), ',')
   FROM public.study_sessions WHERE user_id = '61000000-0000-4000-8000-00000000000b'),
  'test|20|{Olasılık},test|20|{Olasılık}');
SELECT pg_temp.expect_eq('aynı gün seri değişmez',
  (SELECT current_streak::text FROM public.profiles WHERE id = '61000000-0000-4000-8000-00000000000b'), '6');
SELECT pg_temp.expect_eq('rozet bir kez verilir',
  (SELECT count(*)::text FROM public.user_badges WHERE user_id = '61000000-0000-4000-8000-00000000000b'), '1');

-- 3. Öteki eşleşmeler korunur, öğrenci C ----------------------------------
SELECT set_config('request.jwt.claims',
  '{"sub":"61000000-0000-4000-8000-00000000000c","email":"konu-c@example.com","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
INSERT INTO public.quiz_results (user_id, quiz_id, score, total_questions, answers, time_spent)
SELECT '61000000-0000-4000-8000-00000000000c', id, 50, 10, '{}', 300
FROM public.quizzes WHERE id BETWEEN '61000000-0000-4000-8000-000000000003' AND '61000000-0000-4000-8000-000000000009';
RESET ROLE;

SELECT pg_temp.expect_eq('bilinen başlıklar kendi konusuna yazılır',
  (SELECT string_agg(topic || '|' || mastery_level, ',' ORDER BY topic COLLATE "C")
   FROM public.user_progress WHERE user_id = '61000000-0000-4000-8000-00000000000c'),
  (SELECT string_agg(topic || '|10', ',' ORDER BY topic COLLATE "C") FROM unnest(ARRAY[
    'Veri Analizi', 'Doğrusal Denklemler', 'Olasılık', 'Üslü İfadeler',
    'Kareköklü İfadeler', 'Çarpanlar ve Katlar', 'Üçgenler']) AS topic));
SELECT pg_temp.expect_eq('ara verilince seri 1 olur',
  (SELECT current_streak::text FROM public.profiles WHERE id = '61000000-0000-4000-8000-00000000000c'), '1');

-- 3b. Eşdeğer adlı satır ve şablon başlığı, öğrenci D ---------------------
INSERT INTO auth.users (id, email) VALUES
  ('61000000-0000-4000-8000-00000000000d', 'konu-d@example.com');
INSERT INTO public.profiles (id, email, name, grade) VALUES
  ('61000000-0000-4000-8000-00000000000d', 'konu-d@example.com', 'Konu D', 8)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.user_progress (user_id, topic, mastery_level, practice_count, last_practiced) VALUES
  ('61000000-0000-4000-8000-00000000000d', 'Basit Olayların Olma Olasılığı', 40, 3, '2026-11-01 10:00:00+00'),
  ('61000000-0000-4000-8000-00000000000d', 'Kategorik ve Nicel (Kesikli) Veri Dağılımları', 10, 1, '2026-11-01 10:00:00+00');
INSERT INTO public.quizzes (id, title, grade, difficulty, time_limit) VALUES
  ('61000000-0000-4000-8000-000000000010', '8. Sınıf Denklemler Testi', 8, 'Orta', 20);
SELECT set_config('request.jwt.claims',
  '{"sub":"61000000-0000-4000-8000-00000000000d","email":"konu-d@example.com","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
INSERT INTO public.quiz_results (user_id, quiz_id, score, total_questions, answers, time_spent) VALUES
  ('61000000-0000-4000-8000-00000000000d', '61000000-0000-4000-8000-000000000002', 80, 10, '{}', 300),
  ('61000000-0000-4000-8000-00000000000d', '61000000-0000-4000-8000-000000000003', 50, 10, '{}', 300),
  ('61000000-0000-4000-8000-00000000000d', '61000000-0000-4000-8000-000000000010', 100, 10, '{}', 300);
RESET ROLE;

SELECT pg_temp.expect_eq('eşdeğer adlı mevcut satıra yazılır, ikinci satır açılmaz',
  (SELECT string_agg(concat_ws('|', topic, mastery_level, practice_count), ',' ORDER BY topic COLLATE "C")
   FROM public.user_progress WHERE user_id = '61000000-0000-4000-8000-00000000000d'),
  'Basit Olayların Olma Olasılığı|56|4,Doğrusal Denklemler|20|1,Kategorik ve Nicel (Kesikli) Veri Dağılımları|20|2');

-- 4. Yetki sözleşmesi ------------------------------------------------------
SELECT pg_temp.expect_eq('SECURITY DEFINER, search_path ve sahip',
  (SELECT concat_ws('|', prosecdef, array_to_string(proconfig, ','),
     proowner = (SELECT relowner FROM pg_class WHERE oid = 'public.profiles'::regclass))
   FROM pg_proc WHERE oid = 'public.handle_quiz_result_insert()'::regprocedure),
  't|search_path=public|t');

-- Yetki varken hata 0A000 olurdu; 42501 yalnız EXECUTE yetkisi yoksa gelir.
DO $$
DECLARE role_name text; caught text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    caught := NULL;
    EXECUTE format('SET LOCAL ROLE %I', role_name);
    BEGIN
      EXECUTE 'SELECT public.handle_quiz_result_insert()';
    EXCEPTION WHEN OTHERS THEN
      caught := SQLSTATE;
    END;
    RESET ROLE;
    PERFORM pg_temp.expect_eq(role_name || ' fonksiyonu doğrudan çağıramaz', caught, '42501');
  END LOOP;
END;
$$;

ROLLBACK;
