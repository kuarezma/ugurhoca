#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "A", "C", "B", "D", "C", "B", "D", "A")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 44mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eksik Kenar",
      metin: [Dikdörtgen bir çerçevenin çevresi *46 cm*, kısa kenarı *9 cm*'dir.],
      gorsel: image("/m541/m541_s1.svg", width: sw),
      kok: [Uzun kenarı kaç santimetredir?],
      secenekler: (("A", [14]), ("B", [23]), ("C", [28]), ("D", [37])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [46 ÷ 2 = 23. 23 − 9 = *14 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Kenar Çifti",
      metin: [*58 cm* uzunluğundaki telin tamamıyla kenarları doğal sayı bir dikdörtgen yapılacaktır.],
      kok: [Aşağıdaki kenar çiftlerinden hangisi uygundur?],
      secenekler: (
        ("A", [11 – 17]), ("B", [13 – 18]), ("C", [12 – 17]), ("D", [14 – 16]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Yarı çevre 29 cm olmalı: 12 + 17 = *29*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kare Durumu",
      metin: [Çevresi *76 cm* olan bir dikdörtgenin bütün kenarları eşittir.],
      gorsel: image("/m541/m541_s3.svg", width: sw),
      kok: [Bu şeklin bir kenarı kaç santimetredir?],
      secenekler: (("A", [38]), ("B", [19]), ("C", [18]), ("D", [24])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [76 ÷ 4 = *19 cm*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kısa Kenar Üst",
      metin: [Çevresi *38 cm* olan bir dikdörtgenin kenarları doğal sayıdır.],
      kok: [Kısa kenar uzunluğu *en fazla* kaç santimetre olabilir?],
      secenekler: (("A", [7]), ("B", [8]), ("C", [10]), ("D", [9])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yarı çevre 19. En yakın çift *9 ve 10* cm.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Çift Sayma",
      metin: [Çevresi *32 cm*, kenarları pozitif doğal sayı olan farklı dikdörtgenler çiziliyor (kare dâhil).],
      kok: [Toplam kaç farklı dikdörtgen çizilebilir?],
      secenekler: (("A", [8]), ("B", [7]), ("C", [15]), ("D", [16])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Toplam 16: (1,15), (2,14), ..., (8,8) → *8* dikdörtgen.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kenar Farkı",
      metin: [Çevresi *54 cm* olan dikdörtgenin uzun kenarı kısa kenarından *5 cm fazladır*.],
      gorsel: image("/m541/m541_s6.svg", width: sw),
      kok: [Dikdörtgenin kenar uzunlukları hangisidir?],
      secenekler: (
        ("A", [10 – 17]), ("B", [12 – 15]), ("C", [11 – 16]), ("D", [13 – 18]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Yarı çevre 27. (27 − 5) ÷ 2 = 11 cm; diğeri 16 cm → *11 – 16*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Çevreyi Koruma",
      metin: [Kenarları *13 cm* ve *21 cm* olan pano, çevresi değişmeden kısa kenarı *4 cm uzatılarak* yeniden yapılıyor.],
      gorsel: image("/m541/m541_s7.svg", width: sw),
      kok: [Yeni şeklin diğer kenarı kaç santimetre olur?],
      secenekler: (("A", [25]), ("B", [17]), ("C", [18]), ("D", [21])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Yarı çevre = 13+21 = 34. Yeni kenar 17 → diğer kenar 34−17 = *17 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kat Koşulu",
      metin: [*50 cm* çevreli dikdörtgenin her kenarı *5 cm*'lik çubuklarla boşluksuz oluşturulacaktır.],
      kok: [Uygun kenar çiftlerinin *tamamı* hangisidir?],
      secenekler: (
        ("A", [Yalnız 5–20]), ("B", [Yalnız 10–15]),
        ("C", [5–20 ve 12–13]), ("D", [5–20 ve 10–15]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Toplam 25; ikisi de 5'in katı → *5–20 ve 10–15*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "En Küçük Alan",
      metin: [Çevresi *60 cm* olan dikdörtgen sebze yatağının kısa kenarı *en az 7 cm* olacaktır.],
      gorsel: image("/m541/m541_s9.svg", width: sw),
      kok: [Bu yatağın alanı *en az* kaç cm² olabilir?],
      secenekler: (("A", [29]), ("B", [154]), ("C", [161]), ("D", [225])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Toplam 30. En uzak çift 7–23 → 7 × 23 = *161 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "En Büyük Alan",
      metin: [*42 cm* uzunluğundaki şeritle kenarları doğal sayı bir dikdörtgen oluşturuluyor.],
      kok: [Bu dikdörtgenin alanı *en çok* kaç cm² olabilir?],
      secenekler: (("A", [108]), ("B", [110]), ("C", [100]), ("D", [121])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Toplam 21. En yakın doğal sayı çifti 10–11 → 10 × 11 = *110 cm²*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Koşullu Liste",
      metin: [Çevre *84 cm*. Kısa kenar *3'ün katı*, uzun kenar *en fazla 30 cm* ve şekil *kare olmayacak*.],
      kok: [Bu koşullara uygun kaç farklı tasarım yapılabilir?],
      secenekler: (("A", [2]), ("B", [4]), ("C", [5]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Toplam 42. Uygun çiftler: 12–30, 15–27, 18–24 (21–21 kare) → *3*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Alan Uçları",
      metin: [*44 cm* çevreli, *kare olmayan* tüm doğal sayı kenarlı dikdörtgenler inceleniyor.],
      kok: [En büyük alan ile en küçük alan arasındaki fark kaç cm²'dir?],
      secenekler: (("A", [99]), ("B", [100]), ("C", [120]), ("D", [121])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Toplam 22. En küçük: 1×21 = 21. En büyük: 10×12 = 120. Fark = *99 cm²*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "4", test: "3",
    konu: "GEOMETRİK NİCELİKLER",
    alt_konu: "Orta Düzey • Dikdörtgen Çevre ve Kenarlar • MAT.5.4.1",
    keys: keys, qr_path: "/m541/qr_m541.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
