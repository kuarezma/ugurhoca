#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "A", "D", "B", "C", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Gösterim Toplama",
      metin: [Bir kaba *#kesir("1", "2") L* elma suyu ve *0,35 L* üzüm suyu dökülüyor.],
      kok: [Oluşan karışım kaç litredir?],
      secenekler: (("A", [0,15]), ("B", [0,85]), ("C", [0,40]), ("D", [0,70])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [0,50 + 0,35 = *0,85 L*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Yüzdeden Kalan",
      metin: [*84 koltuklu* bir salonda koltukların *%25*'i boştur.],
      kok: [Salonda kaç koltuk *doludur*?],
      secenekler: (("A", [21]), ("B", [59]), ("C", [42]), ("D", [63])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Boş: 84 ÷ 4 = 21. Dolu: 84 − 21 = *63* koltuk.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Ondalık Bölme",
      metin: [*3,6 L* limonata, *0,3 L*'lik bardaklara tamamen doldurulacaktır.],
      kok: [Toplam kaç bardak tamamen dolar?],
      secenekler: (("A", [12]), ("B", [1,08]), ("C", [3,3]), ("D", [120])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3,6 ÷ 0,3 = 36 ÷ 3 = *12* bardak.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kesir Çıkarma",
      metin: [Bir deponun *#kesir("7", "9")*'u doludur. Kapasitesinin *#kesir("2", "9")*'u kadar su kullanılıyor.],
      kok: [Deponun kaçta kaçı dolu kalır?],
      secenekler: (
        ("A", [#kesir("2", "9")]), ("B", [#kesir("4", "9")]), ("C", [#kesir("5", "9")]), ("D", [1]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("7", "9") − #kesir("2", "9") = *#kesir("5", "9")*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Alışveriş",
      metin: [Kilogramı *37,50 TL* olan armuttan *2,4 kg* alınıp *100 TL* ödeniyor.],
      kok: [Alınacak para üstü kaç TL'dir?],
      secenekler: (("A", [10]), ("B", [90]), ("C", [25]), ("D", [62,50])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [37,50 × 2,4 = 90 TL. Para üstü: 100 − 90 = *10 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Yüzde ve Kesir",
      metin: [*150 taşın* *%40*'ı mavi, *#kesir("3", "10")*'u sarı, kalanı yeşildir.],
      kok: [Toplam kaç yeşil taş vardır?],
      secenekler: (("A", [60]), ("B", [105]), ("C", [90]), ("D", [45])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Mavi 60, sarı 45. Yeşil: 150 − 105 = *45* taş.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Parçadan Bütüne",
      metin: [Bir sulama kabının *#kesir("3", "5")*'inde *1,8 L* su bulunmaktadır.],
      kok: [Kabın *tam dolması* için kaç litre daha su gerekir?],
      secenekler: (("A", [1,08]), ("B", [1,2]), ("C", [3]), ("D", [0,6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [1 parça = 1,8 ÷ 3 = 0,6 L. Kalan 2 parça = *1,2 L*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "İndirim Kıyaslama",
      metin: [Aynı çanta 1. mağazada *240 TL* üzerinden *%15 indirimli* ve *16 TL kargoludur*. 2. mağazada kargo dâhil *225 TL*'dir.],
      kok: [1. mağaza kaç TL *daha ucuzdur*?],
      secenekler: (("A", [16]), ("B", [21]), ("C", [5]), ("D", [36])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [240 − 36 + 16 = 220 TL. Fark: 225 − 220 = *5 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Tam Parça",
      metin: [*5,25 m* kurdelenin *0,60 m*'si ayrılıyor. Kalanından *#kesir("3", "4") m*'lik parçalar kesiliyor.],
      kok: [En fazla kaç *tam* parça elde edilir?],
      secenekler: (("A", [7]), ("B", [6,2]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4,65 ÷ 0,75 = 6,2 → *6* tam parça.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yüzde Bulma",
      metin: [*2,2 kg* hamurun *1,43 kg*'ı kurabiye yapımında kullanılıyor.],
      kok: [Hamurun *yüzde kaçı* kullanılmıştır?],
      secenekler: (("A", [%35]), ("B", [%65]), ("C", [%77]), ("D", [%6,5])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [143 ÷ 220 = 0,65 = *%65*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ardışık Dağıtım",
      metin: [*320 kitabın* ilk gün *%35*'i, ikinci gün kalanların *#kesir("5", "8")*'i dağıtılıyor.],
      kok: [Son durumda kaç kitap kalır?],
      secenekler: (("A", [8]), ("B", [130]), ("C", [78]), ("D", [208])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [1. gün sonrası: 320 − 112 = 208. 2. gün sonrası: 208 × #kesir("3", "8") = *78*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Kampanya Bütçesi",
      metin: [Rozetin tanesi *7,50 TL*'dir. Her tam *dörtlü gruba %20 indirim* uygulanır; kalanlar tam fiyatlıdır. Bütçe *91,50 TL*'dir.],
      kok: [En fazla kaç rozet alınabilir?],
      secenekler: (("A", [14]), ("B", [12]), ("C", [15]), ("D", [16])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 dörtlü = 30 × 0,8 = 24 TL. 3 dörtlü + 2 tekli = 72 + 15 = 87 TL → *14* rozet.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "2",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Kesir, Ondalık ve Yüzde • MAT.6.1.7",
    keys: keys, qr_path: "/m617/qr_m617.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
