#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "C", "D", "A", "B", "A", "C", "B", "D")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Karşılıklı Yüzler",
      metin: [29×22×14 cm kapalı kutunun *yalnızca* 29 cm ve 14 cm ayrıtlı karşılıklı iki yüzüne etiket yapıştırılacaktır.],
      gorsel: image("/m746/m746_s1.svg", width: sw),
      kok: [Etiketlerin toplam alanı kaç santimetrekaredir?],
      secenekler: (("A", [406]), ("B", [616]), ("C", [1276]), ("D", [812])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2 × 29 × 14 = 2 × 406 = *812 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Taban Alanı",
      metin: [Hacmi *3128 cm³* olan prizma biçimindeki ahşap bloğun yüksekliği *46 cm*'dir.],
      gorsel: image("/m746/m746_s2.svg", width: sw),
      kok: [Bloğun zeminde kapladığı alan kaç santimetrekaredir?],
      secenekler: (("A", [3082]), ("B", [68]), ("C", [3174]), ("D", [143 888])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Taban Alanı = 3128 ÷ 46 = *68 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kapaksız Kutu",
      metin: [31×20×11 cm ölçülerinde *üst yüzü açık* bir düzenleyici kutu yapılacaktır (yapıştırma payı yok).],
      gorsel: image("/m746/m746_s3.svg", width: sw),
      kok: [En az kaç santimetrekare karton gerekir?],
      secenekler: (("A", [620]), ("B", [1122]), ("C", [1742]), ("D", [2362])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Taban: 31×20 = 620. Yan: 2×(31+20)×11 = 1122. Toplam = *1742 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Hacim Tahmini",
      metin: [38×51×21 cm ölçülerindeki kolinin her ayrıtı *en yakın onluğa* yuvarlanarak hacmi tahmin edilecektir.],
      gorsel: image("/m746/m746_s4.svg", width: sw),
      kok: [Tahmin edilen hacim kaç santimetreküptür?],
      secenekler: (("A", [40 000]), ("B", [2000]), ("C", [4000]), ("D", [42 000])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [40 × 50 × 20 = *40 000 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Su Seviyesi",
      metin: [İç tabanı 55×40 cm olan akvaryumun su yüksekliği 18 cm'den *27 cm*'ye çıkarılıyor.],
      gorsel: image("/m746/m746_s5.svg", width: sw),
      kok: [Akvaryuma kaç santimetreküp su eklenmiştir?],
      secenekler: (("A", [39 600]), ("B", [59 400]), ("C", [19 800]), ("D", [99 000])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [55 × 40 × (27 − 18) = 2200 × 9 = *19 800 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Bindirme Payı",
      metin: [Taban çevresi *114 cm*, yüksekliği *33 cm* olan kutunun dört yan yüzü tek parça kâğıtla sarılacaktır. Birleşim yerinde *2 cm* bindirme payı bırakılacaktır.],
      kok: [Kullanılacak kâğıdın alanı kaç santimetrekaredir?],
      secenekler: (("A", [3762]), ("B", [3764]), ("C", [3894]), ("D", [3828])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [(114 + 2) × 33 = 116 × 33 = *3828 cm²*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Tam Sığma",
      metin: [İç ölçüleri 56×41×30 cm olan sandığa, ayrıtı *8 cm* olan küp kutular ayrıtları paralel olacak biçimde yerleştirilecektir.],
      gorsel: image("/m746/m746_s7.svg", width: sw),
      kok: [Sandığa en fazla kaç küp kutu sığar?],
      secenekler: (("A", [105]), ("B", [134]), ("C", [140]), ("D", [126])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [56÷8 = 7, 41÷8 = 5 (kalanlı), 30÷8 = 3 (kalanlı). 7×5×3 = *105*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Birleşik Cisim",
      metin: [Yüzey alanları 920 cm² ve 1200 cm² olan iki blok, 180 cm²'lik eş yüzlerinden yapıştırılıyor.],
      gorsel: image("/m746/m746_s8.svg", width: if is_ogretmen { 48mm } else { 56mm }),
      kok: [Yeni cismin dış yüzey alanı kaç santimetrekaredir?],
      secenekler: (("A", [2120]), ("B", [1760]), ("C", [1940]), ("D", [1400])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [920 + 1200 − 2×180 = 2120 − 360 = *1760 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Boya Planı",
      metin: [Duvarları toplam 94 m², tavanı 54 m² olan odada 19 m² açıklık boyanmayacaktır. *İki kat* boya yapılacaktır. 1 kutu boya *45 m²* boyar.],
      kok: [En az kaç kutu boya alınmalıdır?],
      secenekler: (("A", [6]), ("B", [5]), ("C", [3]), ("D", [7])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(94 + 54 − 19) × 2 = 258 m². 258 ÷ 45 ≈ 5,73 → *6* kutu.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Oyuklu Blok",
      metin: [Dış taban alanı 250 cm², yüksekliği 36 cm olan bloktan, tabandan üste uzanan 64 cm² kesitli parça çıkarılıyor.],
      gorsel: image("/m746/m746_s10.svg", width: sw),
      kok: [Kalan ahşabın hacmi kaç santimetreküptür?],
      secenekler: (("A", [9000]), ("B", [2304]), ("C", [6696]), ("D", [8936])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(250 − 64) × 36 = 186 × 36 = *6696 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Malzeme Tasarrufu",
      metin: [
        Katlama paysız üretilecek iki kapalı kutunun bilgileri:
        #v(4pt)
        #table(
          columns: (0.7fr, 1.1fr, 1.1fr, 0.8fr),
          align: center + horizon,
          inset: 2.8pt,
          stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*Kutu*], [*Taban A.*], [*Taban Ç.*], [*h*],
          [K], [3600 cm²], [260 cm], [26 cm],
          [L], [3600 cm²], [244 cm], [26 cm],
        )
      ],
      kok: [L kutusunda K'ye göre kaç cm² *daha az* malzeme kullanılır?],
      secenekler: (("A", [16]), ("B", [416]), ("C", [832]), ("D", [0])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Tabanlar eşit. Fark: (260 − 244) × 26 = 16 × 26 = *416 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Kesim Genellemesi",
      metin: [Kesit alanı *S* olan prizma, tabanına paralel *k* farklı kesimle parçalara ayrılıyor (kayıp yok).],
      gorsel: image("/m746/m746_s12.svg", width: if is_ogretmen { 50mm } else { 58mm }),
      kok: [Parçaların toplam yüzey alanındaki artışı hangi ifade verir?],
      secenekler: (
        ("A", [k × S]), ("B", [(k + 1) × S]), ("C", [2 × (k + 1) × S]), ("D", [2 × k × S]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Her kesim *2 yeni yüz* oluşturur: artış = *2 × k × S*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "2",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Prizma Problemleri • MAT.7.4.6",
    keys: keys, qr_path: "/m746/qr_m746.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
