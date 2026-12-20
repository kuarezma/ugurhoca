#import "/ugur_yaprak_test_sablonu.typ": test_soru, yaprak_test_sayfalari

#let test_keys = ("B", "A", "C", "D", "B", "C", "B", "C", "D", "A", "D", "A")

#let build_test(is_ogretmen: false) = {
  let sorular = (
    // ================= SAYFA 1: S1–S6 (MAT.5.1.2) =================
    test_soru(
      1,
      seviye: "Uygulama",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Bir zeytin üreticisi hasat ettiği zeytinleri her biri 18 kg alan kasalara doldurmuştur. İlk gün 24 kasa, ikinci gün ilk günden 9 kasa fazla zeytin toplamıştır. Üretici, topladığı tüm zeytinlerin 64 kg’ını ailesi için ayırıp kalanları 2 kg’lık bez torbalara paylaştırmıştır.],
      kok: [Buna göre üretici kaç bez torba kullanmıştır?],
      secenekler: (("A", [449]), ("B", [481]), ("C", [513]), ("D", [545])),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [
        2. gün: 24 + 9 = 33 kasa \
        Toplam kasa: 24 + 33 = 57 kasa \
        Toplam zeytin: 57 × 18 = 1.026 kg \
        Kalan: 1.026 − 64 = 962 kg \
        Torba sayısı: 962 ÷ 2 = *481*
      ],
      islem_alani: 82pt,
      metin_punto: 8.5pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      2,
      seviye: "Uygulama",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Bir şehir içi gezi treninde 6 vagon vardır ve her vagonda 42 koltuk bulunmaktadır. İlk durakta tüm koltuklar doludur. İkinci durakta 56 yolcu inip 38 yolcu binmiştir. Üçüncü durakta ise trendeki yolcuların yarısı inmiş, yerine 27 yolcu binmiştir.],
      kok: [Buna göre üçüncü duraktan sonra trende kaç boş koltuk kalır?],
      secenekler: (("A", [108]), ("B", [127]), ("C", [135]), ("D", [144])),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        Toplam koltuk: 6 × 42 = 252 \
        2. durak: 252 − 56 + 38 = 234 yolcu \
        3. durak: (234 ÷ 2) + 27 = 117 + 27 = 144 yolcu \
        Boş koltuk: 252 − 144 = *108*
      ],
      islem_alani: 82pt,
      metin_punto: 8.5pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      3,
      seviye: "Problem",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Bir mahalle fırınında üç günde pişirilen tepsi sayıları ve bir tepsideki ürün adetleri ile satış fiyatları aşağıda verilmiştir. Toplam 12 simit ve 6 poğaça kırıldığı için satılamamıştır.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s3.svg", width: 78mm),
      kok: [Kalan ürünlerin tamamı satıldığında toplam kaç TL gelir elde edilir?],
      secenekler: (("A", [11.032]), ("B", [11.168]), ("C", [11.180]), ("D", [11.336])),
      layout_secenek: "2x2",
      dogru: "C",
      cozum: [
        Simit: (12 + 15 + 10) × 16 = 37 × 16 = 592 → satılan: 592 − 12 = 580 \
        Poğaça: (8 + 11 + 14) × 20 = 33 × 20 = 660 → satılan: 660 − 6 = 654 \
        Gelir: (580 × 8) + (654 × 10) = 4.640 + 6.540 = *11.180 TL*
      ],
      islem_alani: 48pt,
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      4,
      seviye: "Problem",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Kerem, 25 ile çarparken sayıyı 4’e bölüp 100 ile çarpmakta; 99 ile çarparken sayıyı 100 ile çarpıp sayının kendisini çıkarmaktadır. Defterine yazdığı dört işlem aşağıda verilmiştir.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s4.svg", width: 78mm),
      kok: [Buna göre Kerem’in kartlarındaki işlemlerden hangileri doğrudur?],
      secenekler: (("A", [I ve II]), ("B", [I ve III]), ("C", [II ve IV]), ("D", [I ve IV])),
      layout_secenek: "2x2",
      dogru: "D",
      cozum: [
        *I.* 64 ÷ 4 = 16; 16 × 100 = 1.600 (Doğru) \
        *II.* 4.800 − 48 çıkarılmalıydı; 99 çıkarılmış (Yanlış: 4.752) \
        *III.* 36 ÷ 4 yapılmalıydı; 2’ye bölünmüş (Yanlış: 900) \
        *IV.* 7.300 − 73 = 7.227 (Doğru) → *I ve IV*
      ],
      islem_alani: 46pt,
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      5,
      seviye: "Problem",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Bir ilçe kütüphanesine dört mahalleden bağışlanan kitap sayıları şöyledir: Papatya 1.284, Çınar 936, Ladin 1.642 ve Zeytin 728. Kütüphane görevlisi, toplam kitap sayısını tahmin etmek için her sayıyı en yakın yüzlüğe yuvarlayıp toplamıştır.],
      kok: [Tahmini sonuç ile gerçek sonuç karşılaştırıldığında aşağıdakilerden hangisi doğrudur?],
      secenekler: (
        ("A", [Tahmin, gerçek sonuçtan 90 fazladır.]),
        ("B", [Tahmin, gerçek sonuçtan 90 eksiktir.]),
        ("C", [Tahmin, gerçek sonuçtan 10 eksiktir.]),
        ("D", [Tahmin, gerçek sonuçtan 10 fazladır.]),
      ),
      layout_secenek: "4x1",
      dogru: "B",
      cozum: [
        Yuvarlama: 1.300 + 900 + 1.600 + 700 = 4.500 \
        Gerçek: 1.284 + 936 + 1.642 + 728 = 4.590 \
        Fark: 4.590 − 4.500 = 90 → Tahmin *90 eksiktir*.
      ],
      islem_alani: 58pt,
      metin_punto: 8.4pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      6,
      seviye: "Problem",
      kazanim_etiketi: "MAT.5.1.2",
      metin: [Bir sınıfın okuma köşesi için oluşturduğu başlangıç bütçesine sırasıyla veli desteği eklendi, toplam paranın yarısı ile kitap alındı, kalan paradan 145 TL raf ücreti ödendi ve son kalan para 2 katına çıkarılarak 990 TL’ye ulaşıldı.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s6.svg", width: 78mm),
      kok: [Buna göre başlangıçtaki bütçe kaç TL’dir?],
      secenekler: (("A", [560 TL]), ("B", [640 TL]), ("C", [920 TL]), ("D", [1.280 TL])),
      layout_secenek: "2x2",
      dogru: "C",
      cozum: [
        Sondan başa ters işlemler uygulanır: \
        990 ÷ 2 = 495 TL \
        495 + 145 = 640 TL \
        640 × 2 = 1.280 TL \
        1.280 − 360 = *920 TL*
      ],
      islem_alani: 48pt,
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    // ================= SAYFA 2: S7–S12 (MAT.5.4.1) =================
    test_soru(
      7,
      seviye: "Muhakeme",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Elif, 56 cm uzunluğundaki telin tamamını kullanarak kenar uzunlukları cm cinsinden doğal sayı olan dikdörtgen çerçeveler (kare dahil) oluşturacaktır. Kısa kenar en az 5 cm ve uzun kenar kısa kenarın 3 katından küçük olmalıdır.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s7.svg", width: 76mm),
      kok: [Elif bu koşullara uyan kaç farklı çerçeve yapabilir?],
      secenekler: (("A", [6]), ("B", [7]), ("C", [8]), ("D", [10])),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [
        a + b = 56 ÷ 2 = 28 cm (a ≤ b, a ≥ 5, b < 3a). \
        (7, 21) için 21 = 3×7 olduğundan alınmaz. \
        Uygun çiftler: (8, 20), (9, 19), (10, 18), (11, 17), (12, 16), (13, 15), (14, 14) → *7 farklı*.
      ],
      islem_alani: 42pt,
      metin_punto: 8.2pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      8,
      seviye: "Muhakeme",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Bir bahçeye çevresi 48 m olan dikdörtgen biçiminde bir oyun alanı şeritle çizilecektir. Kenar uzunlukları metre cinsinden birer doğal sayı olup uzun kenar, kısa kenarın 2 katından fazladır.],
      kok: [Buna göre oyun alanının uzun kenarı en az kaç metre olabilir?],
      secenekler: (("A", [15]), ("B", [16]), ("C", [17]), ("D", [18])),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [
        a + b = 48 ÷ 2 = 24 m ve b > 2a olmalıdır. \
        a = 8 ise b = 16 (2 katına eşit, olmaz). \
        a = 7 ise b = 17 (17 > 14, uygun). \
        Uzun kenar en az *17 m* olur.
      ],
      islem_alani: 72pt,
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      9,
      seviye: "Muhakeme",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Bir balkondaki K, L ve M dikdörtgen saksılıklarının her birinin çevresi 120 cm’dir ve kenar uzunlukları doğal sayıdır. Saksılıkların kenar ilişkileri görselde verilmiştir.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s9.svg", width: 76mm),
      kok: [Buna göre üç saksılığın uzun kenarları toplamı kaç cm’dir?],
      secenekler: (("A", [110]), ("B", [115]), ("C", [116]), ("D", [118])),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [
        Her saksılıkta kısa + uzun = 120 ÷ 2 = 60 cm. \
        K: 5 kat = 60 → (12, 48) · L: fark 16 → (22, 38) \
        M: fark 4 → (28, 32) \
        Uzun kenarlar toplamı: 48 + 38 + 32 = *118 cm*
      ],
      islem_alani: 42pt,
      metin_punto: 8.15pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      10,
      seviye: "Muhakeme",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Kenar uzunlukları cm cinsinden doğal sayı olan iki duvar afişinin her birinin çevresi 160 cm’dir. 1. afişin kısa kenarı en az 15 cm olup kenar farkı en büyüktür. 2. afişin kenarları birbirinden farklı olup kenar farkı en küçüktür.],
      kok: [Buna göre 1. afişin uzun kenarı, 2. afişin uzun kenarından kaç cm fazladır?],
      secenekler: (("A", [24]), ("B", [25]), ("C", [38]), ("D", [39])),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        Yarı çevre: 160 ÷ 2 = 80 cm. \
        1. afiş (kısa en az 15, fark en büyük): (15, 65) \
        2. afiş (farklı, fark en küçük): (39, 41) \
        Fark: 65 − 41 = *24 cm*
      ],
      islem_alani: 60pt,
      metin_punto: 8.2pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      11,
      seviye: "Analiz",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Kısa kenarı 14 m, uzun kenarı 22 m olan dikdörtgen bir yürüyüş alanından görseldeki gibi iki farklı biçimde parça çıkarılıyor (1. durumda köşeden, 2. durumda alt kenarın ortasından).],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s11.svg", width: 76mm),
      kok: [2. durumdaki alanın çevresi, 1. durumdakinden kaç m fazladır?],
      secenekler: (("A", [4]), ("B", [5]), ("C", [8]), ("D", [10])),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [
        Başlangıç çevresi: 2 × (14 + 22) = 72 m. \
        1. durum: Köşeden kesme çevreyi değiştirmez → 72 m. \
        2. durum: 4 m eksilir, 5 + 4 + 5 = 14 m eklenir → 82 m. \
        Fark: 82 − 72 = *10 m*
      ],
      islem_alani: 36pt,
      metin_punto: 8.05pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      12,
      seviye: "Analiz",
      kazanim_etiketi: "MAT.5.4.1",
      metin: [Kenar uzunlukları cm cinsinden doğal sayı olan özdeş iki dikdörtgen seramik karo, boşluk kalmadan iki biçimde birleştirildiğinde oluşan büyük dikdörtgenlerin çevreleri görseldeki gibi oluyor.],
      gorsel: image("/w14_ust_g5/w14_ust_g5_s12.svg", width: 76mm),
      kok: [Buna göre başlangıçtaki seramik karolardan birinin çevresi kaç cm’dir?],
      secenekler: (("A", [44]), ("B", [56]), ("C", [66]), ("D", [76])),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        1. biçim: 4 kısa + 2 uzun = 56 cm \
        2. biçim: 2 kısa + 4 uzun = 76 cm \
        Toplam: 6 kısa + 6 uzun = 132 cm \
        1 karonun çevresi (2 kısa + 2 uzun): 132 ÷ 3 = *44 cm*
      ],
      islem_alani: 40pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),
  )

  yaprak_test_sayfalari(
    sinif: "5",
    tema: "4",
    test: "2",
    konu: "DÖRT İŞLEM VE DİKDÖRTGEN ÇEVRESİ",
    alt_konu: "Orta-Üst Düzey • MAT.5.1.2 & MAT.5.4.1",
    keys: test_keys,
    qr_path: "/w14_ust_g5/qr_w14_ust_g5.png",
    is_ogretmen: is_ogretmen,
    sorular: sorular,
  )
}
