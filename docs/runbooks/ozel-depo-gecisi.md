# Özel Depolama Geçişi Runbook'u

> [!CAUTION]
> **`supabase db push` KULLANMA!** Canlı veritabanında tarihçe veya şema uyuşmazlığı riskine karşı göç dosyalarını `supabase db push` ile toplu itme; her göç SQL'ini kontrollü biçimde tek tek uygula.

> [!IMPORTANT]
> Eşleme (`--manifest`) dosyası bildirim metinleri, dosya yolları ve kullanıcı kimlikleri gibi **kişisel veri içerir**. Dosyayı daima **repo dışında** (`chmod 600` ile) tut ve tüm adımlar ile kontroller tamamlandıktan sonra **kalıcı olarak sil**.

## Geçiş Sırası ve Adımlar

1. **Göç 1 — Özel kovalar ve politikalar**
   - `matematik-platform/supabase/migrations/20261213120000_private_storage_buckets.sql` dosyasını canlı DB'de çalıştır.
   - Bu göç `support-attachments` özel kovasını ve yeni RLS politikalarını ekler; `avatars_public_select` politikasını kaldırarak avatarların anonim listelenmesini hemen kapatır; mevcut public akışı bozmaz.
   - **Geri dönüş:** Eklenen fonksiyon/politika ve boş `support-attachments` kovası kaldırılabilir (kod henüz yayında değilse eski akış etkilenmez).

2. **Kod yayını**
   - Yeni uygulama kodunu canlıya al (destek eklerini imzalı URL ve `support-attachments` ile okur/yazar).
   - **Geri dönüş:** Dağıtım panelinden önceki çalışan sürüme geri dön.

3. **Betik kuru çalışma (`--dry-run`)**
   - `node matematik-platform/scripts/migrate-private-storage.mjs --dry-run`
   - Taşınacak dosya sayılarını, sahipsiz (`_unowned`) ve 5 MB üstü (`oversized`, çıkış kodu `2`) kayıtları raporlar; değişiklik yapmaz.
   - **Geri dönüş:** Salt okunurdur; geri alma gerekmez.

4. **Taşıma uygulama (`--apply --code-deployed --manifest`)**
   - `node matematik-platform/scripts/migrate-private-storage.mjs --apply --code-deployed --manifest /tmp/ozel-depo-esleme.json`
   - Eşleme dosyası **repo dışında** olmalıdır. Her bildirim satırını güncellemeden önce özgün değerini `pending` olarak yazar, güncelleme sonrası `done` yapar; yarıda kesilirse aynı komutla kaldığı yerden tamamlanır.
   - **Geri dönüş:** `--delete-public` çalıştırılmadıysa `node matematik-platform/scripts/migrate-private-storage.mjs --rollback --manifest /tmp/ozel-depo-esleme.json` komutu ile `pending` ve `done` bildirim satırları (dışarıdan değiştirilmemişse) özgün değerine döndürülür.

5. **Sitede kontrol**
   - Eski ve yeni destek mesajlarındaki görsel/ses eklerinin, profil avatarlarının ve ödev çizimlerinin yetkili kullanıcılarca sorunsuz açıldığını; yetkisiz/anonim erişimin engellendiğini doğrula.
   - **Geri dönüş:** Sorun görülürse `--delete-public` aşamasına geçme; 4. adımdaki `--rollback` komutunu çalıştır ve gerekirse önceki kod sürümüne dön.

6. **Eski public kopyaları silme (`--delete-public --manifest`)**
   - `node matematik-platform/scripts/migrate-private-storage.mjs --delete-public --manifest /tmp/ozel-depo-esleme.json`
   - Özel kovada boyutu doğrulanan ve hiçbir bildirimde eski referansı kalmayan `documents/support_*` nesnelerini siler (`5 MB` üstü dosyalara dokunmaz).
   - **Geri dönüş:** Bu adımdan sonra public kopyalar silindiği için `--rollback` betik tarafından reddedilir; geri dönüş yalnızca depolama yedeğinden geri yükleme ile mümkündür.

7. **Göç 2 — Eski public erişimi kapatma**
   - `matematik-platform/supabase/migrations/20261213130000_close_public_storage.sql` dosyasını canlı DB'de çalıştır.
   - Başındaki sıra kilidi, `documents` kovasında kök `support_*` nesnesi kaldıysa işlemi reddeder. `avatars` kovasını `public = false` yapar ve eski `avatars_public_select` ile `documents_support_upload` politikalarını kaldırır.
   - **Geri dönüş:** Acil durumda `avatars` için `public = true` ve kapatılan iki politika yeniden oluşturulabilir; veri bütünlüğü için yalnızca kod/veri durumu ile uyumluysa uygulanmalıdır.

## Kapanış Temizliği

- Göç 2 başarıyla tamamlanıp site tekrar doğrulandıktan sonra `--manifest` dosyasını güvenli biçimde sil (`rm -f /tmp/ozel-depo-esleme.json`).
