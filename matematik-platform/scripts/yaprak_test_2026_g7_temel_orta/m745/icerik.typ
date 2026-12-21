#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "C", "B", "A", "D", "B", "A", "C")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let sw = if is_ogretmen { 50mm } else { 58mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Uygun Birim",
      metin: [Ayrıtı 1 m olan büyük küpün hacmi ile ayrıtı 1 dm olan küçük kabın sıvı kapasitesi, *sayısal değerleri 1* olacak şekilde yazılacaktır.],
      kok: [Sırasıyla hangi birimler seçilmelidir?],
      secenekler: (
        ("A", [m² ve L]), ("B", [m³ ve dL]), ("C", [m³ ve L]), ("D", [dm³ ve mL]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Büyük küp 1 m³, küçük kap 1 dm³ = *1 L* kapasitelidir.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sayaç Okuma",
      metin: [Bir su sayacının kullanım öncesi ve sonrası değerleri ekranda verilmiştir.],
      gorsel: image("/m745/m745_s2.svg", width: sw),
      kok: [Toplam kaç litre su kullanılmıştır?],
      secenekler: (("A", [26]), ("B", [0,026]), ("C", [2,6]), ("D", [260])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [2,438 − 2,412 = 0,026 m³. 1 m³ = 1000 L → *26 L*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kübik Dönüşüm",
      metin: [Bir metal parçanın hacmi *83 000 mm³* olarak ölçülmüştür.],
      kok: [Bu hacim kaç santimetreküptür?],
      secenekler: (("A", [0,083]), ("B", [830]), ("C", [8300]), ("D", [83])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [1 cm³ = 1000 mm³ → 83 000 ÷ 1000 = *83 cm³*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sıvı–Hacim",
      metin: [Bir ölçü kabında *37 dL* sıvı bulunmaktadır.],
      kok: [Sıvının kapladığı hacim kaç santimetreküptür?],
      secenekler: (("A", [37]), ("B", [3700]), ("C", [370]), ("D", [37 000])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [37 dL = 3700 mL = *3700 cm³*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Birimler",
      metin: [İki boya haznesinde *0,67 dm³* ve *58 cL* boya bulunmaktadır.],
      kok: [Haznelerdeki boya miktarlarının farkı kaç mililitredir?],
      secenekler: (("A", [9]), ("B", [612]), ("C", [1250]), ("D", [90])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [0,67 dm³ = 670 mL, 58 cL = 580 mL. Fark = *90 mL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Porsiyonlama",
      metin: [*0,036 m³* meyve suyu deposunun tamamı *75 cL*'lik şişelere doldurulacaktır.],
      kok: [Toplam kaç şişe tamamen dolar?],
      secenekler: (("A", [27]), ("B", [36]), ("C", [48]), ("D", [480])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [0,036 m³ = 36 L = 3600 cL. 3600 ÷ 75 = *48* şişe.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Su Taşırma",
      metin: [Bir taş tamamen suya batırıldığında su seviyesi 425 mL'den 472 mL'ye yükseliyor (su taşmıyor).],
      gorsel: image("/m745/m745_s7.svg", width: if is_ogretmen { 44mm } else { 52mm }),
      kok: [Taşın hacmi kaç *milimetreküptür*?],
      secenekler: (("A", [47]), ("B", [47 000]), ("C", [470]), ("D", [897 000])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [472 − 425 = 47 mL = 47 cm³ = *47 000 mm³*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Yakın Ölçüm",
      metin: [Bir karışım için hedef olarak *1,25 L* su gerekmektedir.],
      kok: [Aşağıdaki ölçümlerden hangisi hedefe *en yakındır*?],
      secenekler: (
        ("A", [124 cL]), ("B", [12 dL]), ("C", [1270 mL]), ("D", [1,31 dm³]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Hedef 1250 mL. A=1240 (fark *10 mL*), B=1200 (50), C=1270 (20), D=1310 (60).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Hatalı Kayıt",
      metin: [Aynı deponun kapasitesi dört farklı birimle kaydedilmiştir; kayıtlardan *biri* hatalıdır.],
      kok: [Hangi kayıt diğerlerinden farklı bir hacim gösterir?],
      secenekler: (
        ("A", [0,052 m³]), ("B", [520 dL]), ("C", [52 000 cm³]), ("D", [520 cL]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [A, B ve C = 52 L. *D = 520 cL = 5,2 L*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ardışık İşlem",
      metin: [4,6 L sıvı bulunan kaptan 28 dL alınıp ardından kaba 39 cL sıvı ekleniyor.],
      gorsel: image("/m745/m745_s10.svg", width: sw),
      kok: [Son durumda kapta kaç mililitre sıvı vardır?],
      secenekler: (("A", [1410]), ("B", [2190]), ("C", [4710]), ("D", [5700])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [4600 − 2800 + 390 = *2190 mL*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Yedek ve Kapasite",
      metin: [*0,085 m³* suyun en az *8750 cm³*'ü yedek tutulacaktır. Kalan su *25 dL*'lik kaplara doldurulacaktır.],
      kok: [En fazla kaç kap *tamamen* doldurulabilir?],
      secenekler: (("A", [30]), ("B", [31]), ("C", [34]), ("D", [37])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(85 000 − 8750) ÷ 2500 = 76 250 ÷ 2500 = 30,5 → *30* tam kap.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Dönüşüm Katsayısı",
      metin: [Bir ölçüm dL'den cL'ye, başka bir ölçüm cm³'ten mm³'e çevriliyor.],
      gorsel: image("/m745/m745_s12.svg", width: sw),
      kok: [İkinci dönüşümün çarpanı, birinci dönüşümün çarpanının kaç katıdır?],
      secenekler: (("A", [10]), ("B", [1000]), ("C", [100]), ("D", [0,01])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [dL → cL çarpanı *10*, cm³ → mm³ çarpanı *1000*. 1000 ÷ 10 = *100*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Hacim Ölçme Birimleri • MAT.7.4.5",
    keys: keys, qr_path: "/m745/qr_m745.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
