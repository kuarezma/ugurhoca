-- ==========================================================
-- F0-A (2/2): Herkese açık avatar ve eski destek yükleme yollarını kapatır.
-- Kod yayını ve dosya taşıma (migrate-private-storage.mjs) SONRASI çalışır.
-- Tekrar çalıştırılabilir.
-- ==========================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

-- Sıra kilidi: documents kovasında taşınmamış eski destek nesnesi duruyorsa kapatmayı reddet.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM storage.objects
    WHERE bucket_id = 'documents'
      AND name LIKE 'support\_%' ESCAPE '\'
      AND strpos(name, '/') = 0
  ) THEN
    RAISE EXCEPTION 'documents kovasında taşınmamış support_ nesnesi var; önce migrate-private-storage.mjs --apply ve --delete-public çalıştırın.';
  END IF;
END $$;

UPDATE storage.buckets
SET public = false
WHERE id = 'avatars';

-- Sahiplik hatası sessizce yutulmaz: transaction geri alınır.
DO $$
BEGIN
  DROP POLICY IF EXISTS "avatars_public_select" ON storage.objects;
  DROP POLICY IF EXISTS "documents_support_upload" ON storage.objects;
END $$;

-- Sonuç denetimi: avatars hâlâ public=true ise veya kapatılması gereken politika duruyorsa işlemi geri al.
DO $$
DECLARE
  remaining_policies text;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM storage.buckets
    WHERE id = 'avatars'
      AND public = false
  ) THEN
    RAISE EXCEPTION 'avatars kovası özel (public=false) duruma getirilemedi; işlem geri alındı.';
  END IF;

  SELECT string_agg(p.policyname, ', ' ORDER BY p.policyname)
  INTO remaining_policies
  FROM pg_policies p
  WHERE p.schemaname = 'storage'
    AND p.tablename = 'objects'
    AND p.policyname IN ('avatars_public_select', 'documents_support_upload');

  IF remaining_policies IS NOT NULL THEN
    RAISE EXCEPTION 'Kapatılması gereken storage.objects politikası hâlâ aktif: %; işlem geri alındı.', remaining_policies;
  END IF;
END $$;

COMMIT;
