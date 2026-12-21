#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.55pt, x: 0.45pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "C", "A", "D", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eşit Paylaşım",
      metin: [7 eş pide 4 kişiye eşit olarak paylaştırılıyor.],
      kok: [Bir kişinin alacağı payı veren işlem hangisidir?],
      secenekler: (("A", [4 ÷ 7]), ("B", [7 × 4]), ("C", [7 − 4]), ("D", [7 ÷ 4])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("7", "4") = *7 ÷ 4* = 1,75 pide.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Bölmeden Kesre",
      metin: [*13 m* kurdele 5 eş parçaya ayrılıyor.],
      kok: [Bir parçanın uzunluğunu hangi kesir gösterir?],
      secenekler: (
        ("A", [#kesir("5", "13")]), ("B", [#kesir("13", "5")]), ("C", [#kesir("8", "5")]), ("D", [#kesir("13", "8")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [13 ÷ 5 = *#kesir("13", "5")* = 2,6 m.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Sonlu Ondalık",
      metin: [8 eş bölmeli çikolatanın *#kesir("3", "8")*'i kullanılmıştır.],
      kok: [Kullanılan kısmın ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,38]), ("B", [0,325]), ("C", [0,375]), ("D", [0,83])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("3", "8") = #kesir("375", "1000") = *0,375*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Devir Kavramı",
      metin: [*2 ÷ 3* işleminde her adımda kalan sürekli *2* oluyor.],
      kok: [Bölümün kesin ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,#devir[6]]), ("B", [0,6]), ("C", [0,66]), ("D", [0,#devir[3]])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [20 ÷ 3 = 6 kalan 2 → 6 sürekli devreder: *0,#devir[6]*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Devir Örüntüsü",
      metin: [#kesir("3", "11") = 0,#devir[27] ve #kesir("6", "11") = 0,#devir[54] olarak bulunuyor.],
      kok: [Aynı örüntüye göre *#kesir("9", "11")* kesrinin gösterimi hangisidir?],
      secenekler: (("A", [0,#devir[72]]), ("B", [0,#devir[81]]), ("C", [0,81]), ("D", [0,#devir[99]])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [27 × 3 = 81 → *0,#devir[81]*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Devir Başlangıcı",
      metin: [*5 ÷ 6* işleminde virgülden sonra önce 8, ardından sürekli *3* yazılıyor.],
      kok: [Doğru devirli gösterim hangisidir?],
      secenekler: (("A", [0,#devir[83]]), ("B", [0,83]), ("C", [0,8#devir[3]]), ("D", [0,#devir[38]])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Yalnız 3 tekrar eder → *0,8#devir[3]*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Genişletme",
      metin: [*17 ÷ 20* işlemi, böleni 100 olacak biçimde dönüştürülüyor.],
      kok: [Sonucu aynı olan eş değer bölme işlemi hangisidir?],
      secenekler: (("A", [85 ÷ 100]), ("B", [17 ÷ 100]), ("C", [170 ÷ 100]), ("D", [34 ÷ 100])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Her iki sayı 5 ile çarpılır: 17×5 = 85, 20×5 = 100 → *85 ÷ 100*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sonluluk",
      metin: [Paydası 15 olan dört kesrin ondalık gösterimleri inceleniyor.],
      kok: [Hangisinin bölme işlemi *sonlanır* (devirsizdir)?],
      secenekler: (
        ("A", [#kesir("2", "15")]), ("B", [#kesir("4", "15")]), ("C", [#kesir("7", "15")]), ("D", [#kesir("6", "15")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("6", "15") = #kesir("2", "5") = *0,4* (sonlu).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Devir Döngüsü",
      metin: [*4 ÷ 7 = 0,#devir[571428]* olarak bulunuyor.],
      gorsel: image("/m616/m616_s9.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Virgülden sonraki *23. rakam* kaçtır?],
      secenekler: (("A", [8]), ("B", [4]), ("C", [2]), ("D", [7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [23 = 3 × 6 + 5 → döngünün 5. rakamı *2*'dir.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Kesin Aralık",
      metin: [*11 ÷ 12* işleminin sonucu *0,91#devir[6]* olarak bulunuyor.],
      kok: [Bu değer hangi iki ondalık sayı *arasındadır*?],
      secenekler: (
        ("A", [0,916 – 0,917]), ("B", [0,910 – 0,911]),
        ("C", [0,917 – 0,918]), ("D", [0,919 – 0,920]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [0,916 < 0,91666... < 0,917 → *0,916 – 0,917*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Örüntü Genelleme",
      metin: [#kesir("1", "27") = 0,#devir[037], #kesir("2", "27") = 0,#devir[074] ve #kesir("4", "27") = 0,#devir[148] veriliyor.],
      kok: [Örüntüye göre *#kesir("5", "27")* aşağıdakilerden hangisidir?],
      secenekler: (("A", [0,#devir[158]]), ("B", [0,185]), ("C", [0,#devir[195]]), ("D", [0,#devir[185]])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [148 + 37 = 185 → *0,#devir[185]*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Varsayım Sınama",
      metin: [“Paydası 22 ve payı 22'den küçük pozitif tam sayı olan *tüm* kesirler devirlidir.” iddiası inceleniyor.],
      kok: [Aşağıdaki kesirlerden hangisi bu iddiayı *çürütür*?],
      secenekler: (
        ("A", [#kesir("4", "22")]), ("B", [#kesir("11", "22")]), ("C", [#kesir("7", "22")]), ("D", [#kesir("10", "22")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("11", "22") = #kesir("1", "2") = *0,5* (sonlu)!],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Kesir–Bölme İlişkisi • MAT.6.1.6",
    keys: keys, qr_path: "/m616/qr_m616.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
