#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Asal Tanımı",
      metin: [Bir sayının asal olması için *iki farklı pozitif böleni* bulunmalıdır.],
      kok: [*1* sayısının kaç farklı pozitif böleni vardır?],
      secenekler: (("A", [0]), ("B", [2]), ("C", [3]), ("D", [1])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yalnızca kendisi (1) → *1* bölen. Bu nedenle 1 asal değildir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Asal Olmama",
      metin: [Bir öğrenci *57*'nin asal olmadığını çarpma işlemiyle kanıtlayacaktır.],
      kok: [Bunun için hangi işlem yeterlidir?],
      secenekler: (("A", [1 × 57]), ("B", [3 × 19]), ("C", [5 × 11]), ("D", [7 × 8])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [*3 × 19 = 57*; iki çarpan da 1'den büyük olduğundan asal değildir.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Eksik Asal Dal",
      metin: [Çarpan ağacının bütün son dallarında asal sayılar bulunacaktır.],
      gorsel: image("/m613/m613_s3.svg", width: if is_ogretmen { 33mm } else { 39mm }),
      kok: [Eksik sayı (□) kaçtır?],
      secenekler: (("A", [2]), ("B", [6]), ("C", [3]), ("D", [11])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [6 ÷ 2 = *3*. (Kontrol: 2 × 3 × 11 = 66.)],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Asal Çift",
      metin: [Bir köprüden geçmek için üzerindeki *iki sayının da asal* olması gerekiyor.],
      kok: [Hangi köprüden geçilebilir?],
      secenekler: (("A", [29 – 31]), ("B", [33 – 35]), ("C", [37 – 39]), ("D", [39 – 41])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [*29 ve 31* asaldır. Diğerlerinde 33=3×11 veya 39=3×13 vardır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Asallar",
      metin: [İki arkadaş *84*'ü farklı çarpan ağaçları kurarak asal çarpanlarına ayırıyor.],
      kok: [84'ün *farklı* asal çarpanlarının toplamı kaçtır?],
      secenekler: (("A", [10]), ("B", [12]), ("C", [14]), ("D", [21])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [84 = 2 × 2 × 3 × 7 → farklılar 2, 3, 7; toplam *12*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Eleme Yöntemi",
      metin: [1–60 sayı tablosunda 1 sayısı ile 2, 3 ve 5'in *kendileri dışındaki katları* siliniyor.],
      kok: [Silinmeyen sayılardan hangisi *asal değildir*?],
      secenekler: (("A", [25]), ("B", [39]), ("C", [51]), ("D", [49])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [*49 = 7 × 7* olduğu için asal değildir; 2, 3 ve 5'e bölünmez.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Asal Kümesi",
      metin: [Bir sayının farklı asal çarpanları *yalnızca 2 ve 7*'dir.],
      kok: [Bu sayı aşağıdakilerden hangisi olabilir?],
      secenekler: (("A", [56]), ("B", [42]), ("C", [70]), ("D", [63])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [*56 = 2 × 2 × 2 × 7*. (42'de 3, 70'te 5 var; 63'te 2 yok.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ters Okuma",
      metin: [Bir asal sayının rakamları yer değiştirdiğinde *yine asal sayı* elde ediliyor.],
      kok: [Aşağıdaki kartlardan hangisi bu özelliğe sahiptir?],
      secenekler: (("A", [43]), ("B", [61]), ("C", [71]), ("D", [83])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [*71 ve 17* ikisi de asaldır. Diğer tersler (34, 16, 38) çifttir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yeni Asal",
      metin: [*90* sayısı bir asal sayıyla çarpılacaktır. Sonuçta 90'ın asal çarpanlarından *farklı* bir asal çarpan bulunmalıdır.],
      kok: [Kullanılabilecek *en küçük* asal sayı kaçtır?],
      secenekler: (("A", [5]), ("B", [7]), ("C", [11]), ("D", [13])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [90 = 2 × 3 × 3 × 5 → mevcut olmayan en küçük asal *7*'dir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Asal Yaprak",
      metin: [*108* sayısı, bütün son dalları asal oluncaya kadar ayrıştırılıyor. Tekrarlanan asallar *ayrı ayrı* sayılıyor.],
      kok: [Toplam kaç son dal (asal çarpan) oluşur?],
      secenekler: (("A", [2]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [108 = 2 × 2 × 3 × 3 × 3 → *5* asal yaprak.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Asal Çiftler",
      metin: [*Birbirinden farklı* iki asal sayının toplamı *26*'dır.],
      kok: [Bu iki sayının çarpımı *en çok* kaç olabilir?],
      secenekler: (("A", [133]), ("B", [169]), ("C", [69]), ("D", [165])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Uygun çiftler: 3+23 (69) ve 7+19 (*133*). (13+13 eşit, 11+15 asal değil.)],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Asal Azaltma",
      metin: [*150* sayısı bir pozitif bölenine bölünüyor. Sonucun *yalnız bir* farklı asal çarpanı olması isteniyor.],
      kok: [Kullanılabilecek *en küçük* bölen kaçtır?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [150 ÷ *6* = 25 = 5 × 5 (tek asal). 75, 50 ve 30'da birden fazla asal var.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Asal Sayılar ve Çarpanlar • MAT.6.1.3",
    keys: keys, qr_path: "/m613/qr_m613.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
