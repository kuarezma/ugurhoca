#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "C", "B", "A", "B", "D", "A", "C", "D", "A", "C", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 39mm } else { 46mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Kenar Türü",
      metin: [Bir çadırın ön yüzünün kenarları 7 cm, 7 cm ve 10 cm'dir.],
      gorsel: image("/m536/m536_s1.svg", width: sw),
      kok: [Bu üçgen kenarlarına göre hangisidir?],
      secenekler: (("A", [Eşkenar]), ("B", [Çeşitkenar]), ("C", [Dik açılı]), ("D", [İkizkenar])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Yalnız iki kenarı eşit olduğundan *ikizkenar*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Açı Türü",
      metin: [Gönye biçimindeki üçgenin iç açıları *32°, 58° ve 90°*'dir.],
      kok: [Bu üçgen açılarına göre hangi üçgendir?],
      secenekler: (("A", [Dar açılı]), ("B", [Geniş açılı]), ("C", [Dik açılı]), ("D", [Eşkenar])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Bir açısı 90° olduğundan *dik açılı* üçgendir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Dörtgen Türü",
      metin: [Bir saksının ön yüzünde *yalnız bir çift* karşılıklı kenar (AB ∥ CD) paraleldir.],
      gorsel: image("/m536/m536_s3.svg", width: sw),
      kok: [Bu dörtgenin özel adı nedir?],
      secenekler: (("A", [Kare]), ("B", [Yamuk]), ("C", [Dikdörtgen]), ("D", [Eşkenar dörtgen])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Yalnız bir çift kenarı paralel olan dörtgen *yamuktur*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Düzgün Çokgen",
      metin: [Bir rozetin *bütün kenarları ve bütün iç açıları* eşit olmalıdır.],
      kok: [Aşağıdaki şekillerden hangisi uygundur?],
      secenekler: (
        ("A", [Kare (5×5)]), ("B", [Dikdörtgen (3×8)]),
        ("C", [Eşkenar dörtgen (70°–110°)]), ("D", [Çeşitkenar üçgen (4–6–8)]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Hem tüm kenarları hem tüm açıları eşit olan *kare* düzgündür.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Üçgen Açısı",
      metin: [Üçgen bayrağın D açısı *46°*, E açısı *69°*'dir.],
      gorsel: image("/m536/m536_s5.svg", width: sw),
      kok: [Eksik olan F açısı kaç derecedir?],
      secenekler: (("A", [55°]), ("B", [65°]), ("C", [75°]), ("D", [115°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [180° − (46° + 69°) = 180° − 115° = *65°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Dörtgen Açısı",
      metin: [Dik yamuk şeklindeki çerçevenin K ve N açıları *90°*, M açısı *112°*'dir.],
      gorsel: image("/m536/m536_s6.svg", width: sw),
      kok: [L açısı kaç derecedir?],
      secenekler: (("A", [78°]), ("B", [112°]), ("C", [56°]), ("D", [68°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [360° − (90° + 90° + 112°) = *68°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Karşı Örnek",
      metin: [“Bütün kenarları eşit olan her dörtgen düzgündür.” görüşü, kenarları 9 cm olan eşkenar dörtgenle inceleniyor.],
      gorsel: image("/m536/m536_s7.svg", width: sw),
      kok: [Bu görüşü hangi gözlem çürütür?],
      secenekler: (
        ("A", [Açıların farklılığı]), ("B", [Dört köşesi olması]),
        ("C", [Kenarların eşitliği]), ("D", [İki köşegeni olması]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [64° ≠ 116° olduğu için düzgünlük bozulur (*açıların farklılığı*).],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Köşegenler",
      metin: [12×5 dikdörtgenin iki köşegeni 13'er cm, karenin iki köşegeni 10'ar cm ölçülüyor.],
      kok: [Her ikisinde de ortak gözlenen özellik hangisidir?],
      secenekler: (
        ("A", [Köşegenler diktir]), ("B", [Bütün kenarlar eşittir]),
        ("C", [Köşegenleri kendi içinde eşittir]), ("D", [Köşegenler 13 cm'dir]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [İkisinde de *köşegen uzunlukları kendi içinde eşittir*.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Eş Çevre",
      metin: [*84 cm* uzunluğundaki tel önce eşkenar üçgen, sonra kare biçimine getiriliyor.],
      kok: [Yeni şeklin bir kenarı kaç santimetre kısalır?],
      secenekler: (("A", [4]), ("B", [6]), ("C", [9]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [84÷3 = 28 cm, 84÷4 = 21 cm. Fark = *7 cm*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Sınıflandırma",
      metin: [İkizkenar RST üçgeninde taban açıları *54°*'şerdir (RT = ST).],
      gorsel: image("/m536/m536_s10.svg", width: sw),
      kok: [Bu üçgenin hem kenarlarına hem açılarına göre türü nedir?],
      secenekler: (
        ("A", [İkizkenar – dar]), ("B", [İkizkenar – geniş]),
        ("C", [Eşkenar – dar]), ("D", [Çeşitkenar – dik]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Tepe açısı = 180° − 108° = 72° (dar) → *İkizkenar – dar*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Köşegen Artışı",
      metin: [Bir kare kartonun tek köşesi düz kesilerek dışbükey *beşgen* elde ediliyor.],
      gorsel: image("/m536/m536_s11.svg", width: sw),
      kok: [Toplam köşegen sayısı kaç *artar*?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [3]), ("D", [5])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Karede 2, beşgende 5 köşegen vardır. Artış = 5 − 2 = *3*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Birleşik Şekil",
      metin: [Ortak AC tabanlı ABC (AB=BC, ∠B=74°) ve ADC (AD=DC, ∠D=66°) ikizkenar üçgenleri birleştiriliyor.],
      gorsel: image("/m536/m536_s12.svg", width: sw),
      kok: [Uçurtmanın ∠BAD açısı kaç derecedir?],
      secenekler: (("A", [106°]), ("B", [110°]), ("C", [114°]), ("D", [140°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [∠BAC = (180°−74°)÷2 = 53°. ∠CAD = (180°−66°)÷2 = 57°. \ Toplam = *110°*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "3",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çokgen Özellikleri • MAT.5.3.6",
    keys: keys, qr_path: "/m536/qr_m536.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
