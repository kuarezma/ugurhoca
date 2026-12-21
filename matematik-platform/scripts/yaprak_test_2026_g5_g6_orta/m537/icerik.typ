#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 43mm } else { 50mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eş Yarıçap",
      metin: [Yarıçapları *24 mm* olan iki çemberin merkezleri arası *MN = 30 mm*'dir.],
      gorsel: image("/m537/m537_s1.svg", width: sw),
      kok: [Kesişim noktası P ile kurulan MNP üçgeni hangisidir?],
      secenekler: (("A", [Eşkenar]), ("B", [İkizkenar]), ("C", [Çeşitkenar]), ("D", [Oluşmaz])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Kenarlar 24, 24, 30 mm → yalnız iki kenar eşit (*İkizkenar*).],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Karşılıklı Merkez",
      metin: [Yarıçapları *36 mm* olan iki çemberin her biri *diğerinin merkezinden* geçmektedir.],
      gorsel: image("/m537/m537_s2.svg", width: sw),
      kok: [Oluşan MNP üçgeni kenarlarına göre hangisidir?],
      secenekler: (("A", [Çeşitkenar]), ("B", [Oluşmaz]), ("C", [İkizkenar]), ("D", [Eşkenar])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [MN = 36 mm; MP = NP = MN = 36 mm → *Eşkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kenar Kıyaslama",
      metin: [Çizimde MP = 17 mm, NP = 23 mm ve MN = 28 mm olarak ölçülüyor.],
      gorsel: image("/m537/m537_s3.svg", width: sw),
      kok: [MNP üçgeninin kenarlarına göre türü nedir?],
      secenekler: (("A", [Çeşitkenar]), ("B", [Eşkenar]), ("C", [Oluşmaz]), ("D", [İkizkenar])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Üç kenar birbirinden farklı (6 < 28 < 40) → *Çeşitkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Dıştan Teğet",
      metin: [Yarıçapları *15 mm* ve *21 mm* olan iki çemberin merkez uzaklığı *36 mm*'dir.],
      gorsel: image("/m537/m537_s4.svg", width: sw),
      kok: [Bu çizimde MNP üçgeni için hangisi doğrudur?],
      secenekler: (("A", [Eşkenar]), ("B", [İkizkenar]), ("C", [Oluşmaz]), ("D", [Çeşitkenar])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [15 + 21 = 36 olduğundan çemberler dıştan teğettir; *üçgen oluşmaz*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Uygun Uzaklık",
      metin: [Yarıçapları *32 mm* ve *19 mm* olan iki çember çizilecektir.],
      kok: [Hangi merkez uzaklığında *ikizkenar üçgen* oluşur?],
      secenekler: (("A", [13 mm]), ("B", [51 mm]), ("C", [32 mm]), ("D", [12 mm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [13 < MN < 51 olmalı. *32 mm* ile kenarlar 32, 19, 32 olur.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Dinamik Değişim",
      metin: [Eş yarıçapları *26 mm* olan çemberlerin merkezleri arası *40 mm*'dir. N merkezi M'ye yaklaştırılıyor.],
      gorsel: image("/m537/m537_s6.svg", width: sw),
      kok: [Eşkenar üçgen elde etmek için N kaç mm hareket etmelidir?],
      secenekler: (("A", [14]), ("B", [26]), ("C", [40]), ("D", [66])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [MN = 26 olmalı → 40 − 26 = *14 mm* yaklaşır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "İki Kesişim",
      metin: [Yarıçaplar 43 mm ve 25 mm, MN = 34 mm'dir. Üst (P) ve alt (R) kesişimlerle iki ayrı üçgen kuruluyor.],
      gorsel: image("/m537/m537_s7.svg", width: sw),
      kok: [MNP ve MNR üçgenleri sırasıyla hangi türdedir?],
      secenekler: (
        ("A", [Eşkenar–Eşkenar]), ("B", [İkizkenar–Çeşitkenar]),
        ("C", [Çeşitkenar–İkizkenar]), ("D", [Çeşitkenar–Çeşitkenar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Her ikisinin kenarları 43, 25, 34 → *Çeşitkenar–Çeşitkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Küçük MN",
      metin: [Yarıçapları *12 mm* ve *29 mm* olan iki çember iki noktada kesişecektir (MN tam mm).],
      kok: [Bunun için *en küçük* MN uzaklığı kaç mm olmalıdır?],
      secenekler: (("A", [16]), ("B", [18]), ("C", [17]), ("D", [41])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [29 − 12 = 17 < MN < 41 → en küçük tam değer *18 mm*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Çaptan Yarıçapa",
      metin: [*Çapları* 54 mm ve 76 mm olan iki çemberin merkez uzaklığı *MN = 27 mm*'dir.],
      gorsel: image("/m537/m537_s9.svg", width: sw),
      kok: [Kurulan MNP üçgeninde hangi iki kenar eşittir?],
      secenekler: (("A", [MP – MN]), ("B", [NP – MN]), ("C", [MP – NP]), ("D", [Hiçbiri])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Yarıçaplar 27 ve 38 mm → *MP = MN = 27 mm*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ardışık Durum",
      metin: [İki eş çemberin yarıçapları *31 mm*'dir. Merkez uzaklığı sırasıyla *31 mm, 47 mm ve 62 mm* yapılıyor.],
      kok: [Üçgen türleri sırasıyla nasıl değişir? (Y: oluşmaz)],
      secenekler: (
        ("A", [İkiz–Eşkenar–Çeşit]), ("B", [Eşkenar–Çeşit–İkiz]),
        ("C", [İkiz–İkiz–Eşkenar]), ("D", [Eşkenar–İkiz–Y]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [31→Eşkenar, 47→İkizkenar, 62=31+31→Dıştan teğet (*Y*).],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Çoklu Eleme",
      metin: [Yarıçaplar *20 mm* ve *33 mm*'dir. MN için *13, 20, 33, 45, 52, 53* mm değerleri deneniyor.],
      kok: [Bu denemelerden kaç tanesinde *çeşitkenar* üçgen oluşur?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [13 ve 53 teğet. 20 ve 33 ikizkenar. *45 ve 52* çeşitkenar (*2*).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Koşul",
      metin: [1. panelde yarıçaplar *22 ve 37 mm*, 2. panelde *37 ve 48 mm*'dir. İkisinde de aynı merkez uzaklığı kullanılacaktır.],
      kok: [Hangi uzaklık *her iki panelde de* ikizkenar üçgen oluşturur?],
      secenekler: (("A", [22 mm]), ("B", [48 mm]), ("C", [37 mm]), ("D", [26 mm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [*37 mm*: (22, 37, 37) ve (37, 48, 37) → ikisi de ikizkenar!],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "2",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Kesişen Çemberler ve Üçgenler • MAT.5.3.7",
    keys: keys, qr_path: "/m537/qr_m537.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
