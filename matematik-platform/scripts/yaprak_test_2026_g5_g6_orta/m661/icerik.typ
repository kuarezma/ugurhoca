#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.55pt, x: 0.45pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "C", "B", "D")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 44mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Göreli Sıklık",
      metin: [Bir çark *28 kez* çevrilmiş ve *11 kez* yıldız (★) gelmiştir.],
      gorsel: image("/m661/m661_s1.svg", width: if is_ogretmen { 30mm } else { 35mm }),
      kok: [Yıldız gelme olasılığının gözleme dayalı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("11", "17")]), ("B", [#kesir("11", "28")]), ("C", [#kesir("17", "28")]), ("D", [#kesir("1", "11")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Göreli sıklık = İstenen ÷ Toplam = *#kesir("11", "28")*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Tümleyen Olay",
      metin: [Geri konularak çekilen taşlardan *8*'i sarı, *13*'ü mor ve *16*'sı mavidir.],
      kok: [Bir sonraki çekişte *mavi gelmeme* olasılığı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("16", "37")]), ("B", [#kesir("13", "37")]), ("C", [#kesir("8", "21")]), ("D", [#kesir("21", "37")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Toplam 37. Mavi olmayan: 8 + 13 = 21 → *#kesir("21", "37")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Sıklık Hesabı",
      metin: [Bir robotun *45 atışındaki* isabet göreli sıklığı *#kesir("5", "9")*'dur.],
      kok: [Bu robot toplam kaç atışta isabet sağlamıştır?],
      secenekler: (("A", [25]), ("B", [20]), ("C", [9]), ("D", [40])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [45 ÷ 9 × 5 = 5 × 5 = *25* isabet.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kararlılaşma",
      metin: [10, 50, 200 ve 500 denemedeki başarı yüzdeleri grafikte verilmiştir.],
      gorsel: image("/m661/m661_s4.svg", width: sw),
      kok: [Deneme sayısı arttıkça hangi yorum desteklenir?],
      secenekler: (
        ("A", [Başarı kesinleşir]), ("B", [Oran hep azalır]),
        ("C", [Son oranlar yakınlaşır]), ("D", [Oran %50 olmalıdır]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Son fark yalnız 0,2 puandır → *son oranlar birbirine yakınlaşır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Örneklem",
      metin: [1. düzenek *24 atışta 15*, 2. düzenek *32 atışta 19* isabet sağlamıştır.],
      kok: [Hangi düzeneğin deneysel başarı oranı daha yüksektir?],
      secenekler: (
        ("A", [İkinci]), ("B", [Eşit]), ("C", [Birinci]), ("D", [Belirlenemez]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [#kesir("15", "24") = #kesir("60", "96") > #kesir("57", "96") = #kesir("19", "32") → *Birinci*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Veri Birleştirme",
      metin: [Aynı makine ilk *12 denemede 5*, sonraki *38 denemede 17* üçgen üretmiştir.],
      kok: [Tüm deneylere göre üçgen çıkma tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("11", "25")]), ("B", [#kesir("5", "12")]), ("C", [#kesir("17", "38")]), ("D", [#kesir("11", "19")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(5+17) ÷ (12+38) = #kesir("22", "50") = *#kesir("11", "25")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Oranı Koruma",
      metin: [*35 denemede 14 kez* zil çalmıştır. Ardından *20 deneme* daha yapılacaktır.],
      kok: [Göreli sıklığın değişmemesi için zil *kaç kez daha* çalmalıdır?],
      secenekler: (("A", [6]), ("B", [10]), ("C", [14]), ("D", [8])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("14", "35") = #kesir("2", "5"). 20 × #kesir("2", "5") = *8* kez. (Kontrol: #kesir("22", "55") = #kesir("2", "5").)],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Gelecek Tahmini",
      metin: [Aynı koşullarda *80 tohumun 23'ü* ilk gün filizlenmiştir.],
      kok: [240 tohumda *yaklaşık kaçının* ilk gün filizlenmesi beklenir?],
      secenekler: (("A", [57]), ("B", [69]), ("C", [80]), ("D", [171])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [240 = 3 × 80 → 23 × 3 = *69* tohum.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Geçerli Gözlem",
      metin: [*64 ölçümün 8'i hatalıdır*. Geçerli ölçümlerin *21'inde* alarm oluşmuştur.],
      kok: [Geçerli ölçümlere göre alarm olasılığı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("3", "8")]), ("B", [#kesir("21", "64")]), ("C", [#kesir("5", "8")]), ("D", [#kesir("8", "64")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Geçerli = 64 − 8 = 56. #kesir("21", "56") = *#kesir("3", "8")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Dalgalanma",
      metin: [İki serinin üç kontrol noktasındaki başarı yüzdeleri verilmiştir.],
      gorsel: image("/m661/m661_s10.svg", width: sw),
      kok: [Hangi seri *daha az* dalgalanmıştır?],
      secenekler: (("A", [R]), ("B", [Eşit]), ("C", [P]), ("D", [Belirlenemez])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [P açıklığı: 52−49 = 3 puan. R açıklığı: 56−44 = 12 puan → *P*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Hedef Sıklık",
      metin: [Bir oyun makinesinde *60 denemenin 27'sinde* ödül çıkmıştır. Sonraki denemelerin tamamında ödül çıkacaktır.],
      kok: [Ödül göreli sıklığının *#kesir("1", "2")* olması için kaç ek deneme gerekir?],
      secenekler: (("A", [3]), ("B", [6]), ("C", [9]), ("D", [12])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ödülsüz = 60−27 = 33. Eşitlenmek için 33 ödül gerekir: 33−27 = *6*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Örneklem Etkisi",
      metin: [K'de 25 denemede 12, L'de 250 denemede 120 başarı vardır. İkisine de *1 başarılı deneme* ekleniyor.],
      kok: [Hangi grubun göreli sıklığı *daha az* değişir?],
      secenekler: (
        ("A", [K]), ("B", [Eşit]), ("C", [İkisi de değişmez]), ("D", [L]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Başta ikisi %48. K→%50, L→≈%48,21 → Büyük örneklem (*L*) daha az etkilenir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "6", test: "2",
    konu: "VERİDEN OLASILIĞA",
    alt_konu: "Orta Düzey • Deneysel Olasılık • MAT.6.6.1",
    keys: keys, qr_path: "/m661/qr_m661.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
