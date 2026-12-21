#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.3pt } else { 7.6pt }
  let svg_w = if is_ogretmen { 36mm } else { 42mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Ön Görünüm",
      metin: [Eş küplerle şekildeki yapı oluşturulmuştur.],
      gorsel: image("/m741/m741_s1.svg", width: svg_w),
      kok: [Yapının *ön* görünümü hangisidir?],
      secenekler: (
        ("A", image("/m741/m741_s1_a.svg", width: 11.5mm)),
        ("B", image("/m741/m741_s1_b.svg", width: 11.5mm)),
        ("C", image("/m741/m741_s1_c.svg", width: 11.5mm)),
        ("D", image("/m741/m741_s1_d.svg", width: 11.5mm)),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Önden sütun maksimumları soldan sağa *2–2–3* (7 kare).],
      islem_alani: 2pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sağ Görünüm",
      metin: [Eş küplerle oluşturulan yapıya *sağ* (ok) tarafından bakılıyor.],
      gorsel: image("/m741/m741_s2.svg", width: svg_w),
      kok: [Oluşan görünüm kaç birim kareden oluşur?],
      secenekler: (("A", [4]), ("B", [8]), ("C", [12]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Sağ profil (önden arkaya): 1–4–2 → 1+4+2 = *7* kare.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Üst Görünüm",
      metin: [Yapının ön tarafı okla belirtilmiştir.],
      gorsel: image("/m741/m741_s3.svg", width: svg_w),
      kok: [Yukarıdan bakıldığında hangi görünüm elde edilir?],
      secenekler: (
        ("A", image("/m741/m741_s3_a.svg", width: 12mm)),
        ("B", image("/m741/m741_s3_b.svg", width: 12mm)),
        ("C", image("/m741/m741_s3_c.svg", width: 12mm)),
        ("D", image("/m741/m741_s3_d.svg", width: 12mm)),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Üstten dolu kareler (arkadan öne): 1 + 3 + 3 = 7 kare (*A*).],
      islem_alani: 2pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sol Bakış",
      metin: [Eş küplerden oluşan yapının *sol* tarafından fotoğrafı çekiliyor (ön okla gösterilmiştir).],
      gorsel: image("/m741/m741_s4.svg", width: svg_w),
      kok: [Fotoğraftaki yükseklikler soldan sağa (arkadan öne) nasıldır?],
      secenekler: (
        ("A", [2–3–1]), ("B", [2–3–2]), ("C", [1–3–2]), ("D", [0–1–2]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Satır maksimumları (arkadan öne): *1–3–2*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Görünüm Koruma",
      metin: [Yıldızlı (★) hücredeki kulenin üzerine 1 küp ekleniyor.],
      gorsel: image("/m741/m741_s5.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Ön ve sağ görünümlerden hangileri değişir?],
      secenekler: (
        ("A", [Yalnız ön]), ("B", [Yalnız sağ]), ("C", [Hiçbiri]), ("D", [İkisi de]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [1→2 olur. Sütun maks. 2, satır maks. 3 olduğundan *hiçbiri* değişmez.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Alan Farkı",
      metin: [Yapının ön ve sağ görünümleri kareli kâğıda çiziliyor.],
      gorsel: image("/m741/m741_s6.svg", width: svg_w),
      kok: [Ön görünümde sağdakinden kaç *fazla* kare vardır?],
      secenekler: (("A", [2]), ("B", [1]), ("C", [7]), ("D", [18])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ön: 3+1+4+2 = 10 kare. Sağ: 3+4+1 = 8 kare. Fark = *2*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Kule",
      metin: [Kat planındaki bir yükseklik (?) silinmiştir. Sağ görünüm yanda verilmiştir.],
      gorsel: image("/m741/m741_s7.svg", width: if is_ogretmen { 48mm } else { 56mm }),
      kok: [Sağ görünümün oluşması için *?* kaç olmalıdır?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [4]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Orta satırın sağ görünüm yüksekliği 3'tür: maks(1, ?, 2) = 3 → *? = 3*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kule Kaldırma",
      metin: [Kat planında taralı (4 küplük) kulenin *tamamı* kaldırılıyor.],
      gorsel: image("/m741/m741_s8.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Ön ve sağ görünümlerdeki toplam kare sayısı kaç azalır?],
      secenekler: (("A", [1]), ("B", [3]), ("C", [2]), ("D", [4])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ön: 2441→2431 (−1). Sağ: 443→423 (−2). Toplam *3* azalır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "İki Görünüm",
      metin: [Mevcut (0 olmayan) kulelerden birinin üzerine 1 küp konacaktır.],
      gorsel: image("/m741/m741_s9.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Kaç farklı kule seçilirse *hem ön hem sağ* görünüm değişir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Hem satır hem sütun maksimumu olan kuleler: *3* (orta) ve *2* (sağ-ön) → *2* kule.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yer Değişimi",
      metin: [*K* kulesi, işaretli başka bir kuleyle bütünüyle yer değiştirecektir.],
      gorsel: image("/m741/m741_s10.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Hangi seçimde ön, sağ ve üst görünümlerin *üçü de* korunur?],
      secenekler: (("A", [M]), ("B", [N]), ("C", [P]), ("D", [L])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [K ve *L* aynı sütundadır; satır maksimumları 4 ve 3 olarak kalır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "En Az Küp",
      metin: [Üst, ön ve sağ görünümleri verilen eş küplü yapı oluşturulacaktır.],
      gorsel: image("/m741/m741_s11.svg", width: if is_ogretmen { 52mm } else { 60mm }),
      kok: [Bu yapı *en az* kaç eş küple oluşturulabilir?],
      secenekler: (("A", [11]), ("B", [13]), ("C", [14]), ("D", [16])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [7 dolu hücre (7) + arka ve ön satırda 3 (4 ek) + sol ve sağ sütunda 2 (2 ek) = *13*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "En Çok Küp",
      metin: [Üç görünüm değişmeden eş küplü yapı yeniden kurulacaktır.],
      gorsel: image("/m741/m741_s12.svg", width: if is_ogretmen { 54mm } else { 62mm }),
      kok: [Yapıda *en çok* kaç eş küp kullanılabilir?],
      secenekler: (("A", [11]), ("B", [17]), ("C", [22]), ("D", [27])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Her dolu hücreye min(satır, sütun) yazılır: 2022 + 2320 + 0324 = 6+7+9 = *22*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "2",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Cisimlerin Görünümleri • MAT.7.4.1",
    keys: keys, qr_path: "/m741/qr_m741.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
