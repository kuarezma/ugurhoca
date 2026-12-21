#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.0pt, x: 0.4pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "C", "B", "D", "A", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 55mm } else { 63mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Toplama",
      metin: [Bir kuş bakım merkezinde sabah #kesir("7", "12") kg, akşam #kesir("5", "18") kg yem kullanılıyor.],
      kok: [Toplam kaç kilogram yem kullanılmıştır?],
      secenekler: (
        ("A", [#kesir("31", "36")]), ("B", [#kesir("12", "30")]), ("C", [#kesir("17", "36")]), ("D", [#kesir("12", "36")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [#kesir("21", "36") + #kesir("10", "36") = *#kesir("31", "36")* kg.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çıkarma",
      metin: [Bir kostüm için ayrılan #kesir("19", "8") m kumaşın #kesir("3", "4") metresi yaka yapımında kullanılıyor.],
      kok: [Geriye kaç metre kumaş kalır?],
      secenekler: (
        ("A", [#kesir("16", "8")]), ("B", [#kesir("25", "8")]), ("C", [#kesir("13", "8")]), ("D", [#kesir("16", "4")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("19", "8") − #kesir("6", "8") = *#kesir("13", "8")* m.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Çarpma",
      metin: [Bir arıcı, #kesir("9", "14") kg balmumunun #kesir("7", "12")'sini mum yapımında kullanıyor.],
      kok: [Kullanılan balmumu kaç kilogramdır?],
      secenekler: (
        ("A", [#kesir("9", "14")]), ("B", [#kesir("3", "8")]), ("C", [#kesir("7", "12")]), ("D", [#kesir("54", "49")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("9", "14") × #kesir("7", "12") = #kesir("63", "168") = *#kesir("3", "8")* kg.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Bölme",
      metin: [Bir parfüm atölyesinde #kesir("27", "10") L esans, her biri #kesir("9", "20") L alan şişelere doldurulacaktır.],
      kok: [Tam olarak kaç şişe dolar?],
      secenekler: (
        ("A", [3]), ("B", [#kesir("243", "200")]), ("C", [#kesir("1", "6")]), ("D", [6]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("27", "10") ÷ #kesir("9", "20") = #kesir("27", "10") × #kesir("20", "9") = *6*.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sayı Doğrusu",
      metin: [Bir kazı robotu referans seviyesinin #kesir("7", "6") m altındayken #kesir("5", "3") m yukarı hareket ediyor.],
      gorsel: image("/m714/m714_s5.svg", width: svg_w),
      kok: [Robotun son konumu kaç metredir?],
      secenekler: (
        ("A", [−#kesir("17", "6")]), ("B", [−#kesir("1", "2")]), ("C", [#kesir("1", "2")]), ("D", [#kesir("17", "6")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [−#kesir("7", "6") + #kesir("10", "6") = #kesir("3", "6") = *#kesir("1", "2")* m.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Alan Modeli",
      metin: [Bir fidanlığın #kesir("3", "5")'i çiçeklere ayrılmıştır. Çiçek alanının #kesir("1", "4")'ünde bakım yapılıyor (taralı kısım).],
      gorsel: image("/m714/m714_s6.svg", width: svg_w),
      kok: [Bakım yapılmayan çiçek alanı fidanlığın kaçta kaçıdır?],
      secenekler: (
        ("A", [#kesir("3", "20")]), ("B", [#kesir("9", "20")]), ("C", [#kesir("12", "20")]), ("D", [#kesir("15", "20")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("3", "5") × #kesir("3", "4") = *#kesir("9", "20")* (12 yeşil kareden 9'u bakım dışı).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Çok Adımlı",
      metin: [Bir takı atölyesinde #kesir("29", "6") m telin #kesir("1", "3") metresi ayrılıyor. Kalan telin tamamı #kesir("3", "8") metrelik eş parçalara kesiliyor.],
      kok: [Toplam kaç parça tel elde edilir?],
      secenekler: (("A", [13]), ("B", [9]), ("C", [36]), ("D", [12])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Kalan: #kesir("29", "6") − #kesir("2", "6") = #kesir("27", "6") = #kesir("9", "2") m. \ #kesir("9", "2") ÷ #kesir("3", "8") = #kesir("9", "2") × #kesir("8", "3") = *12*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ters İşlem",
      metin: [#kesir("13", "5") kg reçelin bir bölümü 5 özdeş kavanoza eşit paylaştırılıyor. Geriye #kesir("7", "20") kg reçel kalıyor.],
      kok: [Bir kavanozda kaç kilogram reçel vardır?],
      secenekler: (
        ("A", [#kesir("9", "20")]), ("B", [#kesir("13", "25")]), ("C", [#kesir("17", "100")]), ("D", [#kesir("59", "100")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(#kesir("52", "20") − #kesir("7", "20")) ÷ 5 = #kesir("45", "20") ÷ 5 = *#kesir("9", "20")* kg.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "En Fazla Sayı",
      metin: [#kesir("22", "5") metrelik panoya genişliği #kesir("3", "5") m olan fotoğraflar diziliyor. Komşu fotoğraflar arasında #kesir("1", "20") m boşluk vardır (uçlarda yok).],
      gorsel: image("/m714/m714_s9.svg", width: svg_w),
      kok: [Panoya *en fazla* kaç fotoğraf sığar?],
      secenekler: (("A", [5]), ("B", [7]), ("C", [6]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [6 foto: 6×#kesir("12", "20")+5×#kesir("1", "20") = #kesir("77", "20") ≤ #kesir("88", "20"). \ 7 foto: #kesir("90", "20") > #kesir("88", "20") → *6*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Strateji",
      metin: [8 çizim setinin her birinde #kesir("11", "4") TL'lik kalem ve #kesir("5", "4") TL'lik silgi vardır. Toplam tutar *8·(#kesir("11", "4") + #kesir("5", "4"))* veya *8·#kesir("11", "4") + 8·#kesir("5", "4")* ile hesaplanıyor.],
      kok: [İki yöntemin ortak sonucu kaç TL'dir?],
      secenekler: (("A", [32]), ("B", [27]), ("C", [22]), ("D", [12])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [I: 8 × #kesir("16", "4") = 8 × 4 = *32*. II: 22 + 10 = *32* TL.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Genelleme",
      metin: [Uzunluğu #kesir("7", "8") m olan çatı levhaları, komşu levhalar #kesir("1", "8") m üst üste gelecek şekilde diziliyor.],
      gorsel: image("/m714/m714_s11.svg", width: svg_w),
      kok: [*n* levhanın kapladığı toplam uzunluğu veren ifade hangisidir?],
      secenekler: (
        ("A", [#kesir("6n", "8")]), ("B", [#kesir("7n", "8")]), ("C", [#kesir("6n+2", "8")]), ("D", [#kesir("6n+1", "8")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [n levhada (n−1) örtüşme olur: #kesir("7n", "8") − #kesir("n−1", "8") = *#kesir("6n+1", "8")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Karşı Örnek",
      metin: [“Sıvı miktarı 2 katına çıkarsa tamamen dolan kap sayısı da 2 katına çıkar.” deniyor. Başta #kesir("11", "8") L sıvı ve #kesir("1", "2") L'lik kaplar vardır.],
      kok: [Sıvı 2 katına çıkarıldığında *kaç kap tamamen dolar*?],
      secenekler: (("A", [4]), ("B", [5]), ("C", [6]), ("D", [2])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Başta #kesir("11", "8") ÷ #kesir("1", "2") = 2,75 (2 kap). Sonra #kesir("22", "8") ÷ #kesir("1", "2") = 5,5 → *5* tam kap.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "3",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Rasyonel İşlemler ve Problem • MAT.7.1.4",
    keys: keys, qr_path: "/m714/qr_m714.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
