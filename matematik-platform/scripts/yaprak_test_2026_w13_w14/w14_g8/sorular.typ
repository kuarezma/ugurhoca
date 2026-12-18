#import "../ugur_yaprak_test_sablonu.typ": *

#let test_keys = ("C", "A", "D", "B", "A", "C", "B", "D", "C", "A", "D", "B")

#let soru_listesi(is_ogretmen) = (
  // SAYFA 1: TEMEL / ORTA KAZANIM (1 - 6)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir deneyde tüm olası çıktıların gerçekleşme olasılıklarının birbirine eşit olması için her çıktının aynı şansa sahip olması gerekir.],
    kok: [Buna göre aşağıdaki deneylerden hangisinde olası çıktılar *eşit şansa sahip değildir*?],
    secenekler: (
      ("A", [Hilesiz bir madeni paranın havaya atılması deneyinde yazı veya tura gelmesi]),
      ("B", [Yüzlerinde 1’den 6’ya kadar farklı rakamlar yazan düzgün bir zarın atılması]),
      ("C", [*"KARAMAN"* kelimesinin harfleri özdeş kartlara yazılıp rastgele çekilen karttaki harfin belirlenmesi]),
      ("D", [8 eş dilime ayrılmış ve her diliminde farklı bir sayı yazan çarkın çevrilmesi]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. *"KARAMAN"* kelimesinde A harfi 3 kez, diğer harfler 1’er kez yer alır. \
      2\. A harfinin gelme şansı diğer harflerden fazla olduğundan çıktılar eşit şansa sahip değildir.
    ],
    islem_alani: 18pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir sınıftaki 24 öğrencinin her birinin okul numarası özdeş kâğıtlara tek tek yazılıp bir kura kutusuna atılıyor ve sınıf temsilcisini belirlemek için rastgele bir kâğıt çekiliyor.],
    kok: [Eşit şansa sahip bu deneyde belirli bir öğrencinin seçilme olasılığı aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [#kesir([1], [24])]),
      ("B", [#kesir([1], [12])]),
      ("C", [#kesir([1], [23])]),
      ("D", [#kesir([1], [25])]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Olası durum sayısı _n_ = 24 olup tüm kâğıtlar özdeştir (eşit şanslıdır). #v(2.5pt)
      2\. Eşit şansa sahip deneyde her bir çıktının olasılığı #kesir([1], [n], renk: rgb("#14532D")) = #kesir([1], [24], renk: rgb("#14532D")) olur.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Görseldeki dört çarkın her bir dilimi farklı bir renge boyanmış ve dilimlerin merkez açıları üzerlerine yazılmıştır.],
    gorsel: image("w14_s3_carklar.svg", height: 19.5mm),
    kok: [Buna göre hangi çark çevrildiğinde okun farklı renklerden herhangi birini gösterme olasılıkları eşit şansa sahip *değildir*?],
    secenekler: (
      ("A", [I. Çark]),
      ("B", [II. Çark]),
      ("C", [III. Çark]),
      ("D", [IV. Çark]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. I. Çark (90°), II. Çark (120°) ve III. Çark (72°) eş açılı dilimlerden oluştuğu için eşit şanslıdır. \
      2\. IV. Çarkta dilim açıları (110°, 90°, 80°, 80°) farklı olduğundan renkler eşit şansa sahip değildir.
    ],
    islem_alani: 20pt,
    metin_punto: 8.3pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Her birinde farklı bir şehrin adı yazan özdeş kartların bulunduğu bir kutudan rastgele çekilen belirli bir şehir kartının gelme olasılığı #kesir([1], [18])'dir. Kutuya mevcut şehirlerden farklı 6 yeni şehir kartı daha ekleniyor.],
    kok: [Son durumda kutudan rastgele çekilen herhangi bir şehir kartının gelme olasılığı kaç olur?],
    secenekler: (
      ("A", [#kesir([1], [12])]),
      ("B", [#kesir([1], [24])]),
      ("C", [#kesir([1], [20])]),
      ("D", [#kesir([1], [28])]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Başlangıçta her çıktının olasılığı #kesir([1], [18], renk: rgb("#14532D")) olduğundan kutuda _n_ = 18 kart vardır. #v(2.5pt)
      2\. 6 farklı kart eklenince toplam kart sayısı 18 + 6 = 24 olur; yeni olasılık #kesir([1], [24], renk: rgb("#14532D")) bulunur.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir satranç turnuvasında 1’den _n_'e kadar numaralandırılmış özdeş masa kartları bir torbaya atılıyor. Rastgele çekilen bir kartın belirli bir masaya ait olma olasılığı #kesir([1], [15])'tir. Turnuvadan 3 masa kaldırılıp kartları torbadan çıkarılıyor.],
    kok: [Kalan kartlar arasından rastgele çekilen belirli bir masanın seçilme olasılığı aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [#kesir([1], [12])]),
      ("B", [#kesir([1], [18])]),
      ("C", [#kesir([1], [10])]),
      ("D", [#kesir([1], [5])]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Başlangıçta #kesir([1], [n], renk: rgb("#14532D")) = #kesir([1], [15], renk: rgb("#14532D")) → _n_ = 15 masa vardır. #v(2.5pt)
      2\. 3 kart çıkarılınca 15 − 3 = 12 kart kalır; her bir masanın seçilme olasılığı #kesir([1], [12], renk: rgb("#14532D")) olur.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Görseldeki üç torbada aynı boyut ve ağırlıkta harf kartları bulunmaktadır.],
    gorsel: image("w14_s6_torba_kartlar.svg", height: 19.5mm),
    kok: [Torbalardan rastgele birer kart çekilip üzerindeki harfe bakıldığında hangi torbalardaki her harfin gelme olasılığı eşit şansa sahiptir?],
    secenekler: (
      ("A", [Yalnız I]),
      ("B", [I ve II]),
      ("C", [I ve III]),
      ("D", [I, II ve III]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. I. torbada 4 farklı harf (her biri #kesir([1], [4], renk: rgb("#14532D"))), III. torbada 7 farklı harf (her biri #kesir([1], [7], renk: rgb("#14532D"))) vardır. #v(2.5pt)
      2\. II. torbada A harfi iki kez tekrar ettiği için eşit şanslı değildir. Doğru: I ve III.
    ],
    islem_alani: 18pt,
    metin_punto: 8.3pt,
    is_ogretmen: is_ogretmen,
  ),

  // SAYFA 2: YENİ NESİL BECERİ TEMELLİ SORULAR (7 - 12)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir yarışmada kullanılan iki çarkın tüm dilimlerinde birbirinden farklı puanlar yazmaktadır. 1. çark 12 eş dilime, 2. çark ise her birinin merkez açısı 45° olan eş dilimlere ayrılmıştır.],
    gorsel: image("w14_s7_iki_cark.svg", height: 20.5mm),
    kok: [1\. çarkta belirli bir dilimin gelme olasılığı _p_, 2. çarkta belirli bir dilimin gelme olasılığı _r_ olduğuna göre _r_ − _p_ farkı kaçtır?],
    secenekler: (
      ("A", [#kesir([1], [16])]),
      ("B", [#kesir([1], [24])]),
      ("C", [#kesir([1], [36])]),
      ("D", [#kesir([1], [48])]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. 1. çarkta 12 eş dilim → _p_ = #kesir([1], [12], renk: rgb("#14532D")). 2. çarkta 360° ÷ 45° = 8 eş dilim → _r_ = #kesir([1], [8], renk: rgb("#14532D")). #v(2.5pt)
      2\. Fark: _r_ − _p_ = #kesir([1], [8], renk: rgb("#14532D")) − #kesir([1], [12], renk: rgb("#14532D")) = #kesir([3 − 2], [24], renk: rgb("#14532D")) = #kesir([1], [24], renk: rgb("#14532D")) bulunur.
    ],
    islem_alani: 18pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir apartmandaki tüm daire numaraları 1’den başlayarak özdeş anahtarlıklara yazılıp bir kutuya konuluyor. Rastgele seçilen bir anahtarlığın 7 numaralı daireye ait olma olasılığı #kesir([1], [20])'den küçük, #kesir([1], [30])'dan büyüktür. Apartmanın her katında 4’er daire vardır.],
    kok: [Buna göre bu apartmanda toplam kaç daire olabilir?],
    secenekler: (
      ("A", [20]),
      ("B", [22]),
      ("C", [30]),
      ("D", [24]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. #kesir([1], [30], renk: rgb("#14532D")) < #kesir([1], [n], renk: rgb("#14532D")) < #kesir([1], [20], renk: rgb("#14532D")) eşitsizliğinden 20 < _n_ < 30 bulunur. #v(2.5pt)
      2\. Her katta 4 daire olduğundan _n_, 4’ün katı olmalıdır (24 veya 28). Seçeneklerde 24 vardır.
    ],
    islem_alani: 20pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [İki basamaklı ve 10’un katı olan tüm doğal sayılar özdeş kartlara yazılıp A kutusuna; 60’ın tüm doğal sayı çarpanları özdeş kartlara yazılıp B kutusuna atılıyor.],
    kok: [A kutusundan belirli bir kartın çekilme olasılığı ile B kutusundan belirli bir kartın çekilme olasılığı arasındaki fark kaçtır?],
    secenekler: (
      ("A", [#kesir([1], [18])]),
      ("B", [#kesir([1], [24])]),
      ("C", [#kesir([1], [36])]),
      ("D", [#kesir([1], [48])]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. A kutusu (10, 20, …, 90): 9 kart → #kesir([1], [9], renk: rgb("#14532D")). B kutusu (60’ın çarpanları): 12 kart → #kesir([1], [12], renk: rgb("#14532D")). #v(2.5pt)
      2\. Fark: #kesir([1], [9], renk: rgb("#14532D")) − #kesir([1], [12], renk: rgb("#14532D")) = #kesir([4 − 3], [36], renk: rgb("#14532D")) = #kesir([1], [36], renk: rgb("#14532D")) bulunur.
    ],
    islem_alani: 20pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    10,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Görseldeki 1. kutuda 10 farklı tamkare sayı, 2. kutuda 16 farklı asal sayı yazan özdeş kartlar vardır. 2. kutudan bazı kartlar 1. kutuya aktarıldığında her iki kutuda da rastgele çekilen herhangi bir kartın gelme olasılığı birbirine eşit oluyor.],
    gorsel: image("w14_s10_kutu_duzenek.svg", height: 18.5mm),
    kok: [Buna göre aktarım sonunda herhangi bir kutudan belirli bir kartın seçilme olasılığı kaç olur?],
    secenekler: (
      ("A", [#kesir([1], [13])]),
      ("B", [#kesir([1], [12])]),
      ("C", [#kesir([1], [14])]),
      ("D", [#kesir([1], [26])]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Toplam kart sayısı 10 + 16 = 26’dır. İki kutuda tek kart olasılığı eşitse kart sayıları da eşit olur: 26 ÷ 2 = 13 kart (3 kart aktarılır). #v(2.5pt)
      2\. Her kutuda belirli bir kartın gelme olasılığı #kesir([1], [13], renk: rgb("#14532D")) olur.
    ],
    islem_alani: 18pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    11,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Bir koridordaki tüm dolapların özdeş anahtarlarının bulunduğu kutudan belirli bir dolabın anahtarının seçilme olasılığı #kesir([1], [32])'dir. Bakıma alınan dolapların anahtarları kutudan çıkarıldığında kalanlardan belirli bir dolabın seçilme olasılığı başlangıçtaki olasılığın 2 katı oluyor.],
    kok: [Buna göre bakıma alınan dolap sayısı kaçtır?],
    secenekler: (
      ("A", [8]),
      ("B", [10]),
      ("C", [12]),
      ("D", [16]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Başlangıçta #kesir([1], [32], renk: rgb("#14532D")) olduğundan 32 dolap vardır. #v(2.5pt)
      2\. Yeni olasılık = 2 × #kesir([1], [32], renk: rgb("#14532D")) = #kesir([1], [16], renk: rgb("#14532D")) → kalan dolap sayısı 16’dır. Bakıma alınan: 32 − 16 = 16 dolap.
    ],
    islem_alani: 18pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.5.1.3",
    metin: [Her birinde farklı numaralı özdeş kartlar bulunan A, B ve C kutularından rastgele birer kart çekildiğinde belirli bir kartın gelme olasılıkları hakkında: \
      • A kutusundaki bir kartın gelme olasılığı #kesir([1], [14])'tür. \
      • B kutusundaki olasılık A’dakinden büyük, C kutusundaki olasılık A’dakinden küçüktür.],
    kok: [Buna göre B ve C kutularındaki toplam kart sayıları sırasıyla aşağıdakilerden hangisi olabilir?],
    secenekler: (
      ("A", [B: 16, C: 12]),
      ("B", [B: 11, C: 19]),
      ("C", [B: 14, C: 18]),
      ("D", [B: 10, C: 13]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. A kutusunda 14 kart vardır. Birim kesirde payda küçüldükçe değer büyür: #kesir([1], [_n_#sub[B]], renk: rgb("#14532D")) > #kesir([1], [14], renk: rgb("#14532D")) → _n_#sub[B] < 14. #v(2.5pt)
      2\. #kesir([1], [_n_#sub[C]], renk: rgb("#14532D")) < #kesir([1], [14], renk: rgb("#14532D")) → _n_#sub[C] > 14. Yalnızca B: 11, C: 19 koşulu sağlar.
    ],
    islem_alani: 18pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),
)
