-- ==========================================================
-- F0-A (1/2): Özel depolama kovaları ve politikaları
-- Kod yayınından ÖNCE çalışır; mevcut public avatar/destek akışını bozmaz.
-- avatars kovasının anonim LİSTELENMESİNİ hemen kapatır; public adresler göç 2'ye kadar açılır.
-- Tekrar çalıştırılabilir.
-- ==========================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

-- 1. support-attachments özel kovası (5 MB; kodun kabul ettiği görsel/ses türleri ve
--    taşınacak eski destek ekleri arasında bulunan PDF)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'support-attachments',
  'support-attachments',
  false,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/webm',
    'audio/mp4',
    'audio/mpeg',
    'audio/ogg',
    'audio/wav',
    'audio/x-m4a',
    'audio/aac',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. avatars ve submissions boyut/MIME sınırları
-- avatars.public bayrağı bu göçte değiştirilmez (kod yayını sonrası kapatılır).
UPDATE storage.buckets
SET
  file_size_limit = 524288,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif'
  ]
WHERE id = 'avatars';

UPDATE storage.buckets
SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
WHERE id = 'submissions';

-- 2b. Öğrencinin yalnız hiçbir notifications satırında geçmeyen (sahipsiz) destek ekini
--     silebilmesi için RLS'yi aşarak admin gelen kutusu dahil tüm bildirimleri denetleyen yardımcı.
--     Başka kullanıcı klasörü, JSON parçası veya betiğin 32 hex'lik adı gibi UUID dışı biçimlerde
--     aramaya geçmeden bilgi sızdırmamak için true (silinemez) döner.
CREATE OR REPLACE FUNCTION public.is_support_attachment_referenced(p_object_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid text;
BEGIN
  IF p_object_name IS NULL OR btrim(p_object_name) = '' THEN
    RETURN true;
  END IF;

  v_uid := (SELECT auth.uid())::text;
  IF v_uid IS NULL OR v_uid = '' THEN
    RETURN true;
  END IF;

  IF p_object_name !~ ('^' || v_uid || '/[0-9a-f-]{36}\.[a-z0-9]{2,5}$') THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.notifications n
    WHERE (
      n.message IS NOT NULL
      AND strpos(n.message, p_object_name) > 0
    )
    OR (
      n.metadata IS NOT NULL
      AND strpos(n.metadata::text, p_object_name) > 0
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_support_attachment_referenced(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_support_attachment_referenced(text) TO authenticated, service_role;

-- 3. storage.objects politikaları
-- Sahiplik hatası sessizce yutulmaz: transaction geri alınır; beklenen tüm
-- politikaların uygulandığı blok sonunda pg_policies üzerinden doğrulanır.
DO $$
BEGIN
  -- 3a. support-attachments: INSERT/SELECT kendi klasörü veya yönetici,
  --     DELETE yönetici veya öğrencinin kendi klasöründeki sahipsiz (hiçbir bildirimde geçmeyen) dosya; anon yok
  DROP POLICY IF EXISTS "support_attachments_insert_own_or_admin" ON storage.objects;
  CREATE POLICY "support_attachments_insert_own_or_admin" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'support-attachments'
      AND (
        (SELECT auth.uid())::text = (storage.foldername(name))[1]
        OR (SELECT public.is_admin_email())
      )
    );

  DROP POLICY IF EXISTS "support_attachments_select_own_or_admin" ON storage.objects;
  CREATE POLICY "support_attachments_select_own_or_admin" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'support-attachments'
      AND (
        (SELECT auth.uid())::text = (storage.foldername(name))[1]
        OR (SELECT public.is_admin_email())
      )
    );

  DROP POLICY IF EXISTS "support_attachments_delete_admin" ON storage.objects;
  CREATE POLICY "support_attachments_delete_admin" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'support-attachments'
      AND (SELECT public.is_admin_email())
    );

  DROP POLICY IF EXISTS "support_attachments_student_delete_orphan" ON storage.objects;
  CREATE POLICY "support_attachments_student_delete_orphan" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'support-attachments'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
      AND NOT public.is_support_attachment_referenced(name)
    );

  -- 3b. avatars: kendi klasörü + yönetici SELECT; yazma/güncelleme/silme authenticated + initplan
  --     Herkese açık SELECT politikası yalnız listelemeye yarar (public kova adresi RLS'ye takılmaz).
  DROP POLICY IF EXISTS "avatars_public_select" ON storage.objects;

  DROP POLICY IF EXISTS "avatars_select_own_or_admin" ON storage.objects;
  CREATE POLICY "avatars_select_own_or_admin" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'avatars'
      AND (
        (SELECT auth.uid())::text = (storage.foldername(name))[1]
        OR (SELECT public.is_admin_email())
      )
    );

  DROP POLICY IF EXISTS "avatars_user_upload" ON storage.objects;
  CREATE POLICY "avatars_user_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'avatars'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    );

  DROP POLICY IF EXISTS "avatars_user_update" ON storage.objects;
  CREATE POLICY "avatars_user_update" ON storage.objects
    FOR UPDATE TO authenticated
    USING (
      bucket_id = 'avatars'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    )
    WITH CHECK (
      bucket_id = 'avatars'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    );

  DROP POLICY IF EXISTS "avatars_user_delete" ON storage.objects;
  CREATE POLICY "avatars_user_delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'avatars'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    );

  -- 3c. submissions: öğrenci politikalarını authenticated + initplan ile sıkılaştır,
  --     yöneticinin annotations/ klasörüne yazmasını ve öğrencinin kendi çizimli geri bildirimini okumasını ekle
  DROP POLICY IF EXISTS "submissions_student_upload" ON storage.objects;
  CREATE POLICY "submissions_student_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'submissions'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    );

  DROP POLICY IF EXISTS "submissions_student_select" ON storage.objects;
  CREATE POLICY "submissions_student_select" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'submissions'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
    );

  DROP POLICY IF EXISTS "submissions_student_delete_orphan" ON storage.objects;
  CREATE POLICY "submissions_student_delete_orphan" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'submissions'
      AND (SELECT auth.uid())::text = (storage.foldername(name))[1]
      AND NOT EXISTS (
        SELECT 1
        FROM public.assignment_submissions s
        WHERE s.student_id = (SELECT auth.uid())
          AND (
            s.file_url = name
            OR right(s.file_url, length('/submissions/' || name)) = '/submissions/' || name
          )
      )
    );

  DROP POLICY IF EXISTS "submissions_admin_annotations_insert" ON storage.objects;
  CREATE POLICY "submissions_admin_annotations_insert" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'submissions'
      AND (storage.foldername(name))[1] = 'annotations'
      AND (SELECT public.is_admin_email())
    );

  DROP POLICY IF EXISTS "submissions_admin_annotations_update" ON storage.objects;
  CREATE POLICY "submissions_admin_annotations_update" ON storage.objects
    FOR UPDATE TO authenticated
    USING (
      bucket_id = 'submissions'
      AND (storage.foldername(name))[1] = 'annotations'
      AND (SELECT public.is_admin_email())
    )
    WITH CHECK (
      bucket_id = 'submissions'
      AND (storage.foldername(name))[1] = 'annotations'
      AND (SELECT public.is_admin_email())
    );

  DROP POLICY IF EXISTS "submissions_admin_annotations_delete" ON storage.objects;
  CREATE POLICY "submissions_admin_annotations_delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (
      bucket_id = 'submissions'
      AND (storage.foldername(name))[1] = 'annotations'
      AND (SELECT public.is_admin_email())
    );

  DROP POLICY IF EXISTS "submissions_student_select_own_annotation" ON storage.objects;
  CREATE POLICY "submissions_student_select_own_annotation" ON storage.objects
    FOR SELECT TO authenticated
    USING (
      bucket_id = 'submissions'
      AND (storage.foldername(name))[1] = 'annotations'
      AND EXISTS (
        SELECT 1
        FROM public.assignment_submissions s
        WHERE s.student_id = (SELECT auth.uid())
          AND s.annotated_feedback_url IS NOT NULL
          AND (
            s.annotated_feedback_url = name
            OR right(s.annotated_feedback_url, length('/submissions/' || name)) = '/submissions/' || name
          )
      )
    );
END $$;

-- 4. Sonuç denetimi: kova sınırları veya beklenen herhangi bir politika eksikse işlemi geri al.
DO $$
DECLARE
  expected_policies CONSTANT text[] := ARRAY[
    'support_attachments_insert_own_or_admin',
    'support_attachments_select_own_or_admin',
    'support_attachments_delete_admin',
    'support_attachments_student_delete_orphan',
    'avatars_select_own_or_admin',
    'avatars_user_upload',
    'avatars_user_update',
    'avatars_user_delete',
    'submissions_student_upload',
    'submissions_student_select',
    'submissions_student_delete_orphan',
    'submissions_admin_select',
    'submissions_admin_annotations_insert',
    'submissions_admin_annotations_update',
    'submissions_admin_annotations_delete',
    'submissions_student_select_own_annotation'
  ];
  missing_policies text;
BEGIN
  IF (
    SELECT count(*)
    FROM storage.buckets
    WHERE id IN ('support-attachments', 'avatars', 'submissions')
      AND file_size_limit IS NOT NULL
      AND coalesce(array_length(allowed_mime_types, 1), 0) > 0
  ) <> 3 THEN
    RAISE EXCEPTION 'Özel depolama kovalarının boyut veya MIME sınırları uygulanamadı; işlem geri alındı.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM storage.buckets
    WHERE id IN ('support-attachments', 'submissions')
      AND public IS DISTINCT FROM false
  ) THEN
    RAISE EXCEPTION 'support-attachments veya submissions kovası özel (public=false) değil; işlem geri alındı.';
  END IF;

  SELECT string_agg(req.policy_name, ', ' ORDER BY req.policy_name)
  INTO missing_policies
  FROM unnest(expected_policies) AS req(policy_name)
  WHERE NOT EXISTS (
    SELECT 1
    FROM pg_policies p
    WHERE p.schemaname = 'storage'
      AND p.tablename = 'objects'
      AND p.policyname = req.policy_name
  );

  IF missing_policies IS NOT NULL THEN
    RAISE EXCEPTION 'Eksik storage.objects politikası: %; işlem geri alındı.', missing_policies;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_policies p
    WHERE p.schemaname = 'storage'
      AND p.tablename = 'objects'
      AND p.policyname = 'avatars_public_select'
  ) THEN
    RAISE EXCEPTION 'avatars_public_select hâlâ aktif (avatarlar anonim listelenebilir); işlem geri alındı.';
  END IF;
END $$;

COMMIT;
