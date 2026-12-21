#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Son Basamak",
      metin: [Bir sayı tam bölündüğü sayıların lambalarını yakıyor. Ekranda *7450* yazıyor.],
      kok: [2, 5 ve 10 lambalarından hangileri yanar?],
      secenekler: (
        ("A", [Yalnız 2]), ("B", [Yalnız 5]), ("C", [2, 5 ve 10]), ("D", [2 ve 5]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Birler basamağı 0 olduğundan *2, 5 ve 10*'un üçüne de bölünür.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Rakam Toplamı",
      metin: [Kodu *3'e tam bölünen* kargo kutusu yeşil banda alınacaktır.],
      kok: [Aşağıdaki kodlardan hangisi yeşil banda alınır?],
      secenekler: (("A", [5721]), ("B", [5722]), ("C", [5723]), ("D", [5725])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Rakam toplamları 15, 16, 17, 19'dur. Yalnız *5721* (15) 3'ün katıdır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Son İki Basamak",
      metin: [*7316* sayısının *4'e bölünebilmesi*, son iki basamağın oluşturduğu sayı incelenerek araştırılıyor.],
      kok: [İncelenmesi gereken sayı aşağıdakilerden hangisidir?],
      secenekler: (("A", [6]), ("B", [73]), ("C", [17]), ("D", [16])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Son iki basamak *16*'dır; 16 = 4 × 4 olduğundan tam bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Değişmeyen Özellik",
      metin: [*2, 4 ve 3* rakamları birer kez kullanılarak farklı üç basamaklı sayılar yazılıyor.],
      kok: [Yazılan bu sayıların *tamamı* aşağıdakilerden hangisine bölünür?],
      secenekler: (("A", [2]), ("B", [9]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Rakam toplamı 2 + 4 + 3 = 9 daima sabittir → hepsi *9*'a bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Birleşik Kriter",
      metin: [Bir sayı hem *çift* hem de rakamları toplamı *3'ün katıysa* kontrol kapısından geçiyor.],
      kok: [Aşağıdaki sayılardan hangisi kapıdan geçer?],
      secenekler: (("A", [5436]), ("B", [5433]), ("C", [5434]), ("D", [5435])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [*5436* çifttir ve 5+4+3+6 = 18 (3'ün katı) → 6'ya tam bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kural Ayrımı",
      metin: [Üç haneli kasa şifresi *5'e tam bölünüyor* fakat *10'a tam bölünmüyor*.],
      gorsel: image("/m612/m612_s6.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Son rakam (□) kaçtır?],
      secenekler: (("A", [0]), ("B", [2]), ("C", [5]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Son rakam 0 olamaz; 5'e bölünmesi için *5* olmalıdır (635).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Olasılık Sayma",
      metin: [Son rakamı silinen *81□* üç basamaklı sayısı *4'e tam bölünmektedir*.],
      kok: [□ yerine kaç farklı rakam yazılabilir?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [3]), ("D", [4])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [10–19 arasında 4'ün katları 12 ve 16'dır → *2* rakam (2 ve 6).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Az Ekleme",
      metin: [Bir oyunda bonus almak için puanın *9'un katı* olması gerekiyor. Mevcut puan *2614*'tür.],
      kok: [Bonus için en az kaç puan daha gerekir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2+6+1+4 = 13; 18 − 13 = *5*. (Kontrol: 2619 ÷ 9 = 291.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Genelleme Denetimi",
      metin: [“6'ya bölünen bütün sayılar 9'a da bölünür.” iddiası öne sürülüyor.],
      kok: [Hangi kart bu iddianın *yanlışlığını* kanıtlar?],
      secenekler: (("A", [162]), ("B", [234]), ("C", [342]), ("D", [114])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [*114* ÷ 6 = 19 tamdır; fakat 1+1+4 = 6 olduğundan 9'a bölünmez.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Üçlü Eleme",
      metin: [Aranan sayı *3'e tam bölünüyor*; *6'ya ve 9'a* ise tam bölünmüyor.],
      kok: [Aranan sayı aşağıdakilerden hangisidir?],
      secenekler: (("A", [315]), ("B", [327]), ("C", [426]), ("D", [325])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [*327* tek (6✗), rakam toplamı 12 (3✓, 9✗).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "En Büyük Sayı",
      metin: [Rakamların her biri birer kez kullanılarak hem *3'e hem 4'e* bölünen dört basamaklı sayılar oluşturuluyor.],
      gorsel: image("/m612/m612_s11.svg", width: if is_ogretmen { 41mm } else { 48mm }),
      kok: [Oluşturulabilen *en büyük* sayı kaçtır?],
      secenekler: (("A", [8514]), ("B", [5418]), ("C", [5184]), ("D", [5148])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Toplam 18 (3✓). Son ikili 48 veya 84 olmalı → en büyük *5184*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Aynı Rakam Koşulu",
      metin: [İki kareye *aynı rakam* yazılacaktır. Oluşan sayı hem *4'e hem 9'a* tam bölünmelidir.],
      gorsel: image("/m612/m612_s12.svg", width: if is_ogretmen { 41mm } else { 48mm }),
      kok: [Karelere hangi rakam yazılmalıdır?],
      secenekler: (("A", [4]), ("B", [0]), ("C", [8]), ("D", [9])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [4464'te toplam 18 (9✓), son ikili 64 (4✓) → *4*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "2",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Bölünebilme Kriterleri • MAT.6.1.2",
    keys: keys, qr_path: "/m612/qr_m612.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
