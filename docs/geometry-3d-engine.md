# 3B Geometri Motoru (SSOT) — Geliştirici ve Ders Materyali Referansı

Bu belge, `ugurhoca.com` platformunda ve internetsiz akıllı tahta çıktılarında kullanılan **tek kaynaklı (SSOT) 3B Geometri Motoru**nun mimarisini, kullanımını ve gelecekteki 3B etkinlik / oyun / soru geliştirme akışlarını tanımlar.

## 1. Mimari Özet

Çekirdek motor **React bağımlılığı sıfır** olan saf ESM modüllerinden oluşur (`three` + `polygon-clipping`, MIT lisanslı):

```text
matematik-platform/
├── src/features/tools/geometry-3d/
│   ├── engine/                     # Saf ESM 3B geometri ve soru motoru (SSOT)
│   │   ├── geo.js                  # 24 küp döndürmesi, 11 küp açınımı, dörtyüzlü, izdüşüm, kesit
│   │   ├── solids.js               # 6 dolu cisim + 4 boşluklu cisim kesit kuralları
│   │   ├── gen.js                  # 10 soru tipi deterministik üretici (tek doğru cevap garantili)
│   │   ├── bank.js                 # pack ve grey için ön-doğrulanmış hızlı seed bankası
│   │   ├── meb-packs.js            # 4 MEB kademe seti + Karma 10 + pickPaper()
│   │   ├── content.js              # Kâğıt-kalem çözüm taktikleri ve sık yapılan hatalar
│   │   ├── draw.js                 # 2B Canvas çizimleri ve Türkçe kelime-sarma
│   │   ├── stage.js                # Three.js masa/mat/ışık sahnesi + dispose() + context recovery
│   │   ├── models.js               # 3B kalkan cisimler, katlanan açınımlar, kesilen katılar + disposeAtlas()
│   │   ├── paper.js                # A4 test kâğıdı + kırmızı kalem animasyon katmanı + dispose()
│   │   ├── acts.js                 # Adım adım 3B anlatım ve Kendin Dene etkileşimleri
│   │   ├── sheet.js                # Hızlı Özet Kartı ve soru içi yardımcılar
│   │   ├── sound.js                # Web Audio sentezleyici + closeAudio()
│   │   ├── LICENSE-MIT.txt         # Upstream MIT lisans ve telif bildirimi
│   │   └── index.js                # Tek dışa aktarım noktası (SSOT API)
│   ├── standalone/                 # Web ve offline ortak Vanilla DOM kabuğu
│   │   ├── mountGeometryLab.js     # mountGeometryLab(container, opts) -> { dispose, selectPack, ... }
│   │   ├── mountGeometryLab.d.ts   # TypeScript arayüz bildirimi
│   │   ├── styles.css              # .g3d-root içine yalıtılmış stiller
│   │   └── offline-entry.js        # Tek-dosya internetsiz HTML giriş noktası
│   ├── Geometry3DLabClient.tsx     # İnce React sarmalayıcısı (mount/unmount + Tam Ekran)
│   ├── Geometry3DLabLoader.tsx     # next/dynamic(..., { ssr: false }) tembel yükleyici
│   └── geometry-3d.test.ts         # Determinizm, tek doğru şık, sızıntı/CJK/tema Vitest kapısı
├── src/app/araclar/3b-geometri-laboratuvari/
│   └── page.tsx                    # SEO metadata + JSON-LD + Loader
└── scripts/
    └── build-geometry-offline.mjs  # Tek-dosya internetsiz akıllı tahta HTML üreticisi
```

### Temel Tasarım İlkeleri
- **Ana bundle'a sıfır yük:** `three` ve `polygon-clipping` yalnız `/araclar/3b-geometri-laboratuvari` rotasındaki `next/dynamic(..., { ssr: false })` chunk'ına girer.
- **Sıfır dış ağ / sıfır telemetri:** Çevrimdışı HTML ve web aracı hiçbir dış domain'e istek atmaz; tüm görseller, sesler ve 3B modeller tarayıcıda üretilir.
- **Gizlilik ve künye kilidi:** Varsayılan künye `Uğur YAŞAYAN • Matematik Öğretmeni`dir; okul müdürü, özel ders veya ticari ifadeler girişte filtrelenir ve Vitest kapısıyla denetlenir.

---

## 2. MEB 5–8. Sınıf Kademe Setleri (Faz 1)

| Kademe ID | Başlık | İçerdiği Soru Tipleri (10 Soru) |
|---|---|---|
| `sinif5` *(varsayılan)* | 5. Sınıf · Küp Açınımları ve Yüzey Eşleme | `fold` (6), `patch` (4) |
| `sinif7` | 7. Sınıf · Cisimlerin Görünümleri | `view` (6), `top` (4) |
| `sinif8` | 8. Sınıf & LGS · Uzamsal Akıl Yürütme | `turn` (3), `pack` (3), `grey` (2), `tet` (2) |
| `ileri` | İleri Seviye · Düzlem Kesitleri ve Boşluk Analizi | `sect` (5), `hol` (5) |
| `karma` | Karma 3B Geometri · Tüm Kazanımlar | 10 tipin her birinden 1 adet |

URL parametreleri ile doğrudan açılış:
- `/araclar/3b-geometri-laboratuvari?pack=sinif7` — 7. Sınıf setiyle açar.
- `/araclar/3b-geometri-laboratuvari?pack=sinif8&q=3` — 8. Sınıf setinin 3. sorusunu doğrudan açar.

---

## 3. İnternetsiz Akıllı Tahta Tek-Dosya HTML Üretimi

Sınıfta internet olmadan çift tıklamayla açılan (~925 KB) tek-dosya HTML ve Markdown cevap anahtarı üretmek için:

```bash
cd matematik-platform

# Tüm 5 kademe setini tek seferde üret (out/3b-geometri-tahta/)
npm run build:geometry-offline

# Yalnız belirli bir sınıf seti, özel seed veya özel çıktı diziniyle üret
node scripts/build-geometry-offline.mjs \
  --pack sinif7 \
  --seed 705 \
  --title "7. Sınıf · Cisimlerin Görünümleri Çalışması" \
  --out out/3b-geometri-tahta
```

Üretilen `.html` dosyası tamamen bağımsızdır (React runtime, harici CDN veya font indirimi içermez); USB bellekle akıllı tahtaya kopyalanıp herhangi bir tarayıcıda çift tıklanarak çalıştırılabilir.

---

## 4. Yeni 3B Oyun veya Etkinliklerde Motorun Yeniden Kullanımı

Gelecekte platforma yeni bir 3B oyun (ör. "Küp Açınımı Hız Yarışı") veya etkileşimli konu anlatımı eklerken geometri hesabını sıfırdan yazmak yerine doğrudan `engine/` modülünü kullanın:

```js
import { geo, make, makePackList, models } from '@/features/tools/geometry-3d/engine';

// 1. Deterministik ve tek doğru cevaplı soru üretme
const soru = make('fold', 42); // soru.net, soru.opts, soru.ans, soru.steps, soru.why

// 2. Küp açınımı ve karşılıklı yüz hesabı
const karsilikliYuzler = geo.opposite(geo.NETS[0]); // [[0,5], [1,3], [2,4]]

// 3. Birim küp yapısının önden/üstten/soldan dik izdüşümü
const ondenGorunum = geo.project(soru.c, 0);
const gorunumCizgileri = geo.vlines(ondenGorunum);
```

### Bellek Temizliği Sözleşmesi
Herhangi bir React bileşeni `Stage` veya `mountGeometryLab` kullandığında `useEffect` temizliğinde mutlaka:
- `handle.dispose()` çağırarak `requestAnimationFrame`, `AbortController` dinleyicileri, `Stage` (renderTarget + shadow map + environment + renderer), `Paper`, `models.disposeAtlas()` ve `sound.closeAudio()` kaynaklarını serbest bırakmalıdır.

---

## 5. Faz 2 Yol Haritası (Planlanan Genişletme)
- `engine/solids.js` ve `engine/models.js` üzerine MEB 8. sınıf geometrik cisimler kazanımları için **dikdörtgenler prizması, kare piramit, dik dairesel silindir ve koni açınımı** katlama modüllerinin eklenmesi.
- Yaprak test (Typst/PDF) üretim hattında `draw.js` 2B vektör çizim mantığından doğrudan yararlanılması.
