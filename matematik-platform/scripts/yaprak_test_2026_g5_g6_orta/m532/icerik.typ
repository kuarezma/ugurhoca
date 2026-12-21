#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "B", "D", "A", "C", "A", "C", "D", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 42mm } else { 49mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Doğru Özelliği",
      metin: [İncelediğimiz çizgi her iki yönde de sınırsız devam ediyor.],
      gorsel: image("/m532/m532_s1.svg", width: sw),
      kok: [Bu hangi geometrik şekildir?],
      secenekler: (("A", [Nokta]), ("B", [Işın]), ("C", [Doğru]), ("D", [Doğru parçası])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [İki yönde sınırsız uzanan şekil *doğrudur*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Işın Başlangıcı",
      metin: [Bir ışık demeti *C* noktasından çıkıp *D* yönünde sınırsız ilerliyor.],
      gorsel: image("/m532/m532_s2.svg", width: sw),
      kok: [Bu ışının başlangıç noktası hangisidir?],
      secenekler: (("A", [C]), ("B", [D]), ("C", [CD'nin ortası]), ("D", [Ok ucu])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Sabit uç *C*'dir; ok yalnız gidiş yönünü gösterir.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Orta Beceri", kazanim_etiketi: "Parça Sayısı",
      metin: [Aynı doğru üzerindeki *E, F, G, H* noktalarından ikisi uç seçilerek doğru parçaları oluşturuluyor.],
      gorsel: image("/m532/m532_s3.svg", width: sw),
      kok: [Kaç *farklı* doğru parçası oluşur?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [EF, EG, EH, FG, FH, GH → *6* doğru parçası.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Orta Beceri", kazanim_etiketi: "Açı Değişmezliği",
      metin: [Bir açının kolları yönleri değiştirilmeden daha uzun çiziliyor.],
      gorsel: image("/m532/m532_s4.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Bu işlem sonunda hangi sonuç elde edilir?],
      secenekler: (
        ("A", [Açı büyür]), ("B", [Açı değişmez]),
        ("C", [Açı küçülür]), ("D", [Dik açı oluşur]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Kolların uzunluğu ölçüyü etkilemez; *açı değişmez*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Çember Üzeri",
      metin: [Yarıçapı *4 cm* olan çemberde K, L ve M'nin O'ya uzaklıkları sırasıyla *2 cm, 4 cm ve 5,5 cm*'dir.],
      gorsel: image("/m532/m532_s5.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Hangi nokta *çemberin üzerindedir*?],
      secenekler: (("A", [K]), ("B", [L]), ("C", [M]), ("D", [K ve M])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Merkeze uzaklığı yarıçapa (4 cm) eşit olan yalnız *L*'dir.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Bölüm",
      metin: [Doğru üzerindeki P'den R yönüne ve S'den R yönüne iki ışın çiziliyor.],
      gorsel: image("/m532/m532_s6.svg", width: sw),
      kok: [Bu iki ışının ortak kısmı aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [Yalnız R]), ("B", [PR ışını]), ("C", [PS doğrusu]), ("D", [PS doğru parçası]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [P ile S arasındaki tüm noktalar ve uçlar ortaktır: *PS doğru parçası*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Kavrama", kazanim_etiketi: "Diklik İşareti",
      metin: [İki yolun kesişiminde küçük kare işareti bulunmaktadır.],
      gorsel: image("/m532/m532_s7.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Bu işaret hangi geometrik özelliği gösterir?],
      secenekler: (
        ("A", [Diklik]), ("B", [Eşit uzunluk]), ("C", [Aynı yön]), ("D", [Ortak merkez]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Küçük kare işareti 90°'lik *diklik* anlamına gelir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Kavrama", kazanim_etiketi: "Açı Köşesi",
      metin: [İki ışın *V* noktasından başlayarak U ve Y yönlerine uzanıyor.],
      gorsel: image("/m532/m532_s8.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [UVY açısının köşe noktası hangisidir?],
      secenekler: (("A", [U]), ("B", [Y]), ("C", [V]), ("D", [UY'nin ortası])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Ortak başlangıç noktası (ortadaki harf) *V*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Örtüşen Parça",
      metin: [Aynı doğru üzerinde BC = 5 cm, CD = 3 cm ve DF = 5 cm'dir. BD ve CF parçaları renklendiriliyor.],
      gorsel: image("/m532/m532_s9.svg", width: sw),
      kok: [İki rengin üst üste geldiği uzunluk kaç santimetredir?],
      secenekler: (("A", [3]), ("B", [5]), ("C", [8]), ("D", [13])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ortak bölüm CD'dir: 8 + 8 − 13 = *3 cm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Sabit Yarıçap",
      metin: [Pergel açıklığı değiştirilmeden sivri uç O₁'den O₂'ye taşınıp yeni bir çember çiziliyor.],
      gorsel: image("/m532/m532_s10.svg", width: if is_ogretmen { 40mm } else { 46mm }),
      kok: [Yeni çember için aşağıdakilerden hangisi *kesindir*?],
      secenekler: (
        ("A", [Merkezi aynıdır]), ("B", [Yarıçapı artar]),
        ("C", [Yarıçapı aynıdır]), ("D", [Eskiyle mutlaka kesişir]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Pergel açıklığı sabit olduğu için *yarıçapı aynıdır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta Beceri", kazanim_etiketi: "Zıt Işınlar",
      metin: [N, O ve P aynı doğru üzerindedir; O noktası N ile P arasında kaydırılıyor.],
      gorsel: image("/m532/m532_s11.svg", width: sw),
      kok: [ON ve OP ışınlarında hangi özellik korunur?],
      secenekler: (
        ("A", [Uzunlukları eşittir]), ("B", [Başlangıçları ayrılır]),
        ("C", [Dik olurlar]), ("D", [Birlikte doğru oluştururlar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Ortak başlangıçlı zıt iki ışın daima *bir doğru oluşturur*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "İki Çember",
      metin: [Eş yarıçaplı A ve B merkezli iki çember K ve L'de kesişiyor (M ortada, N yalnız ilk çemberde).],
      gorsel: image("/m532/m532_s12.svg", width: if is_ogretmen { 42mm } else { 48mm }),
      kok: [Hangi noktaların *her iki merkeze* uzaklığı da yarıçap kadardır?],
      secenekler: (("A", [Yalnız M]), ("B", [K ve L]), ("C", [M ve N]), ("D", [K, L ve M])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [İki çemberin ortak noktaları *K ve L*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "1",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çizim Özellikleri ve Çıkarım • MAT.5.3.2",
    keys: keys, qr_path: "/m532/qr_m532.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
