# Uğur Hoca Matematik Platformu

[English](README.en.md) | Türkçe

Uğur Hoca Matematik Platformu; öğrencilerin matematiği severek öğrendiği, canlı derslerle pekiştirdiği, eksiklerini kolayca tamamladığı ve hedeflerine adım adım ilerlediği tamamen ücretsiz, modern bir eğitim alanıdır.

Sade ve ferah tasarımıyla öğrencinin dikkatini dağıtmadan yalnızca öğrenmeye ve gelişime odaklanmasını sağlar.

![Uğur Hoca ana sayfa görünümü](docs/screenshots/homepage-desktop.jpg)

---

## Platformda Neler Var?

- 🎓 **Canlı Dersler:** Öğretmenle doğrudan etkileşim kurulan canlı dersler, anlık soru masası, dijital karalama tahtası ve kaçırılan dersler için ders kayıt arşivi.
- 🗓️ **2026–2027 Müfredatı & Haftalık Plan:** 5–8. sınıf güncel MEB Maarif yıllık planıyla uyumlu konu akışı, kişiselleştirilmiş haftalık çalışma planı, çıkış bileti ve Pomodoro odak zamanlayıcı.
- ⏱️ **Deneme Salonu & Tempo Koçu:** LGS ve YKS hazırlığında soruları ideal sürede çözmeyi öğreten canlı tempo göstergesi, turlama taktiği ve sınav sonu süre analizi.
- 🧮 **Ücretsiz Matematik Araçları:** Herkese açık LGS ve YKS puan hesaplama, EBOB-EKOK hesaplayıcı ve Pisagor hesaplayıcı araçları.
- 💡 **Kademeli İpucu Desteği:** Test çözerken cevabı doğrudan vermek yerine öğrenciyi adım adım düşünmeye yönlendiren pedagojik ipucu merdiveni.
- 🗂️ **Aralıklı Tekrar & Formül Kartları:** Formülleri unutulmaz kılan akıllı tekrar kartları sistemiyle kalıcı matematik hafızası.
- 📊 **Aylık Gelişim Karnesi & Başarı Belgesi:** Öğrencinin çalışma süresini ve konu hakimiyetini gösteren aylık raporlar ile başarıyı taçlandıran yazdırılabilir başarı sertifikası.
- 🎮 **27 Eğitici Matematik Oyunu:** Zihinden işlem, koordinat bulma, kesirler, denklemler ve çarpanları eğlenerek pekiştiren özgün matematik oyunları ve rumuzlu liderlik tablosu.
- 📝 **Ödev Takibi & Çalışma Kağıtları:** Öğretmenin verdiği ödevleri tek ekrandan takip etme, sisteme yükleme ve tek tıkla yazdırılabilir A4 çalışma kağıtları.
- 💬 **Gelişmiş Sohbet Balonu & 1-e-1 Eğitmen İletişimi:** Gerçek zamanlı "yazıyor..." göstergesi, iletildi/okundu (✓✓) teyidi, formül ve soru alıntılama (reply/quote), soru fotoğrafı yükleme (JPG, PNG, WebP), sohbet içi arama ve tek tıkla öğrenci hızlı soru şablonları.
- 📱 **PWA & Tüm Cihazlarda Hızlı Deneyim:** Bilgisayar, tablet ve akıllı telefonlarda kusursuz kullanım; çevrimdışı destek, akıllı Service Worker önbellekleme ve tek tıkla ana ekrana ekleme kolaylığı.

---

## Teknoloji Yığını

- **Frontend & Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Veritabanı & Kimlik Doğrulama:** Supabase (PostgreSQL + Row Level Security), Upstash Redis (hız sınırlama)
- **Canlı Ders & Matematik Gösterimi:** LiveKit, KaTeX, Recharts
- **Test & Kalite Kapıları:** Vitest 5, PGlite (yerel RLS veritabanı testleri), Playwright (E2E & WCAG kontrast kapısı), Lighthouse CI, Gitleaks

---

## Kurulum ve Geliştirme

Uygulama kaynak kodu `matematik-platform/` dizini altındadır.

```bash
# Bağımlılıkları yükle
npm --prefix matematik-platform install

# Geliştirme sunucusunu başlat
npm --prefix matematik-platform run dev

# Tip kontrolü, lint, birim testleri, veritabanı RLS testleri ve üretim derlemesi
npm --prefix matematik-platform run typecheck
npm --prefix matematik-platform run lint
npm --prefix matematik-platform run test:fast
npm --prefix matematik-platform run test:db
npm --prefix matematik-platform run build

# Playwright kontrast kapısı ve E2E testleri
npm --prefix matematik-platform run test:contrast
npm --prefix matematik-platform run test:e2e
```

---

## Öğrenci Gizliliği ve Güvenliği

Platformda öğrenci gizliliği en üst düzeyde korunur:
- Platform öğrencilerin faydalanması için tamamen ücretsizdir.
- Öğrencinin çözdüğü testler, çalışma süreleri, haftalık planı ve ödevleri veritabanı seviyesinde (RLS) yalnızca kendisine özeldir.
- Oyunlarda ve liderlik listelerinde gerçek isim yerine öğrencinin seçtiği rumuz kullanılır.
- Hiçbir öğrenci bir başkasının sonuçlarını, profilini veya mesajlarını göremez.

---

## İletişim

- **Web Sitesi:** [www.ugurhoca.com](https://www.ugurhoca.com)
