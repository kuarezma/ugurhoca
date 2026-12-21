#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "D", "A", "C", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Çarpma–Çıkarma",
      metin: [Her birinde *27 fidan* bulunan 8 kasadan *39 fidan* toprağa dikiliyor.],
      kok: [Kasalarda toplam kaç fidan kalır?],
      secenekler: (("A", [216]), ("B", [255]), ("C", [186]), ("D", [177])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [8 × 27 − 39 = 216 − 39 = *177* fidan.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Kalanlı Bölme",
      metin: [*146 boya kalemi*, 12'şerli tam kutulara yerleştiriliyor.],
      kok: [Kaç kalem kutu dışında kalır?],
      secenekler: (("A", [12]), ("B", [2]), ("C", [10]), ("D", [14])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [146 = 12 × 12 + *2* kalem artar.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Tahmin",
      metin: [Bir yürüyüş parkurunun etapları *325 m* ve *178 m*'dir. Her uzunluk *en yakın onluğa* yuvarlanarak toplanıyor.],
      kok: [Tahminî toplam uzunluk kaç metredir?],
      secenekler: (("A", [500]), ("B", [503]), ("C", [510]), ("D", [520])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [330 + 180 = *510 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Zihinden İşlem",
      metin: [*16 paketin* her birinde *25 rozet* bulunmaktadır.],
      kok: [Toplam kaç rozet vardır?],
      secenekler: (("A", [400]), ("B", [100]), ("C", [375]), ("D", [425])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(4 × 25) × 4 = 100 × 4 = *400* rozet.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Kalanı Yorumlama",
      metin: [*239 ziyaretçi*, her seferinde en fazla *32 kişi* taşıyan tekneyle karşıya geçecektir.],
      kok: [Tüm ziyaretçiler için *en az* kaç sefer gerekir?],
      secenekler: (("A", [7]), ("B", [8]), ("C", [9]), ("D", [15])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [7 × 32 = 224. Kalan 15 kişi için 1 sefer daha → *8* sefer.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Ters İşlem",
      metin: [Bir depodan 48'er ürünlük *6 koli* çıkarılıyor; sonra *57 ürün* ekleniyor. Depoda *139 ürün* kalıyor.],
      kok: [Başlangıçta depoda kaç ürün vardı?],
      secenekler: (("A", [82]), ("B", [196]), ("C", [288]), ("D", [370])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [139 − 57 + 288 = *370* ürün.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Bütçe Hesabı",
      metin: [Tanesi *95 TL* olan 3 albüm ve tanesi *65 TL* olan 2 çerçeve alınıp *500 TL* ödeniyor.],
      kok: [Alınacak para üstü kaç TL'dir?],
      secenekler: (("A", [85]), ("B", [150]), ("C", [215]), ("D", [415])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [500 − (285 + 130) = 500 − 415 = *85 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Paylaştırma",
      metin: [*1 554 cm* kurdelenin *114 cm*'si ayrılıyor; kalanı *9 eş parçaya* kesiliyor.],
      kok: [Bir parçanın uzunluğu kaç santimetredir?],
      secenekler: (("A", [144]), ("B", [154]), ("C", [160]), ("D", [172])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(1 554 − 114) ÷ 9 = 1 440 ÷ 9 = *160 cm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Zaman Aralığı",
      metin: [Her biri *38 dakika* süren *5 gösteri* arasında *7'şer dakika* ara verilmektedir.],
      kok: [İlk gösterinin başından sonuncunun bitimine kaç dakika geçer?],
      secenekler: (("A", [190]), ("B", [197]), ("C", [225]), ("D", [218])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [5 gösteri arasında *4* ara vardır: 5×38 + 4×7 = *218 dk*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "İşlem Zinciri",
      metin: [*1 248 elma* 24'erli kasalara konuyor. *13 kasa* ayrılıyor; kalan kasalar *3 tezgâha* eşit dağıtılıyor.],
      kok: [Her tezgâha kaç kasa düşer?],
      secenekler: (("A", [13]), ("B", [17]), ("C", [39]), ("D", [52])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 248 ÷ 24 = 52 kasa. (52 − 13) ÷ 3 = 39 ÷ 3 = *13 kasa*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ekonomik Seçim",
      metin: [Bir defterin tanesi *11 TL*, 10'lu paketi *84 TL*'dir. En az *73 defter* alınacaktır.],
      kok: [Yapılabilecek *en düşük* ödeme kaç TL'dir?],
      secenekler: (("A", [803]), ("B", [672]), ("C", [621]), ("D", [647])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [7 paket + 3 tekli = 588 + 33 = *621 TL*. (8 paket 672 TL.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "İki Aşamalı Bölme",
      metin: [Boncuklardan 18'erli 27 dizi yapılınca *11 boncuk* artıyor. Hepsi birleştirilip *43'ü ayrılıyor*; kalanla *14'erli bileklik* yapılıyor.],
      kok: [Kaç tam bileklik yapılır ve kaç boncuk artar?],
      secenekler: (
        ("A", [31 ve 11]), ("B", [32 ve 6]), ("C", [33 ve 5]), ("D", [35 ve 7]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [27×18+11 = 497. 497−43 = 454. 454 = 32×14 + 6 → *32 ve 6*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "1", test: "5",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Dört İşlem Problemleri • MAT.5.1.2",
    keys: keys, qr_path: "/m512/qr_m512.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
