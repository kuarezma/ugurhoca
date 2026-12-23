-- Tek seferlik veri onarımı. Mart 2026'daki tarih ekli öğrenci hesaplarına
-- eksik profillerini bağlar. Auth kayıtları ve mevcut profiller korunur.
DO $repair$
DECLARE
  target_ids uuid[];
  checked_count integer;
BEGIN
  SELECT array_agg(u.id)
    INTO target_ids
  FROM auth.users u
  WHERE u.created_at >= timestamptz '2026-03-27 00:00:00+00'
    AND u.created_at < timestamptz '2026-03-29 00:00:00+00'
    AND u.email ~ '^[a-z0-9_]+_[0-9]{13}@ugurhoca[.]local$'
    AND u.email_confirmed_at IS NOT NULL
    AND u.deleted_at IS NULL
    AND coalesce(u.banned_until, '-infinity'::timestamptz) <= now()
    AND NOT u.is_anonymous
    AND u.raw_user_meta_data->>'is_private_student' = 'false'
    AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);

  IF target_ids IS NULL THEN
    RETURN;
  END IF;
  IF cardinality(target_ids) <> 8 THEN
    RAISE EXCEPTION 'Beklenen sekiz eksik öğrenci profili bulunamadı.';
  END IF;

  WITH student_accounts AS (
    SELECT u.id, u.email, u.created_at,
      u.raw_user_meta_data->>'grade' AS grade,
      btrim(regexp_replace(u.raw_user_meta_data->>'name',
        '[[:space:]]+', ' ', 'g')) AS saved_name,
      right(split_part(u.email, '@', 1), 4) AS code
    FROM auth.users u
    WHERE u.id = ANY(target_ids)
  ), normalized AS (
    SELECT *, lower(translate(saved_name, 'Iİ', 'ıi')) AS normalized_name
    FROM student_accounts
  ), aliases AS (
    SELECT *,
      CASE WHEN count(*) OVER (PARTITION BY normalized_name) > 1
        OR EXISTS (
          SELECT 1 FROM public.find_login_email(normalized_name, saved_name)
        ) THEN ' K-' || code
        ELSE ''
      END AS name_suffix
    FROM normalized
  ), candidates AS (
    SELECT id, email, created_at, grade,
      saved_name || name_suffix AS login_name,
      normalized_name || lower(name_suffix) AS login_name_normalized
    FROM aliases
  )
  INSERT INTO public.profiles (id, email, name, name_normalized, grade, created_at, last_active_date)
  SELECT id, email, login_name, login_name_normalized, grade::integer, created_at, NULL
  FROM candidates c
  WHERE c.grade ~ '^(0|[5-9]|1[0-2])$'
    AND position(' ' IN c.login_name_normalized) > 0
    AND char_length(c.login_name) <= 160
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p WHERE lower(p.email) = lower(c.email)
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.find_login_email(c.login_name_normalized, c.login_name)
    );

  GET DIAGNOSTICS checked_count = ROW_COUNT;
  IF checked_count <> cardinality(target_ids) THEN
    RAISE EXCEPTION 'Sekiz öğrenci profili güvenli biçimde eklenemedi.';
  END IF;

  SELECT count(*) INTO checked_count
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE p.id = ANY(target_ids)
    AND p.email = u.email
    AND ARRAY(
      SELECT found.email FROM public.find_login_email(p.name_normalized, p.name) found
    ) = ARRAY[u.email::text];

  IF checked_count <> cardinality(target_ids) THEN
    RAISE EXCEPTION 'Giriş sorgusu sekiz hesabı kendi Auth kaydıyla eşleştirmedi.';
  END IF;
END
$repair$;
