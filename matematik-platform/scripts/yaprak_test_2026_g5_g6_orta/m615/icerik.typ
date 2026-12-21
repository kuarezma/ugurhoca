#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.55pt, x: 0.45pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "D", "B", "C", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Yüzde Birler",
      metin: [Bir paketin kütlesi *6,482 kg*'dır.],
      kok: [8 rakamının basamak değeri kaç kilogramdır?],
      secenekler: (
        ("A", [#kesir("8", "10")]), ("B", [#kesir("8", "1000")]), ("C", [#kesir("8", "100")]), ("D", [8]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [8 yüzde birler basamağındadır → *#kesir("8", "100")* kg.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sıfırın İşlevi",
      metin: [Bir kapta *3 tam litre* ve *#kesir("9", "1000") litre* sıvı vardır.],
      kok: [Kaptaki toplam sıvı miktarı ondalık olarak kaç litredir?],
      secenekler: (("A", [3,009]), ("B", [3,09]), ("C", [3,9]), ("D", [3,0009])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3 + 0,009 = *3,009* L.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Çözümleme",
      metin: [Bir kumaş topunda *12,35 m* kumaş bulunmaktadır.],
      kok: [Doğru çözümleme aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [12 + #kesir("3", "100") + #kesir("5", "10")]),
        ("B", [12 + #kesir("35", "1000")]),
        ("C", [12 + #kesir("3", "10") + #kesir("5", "1000")]),
        ("D", [12 + #kesir("3", "10") + #kesir("5", "100")]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [12 + 0,3 + 0,05 = *12 + #kesir("3", "10") + #kesir("5", "100")*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Basamak Katı",
      metin: [Bisiklet sayacı *7,727 km* göstermektedir.],
      kok: [Onda birlerdeki 7'nin değeri, binde birlerdeki 7'nin kaç katıdır?],
      secenekler: (("A", [10]), ("B", [100]), ("C", [1000]), ("D", [7])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("7", "10") = #kesir("700", "1000") → 700 ÷ 7 = *100* kat.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Eşdeğer Kesir",
      metin: [Bir malzeme *2 kg*, *#kesir("4", "10") kg* ve *#kesir("6", "1000") kg*'lık parçalardan oluşuyor.],
      kok: [Toplamın paydası 1000 olan kesir gösterimi hangisidir?],
      secenekler: (
        ("A", [#kesir("2406", "1000")]), ("B", [#kesir("2460", "1000")]),
        ("C", [#kesir("2046", "1000")]), ("D", [#kesir("246", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [(2000 + 400 + 6) binde bir = *#kesir("2406", "1000")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Hassasiyet Farkı",
      metin: [İki koşu süresi *1,75 sn* ve *1,705 sn* olarak ölçülmüştür.],
      kok: [İki süre arasındaki fark kaç saniyedir?],
      secenekler: (
        ("A", [#kesir("5", "1000")]), ("B", [#kesir("45", "100")]),
        ("C", [#kesir("55", "1000")]), ("D", [#kesir("45", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [1,750 − 1,705 = 0,045 = *#kesir("45", "1000")* sn.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Kesir Toplamı",
      metin: [Uzunlukları *8,3 m*, *#kesir("17", "100") m* ve *#kesir("6", "1000") m* olan üç boru uç uca ekleniyor.],
      kok: [Toplam uzunluk kaç metredir?],
      secenekler: (("A", [8,376]), ("B", [8,476]), ("C", [8,323]), ("D", [8,976])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [8,300 + 0,170 + 0,006 = *8,476 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Tamamlama",
      metin: [Bir haznede *0,863 L* su vardır. Hedef miktar *#kesir("9", "10") L*'dir.],
      kok: [Hedefe ulaşmak için kaç litre daha su gerekir?],
      secenekler: (
        ("A", [#kesir("37", "100")]), ("B", [#kesir("47", "1000")]),
        ("C", [#kesir("37", "1000")]), ("D", [#kesir("137", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [0,900 − 0,863 = 0,037 = *#kesir("37", "1000")* L.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yeniden Gruplama",
      metin: [*9,052 m* ip; 9 tam m, *#kesir("4", "100") m* ve bir miktar binde bir olarak ayrılıyor.],
      kok: [Geriye kaç *binde bir* metre kalır?],
      secenekler: (("A", [2]), ("B", [8]), ("C", [48]), ("D", [12])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [52 binde bir − 40 binde bir = *12* binde bir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yer Değiştirme",
      metin: [*5,294* sayısı yerine onda ve yüzde birler rakamları yer değiştirilerek okunuyor.],
      kok: [Okunan değer gerçek değere göre ne kadar *artar*?],
      secenekler: (
        ("A", [#kesir("7", "100")]), ("B", [#kesir("63", "100")]),
        ("C", [#kesir("63", "1000")]), ("D", [#kesir("7", "10")]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [5,924 − 5,294 = 0,630 = *#kesir("63", "100")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Rakam",
      metin: [Silik etiket *14,□3□ kg*'dır. Silinen iki rakamın toplamı *9*'dur ve kütle *14 + #kesir("42", "100")* ile *14 + #kesir("45", "100")* arasındadır.],
      kok: [Doğru etiket değeri aşağıdakilerden hangisidir?],
      secenekler: (("A", [14,534]), ("B", [14,433]), ("C", [14,435]), ("D", [14,336])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [14,420 < *14,435* < 14,450 ve 4 + 5 = 9.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eldeli Çözümleme",
      metin: [Bir karışım *#kesir("11", "10") L*, *#kesir("24", "100") L* ve *#kesir("15", "1000") L* sıvıdan hazırlanıyor.],
      kok: [Toplamdaki *iki 5 rakamının* basamak değerleri toplamı kaç litredir?],
      secenekler: (
        ("A", [#kesir("55", "1000")]), ("B", [#kesir("55", "100")]),
        ("C", [#kesir("10", "1000")]), ("D", [#kesir("505", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [1,100 + 0,240 + 0,015 = 1,355. Değerleri: 0,05 + 0,005 = *#kesir("55", "1000")*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Ondalık Çözümleme • MAT.6.1.5",
    keys: keys, qr_path: "/m615/qr_m615.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
