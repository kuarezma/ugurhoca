#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "C", "B", "A", "C", "B", "A", "D")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 39mm } else { 46mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Kapalı Şekil",
      metin: [AB, BC ve CD parçalarıyla çizilen tel çerçevenin bir kenarı eksiktir.],
      gorsel: image("/m535/m535_s1.svg", width: sw),
      kok: [Hangi doğru parçası eklenirse dörtgen tamamlanır?],
      secenekler: (("A", [AC]), ("B", [BD]), ("C", [DA]), ("D", [BC])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Açık uçlar D ve A'dır; kapanma için *DA* eklenir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çokgen Tanımı",
      metin: [Bir tasarımcı yalnız *çokgen* biçimli etiketleri ayıracaktır.],
      kok: [Aşağıdakilerden hangisi bir çokgendir?],
      secenekler: (("A", [Üçgen]), ("B", [Açık zikzak]), ("C", [Yarım daire]), ("D", [Çember])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Çokgen kapalıdır ve yalnız doğru parçalarından oluşur: *Üçgen*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Köşe",
      metin: [EFGHJK altıgeninde EF ve FG kenarlarının birleştiği yere vida takılacaktır.],
      gorsel: image("/m535/m535_s3.svg", width: sw),
      kok: [Vida hangi köşeye takılır?],
      secenekler: (("A", [E]), ("B", [G]), ("C", [H]), ("D", [F])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [EF ile FG kenarlarının ortak ucu *F* köşesidir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Adlandırma",
      metin: [Kalem P'den başlayıp saat yönünün tersinde tüm kenarları bir kez izliyor.],
      gorsel: image("/m535/m535_s4.svg", width: sw),
      kok: [Bu beşgenin doğru adlandırması hangisidir?],
      secenekler: (("A", [PSRTU]), ("B", [PUTSR]), ("C", [PRTSU]), ("D", [PTUSR])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Ardışık köşeler sırayla izlenmelidir: *PUTSR*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "İç Açı",
      metin: [KLMNP beşgeninde KL kenarı L'den Q'ya uzatılıyor. L köşesinin *iç bölgesine* süs konacaktır.],
      kok: [Hangi açı beşgenin iç açısıdır?],
      secenekler: (("A", [∠QLM]), ("B", [∠LKM]), ("C", [∠KML]), ("D", [∠KLM])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Köşe L, komşu kenarlar LK ve LM → iç açı *∠KLM*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kenar Sayma",
      metin: [Çerçevenin alt kenarı üzerine *B* işareti konmuştur (A, B ve C aynı doğru üzerindedir).],
      gorsel: image("/m535/m535_s6.svg", width: sw),
      kok: [Bu çerçeve gerçekte kaç kenarlı bir çokgendir?],
      secenekler: (("A", [3]), ("B", [5]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [B'de yön değişmez; AC tek kenardır → *4* kenarlıdır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Köşegen",
      metin: [Sekizgende A köşesinden çizilen köşegenler *AC, AD, AE ve AG*'dir; biri unutulmuştur.],
      gorsel: image("/m535/m535_s7.svg", width: sw),
      kok: [Unutulan köşegen aşağıdakilerden hangisidir?],
      secenekler: (("A", [AB]), ("B", [AF]), ("C", [AH]), ("D", [BH])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [A'nın komşuları B ve H'dir; eksik hedef F → *AF*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Uzantı Kesişimi",
      metin: [KLMN yamuğunun KN ve LM kenarları uzatıldığında dışarıda *T* noktasında buluşuyor.],
      kok: [Hangisi asıl yamuğun köşesi *değildir*?],
      secenekler: (("A", [T]), ("B", [K]), ("C", [M]), ("D", [N])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Kapalı sınır KLMN'dir; *T* uzantıların kesişimidir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ortak Kenar",
      metin: [ABCD dörtgeni ile BEC üçgeni şeklindeki iki bahçe ortak çitle ayrılıyor.],
      gorsel: image("/m535/m535_s9.svg", width: sw),
      kok: [Ortak çit hangi doğru parçasıdır?],
      secenekler: (("A", [AB]), ("B", [CE]), ("C", [BC]), ("D", [CD])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Her iki kapalı şeklin sınırında da *BC* bulunur.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Köşegenle Kesim",
      metin: [ABCDEFG yedigeni *AD* köşegeni boyunca kesilerek iki parçaya ayrılıyor.],
      gorsel: image("/m535/m535_s10.svg", width: sw),
      kok: [Hangi iki çokgen elde edilir?],
      secenekler: (
        ("A", [Üçgen–altıgen]), ("B", [Dörtgen–beşgen]),
        ("C", [İki dörtgen]), ("D", [Üçgen–beşgen]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [ABCD (*dörtgen*) ve ADEFG (*beşgen*).],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Beşgen Kurma",
      metin: [A(1,1)→B(5,1)→C(5,4)→D(3,4) kırık çizgisine bir nokta eklenip A'ya dönülecektir: \ P(1,3), R(1,4), S(3,1), T(5,2).],
      kok: [Hangi nokta *kesişmesiz gerçek bir beşgen* oluşturur?],
      secenekler: (("A", [P]), ("B", [R]), ("C", [S]), ("D", [T])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [R doğrudaş (dörtgen), S ve T kenar üzerindedir; *P* beş gerçek köşe yapar.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Köşegen Çifti",
      metin: [Bir beşgenin ardışık köşeleri *K, N, L, P, M* sırasındadır.],
      gorsel: image("/m535/m535_s12.svg", width: sw),
      kok: [Hangi seçenekteki *her iki* doğru parçası da köşegendir?],
      secenekler: (
        ("A", [KN – LP]), ("B", [NM – MK]), ("C", [KP – PM]), ("D", [KL – NP]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [K–L ve N–P ardışık olmayan köşelerdir: *KL – NP*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "2",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çokgenler ve Elemanları • MAT.5.3.5",
    keys: keys, qr_path: "/m535/qr_m535.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
