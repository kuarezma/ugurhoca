#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("A", "C", "B", "D", "C", "A", "D", "B", "A", "D", "C", "B")

#let test_meta = (
  sinif: "6",
  tema: "5",
  test: "1",
  konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
  alt_konu: "Kategorik ve Nicel (Kesikli) Veri Dağılımları • MAT.6.5.1",
)

#let sorular_uretim(is_ogretmen) = (
  // S1 — MAT.6.5.1 (Kavrama)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir sorunun istatistiksel araştırma sorusu olabilmesi için belirli bir gruptan değişkenlik gösteren veriler toplamayı gerektirmesi gerekir.],
    kok: [Buna göre aşağıdaki sorulardan hangisi #strong[iki grubu karşılaştırmaya yönelik] bir araştırma sorusudur?],
    secenekler: (
      ("A", [6-A ve 6-B sınıflarındaki öğrencilerin haftalık spor yapma gün sayıları nasıldır?]),
      ("B", [Okul bahçesinde toplam kaç adet çınar ağacı vardır?]),
      ("C", [6-A sınıfı öğrencilerinin en sevdiği meyve hangisidir?]),
      ("D", [Türkiye’nin başkenti hangi şehirdir?]),
    ),
    layout_secenek: "4x1",
    dogru: "A",
    cozum: [
      1\. B ve D seçenekleri tek bir kesin cevaba sahip olduğu için araştırma sorusu değildir. \
      2\. C seçeneği yalnızca 6-A sınıfını betimlemeye yöneliktir. \
      3\. A seçeneği 6-A ve 6-B gibi iki farklı grubu karşılaştırmaya yönelik geçerli bir araştırma sorusudur.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S2 — MAT.6.5.1 (Kavrama)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir okul anketinde öğrencilere şu üç soru yöneltilmiştir: \
      #strong[I.] Evde beslediğiniz evcil hayvan sayısı kaçtır? \
      #strong[II.] Hangi müzik aletini çalmak istersiniz? \
      #strong[III.] Ailenizde yaşayan kişi sayısı kaçtır?],
    kok: [Bu sorularla elde edilen verilerin türleri sırasıyla aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [Kategorik – Nicel – Kategorik]),
      ("B", [Nicel – Nicel – Kategorik]),
      ("C", [Nicel – Kategorik – Nicel]),
      ("D", [Kategorik – Kategorik – Nicel]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. I (evcil hayvan sayısı) ve III (kişi sayısı) sayma yoluyla elde edildiği için nicel (kesikli) veridir. \
      2\. II (müzik aleti: gitar, bağlama, piyano vb.) nitelik belirttiği için kategorik veridir. \
      3\. Sıralama: Nicel – Kategorik – Nicel.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // S3 — MAT.6.5.1 (Uygulama, SVG)
  test_soru(
    3,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir masa tenisi kulübündeki 10 öğrencinin bir haftada oynadığı set sayıları aşağıdaki nokta grafiğinde verilmiştir.],
    gorsel: image("w14_s3_nokta_set.svg", height: 21mm),
    kok: [Buna göre veri grubunun #strong[aritmetik ortalamasından daha fazla] set oynayan kaç öğrenci vardır?],
    secenekler: (
      ("A", [3]),
      ("B", [4]),
      ("C", [5]),
      ("D", [6]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Veriler: 3, 3, 4, 4, 5, 5, 6, 6, 6, 8. Toplam set: 6 + 8 + 10 + 18 + 8 = 50. \
      2\. Aritmetik ortalama: 50 ÷ 10 = 5 set. \
      3\. 5’ten fazla set oynayanlar (6 set: 3 kişi, 8 set: 1 kişi): 3 + 1 = 4 öğrenci.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S4 — MAT.6.5.1 (Kavrama)
  test_soru(
    4,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir ortaokulda tüm öğrencilerin öğle yemeğinde en çok tercih ettiği çorba türünü belirlemek için anket yapılacaktır.],
    kok: [Toplanacak verilerin #strong[tüm okulu doğru yansıtması] için en uygun veri toplama planı hangisidir?],
    secenekler: (
      ("A", [Yalnızca 5-A sınıfındaki öğrencilere sormak]),
      ("B", [Yalnızca okulun basketbol takımındaki öğrencilere sormak]),
      ("C", [Yalnızca mercimek çorbası seven öğrencilere sormak]),
      ("D", [Her sınıf düzeyindeki tüm şubelerden rastgele eşit sayıda öğrenciye sormak]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. A, B ve C seçenekleri yalnızca belirli bir alt gruba yöneldiği için yanlı sonuç verir. \
      2\. D seçeneği tüm sınıf düzeylerini ve şubeleri rastgele temsil ettiğinden güvenilir ve doğru plandır.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S5 — MAT.6.5.1 (Uygulama)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir kırtasiyenin 9 gün boyunca sattığı defter sayıları sırasıyla 12, 18, 15, 12, 24, 15, 12, 16 ve 20 adettir.],
    kok: [Bu veri grubunun #strong[aritmetik ortalaması, ortancası ve tepe değeri] sırasıyla hangisidir?],
    secenekler: (
      ("A", [15 – 16 – 12]),
      ("B", [16 – 12 – 15]),
      ("C", [16 – 15 – 12]),
      ("D", [15 – 12 – 16]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. Küçükten büyüğe sıralama: 12, 12, 12, 15, 15, 16, 18, 20, 24. \
      2\. Aritmetik ortalama: 144 ÷ 9 = 16. Tam ortadaki 5. değer ortancadır: 15. \
      3\. En çok tekrar eden (3 kez) tepe değerdir: 12. Sıralama: 16 – 15 – 12.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  // S6 — MAT.6.5.1 (Uygulama, SVG)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir bilgi yarışmasına katılan 11 takımın aldığı puanlar aşağıdaki kök-yaprak gösteriminde verilmiştir.],
    gorsel: image("w14_s6_kok_yaprak_puan.svg", height: 21mm),
    kok: [Buna göre bu veri grubunun #strong[ortancası (medyan) ile açıklığının farkı] kaçtır?],
    secenekler: (
      ("A", [30]),
      ("B", [32]),
      ("C", [34]),
      ("D", [36]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Veriler (11 takım): 42, 45, 48, 51, 54, 56, 59, 60, 63, 67, 68. \
      2\. Ortanca (6. değer) = 56. Açıklık = 68 − 42 = 26. \
      3\. Fark: 56 − 26 = 30.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S7 — MAT.6.5.1 (Problem)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [7 kişilik bir yüzme takımının bir ayda katıldığı antrenman sayılarının ortalaması 16’dır. Antrenman sayısı 22 olan bir sporcu takımdan ayrılıp yerine başka bir sporcu katıldığında takımın yeni ortalaması 15 olmuştur.],
    kok: [Buna göre takıma yeni katılan sporcunun o ay katıldığı antrenman sayısı kaçtır?],
    secenekler: (
      ("A", [12]),
      ("B", [13]),
      ("C", [14]),
      ("D", [15]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. İlk toplam: 7 × 16 = 112. Ayrılan sporcu sonrası kalan 6 kişi toplamı: 112 − 22 = 90. \
      2\. Yeni 7 kişilik toplam: 7 × 15 = 105. \
      3\. Yeni katılan sporcunun antrenman sayısı: 105 − 90 = 15.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S8 — MAT.6.5.1 (Problem, SVG)
  test_soru(
    8,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir okuldaki 6. sınıf öğrencilerinin okula ulaşım tercihleri aşağıdaki sütun grafiğinde gösterilmiştir. Okul servisi araç başına en fazla 18 öğrenci taşıyabilmektedir.],
    gorsel: image("w14_s8_sutun_ulasim.svg", height: 20mm),
    kok: [Grafiğe göre aşağıdaki yorumlardan hangisi #strong[yanlıştır?]],
    secenekler: (
      ("A", [Ankete toplam 140 öğrenci katılmıştır.]),
      ("B", [Servisi kullanan öğrenciler 2 araçla okula taşınabilir.]),
      ("C", [Veri grubunun tepe değeri "Servis" kategorisidir.]),
      ("D", [Yürüyerek veya otobüsle gelenler toplamın yarısıdır.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Toplam: 42 + 50 + 28 + 20 = 140 (A doğru). En çok tercih edilen Servis’tir (C doğru). \
      2\. Yürüyerek + Otobüs = 42 + 28 = 70, toplamın yarısıdır (D doğru). \
      3\. 2 servis aracı 2 × 18 = 36 öğrenci taşır; 50 öğrenci için en az 3 araç gerekir (B yanlıştır).
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // S9 — MAT.6.5.1 (Muhakeme)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Küçükten büyüğe sıralı #strong[10, 11, 14, ■, 22, 27] veri grubunda ■ bir doğal sayıyı göstermektedir. Bu veri grubunun #strong[ortancası (medyan) 16]'dır.],
    kok: [Buna göre bu veri grubunun #strong[aritmetik ortalaması] kaçtır?],
    secenekler: (
      ("A", [17]),
      ("B", [18]),
      ("C", [19]),
      ("D", [20]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. 6 veri bulunduğundan ortanca, 3. ve 4. verilerin ortalamasıdır: (14 + ■) ÷ 2 = 16. \
      2\. 14 + ■ = 32 olduğundan ■ = 18 bulunur (sıralama bozulmaz). \
      3\. Toplam: 10 + 11 + 14 + 18 + 22 + 27 = 102. Aritmetik ortalama: 102 ÷ 6 = 17.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // S10 — MAT.6.5.1 (Muhakeme)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir sokaktaki 7 dükkânın bir günde sattığı ekmek sayıları #strong[40, 42, 44, 45, 46, 48 ve 155]'tir (son dükkân büyük bir fırındır).],
    kok: [Sokaktaki tipik bir dükkânın günlük satışını en iyi temsil eden ölçü ve nedeni hangisidir?],
    secenekler: (
      ("A", [Aritmetik ortalama (60); çünkü en yüksek satışı gösterir.]),
      ("B", [Açıklık (115); çünkü bütün verilerin toplamını verir.]),
      ("C", [Tepe değer; çünkü en çok tekrar eden sayı 155’tir.]),
      ("D", [Ortanca (45); çünkü 155 uç değeri ortalamayı (60) yukarı çekmiştir.]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. Aritmetik ortalama: 420 ÷ 7 = 60; Ortanca (4. değer) = 45’tir. \
      2\. 7 dükkândan 6’sı 40–48 arası satış yaparken 155 uç değeri ortalamayı 60’a yükseltmiştir. \
      3\. Bu nedenle uç değerden etkilenmeyen ortanca (45) tipik dükkânı en doğru temsil eder.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // S11 — MAT.6.5.1 (Analiz, SVG)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Mavi Kargo ve Turuncu Kargo firmalarının 6’şar paketi teslim etme süreleri aşağıdaki nokta grafiklerinde verilmiştir.],
    gorsel: image("w14_s11_nokta_kargo.svg", height: 21mm),
    kok: [Teslimat sürelerinin #strong[birbirine yakın ve öngörülebilir] olmasını isteyen bir müşteri hangi firmayı seçmelidir?],
    secenekler: (
      ("A", [Mavi Kargo; çünkü ortalaması Turuncu Kargo’dan küçüktür.]),
      ("B", [Turuncu Kargo; çünkü 1 günde teslimat yapabilmektedir.]),
      ("C", [Mavi Kargo; çünkü ortalamalar eşit (4) ve açıklığı (2) daha küçüktür.]),
      ("D", [Fark etmez; çünkü iki firmanın da açıklıkları eşittir.]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. Mavi Kargo (3, 4, 4, 4, 4, 5): Ortalama = 24 ÷ 6 = 4 gün, Açıklık = 5 − 3 = 2 gün. \
      2\. Turuncu Kargo (1, 2, 4, 4, 6, 7): Ortalama = 24 ÷ 6 = 4 gün, Açıklık = 7 − 1 = 6 gün. \
      3\. Ortalamalar eşit olup açıklığı küçük (2) olan Mavi Kargo daha tutarlıdır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // S12 — MAT.6.5.1 (Analiz)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Kerem, #strong[14, 22, 10, 18, 16] veri grubunun ortancasını ve açıklığını bulmak için şu adımları izlemiştir: \
      #strong[1\. Adım:] Ortadaki sayı 10 olduğu için ortanca 10’dur. \
      #strong[2\. Adım:] En büyük 22, en küçük 10 olduğundan açıklık 22 − 10 = 12’dir.],
    kok: [Kerem’in çözümündeki #strong[hata ve doğru sonuç] aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [Hata yoktur; ortanca 10 ve açıklık 12’dir.]),
      ("B", [1\. adımda verileri sıralamamıştır; doğru ortanca 16’dır.]),
      ("C", [2\. adımda çıkarma hatalıdır; doğru açıklık 14’tür.]),
      ("D", [Her iki adım da hatalıdır; ortanca 18 ve açıklık 8’dir.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Ortanca bulunmadan önce veriler küçükten büyüğe sıralanmalıdır: 10, 14, 16, 18, 22. \
      2\. Sıralı veride ortadaki 3. değer 16’dır; 1. adım hatalıdır. \
      3\. Açıklık: 22 − 10 = 12 olduğundan 2. adım doğrudur.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),
)
