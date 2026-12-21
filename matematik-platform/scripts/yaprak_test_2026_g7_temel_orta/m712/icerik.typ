#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.0pt, x: 0.4pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 56mm } else { 64mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Genişletme",
      metin: [Bir baskı atölyesinde kullanılan etiketlerin #kesir("17", "25")'i mat yüzeylidir.],
      kok: [Mat yüzeyli etiketlerin oranının ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,17]), ("B", [0,425]), ("C", [0,68]), ("D", [1,7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("17", "25") = #kesir("68", "100") = *0,68*. Kontrol: 0,68 × 25 = 17.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Bölme İşlemi",
      metin: [Bir bisiklet yarışında ilk kontrol noktası, parkurun #kesir("7", "16")'sı tamamlandığında geçiliyor.],
      kok: [Bu oran ondalık gösterimle nasıl yazılır?],
      secenekler: (("A", [0,4375]), ("B", [0,475]), ("C", [0,437]), ("D", [0,44])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [7 ÷ 16 = #kesir("4375", "10000") = *0,4375*. Kontrol: 0,4375 × 16 = 7.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Negatif Ondalık",
      metin: [Bir köprüdeki titreşim ölçer, denge konumuna göre −#kesir("29", "20") mm yer değiştirme kaydediyor.],
      kok: [Ekranda gösterilmesi gereken kesin değer hangisidir?],
      secenekler: (("A", [1,45]), ("B", [−0,145]), ("C", [−1,9]), ("D", [−1,45])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [−#kesir("29", "20") = −#kesir("145", "100") = *−1,45*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Tek Basamak Devir",
      metin: [Bir animasyonun 26 saniyelik bölümü, eşit süreli 9 sahneden oluşuyor.],
      kok: [Bir sahnenin saniye cinsinden kesin süresi hangisidir?],
      secenekler: (("A", [2,8]), ("B", [2,#devir[8]]), ("C", [2,08]), ("D", [2,#devir[2]])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [26 ÷ 9 = 2,888... = *2,#devir[8]*. Kalan sürekli 8 olur.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Devir Başlangıcı",
      metin: [Bir dokuma tezgâhında renkli iplik oranı #kesir("13", "22")'dir. Bölme işlemindeki kalanlar tabloda verilmiştir.],
      gorsel: image("/m712/m712_s5.svg", width: svg_w),
      kok: [Oranın doğru ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,5#devir[90]]), ("B", [0,#devir[59]]), ("C", [0,59]), ("D", [0,5#devir[9]])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [130=22·5+20, 200=22·9+2, 20=22·0+20 → *0,5#devir[90]*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Tam Kısım ve Devir",
      metin: [Bir sesli kitabın 31 dakikalık bölümü, eşit süreli 12 kayda ayrılıyor.],
      kok: [Her kaydın dakika cinsinden kesin süresi hangisidir?],
      secenekler: (("A", [2,#devir[583]]), ("B", [2,583]), ("C", [2,58#devir[3]]), ("D", [2,5#devir[83]])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [31 ÷ 12 = 2,58333... = *2,58#devir[3]*. (Sadece 3 devreder.)],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Devir Örüntüsü",
      metin: [Bir lazer kesim cihazının ayar oranı #kesir("8", "33")'tür. Cihaz virgülden sonraki rakamları sırayla okuyor.],
      gorsel: image("/m712/m712_s7.svg", width: svg_w),
      kok: [Virgülden sonraki 17. rakam kaçtır?],
      secenekler: (("A", [4]), ("B", [2]), ("C", [0]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("8", "33") = #kesir("24", "99") = 0,#devir[24]. 17 tek sıradadır → *2*.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sonlu Gösterim",
      metin: [Bir kozmetik laboratuvarında dört karışımın özüt oranları aşağıda verilmiştir.],
      kok: [Hangisinin ondalık gösterimi *sonludur* (devirsizdir)?],
      secenekler: (
        ("A", [#kesir("11", "14")]),
        ("B", [#kesir("13", "21")]),
        ("C", [#kesir("19", "30")]),
        ("D", [#kesir("21", "28")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("21", "28") = #kesir("3", "4") = 0,75. Diğerleri sadeleşince 3 veya 7 çarpanı kalır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Bölme Kalanı",
      metin: [Bir sergi için 23 metre ışık kablosu 15 eş parçaya ayrılıyor. Bölme işlemi virgülden sonra 2 basamak (23 ÷ 15 = 1,53...) yürütülüyor.],
      kok: [İkinci ondalık rakam bulunduğunda bölme işlemindeki kalan kaçtır?],
      secenekler: (("A", [0]), ("B", [3]), ("C", [8]), ("D", [5])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2300 = 15 × 153 + *5*. İkinci adımda kalan 5'tir (sonra 3 devreder).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Devir Uzunluğu",
      metin: [Bir ritim uygulamasında #kesir("5", "13") saniyelik aralığın ondalık açılımı hesaplanıyor. Bölme kalanları tabloda verilmiştir.],
      gorsel: image("/m712/m712_s10.svg", width: svg_w),
      kok: [En kısa devir grubu kaç rakamlıdır?],
      secenekler: (("A", [3]), ("B", [6]), ("C", [5]), ("D", [12])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [5 kalanı 6 adım sonra yeniden gelir: 5→11→6→8→2→7→5. Devir *6* rakamlıdır.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Sadeleştirme Analizi",
      metin: [Bir tasarımcı, 24 eş bölmeli şeritten *n* tanesini boyuyor. Boyalı kısmın oranı #kesir("n", "24") sonlu ondalık gösterime sahiptir.],
      kok: [n aşağıdakilerden hangisi olabilir?],
      secenekler: (("A", [2]), ("B", [5]), ("C", [9]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [24 = 3 × 8 olduğu için n, 3'ün katı olmalıdır. #kesir("9", "24") = #kesir("3", "8") = 0,375.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Devir Zorunluluğu",
      metin: [Bir ölçüm yazılımı #kesir("1", "47") değerini hesaplıyor. Bölme sırasında kalan hiçbir zaman 0 olmuyor.],
      kok: [Bir kalan tekrarlanmadan önce *en fazla* kaç farklı kalan görülebilir?],
      secenekler: (("A", [46]), ("B", [47]), ("C", [48]), ("D", [45])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [0 dışındaki mümkün kalanlar 1, 2, ..., 46'dır. Toplam *46* farklı kalan vardır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Ondalık Gösterimler • MAT.7.1.2",
    keys: keys, qr_path: "/m712/qr_m712.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
