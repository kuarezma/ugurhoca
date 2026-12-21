#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "B", "C", "A", "D", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }
  let sw = if is_ogretmen { 48mm } else { 55mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Uygun Birim",
      metin: [Kalınlığı *1 cm ile 2 cm* arasında olan bir kitap için ölçüm sonucu *18* olarak yazılmıştır.],
      kok: [Kullanılan ölçü birimi aşağıdakilerden hangisidir?],
      secenekler: (("A", [km]), ("B", [m]), ("C", [mm]), ("D", [dm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [18 *mm* = 1,8 cm (1 ile 2 cm arasında).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "hm → m",
      metin: [Bir yürüyüş parkurunun uzunluğu *6,7 hm*'dir.],
      kok: [Bu parkur kaç metredir?],
      secenekler: (("A", [670]), ("B", [67]), ("C", [6700]), ("D", [0,67])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 hm = 100 m → 6,7 × 100 = *670 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Cetvel Okuma",
      metin: [Bir kalemin uçları cetvelde *2,3 cm* ve *9,1 cm* çizgilerine denk gelmektedir.],
      gorsel: image("/m618/m618_s3.svg", width: sw),
      kok: [Kalemin uzunluğu kaç *milimetredir*?],
      secenekler: (("A", [6,8]), ("B", [91]), ("C", [114]), ("D", [68])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [9,1 − 2,3 = 6,8 cm = *68 mm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eş Değer Ölçü",
      metin: [Bir kumaş rulosunda *430 cm* kumaş bulunmaktadır.],
      kok: [Aşağıdaki etiketlerden hangisi aynı uzunluğu gösterir?],
      secenekler: (
        ("A", [4,3 dam]), ("B", [43 dm]), ("C", [430 mm]), ("D", [0,043 km]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [430 cm ÷ 10 = *43 dm*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Karşılaştırma",
      metin: [Dört bisiklet rotasının uzunlukları farklı birimlerle aşağıda verilmiştir.],
      kok: [En uzun rota hangisidir?],
      secenekler: (
        ("A", [0,812 km]), ("B", [82 dam]), ("C", [8,15 hm]), ("D", [818 m]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Metreye çevrilirse: 812, *820*, 815, 818 → en uzun *82 dam*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Örtüşen Çıta",
      metin: [*1,45 m* ve *16 dm* uzunluğundaki iki çıta, *25 cm* üst üste gelecek biçimde birleştiriliyor.],
      gorsel: image("/m618/m618_s6.svg", width: sw),
      kok: [Birleşik uzunluk kaç santimetredir?],
      secenekler: (("A", [305]), ("B", [330]), ("C", [280]), ("D", [120])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [145 + 160 − 25 = *280 cm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Kalan Yol",
      metin: [*3,04 km*'lik yolun önce *19 hm*'si, ardından *57 dam*'si yürünüyor.],
      kok: [Geriye kaç metre yol kalır?],
      secenekler: (("A", [570]), ("B", [1140]), ("C", [1710]), ("D", [2470])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3040 − 1900 − 570 = *570 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Boşluklu Raf",
      metin: [*78 cm* rafın sağ ve solunda *2'şer cm* boşluk bırakılıyor. Kutuların genişliği *85 mm*'dir.],
      kok: [Yan yana en fazla kaç kutu sığar?],
      secenekler: (("A", [9]), ("B", [10]), ("C", [7]), ("D", [8])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Kullanılabilir: 74 cm = 740 mm. 740 ÷ 85 ≈ 8,7 → *8* kutu.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ölçüt Sınırı",
      metin: [Bir makine *0,056 m*'den *kalın* paketleri geri çeviriyor.],
      kok: [Aşağıdaki paketlerden hangisi geri çevrilir?],
      secenekler: (
        ("A", [54 mm]), ("B", [5,6 cm]), ("C", [0,57 dm]), ("D", [0,05 m]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Sınır 56 mm. A=54, B=56, *C=57 mm > 56*, D=50 mm.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Aralık ve İşaret",
      metin: [*1,35 hm* uzunluğundaki düz yolun iki ucuna ve aralarına *15 m* aralıklarla işaret konuluyor.],
      kok: [Toplam kaç işaret gerekir?],
      secenekler: (("A", [10]), ("B", [9]), ("C", [8]), ("D", [11])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [135 ÷ 15 = 9 aralık. İki uç dâhil: 9 + 1 = *10* işaret.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Kesim Kaybı",
      metin: [Bir tahta *8 eş parçaya* ayrılıyor. Her parça *31 cm* olacak ve her kesimde *3 mm* kayıp yaşanacaktır.],
      kok: [Başlangıçtaki tahta *en az* kaç milimetre olmalıdır?],
      secenekler: (("A", [2480]), ("B", [2483]), ("C", [2504]), ("D", [2501])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [8 parça için *7* kesim: 8×310 + 7×3 = 2480 + 21 = *2501 mm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Adım ve Hedef",
      metin: [Gidiş *360 adım* (her adım *65 cm*), dönüş *2,6 hm* ve toplam hedef *0,5 km*'dir.],
      kok: [Hedefe ulaşmak için kaç metre daha yürünmelidir?],
      secenekler: (("A", [26]), ("B", [6]), ("C", [240]), ("D", [266])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Gidiş 234 m, dönüş 260 m. 500 − 234 − 260 = *6 m*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Uzunluk Ölçme • MAT.6.1.8",
    keys: keys, qr_path: "/m618/qr_m618.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
