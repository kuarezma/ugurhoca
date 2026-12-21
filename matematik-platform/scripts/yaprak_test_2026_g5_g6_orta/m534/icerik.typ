#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "C", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 42mm } else { 49mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Paralellik",
      metin: [Tren raylarının iki doğrusal izi düzlem boyunca her iki yönde uzatılıyor.],
      gorsel: image("/m534/m534_s1.svg", width: sw),
      kok: [Bu iki doğrunun birbirine göre durumu nedir?],
      secenekler: (("A", [Kesişen]), ("B", [Paralel]), ("C", [Çakışık]), ("D", [Dik])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Aralıkları sabit, ortak noktaları yoktur → *paralel*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çakışıklık",
      metin: [Aynı doğru üzerindeki P, R ve S noktaları kullanılarak *PR ve RS doğruları* farklı renklerle çiziliyor.],
      kok: [Bu iki doğrunun kaç ortak noktası vardır?],
      secenekler: (("A", [0]), ("B", [1]), ("C", [2]), ("D", [Sonsuz])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Üç nokta doğrudaş olduğundan doğrular çakışır → *sonsuz* ortak nokta.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Ters Açı",
      metin: [İki doğru kesişmektedir. Bir açıklık *47°* ölçülüyor.],
      gorsel: image("/m534/m534_s3.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Karşısındaki ters açı kaç derecedir?],
      secenekler: (("A", [47°]), ("B", [43°]), ("C", [133°]), ("D", [94°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ters açıların ölçüleri eşittir: *47°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Komşu Açı",
      metin: [Ortak O başlangıçlı OA, OB, OC ve OD ışınlarından *∠AOB* boyalıdır.],
      gorsel: image("/m534/m534_s4.svg", width: sw),
      kok: [Aşağıdakilerden hangisi ∠AOB açısına *komşudur*?],
      secenekler: (("A", [∠AOC]), ("B", [∠COD]), ("C", [∠BOC]), ("D", [∠AOD])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [OB ışını ortak, iç bölgeleri ayrık olan açı *∠BOC*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Tümler Açı",
      metin: [90° dik köşeli bir rafı destek çubuğu iki açıya ayırıyor; küçük açı *29°*'dir.],
      gorsel: image("/m534/m534_s5.svg", width: if is_ogretmen { 39mm } else { 45mm }),
      kok: [Büyük açı kaç derecedir?],
      secenekler: (("A", [151°]), ("B", [58°]), ("C", [61°]), ("D", [71°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [90° − 29° = *61°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Bütünler Açı",
      metin: [Açılır köprünün kolu yatay doğruyla bir tarafta *117°*'lik açı oluşturuyor.],
      gorsel: image("/m534/m534_s6.svg", width: sw),
      kok: [Diğer taraftaki komşu bütünler açı kaç derecedir?],
      secenekler: (("A", [63°]), ("B", [73°]), ("C", [27°]), ("D", [117°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [180° − 117° = *63°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Düzlem Bölgesi",
      metin: [İki paralel doğruyu üçüncü bir doğru kesiyor.],
      gorsel: image("/m534/m534_s7.svg", width: sw),
      kok: [Bu üç doğru düzlemi toplam kaç bölgeye ayırır?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Paraleller 3 şerit yapar; kesen her birini ikiye böler → *6* bölge.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kesişen Doğrular",
      metin: [Üç doğru aynı merkezden geçmektedir. Bu doğrulardan *biri siliniyor*.],
      gorsel: image("/m534/m534_s8.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Merkez etrafındaki açı bölgesi sayısı nasıl değişir?],
      secenekler: (
        ("A", [1 azalır]), ("B", [2 azalır]), ("C", [3 azalır]), ("D", [Değişmez]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [3 doğru 6 bölge, 2 doğru 4 bölge oluşturur → *2 azalır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Üç Doğru",
      metin: [Üç farklı doğrusal yolun *her çifti* ayrı bir noktada kesişmektedir.],
      kok: [Kesişim noktası ve kapalı üçgensel bölge sayıları sırasıyla kaçtır?],
      secenekler: (("A", [3 ve 1]), ("B", [3 ve 3]), ("C", [2 ve 1]), ("D", [1 ve 3])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Üçgen kenar doğruları *3* noktada kesişir ve *1* kapalı üçgen oluşturur.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ters ve Bütünler",
      metin: [Kesişen iki doğrunun oluşturduğu geniş açı *128°*'dir. İki dar bölgeye çiçek ekilecektir.],
      gorsel: image("/m534/m534_s10.svg", width: if is_ogretmen { 40mm } else { 47mm }),
      kok: [İki dar açının ölçüleri toplamı kaç derecedir?],
      secenekler: (("A", [52°]), ("B", [64°]), ("C", [128°]), ("D", [104°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Bir dar açı = 180° − 128° = 52°. İki dar açı = 52° + 52° = *104°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Üçlü Açı",
      metin: [Doğru açı (180°) üzerindeki üç komşu açıdan ikisi *41°* ve *63°*'dir.],
      gorsel: image("/m534/m534_s11.svg", width: sw),
      kok: [En büyük ve en küçük açı arasındaki fark kaç derecedir?],
      secenekler: (("A", [22°]), ("B", [28°]), ("C", [35°]), ("D", [76°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [3. açı = 180° − (41°+63°) = 76°. Fark = 76° − 41° = *35°*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ters Çıkarım",
      metin: [Düzlemde üç farklı doğru *tam 2 farklı noktada* kesişmektedir.],
      gorsel: image("/m534/m534_s12.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Hangi düzenek bu bilgiye uygundur?],
      secenekler: (("A", [I]), ("B", [II]), ("C", [III]), ("D", [IV])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Kesişim sayıları: I→0, *II→2*, III→1, IV→3.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "1",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • İki ve Üç Doğru Açıları • MAT.5.3.4",
    keys: keys, qr_path: "/m534/qr_m534.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
