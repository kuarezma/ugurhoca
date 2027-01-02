# 3B Geometri Motoru (SSOT) — Geliştirici ve Ders Materyali Referansı

Bu belge, `ugurhoca.com` platformunda, 3B uzamsal oyunlarda ve internetsiz akıllı tahta çıktılarında kullanılan **tek kaynaklı (SSOT) 3B Geometri Motoru**nun mimarisini, MEB 5–8. sınıf kazanım setlerini, QR baskı köprüsünü ve sesli anlatım desteğini tanımlar.

## 1. Mimari Özet

Çekirdek motor **React bağımlılığı sıfır** olan saf ESM modüllerinden oluşur (`three`, `polygon-clipping`, `qrcode`, MIT lisanslı):

```text
matematik-platform/
├── src/features/tools/geometry-3d/
│   ├── engine/                     # Saf ESM 3B geometri ve soru motoru (SSOT)
│   │   ├── geo.js                  # 24 küp döndürmesi, 11 küp açınımı, dörtyüzlü, izdüşüm, kesit
│   │   ├── solids.js               # 6 dolu cisim + 4 boşluklu cisim kesit kuralları
│   │   ├── meb-solids.js           # Faz 2: Prizma/piramit açınımı, silindir/koni ve boyalı birim küp
│   │   ├── gen.js                  # 13 soru tipi deterministik üretici (tek doğru cevap garantili)
│   │   ├── bank.js                 # pack ve grey için ön-doğrulanmış hızlı seed bankası
│   │   ├── meb-packs.js            # 4 MEB kademe seti + Karma 13 + pickPaper()
│   │   ├── content.js              # Kâğıt-kalem çözüm taktikleri ve sık yapılan hatalar
│   │   ├── draw.js                 # 2B Canvas çizimleri ve Türkçe kelime-sarma
│   │   ├── stage.js                # Three.js masa/mat/ışık sahnesi + dispose() + context recovery
│   │   ├── models.js               # 3B kalkan cisimler, katlanan prizma/silindir/koni/küp + boyalı patlatma
│   │   ├── paper.js                # A4 test kâğıdı + kırmızı kalem animasyon katmanı + dispose()
│   │   ├── acts.js                 # Adım adım 3B anlatım ve Kendin Dene etkileşimleri
│   │   ├── sheet.js                # Hızlı Özet Kartı, A4 baskı görünümü ve QR cevap anahtarı
│   │   ├── sound.js                # Web Audio sentezleyici + closeAudio()
│   │   ├── speech.js               # Faz 2: Yerel Türkçe sesli anlatım (Web Speech API tr-TR)
│   │   ├── qr.js                   # Faz 2: Sıfır ağ istekli yerel QR üretici (qrcode -> canvas)
│   │   ├── LICENSE-MIT.txt         # Upstream MIT lisans ve telif bildirimi
│   │   └── index.js                # Tek dışa aktarım noktası (SSOT API)
│   ├── standalone/                 # Web ve offline ortak Vanilla DOM kabuğu
│   │   ├── mountGeometryLab.js     # mountGeometryLab(container, opts) -> { dispose, selectPack, ... }
│   │   ├── mountGeometryLab.d.ts   # TypeScript arayüz bildirimi
│   │   ├── styles.css              # .g3d-root içine yalıtılmış stiller
│   │   └── offline-entry.js        # Tek-dosya internetsiz HTML giriş noktası
│   ├── Geometry3DLabClient.tsx     # İnce React sarmalayıcısı (mount/unmount + Tam Ekran)
│   ├── Geometry3DLabLoader.tsx     # next/dynamic(..., { ssr: false }) tembel yükleyici
│   └── geometry-3d.test.ts         # 13 tip determinizm, QR, sızıntı/CJK/tema Vitest kapısı
├── src/features/games/components/games/
│   └── Spatial3DRush.tsx           # Faz 3: SSOT motoru kullanan "3B Uzamsal Hız Yarışı" oyunu
├── src/app/araclar/3b-geometri-laboratuvari/
│   └── page.tsx                    # SEO metadata + JSON-LD + Loader
└── scripts/
    └── build-geometry-offline.mjs  # Tek-dosya internetsiz akıllı tahta HTML üreticisi
```

### Temel Tasarım İlkeleri
- **Ana bundle'a sıfır yük:** `three` ve `polygon-clipping` yalnız lazy-loaded laboratuvar chunk'larına girer.
- **Sıfır dış ağ / sıfır telemetri:** Çevrimdışı HTML, QR kod üretimi ve Türkçe sesli anlatım tarayıcı içinde yerel çalışır; hiçbir harici API veya CDN çağrılmaz.
- **Gizlilik ve künye kilidi:** Varsayılan künye `Uğur YAŞAYAN • Matematik Öğretmeni`dir; okul müdürü, özel ders veya ticari ifadeler girişte filtrelenir ve Vitest kapısıyla denetlenir.

---

## 2. MEB 5–8. Sınıf Kademe Setleri (13 Soru Tipi)

| Kademe ID | Başlık | İçerdiği Soru Tipleri |
|---|---|---|
| `sinif5` *(varsayılan)* | 5. Sınıf · Küp & Prizma Açınımları | `fold` (4), `patch` (3), `prism` (3) |
| `sinif7` | 7. Sınıf · Görünümler & Boyalı Küpler | `view` (4), `top` (3), `paint` (3) |
| `sinif8` | 8. Sınıf & LGS · Geometrik Cisimler | `round` (3), `prism` (2), `paint` (2), `turn` (1), `pack` (1), `tet` (1) |
| `ileri` | İleri Seviye · Düzlem Kesitleri ve Uzamsal Analiz | `sect` (4), `hol` (4), `grey` (2) |
| `karma` | Karma 3B Geometri · Tüm 13 Kazanım | 13 tipin her birinden 1 adet |

URL parametreleri ile doğrudan açılış:
- `/araclar/3b-geometri-laboratuvari?pack=sinif7` — 7. Sınıf setiyle açar.
- `/araclar/3b-geometri-laboratuvari?pack=sinif8&q=1` — 8. Sınıf setinin 1. (silindir/koni) sorusunu doğrudan açar.
- `/araclar/3b-geometri-laboratuvari#p=<kod>` — Baskı QR kodunun işaret ettiği özel test kâğıdını açar.

---

## 3. Yerel QR Köprüsü & Türkçe Sesli Anlatım (Faz 2)

- **QR Köprüsü (`engine/qr.js`):** "Test Oluştur" penceresinde, yazdırılan A4 sınav üst bilgisinde ve öğretmen cevap anahtarındaki her sorunun yanında `https://ugurhoca.com/araclar/3b-geometri-laboratuvari#p=...` adresine giden yerel QR kodları çizilir (`qrcode` kütüphanesiyle doğrudan `<canvas>` üzerine, harici servis olmadan).
- **Sesli Anlatım (`engine/speech.js`):** Akıllı tahta üst çubuğundaki "Sesli Anlatım" düğmesi açıldığında soru metni ve 3B adım açıklamaları tarayıcının yerel `speechSynthesis` (`tr-TR`) motoruyla seslendirilir.

---

## 4. İnternetsiz Akıllı Tahta Tek-Dosya HTML Üretimi

```bash
cd matematik-platform

# Tüm 5 kademe setini tek seferde üret (out/3b-geometri-tahta/)
npm run build:geometry-offline

# Tek bir kademe seti veya özel başlıkla üret
node scripts/build-geometry-offline.mjs \
  --pack sinif8 \
  --seed 805 \
  --title "8. Sınıf · Silindir, Koni ve Prizma Çalışması" \
  --out out/3b-geometri-tahta
```

Üretilen `.html` dosyaları (~980 KB) tamamen bağımsızdır; USB bellekle akıllı tahtaya kopyalanıp internetsiz çalıştırılabilir.

---

## 5. SSOT Motorun Oyunlarda ve Haftalık Planlarda Kullanımı (Faz 3)

- **Oyun (`Spatial3DRush.tsx`):** `/oyunlar/3b-uzamsal-hiz` (ID: 28) doğrudan `engine/gen.js` ve `engine/draw.js` kullanarak 90 saniyelik hız yarışı üretir; `GamesLeaderboard` ile tam uyumludur.
- **Öğretmen Haftalık Planı (`AdminWeeklyPlanResourcePicker.tsx`):** "3B & Laboratuvarlar" sekmesinden 5 MEB 3B seti, 4 etkileşimli matematik laboratuvarı ve 3B Uzamsal Hız oyunu tek tıkla öğrenci haftalık planına atanabilir.
