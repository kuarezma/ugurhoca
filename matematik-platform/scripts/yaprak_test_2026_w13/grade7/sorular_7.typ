#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("C", "B", "D", "A", "C", "B", "D", "A", "B", "C", "D", "A")

#let tablo_stili = (
  stroke: 0.6pt + rgb("#CBD5E1"),
  fill: (_, row) => if row == 0 { rgb("#EEF2FF") } else if calc.odd(row) { white } else { rgb("#F8FAFC") },
  inset: (x: 6pt, y: 2.4pt),
  align: center + horizon,
)

#let sorular_listesi(is_ogretmen: false) = (
  // SORU 1 — Kavrama (C)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "Veri Türünü Belirleme",
    metin: [Bir araştırmacı, aşağıdaki konulardan birini seçerek veri toplamak istemektedir.],
    kok: [Buna göre hangi araştırma konusunda toplanacak veriler *nicel (sürekli)* veri türüne örnektir?],
    secenekler: (
      ("A", [Okul kütüphanesinde öğrencilerin en çok okuduğu kitap türleri]),
      ("B", [Bir sinema salonundaki sıralarda bulunan koltuk sayıları]),
      ("C", [Atletizm takımındaki sporcuların 100 m koşusunu tamamlama süreleri]),
      ("D", [Bir sınıftaki öğrencilerin destekledikleri spor kulüpleri]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. Kitap türleri ve spor kulüpleri sayısal olmayan *kategorik* veridir. \
      2\. Koltuk sayıları sayma ile elde edildiğinden *nicel (kesikli)* veridir. \
      3\. Koşu süreleri ölçümle belirlenip ondalık değer alabildiği için *nicel (sürekli)* veridir.
    ],
    islem_alani: 14pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 2 — Kavrama (B)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "Ortanca ve Açıklık",
    metin: [Bir seradaki 7 özdeş domates fidesinin boy uzunlukları (cm cinsinden) ölçülerek şöyle kaydedilmiştir: #v(4pt) #align(center)[*14,2 ; 16,8 ; 13,5 ; 15,4 ; 18,1 ; 14,9 ; 16,0*]],
    kok: [Bu veri grubunun *ortancası (medyanı)* ile *açıklığının* toplamı kaç santimetredir?],
    secenekler: (
      ("A", [17,2]),
      ("B", [20,0]),
      ("C", [21,4]),
      ("D", [22,7]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Veriler küçükten büyüğe sıralanır: 13,5 ; 14,2 ; 14,9 ; *15,4* ; 16,0 ; 16,8 ; 18,1. \
      2\. Ortadaki (4.) değer *ortancadır*: 15,4 cm. \
      3\. Açıklık = 18,1 − 13,5 = 4,6 cm. Toplam = 15,4 + 4,6 = *20,0* cm.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 3 — Uygulama (D)
  test_soru(
    3,
    seviye: "Uygulama",
    kazanim_etiketi: "Daire Grafiği Yorumlama",
    metin: [Aşağıdaki daire grafiğinde bir halk kütüphanesindeki *720* kitabın türlerine göre dağılımı verilmiştir.],
    gorsel: image("g7_s3_daire_kutuphane.svg", height: 22mm),
    kok: [Buna göre kütüphanedeki Roman türü kitap sayısı, Bilim türü kitap sayısından kaç fazladır?],
    secenekler: (
      ("A", [10]),
      ("B", [12]),
      ("C", [16]),
      ("D", [20]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Roman açısı = 360° − (110° + 85° + 45°) = 360° − 240° = 120°. \
      #v(3pt)
      2\. Her 1° karşılığı = #kesir([720], [360]) = 2 kitap olur. \
      #v(3pt)
      3\. Roman − Bilim = (120 − 110) × 2 = 10 × 2 = *20* kitap.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 4 — Uygulama (A)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "Çizgi Grafiği Analizi",
    metin: [Akıllı bir tarım serasında 08.00–18.00 saatleri arasında ikişer saat arayla ölçülen sıcaklıklar (°C) grafikte verilmiştir.],
    gorsel: image("g7_s4_cizgi_sera.svg", height: 22mm),
    kok: [Ölçümlerin *aritmetik ortalaması* ile ardışık iki ölçüm arasındaki *en büyük sıcaklık artışının* toplamı kaç °C'dir?],
    secenekler: (
      ("A", [27]),
      ("B", [28]),
      ("C", [29]),
      ("D", [33]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      #v(3pt)
      1\. Ortalama = #kesir([14 + 18 + 25 + 27 + 22 + 14], [6]) = #kesir([120], [6]) = 20 °C. \
      #v(3pt)
      2\. En büyük artış 10.00–12.00 arasındadır: 25 − 18 = 7 °C. \
      3\. İstenen toplam = 20 + 7 = *27* °C.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 5 — Uygulama (C)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "Aykırı Değer ve Eğilim",
    metin: [Bir yazılım ekibindeki 7 çalışanın günlük kod derleme bekleme süreleri (dk): *11, 13, 12, 14, 12, 15, 63* olarak ölçülmüştür.],
    kok: [Veride *63* gibi aykırı bir değer bulunduğunda grubu en iyi temsil eden *ortanca* ile *aritmetik ortalama* arasındaki fark kaç dakikadır?],
    secenekler: (
      ("A", [5]),
      ("B", [6]),
      ("C", [7]),
      ("D", [8]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Sıralı veri: 11, 12, 12, *13*, 14, 15, 63 → Ortanca = 13 dk. \
      #v(3pt)
      2\. Aritmetik ortalama = #kesir([11 + 12 + 12 + 13 + 14 + 15 + 63], [7]) = #kesir([140], [7]) = 20 dk. \
      #v(3pt)
      3\. Fark = 20 − 13 = *7* dk.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 6 — Uygulama (B)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "Sıklık Tablosu ve Yüzde",
    metin: [Bir ortaokuldaki *80* öğrencinin günlük yürüyüş mesafelerine (km) ait gruplandırılmış sıklık tablosu verilmiştir.],
    gorsel: box(width: 90%)[
      #set text(size: 7.4pt, font: font_metin, weight: 700)
      #table(
        columns: (1fr, auto),
        ..tablo_stili,
        [*Mesafe Aralığı (km)*], [*Öğrenci Sayısı*],
        [0,0 – 1,5], [16],
        [1,5 – 3,0], [28],
        [3,0 – 4,5], [24],
        [4,5 – 6,0], [12],
      )
    ],
    kok: [Günlük en az *3,0 km* yürüyen öğrenciler tüm öğrencilerin yüzde kaçıdır?],
    secenekler: (
      ("A", [%30]),
      ("B", [%45]),
      ("C", [%55]),
      ("D", [%65]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. En az 3,0 km yürüyenler = 24 + 12 = 36 öğrencidir. \
      #v(3pt)
      2\. Oran = #kesir([36], [80]) = #kesir([9], [20]) = #kesir([45], [100]) = *%45*.
    ],
    islem_alani: 14pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 7 — Problem (D)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "Sütundan Daire Grafiğine",
    metin: [Bir tarım kooperatifinin ürettiği 4 ürünün ton cinsinden kütleleri aşağıdaki sütun grafiğinde verilmiştir.],
    gorsel: image("g7_s7_sutun_tahil.svg", height: 20.5mm),
    kok: [Bu veriler daire grafiği ile gösterildiğinde *Mercimek* üretimine ait daire diliminin merkez açısı kaç derece olur?],
    secenekler: (
      ("A", [40°]),
      ("B", [50°]),
      ("C", [72°]),
      ("D", [80°]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Toplam üretim = 70 + 45 + 40 + 25 = 180 ton. \
      #v(3pt)
      2\. Merkez açı = #kesir([40], [180]) × 360° = 40 × 2° = *80°*.
    ],
    islem_alani: 16pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 8 — Muhakeme (A)
  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "Veriye Dayalı Karar",
    metin: [Yüzme seçmelerine katılan 4 sporcunun 50 m serbest stil son 6 antrenman sürelerine (sn) ait istatistikler tabloda verilmiştir.],
    gorsel: box(width: 96%)[
      #set text(size: 7.3pt, font: font_metin, weight: 700)
      #table(
        columns: (1fr, 1.2fr, 1fr),
        ..tablo_stili,
        [*Sporcu*], [*Ortalama (sn)*], [*Açıklık (sn)*],
        [Arda], [28,4], [1,2],
        [Bora], [28,7], [3,4],
        [Cem], [31,2], [1,5],
        [Deniz], [32,6], [1,3],
      )
    ],
    kok: [Antrenör, *hem ortalama bitirme süresi en kısa (en hızlı) hem de performansı en istikrarlı (açıklığı en küçük)* sporcuyu seçeceğine göre kimi seçmelidir?],
    secenekler: (
      ("A", [Arda]),
      ("B", [Bora]),
      ("C", [Cem]),
      ("D", [Deniz]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. En hızlı sporcu süresi en küçük olandır (28,4 sn → Arda). \
      2\. En istikrarlı sporcu açıklığı en küçük olandır (1,2 sn → Arda). \
      3\. Her iki ölçütü de sağlayan sporcu *Arda*'dır.
    ],
    islem_alani: 10pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 9 — Problem (B)
  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "İkili Çizgi Grafiği",
    metin: [A ve B barajlarının Ocak–Mayıs aylarındaki su yükseklikleri (m) ikili çizgi grafiğinde verilmiştir.],
    gorsel: image("g7_s9_ikili_cizgi_baraj.svg", height: 21mm),
    kok: [İki barajın su yükseklikleri farkının *en fazla* olduğu ay ile *Mayıs* ayındaki ortalama su yüksekliği hangisidir?],
    secenekler: (
      ("A", [Şubat — 42 m]),
      ("B", [Mart — 42 m]),
      ("C", [Mart — 44 m]),
      ("D", [Nisan — 41 m]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Aylık farklar: Oca: 4, Şub: 6, *Mar: 52 − 41 = 11 m* (en fazla), Nis: 4, May: 6. \
      #v(3pt)
      2\. Mayıs ortalaması = #kesir([45 + 39], [2]) = #kesir([84], [2]) = *42 m*.
    ],
    islem_alani: 14pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 10 — Muhakeme (C)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "Daire Grafiği Problemi",
    metin: [Okul şenliği anketinde başlangıçta Bilim Fuarı 42, Doğa Yürüyüşü 30, Kodlama Kampı 26, Kısa Film 22 oy almıştır (120 oy). Oy kullanmayan son *24* öğrenci de oy verdiğinde toplam *144* oyun daire grafiğinde *Doğa Yürüyüşü* açısı *105°* olmuştur.],
    kok: [Buna göre son 24 öğrenciden kaçı Doğa Yürüyüşü'ne oy vermiştir?],
    secenekler: (
      ("A", [5]),
      ("B", [10]),
      ("C", [12]),
      ("D", [16]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      #v(3pt)
      1\. Güncel Doğa Yürüyüşü = #kesir([105°], [360°]) × 144 = #kesir([7], [24]) × 144 = 42 oy. \
      #v(3pt)
      2\. Sonradan eklenen oy = 42 − 30 = *12* öğrenci.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 11 — Analiz (D)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "Sürekli Veri Dağılımı",
    metin: [Grafikte 40 elektrikli bisiklet bataryasının tek şarjla menzil ölçümleri verilmiştir. Yazılım güncellemesiyle *20–30 km* aralığındaki bataryaların yarısı *40–50 km* aralığına yükselmiştir.],
    gorsel: image("g7_s11_histogram_pil.svg", height: 20.5mm),
    kok: [Buna göre *40 km ve üzeri* menzile sahip batarya oranı tüm bataryalar içinde kaç artar?],
    secenekler: (
      ("A", [#kesir([1], [20])]),
      ("B", [#kesir([3], [40])]),
      ("C", [#kesir([1], [10])]),
      ("D", [#kesir([1], [8])]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      #v(3pt)
      1\. Başlangıçta 40 km ve üzeri = 10 + 8 = 18 batarya (#kesir([18], [40])). \
      #v(3pt)
      2\. 10 ÷ 2 = 5 batarya 40–50 km aralığına geçer. \
      #v(3pt)
      3\. Artış oranı = #kesir([5], [40]) = *#kesir([1], [8])*.
    ],
    islem_alani: 14pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 12 — Analiz (A)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "Ortanca ve Ortalama Analizi",
    metin: [Bir zeytinyağı tesisinin ilk 5 gündeki üretim miktarları (L) küçükten büyüğe sıralandığında: *120,5 ; 132,0 ; 138,0 ; 144,5 ; 155,0* olmuştur. 6. gün üretilen miktar eklendiğinde 6 günlük verinin *aritmetik ortalaması 141,0 L* olmaktadır.],
    kok: [Buna göre 6 günlük yeni veri grubunun *ortancası (medyanı)* kaç litredir?],
    secenekler: (
      ("A", [141,25]),
      ("B", [141,50]),
      ("C", [144,50]),
      ("D", [156,00]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      1\. İlk 5 gün toplamı = 690,0 L; 6 gün toplamı = 6 × 141,0 = 846,0 L. \
      2\. 6. gün = 846,0 − 690,0 = 156,0 L. Sıralı 6 veri: ..., 138,0 ; 144,5 ; 155,0 ; 156,0. \
      #v(3pt)
      3\. Ortanca = #kesir([138,0 + 144,5], [2]) = #kesir([282,5], [2]) = *141,25* L.
    ],
    islem_alani: 16pt,
    is_ogretmen: is_ogretmen,
  ),
)
