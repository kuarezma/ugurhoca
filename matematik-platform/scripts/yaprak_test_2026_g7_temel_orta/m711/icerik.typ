#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.0pt, x: 0.4pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 57mm } else { 66mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "İşaretli Tam Sayı",
      metin: [Bir geri dönüşüm merkezinde kutuya eklenen ambalajlar pozitif, kutudan alınanlar negatif sayılarla kaydediliyor. Kutudan 13 ambalaj alınıyor.],
      kok: [Bu değişimin kayıt değeri kaçtır?],
      secenekler: (("A", [+13]), ("B", [−13]), ("C", [0]), ("D", [−1])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Çıkış negatifle gösterilir: *−13*. (Mutlak değeri 13'tür.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sayı Kümeleri",
      metin: [Bir konserin bilet ekranında satılmamış koltuk sayısı *0* olarak gösteriliyor.],
      kok: [Bu sayının ait olduğu kümelerin tam listesi hangisidir?],
      secenekler: (
        ("A", [Yalnız doğal sayılar]),
        ("B", [Doğal ve tam sayılar]),
        ("C", [Tam ve rasyonel sayılar]),
        ("D", [Doğal, tam ve rasyonel sayılar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [0 bir doğal sayıdır; aynı zamanda tam sayı ve #kesir("0", "1") olarak rasyonel sayıdır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Rasyonel Temsil",
      metin: [Bir ses düzenleme programı −8 birimlik ses değişimini paydası 7 olan kesirle *−8 = #kesir("□", "7")* şeklinde saklıyor.],
      kok: [Pay kısmındaki □ yerine hangi sayı yazılmalıdır?],
      secenekler: (("A", [−56]), ("B", [−15]), ("C", [15]), ("D", [56])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [−8 × 7 = *−56*. Kontrol: #kesir("−56", "7") = −8.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Mutlak Değer",
      metin: [Bir altyazı, konuşmanın başladığı ana göre −#kesir("11", "6") saniye konumunda görünüyor. Negatif işaret erken gösterimi belirtiyor.],
      kok: [Altyazı ile konuşma başlangıcı arasında kaç saniye fark vardır?],
      secenekler: (
        ("A", [−#kesir("11", "6")]),
        ("B", [#kesir("6", "11")]),
        ("C", [#kesir("11", "6")]),
        ("D", [−#kesir("6", "11")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Süre farkı mutlak değerdir: |−#kesir("11", "6")| = *#kesir("11", "6")* sn.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sayı Doğrusu",
      metin: [Bir tiyatro sahnesinin konum çizelgesinde −3 ile −2 arası 5 eş aralığa bölünmüş ve dekorun merkezi *P* noktasıyla gösterilmiştir.],
      gorsel: image("/m711/m711_s5.svg", width: svg_w),
      kok: [P noktasının karşılık geldiği rasyonel sayı kaçtır?],
      secenekler: (
        ("A", [−#kesir("17", "5")]),
        ("B", [−#kesir("14", "5")]),
        ("C", [−#kesir("13", "5")]),
        ("D", [−#kesir("12", "5")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [−3 + #kesir("2", "5") = −#kesir("15", "5") + #kesir("2", "5") = *−#kesir("13", "5")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Simetrik Nokta",
      metin: [Bir kilim deseninde iki motif, merkez çizgisinin (0) farklı taraflarında ve merkeze eşit uzaklıktadır. Soldaki motifin konumu −#kesir("14", "9") birimdir.],
      gorsel: image("/m711/m711_s6.svg", width: svg_w),
      kok: [Sağdaki motifin konumu aşağıdakilerden hangisi olabilir?],
      secenekler: (
        ("A", [#kesir("28", "18")]),
        ("B", [−#kesir("28", "18")]),
        ("C", [#kesir("9", "14")]),
        ("D", [−#kesir("9", "14")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Zıt işaretlisi +#kesir("14", "9") = *#kesir("28", "18")* olur.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Doğal Sayı Koşulu",
      metin: [Bir müze, vitrindeki eser sayısını aşağıdaki hesap sonuçlarından biriyle kaydetmiştir.],
      kok: [Hangisi vitrindeki eser sayısını gösterebilir?],
      secenekler: (
        ("A", [−#kesir("25", "4")]),
        ("B", [−#kesir("32", "4")]),
        ("C", [#kesir("19", "6")]),
        ("D", [#kesir("−18", "−3")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Eser sayısı doğal sayı olmalıdır: #kesir("−18", "−3") = *6*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Eşit Ölçek",
      metin: [İki metrelik fotoğraf makinesi çekim rayı 6 eş aralığa bölünmüş ve makine *R* noktasına sabitlenmiştir.],
      gorsel: image("/m711/m711_s8.svg", width: svg_w),
      kok: [R noktası başlangıçtan (0'dan) kaç metre uzaktadır?],
      secenekler: (
        ("A", [#kesir("5", "6")]),
        ("B", [#kesir("5", "3")]),
        ("C", [#kesir("4", "3")]),
        ("D", [2]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [1 aralık = #kesir("2", "6") = #kesir("1", "3") m. 5 aralık = *#kesir("5", "3")* m.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yön ve Konum",
      metin: [Bir çizim programında −3 ile −1 arası onda birlik parçalara ayrılmıştır. İmleç, *−2* noktasının #kesir("3", "10") birim solundadır.],
      gorsel: image("/m711/m711_s9.svg", width: svg_w),
      kok: [İmlecin koordinatı aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [−#kesir("23", "10")]),
        ("B", [−#kesir("17", "10")]),
        ("C", [#kesir("23", "10")]),
        ("D", [#kesir("17", "10")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Sola gitmek çıkarma demektir: −2 − #kesir("3", "10") = *−#kesir("23", "10")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Denk Kesirler",
      metin: [Bir model trenin aynı ray üzerindeki durak kayıtları: \
        −#kesir("15", "12") ,  −#kesir("5", "4") ,  #kesir("10", "−8") ,  #kesir("5", "4") ,  0],
      kok: [Bu beş kayıt sayı doğrusunda kaç *farklı* noktayı gösterir?],
      secenekler: (("A", [5]), ("B", [4]), ("C", [2]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [İlk üçü −#kesir("5", "4")'e eşittir. Diğerleri +#kesir("5", "4") ve 0 → *3* farklı nokta.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ölçek Çıkarımı",
      metin: [Bir rüzgâr tünelindeki ölçüm rayında −4 ile +2 arası 9 eş aralığa bölünmüştür. Sensör −4'ten sonraki 4. işaret olan *M* noktasındadır.],
      gorsel: image("/m711/m711_s11.svg", width: svg_w),
      kok: [Sensörün koordinatı kaçtır?],
      secenekler: (
        ("A", [−#kesir("8", "3")]),
        ("B", [−#kesir("4", "3")]),
        ("C", [−#kesir("2", "3")]),
        ("D", [#kesir("4", "3")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Toplam uzunluk 2 − (−4) = 6. 1 aralık = #kesir("6", "9") = #kesir("2", "3"). \ M = −4 + 4 × #kesir("2", "3") = −4 + #kesir("8", "3") = *−#kesir("4", "3")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Koşul Analizi",
      metin: [Bir yarışmada −30 ceza puanı takım üyelerine eşit dağıtılıyor. Her üyenin puanı *negatif bir tam sayı* ve *mutlak değeri tek sayıdır*.],
      kok: [Takım kaç kişiden oluşabilir?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [6]), ("D", [15])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [3→−10 (çift), 4→−7,5 (tam değil), 15→−2 (çift). \ *6*→−5 (tam sayı ve |−5|=5 tek).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Tam ve Rasyonel Sayılar • MAT.7.1.1",
    keys: keys, qr_path: "/m711/qr_m711.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
