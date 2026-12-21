#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Çarpan İlişkisi",
      metin: [Bir makine *7 × 13 → 91* işlemini üreterek sonucu ekrana yazıyor.],
      kok: [Bu işleme göre aşağıdaki ifadelerden hangisi *doğrudur*?],
      secenekler: (
        ("A", [91, 7'nin çarpanıdır.]), ("B", [13, 91'in çarpanıdır.]),
        ("C", [7, 13'ün katıdır.]), ("D", [13, 91'in katıdır.]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [91 ÷ 13 = 7 olduğundan *13, 91'in çarpanıdır*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Ritmik İlerleme",
      metin: [Bir kurbağa sayı doğrusunda eşit sıçramalarla *0, 11, 22, 33, □, 55* noktalarına basıyor.],
      gorsel: image("/m611/m611_s2.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Silinen □ sayısı kaçtır?],
      secenekler: (("A", [33]), ("B", [45]), ("C", [55]), ("D", [44])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Her sıçrama +11'dir: 33 + 11 = *44*. (Kontrol: 44 + 11 = 55.)],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Hata Bulma",
      metin: [50'nin çarpanları olarak yazılan yapraklardan *biri hatalıdır*.],
      gorsel: image("/m611/m611_s3.svg", width: if is_ogretmen { 31mm } else { 37mm }),
      kok: [Hangi yaprak çıkarılmalıdır?],
      secenekler: (("A", [20]), ("B", [10]), ("C", [25]), ("D", [50])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [50 = 2 × 20 + 10 olduğundan *20* sayısı 50'yi tam bölmez.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sonraki Kat",
      metin: [Her başarılı atış *17 puandır*. Bir oyuncunun şu an *102 puanı* vardır.],
      kok: [Bir başarılı atış daha yaparsa puanı kaç olur?],
      secenekler: (("A", [85]), ("B", [103]), ("C", [119]), ("D", [136])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [102 = 6 × 17 → 7 × 17 = 102 + 17 = *119*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Parçalama",
      metin: [*78 cm* uzunluğundaki kurdele, hiç artmayacak biçimde eşit uzunlukta parçalara ayrılacaktır.],
      kok: [Bir parçanın uzunluğu aşağıdakilerden hangisi *olamaz*?],
      secenekler: (("A", [6 cm]), ("B", [13 cm]), ("C", [12 cm]), ("D", [26 cm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [78 = 6 × 13 = 3 × 26'dır; 12 × 6 = 72 olduğundan *12 cm olamaz*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kat Eksiltme",
      metin: [Her ruloda *23 bilet* vardır. Toplam *230 biletten 46'sı* kullanılıyor.],
      kok: [Kalan biletler kaç *tam ruloya* eşittir?],
      secenekler: (("A", [8]), ("B", [9]), ("C", [10]), ("D", [12])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [230 − 46 = 184; 184 ÷ 23 = *8* tam rulo.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "En Yakın Kat",
      metin: [*103 rozet*, on dörderli tam paketler hâline getirilecektir. Rozet eklenebilir veya çıkarılabilir.],
      kok: [Bunun için gereken *en az değişiklik* hangisidir?],
      secenekler: (
        ("A", [3 çıkar]), ("B", [9 ekle]), ("C", [5 ekle]), ("D", [5 çıkar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [14 × 7 = 98 (fark 5); 14 × 8 = 112 (fark 9). En az: *5 çıkar*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sınırlı Çarpan",
      metin: [Bir robot *96 m*'lik yolu eşit sıçramalarla tamamlıyor. Her sıçrama *10 m'den büyük, 25 m'den küçük* ve tam metredir.],
      kok: [Kaç farklı sıçrama uzunluğu mümkündür?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [96 = 12 × 8 = 16 × 6 = 24 × 4 → *3* farklı (12, 16, 24 m).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Karşı Örnek",
      metin: [“5'in her pozitif katı, 15'in de katıdır.” iddiası ortaya atılıyor.],
      kok: [Aşağıdaki sayılardan hangisi bu iddiayı *çürütür*?],
      secenekler: (("A", [35]), ("B", [45]), ("C", [60]), ("D", [75])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [35 = 5 × 7 olduğu hâlde 15'in katı değildir → *35*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Başlangıç Noktası",
      metin: [Bir ritimde *1. vuruşta* zil çalıyor. Sonrasında *her 8 vuruşta bir* tekrar çalıyor.],
      kok: [İlk *74 vuruşta* zil toplam kaç kez çalar?],
      secenekler: (("A", [8]), ("B", [9]), ("C", [11]), ("D", [10])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [1, 9, 17, 25, 33, 41, 49, 57, 65, 73 → toplam *10* kez.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Koşullu Paket",
      metin: [Bir albümde dokuzlu paketlerden çıkan çıkartmalar ve ayrıca *4 hediye* çıkartma vardır. Toplam sayı *80 ile 100 arasında* ve *tektir*.],
      kok: [Albümde toplam kaç çıkartma vardır?],
      secenekler: (("A", [81]), ("B", [85]), ("C", [90]), ("D", [94])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [9 × 9 + 4 = *85* (tek). 9 × 10 + 4 = 94 (çift).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Kat Dizisi",
      metin: [Ekranlarda aynı doğal sayının artan sırayla dört ardışık katı gösteriliyor.],
      gorsel: image("/m611/m611_s12.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Üçüncü ekranda (?) hangi sayı vardır?],
      secenekler: (("A", [144]), ("B", [150]), ("C", [156]), ("D", [160])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [168 − 132 = 36; üç aralık 12'şer → 132, 144, *156*, 168.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Çarpanlar ve Katlar • MAT.6.1.1",
    keys: keys, qr_path: "/m611/qr_m611.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
