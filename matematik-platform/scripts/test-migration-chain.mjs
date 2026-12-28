import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const database = new PGlite({ extensions: { uuid_ossp } });
try {
  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/fixtures/supabase_platform.sql'),
      'utf8',
    ),
  );
  const files = (await readdir(resolve(projectRoot, 'supabase/migrations')))
    .filter((file) => file.endsWith('.sql'))
    .sort();
  let completed = 0;
  for (const file of files) {
    try {
      await database.exec(
        await readFile(
          resolve(projectRoot, 'supabase/migrations', file),
          'utf8',
        ),
      );
    } catch (error) {
      throw new Error(`FAIL ${file} SQLSTATE=${error.code}: ${error.message}`);
    }
    completed++;
  }
  assert.equal(completed, files.length);
  console.log(
    `PASS migration chain: ${completed}/${files.length} (empty PGlite database)`,
  );
  // K0.2'de alınan OpenAPI sütun dökümü: yalnız ad/tür sözleşmesi,
  // canlı constraint/default/ACL eşitliği iddiası değildir.
  const expected = JSON.parse(
    await readFile(
      resolve(
        projectRoot,
        'supabase/tests/fixtures/public_schema_columns.json',
      ),
      'utf8',
    ),
  );
  for (const [table, columns] of Object.entries(expected)) {
    const { rows } = await database.query(
      `
      SELECT a.attname || ':' || format_type(a.atttypid, NULL) AS column_spec
      FROM pg_attribute a WHERE a.attrelid = to_regclass($1)
        AND a.attnum > 0 AND NOT a.attisdropped`,
      [`public.${table}`],
    );
    assert.deepEqual(
      rows.map((row) => row.column_spec).sort(),
      [...columns].sort(),
      table,
    );
  }
  assert.equal(
    (
      await database.query(
        "SELECT relkind FROM pg_class WHERE oid = 'public.global_leaderboard'::regclass",
      )
    ).rows[0].relkind,
    'v',
  );
  console.log(
    `PASS OpenAPI column contract: ${Object.keys(expected).length} relations`,
  );

  // Geç onarımın eksik okuma politikalarını tek başına geri kurduğunu doğrula.
  await database.exec(`DROP POLICY documents_select ON public.documents;
    DROP POLICY announcements_select ON public.announcements`);
  await database.exec(
    await readFile(
      resolve(
        projectRoot,
        'supabase/migrations/20261110110000_unify_admin_email_and_live_lesson_docs.sql',
      ),
      'utf8',
    ),
  );

  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/migration_chain_contract.sql'),
      'utf8',
    ),
  );
  console.log('PASS policy catalog and API role contract');

  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/full_chain_student_isolation.sql'),
      'utf8',
    ),
  );
  console.log('PASS full chain student isolation and privacy contract');

  // Dosya kendi BEGIN/ROLLBACK'ini taşır; sonraki adımlara satır bırakmaz.
  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/live_lesson_rls.sql'),
      'utf8',
    ),
  );
  console.log('PASS live lesson read scope RLS contract');

  // İki yeni onarım dolu şemada tekrar çalışır; tarihsel dosyalar tekrarlanmaz.
  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/fixtures/base_schema_rows.sql'),
      'utf8',
    ),
  );
  const tables = (
    await database.query(`SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' ORDER BY tablename`)
  ).rows;
  async function snapshot() {
    const result = {};
    for (const { tablename } of tables) {
      // Tablo adları yalnız PostgreSQL kataloğundan gelir.
      const identifier = '"' + tablename.replaceAll('"', '""') + '"';
      result[tablename] = (
        await database.query(`SELECT to_jsonb(t) AS data
        FROM public.${identifier} t ORDER BY to_jsonb(t)::text`)
      ).rows;
    }
    result.buckets = (
      await database.query('SELECT * FROM storage.buckets ORDER BY id')
    ).rows;
    return result;
  }
  const before = await snapshot();
  assert.equal(
    before.buckets.find((bucket) => bucket.id === 'avatars')?.public,
    false,
    'İkinci F0-A göçü avatars kovasını kapatmış olmalı',
  );
  // 20260401000000 canlıda uygulanmış göç olduğundan değiştirilmez;
  // 20261213130000 göçünün bilinçli kapattığı avatars.public farkı en dar biçimde tanınır.
  const baseRepairRaw = await readFile(
    resolve(
      projectRoot,
      'supabase/migrations/20260401000000_restore_base_schema.sql',
    ),
    'utf8',
  );
  const avatarsExpectedLine = "        ('avatars', true),";
  assert.ok(
    baseRepairRaw.includes(avatarsExpectedLine),
    '20260401000000_restore_base_schema.sql içinde avatars public denetimi bulunmalı',
  );
  const baseRepairAdapted = baseRepairRaw.replace(
    avatarsExpectedLine,
    "        ('avatars', false),",
  );
  const repairs = [
    {
      name: '20260401000000_restore_base_schema.sql',
      sql: baseRepairAdapted,
    },
    {
      name: '20261110110000_unify_admin_email_and_live_lesson_docs.sql',
      sql: await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20261110110000_unify_admin_email_and_live_lesson_docs.sql',
        ),
        'utf8',
      ),
    },
    {
      name: '20261213120000_private_storage_buckets.sql',
      sql: await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20261213120000_private_storage_buckets.sql',
        ),
        'utf8',
      ),
    },
    {
      name: '20261213130000_close_public_storage.sql',
      sql: await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20261213130000_close_public_storage.sql',
        ),
        'utf8',
      ),
    },
    {
      name: '20261228190000_freeze_assignments_and_submissions.sql',
      sql: await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20261228190000_freeze_assignments_and_submissions.sql',
        ),
        'utf8',
      ),
    },
  ];
  for (let pass = 0; pass < 2; pass++) {
    for (const repair of repairs) {
      await database.exec(repair.sql);
    }
    assert.deepEqual(
      await snapshot(),
      before,
      'Onarımlar mevcut satırları değiştirmemeli',
    );
  }
  await database.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/migration_chain_contract.sql'),
      'utf8',
    ),
  );
  console.log(
    'PASS repair idempotence and populated schema preservation (2 replays)',
  );

  // F0-A göçleri politika eksikliğinde veya sahiplik hatasında sessizce geçmemeli.
  const privateStorageSql = await readFile(
    resolve(
      projectRoot,
      'supabase/migrations/20261213120000_private_storage_buckets.sql',
    ),
    'utf8',
  );
  const closePublicSql = await readFile(
    resolve(
      projectRoot,
      'supabase/migrations/20261213130000_close_public_storage.sql',
    ),
    'utf8',
  );

  // 1) Eksik zorunlu politika varsa göç 1 RAISE EXCEPTION ile başarısız olur.
  await database.exec(
    'DROP POLICY submissions_admin_select ON storage.objects',
  );
  await assert.rejects(
    database.exec(privateStorageSql),
    /Eksik storage\.objects politikası: submissions_admin_select/,
  );
  await database.exec('ROLLBACK');
  // Politikayı geri yükle
  await database.exec(`
    CREATE POLICY submissions_admin_select ON storage.objects
      FOR SELECT TO authenticated
      USING (bucket_id = 'submissions' AND (SELECT public.is_admin_email()));
  `);

  // 2) storage.objects sahibi olmayan rol çalıştırırsa insufficient_privilege yutulmaz.
  await database.exec(`
    CREATE ROLE f0a_non_owner;
    GRANT USAGE ON SCHEMA storage, public TO f0a_non_owner;
    GRANT SELECT, INSERT, UPDATE ON storage.buckets TO f0a_non_owner;
    GRANT SELECT ON storage.objects TO f0a_non_owner;
    GRANT CREATE ON SCHEMA public TO f0a_non_owner;
    ALTER FUNCTION public.is_support_attachment_referenced(text) OWNER TO f0a_non_owner;
  `);
  await database.exec('SET ROLE f0a_non_owner');
  await assert.rejects(
    database.exec(privateStorageSql),
    /must be owner of (?:table|relation) objects/i,
  );
  await database.exec('ROLLBACK');
  await database.exec('RESET ROLE');
  await database.exec(`
    CREATE POLICY "avatars_public_select" ON storage.objects
      FOR SELECT USING (bucket_id = 'avatars');
  `);
  await database.exec('SET ROLE f0a_non_owner');
  await assert.rejects(
    database.exec(closePublicSql),
    /must be owner of (?:table|relation) objects/i,
  );
  await database.exec('ROLLBACK');
  await database.exec('RESET ROLE');
  await database.exec('DROP POLICY "avatars_public_select" ON storage.objects');
  await database.exec(
    'ALTER FUNCTION public.is_support_attachment_referenced(text) OWNER TO postgres',
  );

  // 3) Göç 2 sonuç denetimi, public=true veya kapanması gereken politika duruyorsa hata verir.
  const closeVerifyStart = closePublicSql.lastIndexOf('DO $$');
  const closeVerifyEnd = closePublicSql.indexOf('END $$;', closeVerifyStart);
  assert.ok(
    closeVerifyStart >= 0 && closeVerifyEnd > closeVerifyStart,
    '20261213130000 göçünde sonuç denetimi bloğu bulunmalı',
  );
  const closeVerifyBlock = closePublicSql.slice(
    closeVerifyStart,
    closeVerifyEnd + 'END $$;'.length,
  );
  await database.exec('BEGIN');
  await database.exec(
    "UPDATE storage.buckets SET public = true WHERE id = 'avatars'",
  );
  await assert.rejects(database.exec(closeVerifyBlock), /avatars kovası özel/);
  await database.exec('ROLLBACK');

  await database.exec('BEGIN');
  await database.exec(`
    CREATE POLICY "avatars_public_select" ON storage.objects
      FOR SELECT USING (bucket_id = 'avatars');
  `);
  await assert.rejects(
    database.exec(closeVerifyBlock),
    /Kapatılması gereken storage\.objects politikası hâlâ aktif: avatars_public_select/,
  );
  await database.exec('ROLLBACK');

  // 3b) Göç 1, kod yayınını beklemeden avatarların anonim listelenmesini kapatır; public bayrağına dokunmaz.
  await database.exec(`
    UPDATE storage.buckets SET public = true WHERE id = 'avatars';
    CREATE POLICY "avatars_public_select" ON storage.objects
      FOR SELECT USING (bucket_id = 'avatars');
  `);
  await database.exec(privateStorageSql);
  assert.deepEqual(
    (
      await database.query(`
        SELECT
          (SELECT public FROM storage.buckets WHERE id = 'avatars') AS public,
          (SELECT count(*)::integer FROM pg_policies
            WHERE schemaname = 'storage' AND tablename = 'objects'
              AND policyname = 'avatars_public_select') AS total
      `)
    ).rows[0],
    { public: true, total: 0 },
    'Göç 1 avatars_public_select politikasını kaldırmalı, avatars.public değişmemeli',
  );

  // 4) Göç 2 sıra kilidi: documents kovasında taşınmamış support_ nesnesi varken hata verir
  //    ve hiçbir şeyi değiştirmez; yalnız '/' içermeyen support_ nesneleri engeller, yokken geçer.
  await database.exec(`
    UPDATE storage.buckets SET public = true WHERE id = 'avatars';
    CREATE POLICY "avatars_public_select" ON storage.objects
      FOR SELECT USING (bucket_id = 'avatars');
    INSERT INTO storage.objects (bucket_id, name) VALUES
      ('documents', 'support_eski_bekleyen.png'),
      ('documents', 'klasor/support_icinde.png'),
      ('documents', 'supportXbenzeri.png');
  `);
  await assert.rejects(
    database.exec(closePublicSql),
    /önce migrate-private-storage\.mjs --apply ve --delete-public/,
  );
  await database.exec('ROLLBACK');
  assert.equal(
    (
      await database.query(
        "SELECT public FROM storage.buckets WHERE id = 'avatars'",
      )
    ).rows[0].public,
    true,
    'Sıra kilidi takıldığında avatars.public değişmemeli',
  );
  assert.equal(
    (
      await database.query(
        "SELECT count(*)::integer AS total FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'avatars_public_select'",
      )
    ).rows[0].total,
    1,
    'Sıra kilidi takıldığında avatars_public_select politikası silinmemeli',
  );
  // Taşınmamış kök support_ nesnesi temizlenince (klasör içi ve kaçışsız _ benzeri adlar engellemeden) göç 2 geçer.
  await database.exec(
    "DELETE FROM storage.objects WHERE bucket_id = 'documents' AND name = 'support_eski_bekleyen.png'",
  );
  await database.exec(closePublicSql);
  assert.equal(
    (
      await database.query(
        "SELECT public FROM storage.buckets WHERE id = 'avatars'",
      )
    ).rows[0].public,
    false,
    'Taşınmamış support_ nesnesi yokken göç 2 avatars kovasını kapatmalı',
  );
  await database.exec(
    "DELETE FROM storage.objects WHERE bucket_id = 'documents' AND name IN ('klasor/support_icinde.png', 'supportXbenzeri.png')",
  );
  console.log(
    'PASS F0-A migrations fail loudly on missing policy, insufficient privilege, or unclosed public state',
  );
} finally {
  await database.close();
}

// Yanlış türde mevcut sütun: bütün taban onarımı transaction ile geri alınır.
const incompatible = new PGlite({ extensions: { uuid_ossp } });
try {
  await incompatible.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/fixtures/supabase_platform.sql'),
      'utf8',
    ),
  );
  await incompatible.exec(
    "CREATE TABLE public.documents (id text PRIMARY KEY); INSERT INTO public.documents VALUES ('preserve-me')",
  );
  await assert.rejects(
    incompatible.exec(
      await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20260401000000_restore_base_schema.sql',
        ),
        'utf8',
      ),
    ),
    /Tür uyuşmazlığı/,
  );
  await incompatible.exec('ROLLBACK');
  assert.equal(
    (
      await incompatible.query(
        "SELECT to_regclass('public.profiles') AS relation",
      )
    ).rows[0].relation,
    null,
  );
  assert.deepEqual(
    (await incompatible.query('SELECT * FROM public.documents')).rows,
    [{ id: 'preserve-me' }],
  );
  console.log(
    'PASS type mismatch fails atomically and preserves existing data',
  );
} finally {
  await incompatible.close();
}

// Canlıdaki eski PK/default/nullability korunurken eksik sütunlar tamamlanır.
const partial = new PGlite({ extensions: { uuid_ossp } });
try {
  await partial.exec(
    await readFile(
      resolve(projectRoot, 'supabase/tests/fixtures/supabase_platform.sql'),
      'utf8',
    ),
  );
  await partial.exec(`CREATE TABLE public.chat_users (
    tc_number text PRIMARY KEY,
    full_name text NOT NULL DEFAULT 'Mevcut varsayılan',
    display_name text NOT NULL
  );
  INSERT INTO public.chat_users VALUES ('fixture-legacy', 'Korunacak', 'Korunacak');`);
  const oldRows = (await partial.query('SELECT * FROM public.chat_users')).rows;
  const oldColumns = (
    await partial.query(`SELECT column_name, is_nullable, column_default
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_users'
    ORDER BY column_name`)
  ).rows;
  await partial.exec(
    await readFile(
      resolve(
        projectRoot,
        'supabase/migrations/20260401000000_restore_base_schema.sql',
      ),
      'utf8',
    ),
  );
  assert.deepEqual(
    (
      await partial.query(
        'SELECT tc_number, full_name, display_name FROM public.chat_users',
      )
    ).rows,
    oldRows,
  );
  assert.deepEqual(
    (
      await partial.query(`SELECT column_name, is_nullable, column_default
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'chat_users'
      AND column_name IN ('tc_number', 'full_name', 'display_name') ORDER BY column_name`)
    ).rows,
    oldColumns,
  );
  assert.deepEqual(
    (
      await partial.query(`SELECT a.attname FROM pg_index i
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
    WHERE i.indrelid = 'public.chat_users'::regclass AND i.indisprimary`)
    ).rows,
    [{ attname: 'tc_number' }],
  );
  assert.equal(
    (
      await partial.query(`SELECT count(*)::integer AS total FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'chat_users'`)
    ).rows[0].total,
    8,
  );
  // Yanlış bucket görünürlüğü sessizce değiştirilmez.
  await partial.exec(
    "UPDATE storage.buckets SET public = false WHERE id = 'documents'",
  );
  await assert.rejects(
    partial.exec(
      await readFile(
        resolve(
          projectRoot,
          'supabase/migrations/20260401000000_restore_base_schema.sql',
        ),
        'utf8',
      ),
    ),
    /Bucket public bayrağı/,
  );
  await partial.exec('ROLLBACK');
  assert.equal(
    (
      await partial.query(
        "SELECT public FROM storage.buckets WHERE id = 'documents'",
      )
    ).rows[0].public,
    false,
  );
  console.log(
    'PASS partial schema recovery preserves rows, PK, defaults and bucket visibility',
  );
} finally {
  await partial.close();
}
