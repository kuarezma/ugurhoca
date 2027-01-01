import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const scripts = [
  'supabase/tests/fixtures/privacy_schema.sql',
  'supabase/migrations/20260419230000_lock_down_profiles.sql',
  'supabase/migrations/20261004130000_single_admin_email.sql',
  'supabase/migrations/20261004170000_lock_down_public_reads.sql',
  'supabase/migrations/20261004215357_admin_site_statistics.sql',
  'supabase/migrations/20261009010000_comments_privacy_own_or_admin.sql',
  'supabase/migrations/20261009020000_assignments_privacy_grade_or_owner.sql',
  'supabase/migrations/20261009030000_anon_least_privilege.sql',
  'supabase/migrations/20261013195000_shared_documents_delete_own.sql',
  'supabase/migrations/20261110100000_guard_profile_student_updates.sql',
  'supabase/migrations/20261110101000_private_live_lesson_names.sql',
  'supabase/migrations/20261213080000_fix_assignments_rls_and_submissions_scope.sql',
  'supabase/tests/student_privacy_rls.sql',
  'supabase/tests/admin_site_statistics.sql',
];

// Minimal gizlilik fixture'ında assignment_submissions tablosu bulunmadığından
// teslim RLS göçü ve gizlilik testinden hemen önce minimal tablo kurulur.
const minimalSubmissionsFixture = `
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id uuid NOT NULL,
  student_name text NOT NULL DEFAULT '',
  file_url text NOT NULL DEFAULT ''
);
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assignment_submissions TO authenticated;
GRANT SELECT ON public.assignment_submissions TO service_role;
DROP POLICY IF EXISTS "submissions_select_own_or_admin" ON public.assignment_submissions;
CREATE POLICY "submissions_select_own_or_admin" ON public.assignment_submissions
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin_email()) OR (SELECT auth.uid()) = student_id);
`;

const database = new PGlite();
try {
  for (const relativePath of scripts) {
    if (
      relativePath ===
      'supabase/migrations/20261213080000_fix_assignments_rls_and_submissions_scope.sql'
    ) {
      await database.exec(minimalSubmissionsFixture);
    }
    const sql = await readFile(resolve(projectRoot, relativePath), 'utf8');
    await database.exec(sql);
    process.stdout.write(`OK ${relativePath}\n`);
  }
} finally {
  await database.close();
}

// Test sonucu tetikleyicisi: gerçek ACL, RLS ve profil korumaları için tam
// zincir üzerinde çalışır.
const quizTopicDatabase = new PGlite({ extensions: { uuid_ossp } });
try {
  const migrations = (
    await readdir(resolve(projectRoot, 'supabase/migrations'))
  )
    .filter((file) => file.endsWith('.sql'))
    .sort()
    .map((file) => `supabase/migrations/${file}`);
  for (const relativePath of [
    'supabase/tests/fixtures/supabase_platform.sql',
    ...migrations,
    'supabase/tests/quiz_result_topic.sql',
    // Paket A: KVKK onay, şifre talebi, giriş sayaçları ve saklama sözleşmesi.
    'supabase/tests/auth_kvkk_retention.sql',
  ]) {
    await quizTopicDatabase.exec(
      await readFile(resolve(projectRoot, relativePath), 'utf8'),
    );
    if (relativePath.startsWith('supabase/tests/')) {
      process.stdout.write(`OK ${relativePath}\n`);
    }
  }
} finally {
  await quizTopicDatabase.close();
}

// Minimal gizlilik fixture’ından bağımsız, boş veritabanında tam zincir.
await import('./test-migration-chain.mjs');
