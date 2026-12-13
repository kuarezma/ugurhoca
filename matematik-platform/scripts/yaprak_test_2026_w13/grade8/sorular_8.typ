#import "../ugur_yaprak_test_sablonu.typ": *

#let test_keys = ("C", "B", "A", "D", "B", "C", "A", "D", "B", "A", "D", "C")

#let soru_listesi(is_ogretmen) = (
  // SAYFA 1: TEMEL / ORTA KAZANIM (1 - 6)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir meyve bahçesinde bulunan 48 kiraz, 60 kayısı, 36 şeftali ve 36 erik ağacının sayılarına ait veriler daire grafiğine dönüştürülüyor.],
    kok: [Buna göre kayısı ağaçlarını gösteren daire diliminin merkez açısı kaç derecedir?],
    secenekler: (
      ("A", [96°]),
      ("B", [108°]),
      ("C", [120°]),
      ("D", [135°]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Toplam ağaç sayısı: 48 + 60 + 36 + 36 = 180 ağaçtır. #v(3pt)
      2\. Kayısı merkez açısı: #kesir([360° × 60], [180], renk: rgb("#14532D")) = 120° bulunur.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    2,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir ailenin aylık giderlerinin dağılımını gösteren daire grafiğinde kira, mutfak ve fatura dilimlerinin merkez açıları verilmiş, kalan dilim ulaşım giderine ayrılmıştır.],
    gorsel: image("g8_s2_daire_butce.svg", height: 22mm),
    kok: [Kira gideri ulaşım giderinden 6.000 TL fazla olduğuna göre mutfak gideri kaç TL'dir?],
    secenekler: (
      ("A", [8.000]),
      ("B", [10.000]),
      ("C", [12.000]),
      ("D", [14.000]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Ulaşım açısı = 360° − (140° + 100° + 40°) = 80° olur. \
      2\. Kira − Ulaşım = 140° − 80° = 60° fark 6.000 TL ise 1° = 100 TL'dir. \
      3\. Mutfak gideri = 100 × 100 = 10.000 TL bulunur.
    ],
    islem_alani: 20pt,
    metin_punto: 8.4pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [*"GAZİANTEPLİLER"* kelimesinin her bir harfi özdeş kartlara tek tek yazılıp boş bir torbaya atılıyor ve torbadan rastgele bir kart çekiliyor.],
    kok: [Bu deneydeki tüm olası durumların sayısı (_a_) ile farklı harf çeşitlerinin sayısı (_b_) için _a_ − _b_ farkı kaçtır?],
    secenekler: (
      ("A", [4]),
      ("B", [5]),
      ("C", [6]),
      ("D", [10]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Kelime 14 harflidir; 14 kart olduğundan tüm olası durum sayısı _a_ = 14'tür. \
      2\. Farklı harfler: G, A, Z, İ, N, T, E, P, L, R olmak üzere _b_ = 10 çeşittir. \
      3\. İstenen fark: _a_ − _b_ = 14 − 10 = 4 olur.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    4,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [İçinde yalnızca 14 mavi, 9 sarı ve 11 kırmızı özdeş bilye bulunan bir kutuya bir miktar sarı ve kırmızı bilye ekleniyor. Son durumda kutudan rastgele çekilen bir bilyenin sarı olma olasılığının, mavi olma olasılığından daha fazla; kırmızı olma olasılığına ise eşit olması istenmektedir.],
    kok: [Buna göre kutuya toplamda en az kaç bilye eklenmelidir?],
    secenekler: (
      ("A", [6]),
      ("B", [8]),
      ("C", [9]),
      ("D", [10]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Sarı sayısının 14'ten büyük en az değeri 15'tir (9 + 6 = 15 → +6 sarı). \
      2\. Kırmızı olasılığı sarıya eşit olacağından kırmızı sayısı da 15 olmalıdır (11 + 4 = 15 → +4 kırmızı). \
      3\. Toplamda en az 6 + 4 = 10 bilye eklenmelidir.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir araştırmacı, topladığı üç farklı veri grubunu göstermek için grafik türü seçimi yapmıştır: \
      #v(2pt)
      I. Bir öğrencinin 5 gün boyunca çözdüğü soru sayısındaki zamana bağlı değişim → *Çizgi grafiği* \
      II. Bir kütüphanedeki kitapların türlerine göre tüm kitaplar içindeki oransal dağılımı → *Daire grafiği* \
      III. Dört farklı sınıftaki kız ve erkek öğrenci sayılarının karşılaştırılması → *Daire grafiği*],
    kok: [Buna göre yukarıdaki eşleştirmelerden hangileri verinin yapısına uygun grafik türüdür?],
    secenekler: (
      ("A", [Yalnız I]),
      ("B", [I ve II]),
      ("C", [II ve III]),
      ("D", [I, II ve III]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Zaman içindeki değişim için çizgi grafiği (I), bütünün parçalarını oranlamak için daire grafiği (II) uygundur. \
      2\. Farklı grupların sayıca karşılaştırılmasında sütun grafiği kullanılmalıdır; III yanlıştır.
    ],
    islem_alani: 18pt,
    metin_punto: 8.3pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [10 ile 99 arasındaki tüm tamkare doğal sayılar ile bir doğal sayının küpü olan tüm iki basamaklı doğal sayılar, her sayıdan yalnızca bir tane olacak şekilde özdeş kartlara yazılıp boş bir kutuya atılıyor.],
    kok: [Kutudan rastgele bir kart çekilmesi deneyinde olası durum sayısı kaçtır?],
    secenekler: (
      ("A", [5]),
      ("B", [6]),
      ("C", [7]),
      ("D", [8]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. İki basamaklı tamkareler: 16, 25, 36, 49, 64, 81 (6 adet). \
      2\. İki basamaklı küpler: 27, 64 (2 adet). \
      3\. 64 ortak olup bir kez yazıldığından olası durum kümesi {16, 25, 27, 36, 49, 64, 81} → 7 adettir.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  // SAYFA 2: YENİ NESİL BECERİ TEMELLİ SORULAR (7 - 12)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir atölyede üretilen K, L ve M model gömleklerin üretim dağılımı daire grafiğinde, defolu çıkma oranları sütun grafiğinde verilmiştir.],
    gorsel: image("g8_s7_fabrika_ikili.svg", height: 20.5mm),
    kok: [Defolular ayrıldıktan sonra kalan sağlam gömlekler yeni bir daire grafiğinde gösterilirse K modelinin merkez açısı kaç derece olur?],
    secenekler: (
      ("A", [144°]),
      ("B", [135°]),
      ("C", [120°]),
      ("D", [96°]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Üretimi 360 adet alalım: K=120, L=150, M=90 gömlek. #v(3pt)
      2\. Sağlamlar: K=120×#kesir([80],[100], renk: rgb("#14532D"))=96, L=150×#kesir([60],[100], renk: rgb("#14532D"))=90, M=90×#kesir([60],[100], renk: rgb("#14532D"))=54 → Toplam 240. #v(3pt)
      3\. K açısı = #kesir([360° × 96], [240], renk: rgb("#14532D")) = 144° bulunur.
    ],
    islem_alani: 14pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Tam dolu (80 kWh) bataryalı elektrikli otomobilin 4 saatlik yolculukta bataryasında kalan enerji miktarı çizgi grafiğinde verilmiştir.],
    gorsel: image("g8_s8_elektrikli_arac.svg", height: 20.5mm),
    kok: [Her saat aralığında harcanan enerji miktarları daire grafiği ile gösterildiğinde 2. saatte (1. ile 2. saat arası) harcanan enerjiye ait merkez açı kaç derece olur?],
    secenekler: (
      ("A", [90°]),
      ("B", [108°]),
      ("C", [114°]),
      ("D", [120°]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Harcananlar: 1.sa: 80−62=18, 2.sa: 62−38=24, 3.sa: 38−20=18, 4.sa: 20−8=12 kWh. #v(3pt)
      2\. Toplam harcanan = 72 kWh. 2. saat açısı = #kesir([360° × 24], [72], renk: rgb("#14532D")) = 120° olur.
    ],
    islem_alani: 14pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [Sekiz eş dilimli yarışma çarkının altı diliminde sayılar yazılı, iki dilimi ise boştur. Çark çevrildiğinde okun gösterdiği sayının asal sayı olma olasılığı ile 3'ün katı olma olasılığının eşit olması istenmektedir.],
    gorsel: image("g8_s9_olasilik_carki.svg", height: 20.5mm),
    kok: [Boş dilimlere çarktaki sayılardan farklı ardışık iki doğal sayı yazılacağına göre bu iki sayının toplamı hangisi olabilir?],
    secenekler: (
      ("A", [5]),
      ("B", [7]),
      ("C", [9]),
      ("D", [15]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Çarkta 3 asal (23, 29, 31) ve 3 tane 3'ün katı (12, 15, 18) vardır. \
      2\. İki sayı asal ve 3'ün katı adetlerini eşit artırmalıdır. 3 ve 4 yazılırsa 3 hem asal hem 3'ün katı, 4 ise hiçbiri değildir (4 asal = 4 tane 3'ün katı). Toplam 3 + 4 = 7 olur.
    ],
    islem_alani: 14pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    10,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir ortaokuldaki tüm öğrencilerin sınıflara göre dağılımını gösteren daire grafiğinde 8. sınıfların merkez açısı 96°'dir. Yalnızca 8. sınıf şubelerinin (8-A, 8-B, 8-C, 8-D) kendi içindeki daire grafiğinde ise 8-A: 105°, 8-B: 90°, 8-C: 85° ile gösterilmekte ve 8-D şubesinde 24 öğrenci bulunmaktadır.],
    kok: [Buna göre bu ortaokuldaki toplam öğrenci sayısı kaçtır?],
    secenekler: (
      ("A", [405]),
      ("B", [360]),
      ("C", [384]),
      ("D", [432]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. 8-D açısı = 360° − (105° + 90° + 85°) = 80°. #v(3pt)
      2\. 80° → 24 kişi ise tüm 8. sınıflar (360°) = #kesir([24 × 360], [80], renk: rgb("#14532D")) = 108 öğrencidir. #v(3pt)
      3\. Okulda 96° → 108 kişi ise 360° = #kesir([108 × 360], [96], renk: rgb("#14532D")) = 405 öğrenci olur.
    ],
    islem_alani: 22pt,
    metin_punto: 8.3pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    11,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [Kenar uzunlukları santimetre cinsinden birer doğal sayı ve alanı 180 cm² olan tüm farklı dikdörtgenler birer karta çiziliyor. Ardından bu kartlar arasından kenar uzunlukları aralarında asal olanlar seçilip boş bir kutuya atılıyor.],
    kok: [Kutudan rastgele bir kart çekilmesi deneyinde olası durum sayısı kaçtır?],
    secenekler: (
      ("A", [1]),
      ("B", [2]),
      ("C", [3]),
      ("D", [4]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Alanı 180 cm² olan dikdörtgen kenar çiftleri: (1,180), (2,90), (3,60), (4,45), (5,36), (6,30), (9,20), (10,18), (12,15). \
      2\. Aralarında asal (EBOB=1) olanlar: (1,180), (4,45), (5,36) ve (9,20) olmak üzere 4 tanedir.
    ],
    islem_alani: 24pt,
    metin_punto: 8.3pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [Bir dijital kodlama ekranında A, B ve C kutularında başlangıçta bulunan sarı ve lacivert top sayıları tabloda verilmiştir. Önce A kutusundan 3 lacivert top alınıp B'ye, ardından B kutusundan 2 sarı top alınıp C'ye aktarılıyor.],
    gorsel: box(
      inset: 0pt,
      table(
        columns: (auto, auto, auto, auto),
        align: center + horizon,
        inset: (x: 6pt, y: 2.5pt),
        stroke: 0.6pt + rgb("#94A3B8"),
        fill: (col, row) => if row == 0 { rgb("#EEF2FF") } else { white },
        text(size: 7.4pt, weight: 800, fill: rgb("#1E1B4B"))[Top Rengi],
        text(size: 7.4pt, weight: 800, fill: rgb("#1E1B4B"))[A Kutusu],
        text(size: 7.4pt, weight: 800, fill: rgb("#1E1B4B"))[B Kutusu],
        text(size: 7.4pt, weight: 800, fill: rgb("#1E1B4B"))[C Kutusu],
        text(size: 7.4pt, weight: 700)[Sarı], [8], [11], [7],
        text(size: 7.4pt, weight: 700)[Lacivert], [10], [9], [8],
      )
    ),
    kok: [Son durumda kutulardan rastgele birer top çekildiğinde sarı gelme olasılığının lacivert gelme olasılığına göre durumu sırasıyla (A - B - C) hangisidir?],
    secenekler: (
      ("A", [Daha fazla - Eşit - Daha az]),
      ("B", [Daha az - Daha fazla - Eşit]),
      ("C", [Daha fazla - Daha az - Daha fazla]),
      ("D", [Eşit - Daha az - Daha fazla]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. Aktarımlar sonrası: A(8 sarı, 7 lacivert) → Daha fazla. \
      2\. B(9 sarı, 12 lacivert) → Daha az; C(9 sarı, 8 lacivert) → Daha fazla. \
      3\. Sıralama: Daha fazla - Daha az - Daha fazla.
    ],
    islem_alani: 14pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),
)
