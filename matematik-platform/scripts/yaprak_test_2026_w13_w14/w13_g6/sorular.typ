#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("B", "D", "A", "C", "A", "D", "C", "B", "D", "A", "C", "B")

#let test_meta = (
  sinif: "6",
  tema: "2-5",
  test: "2",
  konu: "UZUNLUK ÖLÇME VE VERİ DAĞILIMLARI",
  alt_konu: "Standart Uzunluk Ölçme (MAT.6.1.8) • Kesikli Veri Dağılımları (MAT.6.5.1)",
)

#let sorular_uretim(is_ogretmen) = (
  // S1 — MAT.6.1.8 (Kavrama)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir kırtasiyedeki dört farklı kurdele rulosunun uzunlukları aşağıda verilmiştir: \
      • Sarı: 0,045 km #h(10pt) • Mor: 4,2 dam \
      • Yeşil: 460 dm #h(10pt) • Turuncu: 4350 cm],
    kok: [Metreyi ölçüt alarak karşılaştırdığımızda #strong[en uzun] kurdele rulosu hangisidir?],
    secenekler: (
      ("A", [Sarı]),
      ("B", [Yeşil]),
      ("C", [Turuncu]),
      ("D", [Mor]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Tüm uzunlukları metreye çevirelim: Sarı = 0,045 × 1000 = 45 m, Mor = 4,2 × 10 = 42 m. \
      2\. Yeşil = 460 ÷ 10 = 46 m, Turuncu = 4350 ÷ 100 = 43,5 m. \
      3\. 46 m > 45 m > 43,5 m > 42 m olduğundan en uzun kurdele Yeşil’dir.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  // S2 — MAT.6.1.8 (Kavrama)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Günlük hayatta ölçülen uzunluklar nesnenin büyüklüğüne uygun standart birimlerle ifade edilir.],
    kok: [Buna göre aşağıdaki uzunluk eşleştirmelerinden hangisi #strong[gerçekçi değildir?]],
    secenekler: (
      ("A", [Bir silginin kalınlığı: 12 mm]),
      ("B", [Bir sınıf kapısının yüksekliği: 2,1 m]),
      ("C", [İki komşu ilçe arasındaki uzaklık: 38 km]),
      ("D", [Bir kurşun kalemin uzunluğu: 18 dm]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. A, B ve C seçeneklerindeki ölçüler günlük yaşama uygundur. \
      2\. D seçeneğindeki 18 dm = 180 cm = 1,8 m eder. \
      3\. Bir kurşun kalem 18 cm olabilir ancak 18 dm (1,8 m) olması gerçekçi değildir.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S3 — MAT.6.1.8 (Uygulama, SVG)
  test_soru(
    3,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [İç genişliği 1,25 m olan bir kütüphane rafına, her birinin kalınlığı 25 mm olan 18 adet ansiklopedi hiç boşluk kalmadan yan yana dizilmiştir.],
    gorsel: image("w13_s3_kitaplik_rafi.svg", height: 21mm),
    kok: [Buna göre rafta kalan boş kısmın genişliği kaç #strong[santimetredir?]],
    secenekler: (
      ("A", [80]),
      ("B", [85]),
      ("C", [90]),
      ("D", [100]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Rafın iç genişliği: 1,25 m = 1,25 × 100 = 125 cm. \
      2\. 18 ansiklopedinin toplam kalınlığı: 18 × 25 = 450 mm = 45 cm. \
      3\. Kalan boşluk: 125 − 45 = 80 cm.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S4 — MAT.6.5.1 (Kavrama)
  test_soru(
    4,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [6-B sınıfı öğrencileri okul kütüphanesini geliştirmek amacıyla arkadaşlarına yöneltecekleri bir istatistiksel araştırma sorusu hazırlamaktadır.],
    kok: [Buna göre aşağıdaki sorulardan hangisi #strong[kategorik veri] toplayan geçerli bir araştırma sorusudur?],
    secenekler: (
      ("A", [Okul kütüphanesinde toplam kaç masa vardır?]),
      ("B", [Öğrenciler ayda kaç kitap ödünç alıyor?]),
      ("C", [Öğrencilerin en çok okumayı sevdiği kitap türü hangisidir?]),
      ("D", [Kütüphanedeki en kalın kitabın sayfa sayısı kaçtır?]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. A ve D tek bir kesin cevaba sahip olduğundan araştırma sorusu değildir. \
      2\. B seçeneği sayma yoluyla elde edilen nicel (kesikli) veri toplar. \
      3\. C seçeneği (macera, bilim, tarih vb.) nitelik belirttiğinden kategorik veri toplar.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S5 — MAT.6.1.8 (Uygulama)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir elektrik ustası, elindeki 0,6 dam uzunluğundaki tek parça kablonun önce 185 cm’sini, ardından 2350 mm’sini kullanarak kesmiştir.],
    kok: [Buna göre makarada kalan kablonun uzunluğu kaç #strong[desimetredir?]],
    secenekler: (
      ("A", [18]),
      ("B", [22]),
      ("C", [28]),
      ("D", [42]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Tüm uzunlukları desimetreye çevirelim: 0,6 dam = 6 m = 60 dm. \
      2\. Kullanılanlar: 185 cm = 18,5 dm ve 2350 mm = 23,5 dm. Toplam kullanılan: 18,5 + 23,5 = 42 dm. \
      3\. Kalan kablo: 60 − 42 = 18 dm.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen,
  ),

  // S6 — MAT.6.5.1 (Uygulama, SVG)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Doğa kulübündeki 11 öğrencinin bir hafta sonunda diktiği fidan sayıları aşağıdaki nokta grafiğinde verilmiştir.],
    gorsel: image("w13_s6_nokta_fidan.svg", height: 22mm),
    kok: [Bu veri grubunun #strong[ortancası (medyan) ile tepe değerinin (mod) toplamı] kaçtır?],
    secenekler: (
      ("A", [6]),
      ("B", [7]),
      ("C", [8]),
      ("D", [9]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Veriler küçükten büyüğe: 2, 2, 3, 3, 3, 4, 5, 5, 5, 5, 6 (11 veri). \
      2\. Tam ortadaki 6. veri ortancadır: Ortanca = 4. En çok tekrar eden (4 kez) tepe değerdir: Mod = 5. \
      3\. Toplam: 4 + 5 = 9.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S7 — MAT.6.1.8 (Problem)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Okul bahçesine gerilen 3,9 dam uzunluğundaki düz bir ipin her iki ucundan 300’er cm boşluk bırakılmıştır. Kalan kısma, başlangıç ve bitiş noktalarında da birer tane olmak üzere toplam 12 adet üçgen flama eşit aralıklarla asılmıştır.],
    kok: [Flama genişlikleri önemsiz olduğuna göre ardışık iki flama arasındaki mesafe kaç #strong[santimetredir?]],
    secenekler: (
      ("A", [250]),
      ("B", [275]),
      ("C", [300]),
      ("D", [325]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. İpin toplam uzunluğu: 3,9 dam = 39 m = 3900 cm. \
      2\. İki uçtaki boşluklar: 2 × 300 = 600 cm. Flama asılan kısım: 3900 − 600 = 3300 cm. \
      3\. 12 flama arasında 12 − 1 = 11 eş aralık vardır. Bir aralık: 3300 ÷ 11 = 300 cm.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S8 — MAT.6.1.8 (Problem, SVG)
  test_soru(
    8,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Aşağıdaki krokide üç etaptan oluşan 4,5 km’lik doğa bisiklet parkurunun ilk iki etabının uzunlukları verilmiştir.],
    gorsel: image("w13_s8_bisiklet_parkur.svg", height: 21mm),
    kok: [Buna göre parkurun #strong[3\. etabı kaç metredir?]],
    secenekler: (
      ("A", [1300]),
      ("B", [1400]),
      ("C", [1450]),
      ("D", [1500]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Toplam parkur: 4,5 km = 4500 m. \
      2\. 1. Etap: 14,5 hm = 1450 m; 2. Etap: 165 dam = 1650 m. İlk iki etap toplamı: 1450 + 1650 = 3100 m. \
      3\. 3. Etap: 4500 − 3100 = 1400 m.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // S9 — MAT.6.5.1 (Muhakeme)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir okul kantininde hafta içi beş gün boyunca satılan tam buğday sandviç sayıları Pazartesi 24, Salı 30, Çarşamba 18 ve Perşembe 28 adettir. Beş günün #strong[günlük aritmetik ortalaması 26] olarak hesaplanmıştır.],
    kok: [Buna göre #strong[Cuma günü] kaç adet sandviç satılmıştır?],
    secenekler: (
      ("A", [24]),
      ("B", [26]),
      ("C", [28]),
      ("D", [30]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. 5 günün toplam satışı: 5 × 26 = 130 adet. \
      2\. İlk 4 günün toplamı: 24 + 30 + 18 + 28 = 100 adet. \
      3\. Cuma satışı: 130 − 100 = 30 adet.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S10 — MAT.6.1.8 (Muhakeme)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Her birinin uzunluğu 4,5 dm olan özdeş 6 su borusu, bağlantı yerlerinde birbirinin içine 25 mm geçecek biçimde uç uca takılarak tek bir su hattı oluşturuluyor.],
    kok: [Buna göre oluşturulan boru hattının toplam uzunluğu kaç #strong[santimetredir?]],
    secenekler: (
      ("A", [257,5]),
      ("B", [255]),
      ("C", [267,5]),
      ("D", [270]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      1\. Bir boru: 4,5 dm = 45 cm. 6 borunun toplam ham boyu: 6 × 45 = 270 cm. \
      2\. 6 boruda 5 bağlantı yeri oluşur. Toplam iç içe geçme: 5 × 25 = 125 mm = 12,5 cm. \
      3\. Oluşan net uzunluk: 270 − 12,5 = 257,5 cm.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S11 — MAT.6.1.8 (Analiz)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Yüksekliği 3,2 m olan bir alt geçitten geçecek nakliye kamyonunun kasası yerden 115 cm yüksektedir. Kasaya her biri 380 mm yüksekliğinde özdeş koliler tek sütun hâlinde üst üste dizilecektir. Güvenlik için en üstteki koli ile geçit tavanı arasında en az 15 cm boşluk kalmalıdır.],
    kok: [Buna göre kasaya üst üste #strong[en fazla kaç koli] dizilebilir?],
    secenekler: (
      ("A", [3]),
      ("B", [4]),
      ("C", [5]),
      ("D", [6]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Alt geçit: 3,2 m = 320 cm. Kasa + güvenlik boşluğu: 115 + 15 = 130 cm. \
      2\. Koliler için kalan net yükseklik: 320 − 130 = 190 cm = 1900 mm. \
      3\. Koli sayısı: 1900 ÷ 380 = 5 koli.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // S12 — MAT.6.5.1 (Analiz, SVG)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [6-A sınıfındaki 12 öğrencinin bir haftada çözdüğü matematik testi sayıları aşağıdaki kök-yaprak gösteriminde verilmiştir.],
    gorsel: image("w13_s12_kok_yaprak.svg", height: 20mm),
    kok: [Gösterime göre aşağıdaki ifadelerden hangisi #strong[yanlıştır?]],
    secenekler: (
      ("A", [Veri grubunun tepe değeri (mod) 25’tir.]),
      ("B", [Veri grubunun açıklığı 22’dir.]),
      ("C", [Veri grubunun ortancası (medyan) 24’tür.]),
      ("D", [25 ve üzeri test çözen öğrenci sayısı 6’dır.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Veriler: 14, 16, 18, 18, 20, 23, 25, 25, 25, 31, 34, 39. \
      2\. Mod = 25 (3 kez), Ortanca = (23 + 25) ÷ 2 = 24, 25 ve üzeri = 6 öğrenci (A, C, D doğru). \
      3\. Açıklık: 39 − 14 = 25’tir (22 değil); B yanlıştır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),
)
