#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "B", "A", "C", "B", "D", "C", "A")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 48mm } else { 56mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Karşıt Yüzler",
      metin: [Verilen açınım katlanarak kapalı bir kutu oluşturuluyor.],
      gorsel: image("/m742/m742_s1.svg", width: sw),
      kok: [2 numaralı yüzün karşısına hangi yüz gelir?],
      secenekler: (("A", [1]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Yan şeritte bir yüz atlanır: (1,3), *(2,4)* ve (5,6) karşılıklıdır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Eş Kapaklar",
      metin: [Açınımdaki koyu renkli iki kapak renkli kartondan kesilecektir (ölçüler cm).],
      gorsel: image("/m742/m742_s2.svg", width: sw),
      kok: [Renkli kartonların toplam alanı kaç cm²'dir?],
      secenekler: (("A", [80]), ("B", [40]), ("C", [48]), ("D", [30])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Kapak alanı 8 × 5 = 40 cm². İki kapak = *80 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Yüzey Alanı",
      metin: [Ölçüleri cm cinsinden verilen açınımın tamamı kullanılacaktır.],
      gorsel: image("/m742/m742_s3.svg", width: sw),
      kok: [Oluşan prizmanın yüzey alanı kaç cm²'dir?],
      secenekler: (("A", [50]), ("B", [72]), ("C", [112]), ("D", [100])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2 × (7·4 + 7·2 + 4·2) = 2 × (28+14+8) = *100 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eksik Kapak",
      metin: [Üst kapak takılmış, alt kapak henüz eklenmemiştir.],
      gorsel: image("/m742/m742_s4.svg", width: sw),
      kok: [Eksik alt kapak hangi kenara eklenmelidir?],
      secenekler: (
        ("A", [3'ün üstü]), ("B", [2'nin altı]), ("C", [4'ün üstü]), ("D", [2'nin üstü]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Alt açıklığı yalnız *2'nin altına* eklenen kapak kapatır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Açınım",
      metin: [Aynı prizma iki farklı yüzü taban alınarak açılmıştır (cm).],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s5.svg", width: 100%), image("/m742/m742_s5b.svg", width: 100%)),
      kok: [II'nin renkli yan şerit alanı I'inkinden kaç cm² fazladır?],
      secenekler: (("A", [30]), ("B", [120]), ("C", [252]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [I: 2×16×3 = 96. II: 2×13×6 = 156. Fark = *60 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Yüz",
      metin: [Açınımdaki beyaz (1 no'lu) yüz dışındaki beş renkli yüzün toplam alanı *194 cm²*'dir.],
      gorsel: image("/m742/m742_s6.svg", width: sw),
      kok: [Kutunun tamamının yüzey alanı kaç cm²'dir?],
      secenekler: (("A", [214]), ("B", [238]), ("C", [249]), ("D", [282])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Beyaz yüz 11×4 = 44 cm². Toplam = 194+44 = *238 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Beş Yüz Kaplama",
      metin: [Bir kutunun çarpı işaretli alt yüzü hariç bütün yüzleri kaplanacaktır (cm).],
      gorsel: image("/m742/m742_s7.svg", width: sw),
      kok: [Kaç cm² kaplama gerekir?],
      secenekler: (("A", [198]), ("B", [114]), ("C", [141]), ("D", [282])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Tam alan 2×(84+36+21) = 282. Alt yüz (84) çıkar: *198 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Pencere Kesme",
      metin: [Kartondan 1. ve 3. yüzlerdeki *2×3 cm*'lik iki eş pencere kesilip çıkarılıyor.],
      gorsel: image("/m742/m742_s8.svg", width: sw),
      kok: [Kalan kartonun alanı kaç cm²'dir?],
      secenekler: (("A", [230]), ("B", [236]), ("C", [224]), ("D", [212])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Tam alan 2×(48+40+30) = 236. İki pencere 2×6 = 12. Kalan = *224 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yükseklik Artışı",
      metin: [Tabanı 13×4 cm olan prizmanın yüksekliği 2 cm'den *5 cm*'ye çıkarılıyor (3 cm artış).],
      gorsel: image("/m742/m742_s9.svg", width: sw),
      kok: [Yüzey alanı kaç cm² artar?],
      secenekler: (("A", [51]), ("B", [102]), ("C", [78]), ("D", [170])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Tabanlar değişmez. Çevre × Δh = 2×(13+4)×3 = 34×3 = *102 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "İki Açınım",
      metin: [Yan şerit alanları eşit olan K ve L kutularının açınımları verilmiştir (cm).],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s10.svg", width: 100%), image("/m742/m742_s10b.svg", width: 100%)),
      kok: [K'nin toplam yüzey alanı L'ninkinden kaç cm² fazladır?],
      secenekler: (("A", [0]), ("B", [18]), ("C", [90]), ("D", [36])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yan alanlar 120'şer. Kapak farkı: 2×(54 − 36) = *36 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Kısmi Ölçü",
      metin: [Açınımda ortak kenarlı *14×5* ve *5×3* yüzlerin ölçüleri okunabilmektedir (cm).],
      gorsel: image("/m742/m742_s11.svg", width: sw),
      kok: [Altı yüzün toplam alanı kaç cm²'dir?],
      secenekler: (("A", [127]), ("B", [170]), ("C", [254]), ("D", [310])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Üçüncü ayrıt 3 cm → yüz 14×3 = 42. Toplam 2×(70+15+42) = *254 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Karton Artığı",
      metin: [Aynı 8×3×2 cm kutunun iki açınımı kesikli dış dikdörtgen kartonlardan kesilecektir.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s12.svg", width: 100%), image("/m742/m742_s12b.svg", width: 100%)),
      kok: [Daha az karton harcanan seçimde kaç cm² *artık* kalır?],
      secenekler: (("A", [48]), ("B", [84]), ("C", [36]), ("D", [140])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Yüzey alanı = 92. I: 22×8−92 = 84. II: 20×7−92 = *48 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Yüzey Alanı ve Açınım • MAT.7.4.2",
    keys: keys, qr_path: "/m742/qr_m742.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
