#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("C", "B", "A", "D", "B", "D", "A", "C", "B", "C", "A", "D")

#let test_meta = (
  sinif: "6",
  tema: "1",
  test: "1",
  konu: "SAYILAR VE NİCELİKLER • İSTATİSTİK",
  alt_konu: "Uzunluk Ölçme ve Kesikli Veri Dağılımları • MAT.6.1.8 & MAT.6.5.1",
)

#let sorular_uretim(is_ogretmen) = (
  // S1 — MAT.6.1.8 (Kavrama)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Standart uzunluk ölçme birimleri her basamakta 10 ile çarpılıp bölünerek birbirine dönüştürülür.],
    kok: [Buna göre aşağıdaki dönüşüm eşitliklerinden hangisi #strong[yanlıştır?]],
    secenekler: (
      ("A", [0,48 km = 480 m]),
      ("B", [3,5 dam = 350 dm]),
      ("C", [620 mm = 6,2 cm]),
      ("D", [1,25 hm = 125 m]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. Her basamak aşağı inerken 10 ile çarpılır, yukarı çıkarken 10'a bölünür. \
      2\. A: 0,48 × 1000 = 480 m (Doğru). B: 3,5 × 100 = 350 dm (Doğru). \
      3\. C: mm'den cm'ye 1 basamak yukarı çıkılır: 620 ÷ 10 = 62 cm (6,2 cm değil). D: 1,25 × 100 = 125 m (Doğru).
    ],
    islem_alani: 40pt,
    is_ogretmen: is_ogretmen,
  ),

  // S2 — MAT.6.1.8 (Kavrama)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir terzi elindeki 3,4 m bordo, 265 cm lacivert ve 950 mm beyaz şeridi hiç boşluk bırakmadan uç uca ekliyor.],
    kok: [Oluşan yeni şeridin toplam uzunluğu kaç santimetredir?],
    secenekler: (
      ("A", [605 cm]),
      ("B", [700 cm]),
      ("C", [795 cm]),
      ("D", [860 cm]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Tüm uzunlukları cm birimine çevirelim: \
      2\. 3,4 m = 3,4 × 100 = 340 cm, 950 mm = 950 ÷ 10 = 95 cm. \
      3\. Toplam uzunluk: 340 + 265 + 95 = 700 cm.
    ],
    islem_alani: 42pt,
    is_ogretmen: is_ogretmen,
  ),

  // S3 — MAT.6.1.8 (Uygulama, SVG)
  test_soru(
    3,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Sıfır ucu kırılmış milimetrik bir cetvel üzerinde metal bir anahtarın başlangıç ve bitiş hizaları aşağıdaki gibi ölçülmüştür.],
    gorsel: image("g6_s3_cetvel.svg", height: 21mm),
    kok: [Buna göre bu metal anahtarın gerçek uzunluğu kaç milimetredir?],
    secenekler: (
      ("A", [93]),
      ("B", [103]),
      ("C", [117]),
      ("D", [141]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Anahtar 2,4 cm çizgisinden başlayıp 11,7 cm çizgisinde bitmiştir. \
      2\. Gerçek uzunluk: 11,7 − 2,4 = 9,3 cm. \
      3\. Milimetreye dönüşüm: 9,3 × 10 = 93 mm.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  // S4 — MAT.6.5.1 (Kavrama)
  test_soru(
    4,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [İstatistiksel araştırmalarda sayma yoluyla elde edilen tam sayılı veriler #strong[nicel (kesikli) veri] olarak adlandırılır.],
    kok: [Buna göre aşağıdaki araştırma sorularından hangisiyle elde edilen veri #strong[nicel (kesikli) veridir?]],
    secenekler: (
      ("A", [Sınıfımızdaki öğrencilerin göz renkleri nelerdir?]),
      ("B", [Öğrencilerin boy uzunlukları kaç santimetredir?]),
      ("C", [Öğrencilerin en sevdiği spor dalı hangisidir?]),
      ("D", [Öğrencilerin evlerindeki okuma kitabı sayısı kaçtır?]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. A ve C seçenekleri nitelik belirttiği için kategorik veridir. \
      2\. B seçeneği ölçüm sonucu virgüllü değerler alabildiğinden sürekli nicel veridir. \
      3\. D seçeneğindeki okuma kitabı sayısı sayma ile bulunan tam sayılar olduğundan nicel (kesikli) veridir.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S5 — MAT.6.5.1 (Uygulama, SVG)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir satranç turnuvasında 10 oyuncunun kazandığı maç sayıları aşağıdaki nokta grafiğinde verilmiştir.],
    gorsel: image("g6_s5_nokta_grafigi.svg", height: 22mm),
    kok: [Bu veri grubunun #strong[aritmetik ortalaması ile açıklığının toplamı] kaçtır?],
    secenekler: (
      ("A", [8]),
      ("B", [9]),
      ("C", [10]),
      ("D", [11]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Veriler: 1, 2, 3, 4, 4, 4, 5, 5, 6, 6. Toplam maç: 1 + 2 + 3 + 12 + 10 + 12 = 40. \
      2\. Aritmetik ortalama: 40 ÷ 10 = 4. \
      3\. Açıklık: 6 − 1 = 5. Toplam: 4 + 5 = 9.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  // S6 — MAT.6.1.8 (Uygulama)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Her adımının uzunluğu 80 cm olan bir yürüyüşçü, 2,8 km uzunluğundaki sahil parkurunun tamamını sabit adımlarla yürüyor.],
    kok: [Buna göre yürüyüşçü parkur boyunca toplam kaç adım atmıştır?],
    secenekler: (
      ("A", [2400]),
      ("B", [2800]),
      ("C", [3200]),
      ("D", [3500]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Parkur uzunluğunu santimetreye çevirelim: 2,8 km = 2800 m. \
      2\. 2800 m = 2800 × 100 = 280.000 cm. \
      3\. Adım sayısı: 280.000 ÷ 80 = 3500 adım.
    ],
    islem_alani: 42pt,
    is_ogretmen: is_ogretmen,
  ),

  // S7 — MAT.6.1.8 (Problem, SVG)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Uzunluğu 3,235 m olan ahşap bir çıta, her kesim işleminde testere ağzı nedeniyle 5 mm talaş kaybı oluşacak biçimde 7 kez kesilerek eş parçalara ayrılıyor.],
    gorsel: image("g6_s7_marangoz_cita.svg", height: 19.5mm),
    kok: [Elde edilen eş parçalardan birinin uzunluğu kaç santimetredir?],
    secenekler: (
      ("A", [40]),
      ("B", [42]),
      ("C", [45]),
      ("D", [48]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Çıta uzunluğu: 3,235 m = 3235 mm. 7 kesim sonunda 8 eş parça oluşur. \
      2\. Toplam talaş kaybı: 7 × 5 = 35 mm. Kalan net uzunluk: 3235 − 35 = 3200 mm. \
      3\. Bir parça: 3200 ÷ 8 = 400 mm = 40 cm.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S8 — MAT.6.1.8 (Muhakeme)
  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Gerçek yüksekliği 54 m olan tarihi bir saat kulesinin #kesir([1], [300]) ölçekli sergi maketi yapılıyor. Maketin tabanına ayrıca 45 mm yüksekliğinde mermer bir kaide ekleniyor.],
    kok: [Buna göre kaideli maketin toplam yüksekliği kaç santimetredir?],
    secenekler: (
      ("A", [13,5]),
      ("B", [18,45]),
      ("C", [22,5]),
      ("D", [63]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Kule yüksekliği: 54 m = 5400 cm. #v(3pt) \
      2\. Maket boyu: 5400 × #kesir([1], [300]) = 18 cm. Kaide: 45 mm = 4,5 cm. \
      3\. Toplam yükseklik: 18 + 4,5 = 22,5 cm.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen,
  ),

  // S9 — MAT.6.5.1 (Problem, SVG)
  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Grafikte dört kulübün kız ve erkek öğrenci sayıları verilmiştir. Bir kulübün açılması için en az 18 kayıt gerekirken açılmayan kulüpler birleştirilecektir.],
    gorsel: image("g6_s9_sutun_kulup.svg", height: 22mm),
    kok: [Verilere göre aşağıdaki değerlendirmelerden hangisi #strong[yanlıştır?]],
    secenekler: (
      ("A", [Yalnızca Robotik ve Astronomi kulüpleri tek başına açılır.]),
      ("B", [Dört kulüpteki toplam kız sayısı erkek sayısından fazladır.]),
      ("C", [Ekoloji kulübünün açılması için en az 2 kayıt daha gerekir.]),
      ("D", [Açılmayan kulüpler birleştiğinde 30 kişilik kulüp oluşur.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Toplamlar: Robotik 24, Ekoloji 16, Astronomi 23, Tiyatro 14 (A ve C doğru; D: 16 + 14 = 30 doğru). \
      2\. Toplam kız: 10 + 9 + 11 + 8 = 38; toplam erkek: 14 + 7 + 12 + 6 = 39. \
      3\. Kız sayısı (38), erkek sayısından (39) fazla değildir; B yanlıştır.
    ],
    islem_alani: 14pt,
    is_ogretmen: is_ogretmen,
  ),

  // S10 — MAT.6.5.1 (Muhakeme)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir basketbolcunun ilk 6 antrenmanda attığı isabetli üçlük sayıları 6, 18, 9, 10, 7 ve 10'dur. Bu sporcu 7. antrenmanı tamamladığında veri grubunun #strong[açıklığı değişmezken aritmetik ortalaması 1 artmıştır].],
    kok: [Buna göre basketbolcu 7. antrenmanda kaç isabetli üçlük atmıştır?],
    secenekler: (
      ("A", [11]),
      ("B", [12]),
      ("C", [17]),
      ("D", [18]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. İlk 6 antrenman toplamı: 6 + 18 + 9 + 10 + 7 + 10 = 60, ortalama: 60 ÷ 6 = 10, açıklık: 18 − 6 = 12. \
      2\. Yeni ortalama: 10 + 1 = 11. Yeni toplam: 7 × 11 = 77. \
      3\. 7. antrenman: 77 − 60 = 17 (6 < 17 < 18 olduğundan açıklık 12 olarak değişmez).
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen,
  ),

  // S11 — MAT.6.1.8 (Analiz, SVG)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Dikdörtgen biçimindeki hobi bahçesinin çevresine, 25 dm genişliğindeki giriş kapısı hariç 4 sıra tel çekilecektir.],
    gorsel: image("g6_s11_bahce_cit.svg", height: 21mm),
    kok: [Kullanılacak telin metresi 30 TL olduğuna göre ödenecek toplam tutar kaç TL'dir?],
    secenekler: (
      ("A", [9780]),
      ("B", [9930]),
      ("C", [10.005]),
      ("D", [10.080]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      1\. Kenarlar: 0,18 hm = 18 m, 2400 cm = 24 m. Bahçe çevresi: 2 × (18 + 24) = 84 m. \
      2\. Kapı: 25 dm = 2,5 m. 1 sıra tel: 84 − 2,5 = 81,5 m. 4 sıra tel: 4 × 81,5 = 326 m. \
      3\. Toplam tutar: 326 × 30 = 9780 TL.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S12 — MAT.6.5.1 (Analiz)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Okçuluk seçmelerinde Arda ve Defne'nin 5'er atış puanları tabloda verilmiştir. Kural gereği ortalamalar eşitse #strong[açıklığı daha küçük (daha istikrarlı)] olan sporcu seçilecektir.],
    gorsel: [
      #set text(size: 7.4pt, font: font_metin, weight: 700)
      #table(
        columns: (auto, 1fr, 1fr, 1fr, 1fr, 1fr),
        inset: (x: 4pt, y: 2.8pt),
        align: center + horizon,
        stroke: 0.6pt + rgb("#CBD5E1"),
        fill: (col, row) => if row == 0 { rgb("#EEF2FF") } else { white },
        [*Sporcu*], [*1.*], [*2.*], [*3.*], [*4.*], [*5.*],
        [Arda], [14], [17], [15], [18], [16],
        [Defne], [8], [20], [12], [22], [18],
      )
    ],
    kok: [Seçilecek sporcu ve gerekçesi aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [Defne; en yüksek tekil atış (22) onundur.]),
      ("B", [Arda; puan ortalaması Defne'ninkinden büyüktür.]),
      ("C", [Defne; puan açıklığı (14) daha büyüktür.]),
      ("D", [Arda; ortalamalar eşit (16) ve açıklığı (4) daha küçüktür.]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. Arda toplam: 14 + 17 + 15 + 18 + 16 = 80 (Ort = 16). Açıklık: 18 − 14 = 4. \
      2\. Defne toplam: 8 + 20 + 12 + 22 + 18 = 80 (Ort = 16). Açıklık: 22 − 8 = 14. \
      3\. Ortalamalar eşit olup açıklığı küçük olan Arda daha istikrarlı olduğundan seçilir.
    ],
    islem_alani: 12pt,
    is_ogretmen: is_ogretmen,
  ),
)
