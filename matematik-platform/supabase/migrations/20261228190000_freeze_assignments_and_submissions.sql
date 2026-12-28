-- ==========================================================
-- Ödevlendirme özelliğini sunucu/veritabanı katmanında dondurur.
-- Tablolar, `submissions` kovası ve hesap silme (`removeUserFiles`) korunur;
-- yalnızca giriş yapmış öğrencilerin yeni teslim ekleme ve dosya yükleme
-- yüzeyleri kapatılır. Tekrar çalıştırılabilir ve geri alınabilir.
-- ==========================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

-- 1. Öğrencilerin özel `submissions` kovasına doğrudan dosya yüklemesini kapat.
DROP POLICY IF EXISTS "submissions_student_upload" ON storage.objects;

-- 2. `assignment_submissions` ekleme yetkisini yalnızca admin ile sınırla.
DROP POLICY IF EXISTS "submissions_insert_own" ON public.assignment_submissions;
DROP POLICY IF EXISTS "submissions_insert_own_or_admin" ON public.assignment_submissions;

CREATE POLICY "submissions_insert_own_or_admin" ON public.assignment_submissions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin_email()));

COMMIT;
