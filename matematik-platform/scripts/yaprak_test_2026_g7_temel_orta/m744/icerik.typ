#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "B", "A", "D", "C", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Birim Küp Seçimi",
      metin: [Bir kutunun hacmi *santimetreküp* cinsinden ölçülecektir.],
      gorsel: image("/m744/m744_s1.svg", width: if is_ogretmen { 52mm } else { 59mm }),
      kok: [Hangi model ölçü birimi olarak kullanılmalıdır?],
      secenekler: (
        ("A", [1 cm² kare]), ("B", [1 cm'lik küp]), ("C", [1 cm çubuk]), ("D", [1 dm'lik küp]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [1 × 1 × 1 = 1 cm³ → *ayrıtı 1 cm olan küp* (B).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Birim Küp Sayma",
      metin: [4×3 tabanlı ve 5 katlı modelin içi tamamen birim küplerle doldurulmuştur.],
      gorsel: image("/m744/m744_s2.svg", width: sw),
      kok: [Modelde toplam kaç birim küp vardır?],
      secenekler: (("A", [12]), ("B", [20]), ("C", [15]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4 × 3 = 12 küp/kat. 12 × 5 = *60* birim küp.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Taban × Yükseklik",
      metin: [Bir prizmanın taban alanı *42 cm²*, yüksekliği *23 cm*'dir.],
      gorsel: image("/m744/m744_s3.svg", width: sw),
      kok: [Prizmanın hacmi kaç santimetreküptür?],
      secenekler: (("A", [966]), ("B", [65]), ("C", [42]), ("D", [1932])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [V = Taban Alanı × Yükseklik = 42 × 23 = *966 cm³*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Taban Değişimi",
      metin: [34, 6 ve 9 cm ayrıtlı bir prizma, *34 cm*'lik ayrıtı düşey olacak biçimde çevriliyor.],
      gorsel: image("/m744/m744_s4.svg", width: if is_ogretmen { 40mm } else { 46mm }),
      kok: [Yeni taban alanı kaç santimetrekaredir?],
      secenekler: (("A", [204]), ("B", [306]), ("C", [54]), ("D", [1836])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Düşey ayrıt 34 ise yeni taban 6 × 9 = *54 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Katman",
      metin: [Tam katmanların her birinde 26 küp vardır. 2 katman tamamlanmış, 3. katmana *17 küp* yerleştirilmiştir.],
      kok: [Şu ana kadar toplam kaç küp kullanılmıştır?],
      secenekler: (("A", [43]), ("B", [69]), ("C", [52]), ("D", [78])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [2 × 26 + 17 = 52 + 17 = *69* küp.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Hacim Artışı",
      metin: [Taban alanı 32 cm², hacmi 384 cm³ olan prizmaya aynı tabanlı *96 cm³*'lük bölüm ekleniyor.],
      gorsel: image("/m744/m744_s6.svg", width: sw),
      kok: [Yeni toplam yükseklik kaç santimetredir?],
      secenekler: (("A", [15]), ("B", [3]), ("C", [12]), ("D", [9])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(384 + 96) ÷ 32 = 480 ÷ 32 = *15 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eş Hacimli Taban",
      metin: [Taban alanı 16 cm², yüksekliği 15 cm olan prizmanın bütün küpleri, taban alanı 24 cm² olan prizmaya boşluksuz aktarılıyor.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m744/m744_s7.svg", width: 100%), image("/m744/m744_s7b.svg", width: 100%)),
      kok: [İkinci prizmanın yüksekliği kaç santimetredir?],
      secenekler: (("A", [8]), ("B", [15]), ("C", [23]), ("D", [10])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [V = 16 × 15 = 240. h₂ = 240 ÷ 24 = *10 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Çizgi ve Aralık",
      metin: [Modelde ardışık iki yatay çizgi arasında 1 katman vardır. Her katmanda *35 birim küp* bulunmaktadır.],
      gorsel: image("/m744/m744_s8.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Model toplam kaç birim küpten oluşur?],
      secenekler: (("A", [350]), ("B", [280]), ("C", [315]), ("D", [44])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [10 çizgi → 10 − 1 = 9 katman. 9 × 35 = *315* küp.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ayrıt Değişimi",
      metin: [Hacmi *153 cm³* olan prizmanın uzunluğu 2 katına, yüksekliği üçte birine getiriliyor. Genişliği sabit kalıyor.],
      gorsel: image("/m744/m744_s9.svg", width: if is_ogretmen { 50mm } else { 57mm }),
      kok: [Yeni hacim kaç santimetreküptür?],
      secenekler: (("A", [51]), ("B", [306]), ("C", [102]), ("D", [918])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [153 ÷ 3 × 2 = 51 × 2 = *102 cm³*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Hacim Farkı",
      metin: [Tabanları eş iki prizmanın yükseklik farkı *7 cm*, hacim farkı *133 cm³*'tür.],
      kok: [Prizmalardan birinin taban alanı kaç santimetrekaredir?],
      secenekler: (("A", [19]), ("B", [126]), ("C", [140]), ("D", [931])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Taban Alanı = Hacim Farkı ÷ Yükseklik Farkı = 133 ÷ 7 = *19 cm²*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "İki Yüzden Hacim",
      metin: [Bir prizmanın ön yüz alanı *48 cm²*, sağ yüz alanı *72 cm²* ve yüksekliği *12 cm*'dir.],
      gorsel: image("/m744/m744_s11.svg", width: sw),
      kok: [Prizmanın hacmi kaç santimetreküptür?],
      secenekler: (("A", [120]), ("B", [3456]), ("C", [24]), ("D", [288])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [En = 48÷12 = 4, Boy = 72÷12 = 6. V = 4 × 6 × 12 = *288 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Sıra",
      metin: [Şeffaf prizmanın yalnız taban katmanında (65 küp) ve arka duvar katmanında (104 küp) küp vardır. Ortak sırada *13 küp* bulunur.],
      gorsel: image("/m744/m744_s12.svg", width: sw),
      kok: [Bu iki katmanı kurmak için toplam kaç *farklı* küp kullanılmıştır?],
      secenekler: (("A", [169]), ("B", [156]), ("C", [143]), ("D", [104])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ortak sıra iki kez sayılmaz: 65 + 104 − 13 = *156* küp.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Hacim Bağıntısı • MAT.7.4.4",
    keys: keys, qr_path: "/m744/qr_m744.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
