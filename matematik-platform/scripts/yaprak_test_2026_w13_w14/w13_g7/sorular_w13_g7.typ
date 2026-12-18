#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("B", "D", "A", "C", "A", "D", "B", "C", "D", "A", "C", "B")

#let tablo_stili = (
  stroke: 0.6pt + rgb("#CBD5E1"),
  fill: (_, row) => if row == 0 { rgb("#EEF2FF") } else if calc.odd(row) { white } else { rgb("#F8FAFC") },
  inset: (x: 5pt, y: 2.3pt),
  align: center + horizon,
)

#let sorular_listesi(is_ogretmen: false) = (
  // SORU 1 — Kavrama (B)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "Sürekli Veri ve Araştırma Sorusu",
    metin: [Bir çevre kulübü, okul bahçesindeki ağaçların gelişimini incelemek için bir istatistiksel araştırma planlamaktadır.],
    kok: [Aşağıdaki araştırma sorularından hangisi *nicel (sürekli)* veri toplamaya yöneliktir?],
    secenekler: (
      ("A", [Okul bahçesindeki ağaçların türleri nelerdir?]),
      ("B", [Bahçedeki çam ağaçlarının gövde çevre uzunlukları kaç santimetredir?]),
      ("C", [Okul bahçesinde toplam kaç adet çam ağacı vardır?]),
      ("D", [Öğrencilerin en çok sevdiği ağaç türü hangisidir?]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Ağaç türleri ve sevilen ağaç türü sayısal olmayan *kategorik* veridir. \
      2\. Toplam ağaç sayısı tek bir sayma değeri olduğundan araştırma sorusu oluşturmaz. \
      3\. Gövde çevre uzunluğu ölçümle bulunup ondalık değer alabildiği için *nicel (sürekli)* veridir.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 2 — Kavrama (D)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "Veri Toplama Planı",
    metin: [Zeynep, "Okulumuzdaki öğrencilerin günlük ortalama ekran süresi kaç saattir?" sorusuna güvenilir yanıt bulmak için veri toplama planı hazırlıyor.],
    kok: [Zeynep’in veriyi *tarafsız* ve amaca uygun biçimde toplaması için hangi planı izlemesi en doğrudur?],
    secenekler: (
      ("A", [Yalnızca bilgisayar kulübündeki 15 öğrenciye sormak]),
      ("B", [Sadece kendi sınıfındaki en yakın 10 arkadaşıyla görüşmek]),
      ("C", [Yalnızca hafta sonu oyun oynayan öğrencileri listelemek]),
      ("D", [Her sınıf düzeyinden rastgele seçilen öğrencilerle hafta içi ve hafta sonu sürelerini kaydetmek]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. Tek bir kulüp, tek bir sınıf veya yalnızca oyun oynayanlar tüm okulu temsil etmez; yanlı sonuç verir. \
      2\. Her sınıf düzeyinden rastgele seçim yapmak ve tüm günleri kapsamak *tarafsız* veri toplama planıdır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 3 — Kavrama (A)
  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "Nokta Grafiği, Mod ve Açıklık",
    metin: [Bir manavın kasasından rastgele seçilen *9* portakalın kütleleri (gram) aşağıdaki nokta grafiğinde gösterilmiştir.],
    gorsel: image("w13_s3_nokta_portakal.svg", height: 20mm),
    kok: [Bu veri grubunun *tepe değeri (modu)* ile *açıklığının* toplamı kaç gramdır?],
    secenekler: (
      ("A", [230]),
      ("B", [225]),
      ("C", [220]),
      ("D", [195]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. En çok tekrar eden değer (3 nokta ile) *tepe değerdir*: 195 g. \
      2\. Açıklık = En büyük − En küçük = 210 − 175 = 35 g. \
      3\. İstenen toplam = 195 + 35 = *230* g.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 4 — Uygulama (C)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "Çizgi Grafiği ve Ortalama",
    metin: [Bir kıyı ilçesindeki meteoroloji istasyonu, 6 gün boyunca ölçülen günlük yağış miktarlarını (mm) çizgi grafiğinde göstermiştir.],
    gorsel: image("w13_s4_cizgi_yagis.svg", height: 21mm),
    kok: [Altı günlük yağış miktarlarının *aritmetik ortalaması* ve *ortalamanın üzerinde* yağış düşen gün sayısı hangisidir?],
    secenekler: (
      ("A", [16 mm — 3 gün]),
      ("B", [18 mm — 3 gün]),
      ("C", [18 mm — 2 gün]),
      ("D", [19 mm — 2 gün]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      #v(2pt)
      1\. Ortalama = #kesir([12 + 18 + 15 + 24 + 21 + 18], [6]) = #kesir([108], [6]) = *18* mm. \
      #v(2pt)
      2\. 18 mm’den büyük günler Perşembe (24) ve Cuma (21) olmak üzere *2* gündür.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 5 — Uygulama (A)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "Ortalama Mutlak Sapma (OMS)",
    metin: [Bir koşu grubundaki 5 sporcunun sabah ısınma parkurunu tamamlama süreleri (dk) sırasıyla *14, 17, 19, 20 ve 25* olarak ölçülmüştür.],
    kok: [Bu sürelerin *ortalama mutlak sapması (OMS)* kaç dakikadır?],
    secenekler: (
      ("A", [2,8]),
      ("B", [3,2]),
      ("C", [3,5]),
      ("D", [11,0]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      #v(2pt)
      1\. Ortalama = #kesir([14 + 17 + 19 + 20 + 25], [5]) = #kesir([95], [5]) = 19 dk. \
      #v(2pt)
      2\. Uzaklıklar: 5, 2, 0, 1, 6 → Toplam = 14. OMS = #kesir([14], [5]) = *2,8* dk.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 6 — Uygulama (D)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "Uygun Özetleme Aracı Seçimi",
    metin: [Bir ayakkabı mağazası, gelecek ay en çok hangi numaradan sipariş vereceğini belirlemek için son hafta satılan 40 spor ayakkabının numaralarını kaydetmiştir.],
    kok: [Mağaza yöneticisinin en çok tercih edilen ayakkabı numarasını belirlemek için hangi ölçüyü kullanması *en uygundur*?],
    secenekler: (
      ("A", [Açıklık]),
      ("B", [Ortalama mutlak sapma]),
      ("C", [Aritmetik ortalama]),
      ("D", [Tepe değer (mod)]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Ortalama ondalık bir numara (ör. 38,4) verebilir; sipariş için işe yaramaz. \
      2\. En sık satılan ayakkabı numarasını doğrudan *tepe değer (mod)* gösterir.
    ],
    islem_alani: 22pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 7 — Problem (B)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "Ortanca Değişimi",
    metin: [Bir laboratuvarda 6 deney tüpündeki sıvı hacimleri (mL) küçükten büyüğe *42,4 ; 44,0 ; 45,2 ; 47,6 ; 48,8 ; 51,0* olarak ölçülmüştür. En küçük hacimli tüp çıkarılıp yerine *48,4 mL*'lik yeni bir tüp konulmuştur.],
    kok: [Yeni veri grubunun *ortancası (medyanı)*, ilk durumdaki ortancaya göre kaç mililitre artmıştır?],
    secenekler: (
      ("A", [1,0]),
      ("B", [1,6]),
      ("C", [2,4]),
      ("D", [6,0]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      #v(2pt)
      1\. İlk ortanca = #kesir([45,2 + 47,6], [2]) = 46,4 mL. \
      #v(2pt)
      2\. Yeni sıralı: 44,0 ; 45,2 ; *47,6* ; *48,4* ; 48,8 ; 51,0 → Yeni ortanca = #kesir([47,6 + 48,4], [2]) = 48,0 mL. \
      #v(2pt)
      3\. Artış = 48,0 − 46,4 = *1,6* mL.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 8 — Muhakeme (C)
  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "OMS ile Tutarlılık Kararı",
    metin: [Bir atölyede *K* ve *L* kahve paketleme makinelerinin 5’er pakette doldurduğu kütleler (gram) tabloda verilmiştir.],
    gorsel: box(width: 98%)[
      #set text(size: 7.2pt, font: font_metin, weight: 700)
      #table(
        columns: (auto, 1fr, 1fr, 1fr, 1fr, 1fr),
        ..tablo_stili,
        [*Makine*], [*1.*], [*2.*], [*3.*], [*4.*], [*5.*],
        [*K*], [244], [249], [250], [251], [256],
        [*L*], [244], [246], [250], [254], [256],
      )
    ],
    kok: [İki makinenin ortalaması ve açıklığı eşit olduğuna göre, paketleri *daha tutarlı (OMS daha küçük)* dolduran makine ve OMS değeri hangisidir?],
    secenekler: (
      ("A", [K makinesi — 2,4 g]),
      ("B", [L makinesi — 2,8 g]),
      ("C", [K makinesi — 2,8 g]),
      ("D", [L makinesi — 4,0 g]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      #v(2pt)
      1\. Her ikisinde ortalama 250 g’dir. K sapmaları: 6, 1, 0, 1, 6 → OMS = #kesir([14], [5]) = *2,8* g. \
      #v(2pt)
      2\. L sapmaları: 6, 4, 0, 4, 6 → OMS = #kesir([20], [5]) = 4,0 g. Daha tutarlı olan *K*'dir.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 9 — Problem (D)
  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "Nokta Grafiğinden OMS",
    metin: [Bir okçuluk kulübünde *8* sporcunun tek atışta hedef merkezine olan uzaklıkları (cm) aşağıdaki nokta grafiğinde verilmiştir.],
    gorsel: image("w13_s9_nokta_okculuk.svg", height: 19mm),
    kok: [Grafikteki 8 ölçümün *ortalama mutlak sapması (OMS)* kaç santimetredir?],
    secenekler: (
      ("A", [1,5]),
      ("B", [2,0]),
      ("C", [2,25]),
      ("D", [2,5]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      #v(2pt)
      1\. Veriler: 4, 4, 6, 8, 8, 10, 12, 12 → Ortalama = #kesir([64], [8]) = 8 cm. \
      #v(2pt)
      2\. Sapmalar: 4, 4, 2, 0, 0, 2, 4, 4 → Toplam = 20. OMS = #kesir([20], [8]) = *2,5* cm.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 10 — Muhakeme (A)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "Bilinmeyen Veri ve Özetleme",
    metin: [Bir bisikletçinin 5 günlük sürüş mesafeleri (km) *18, 22, 22, 26 ve x* olarak kaydedilmiştir. Bu 5 günlük verinin *aritmetik ortalaması 23 km*'dir.],
    kok: [Buna göre 5 günlük veri grubunun *açıklığı* ile *ortancasının* toplamı kaç kilometredir?],
    secenekler: (
      ("A", [31]),
      ("B", [32]),
      ("C", [27]),
      ("D", [36]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. 5 gün toplamı = 5 × 23 = 115 km → x = 115 − (18 + 22 + 22 + 26) = 27 km. \
      2\. Sıralı veri: 18, 22, *22*, 26, 27 → Ortanca = 22 km, Açıklık = 27 − 18 = 9 km. \
      3\. Toplam = 9 + 22 = *31* km.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 11 — Analiz (C)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "İkili Çizgi Grafiği ve OMS",
    metin: [*P* ve *R* okul servislerinin 5 gün boyunca tükettiği günlük yakıt miktarları (litre) aşağıdaki ikili çizgi grafiğinde verilmiştir.],
    gorsel: image("w13_s11_ikili_cizgi_yakit.svg", height: 21mm),
    kok: [*P* servisinin yakıt tüketiminin *OMS* değeri, *R* servisinin OMS değerinden kaç litre fazladır?],
    secenekler: (
      ("A", [0,4]),
      ("B", [0,6]),
      ("C", [0,8]),
      ("D", [1,2]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      #v(2pt)
      1\. P ortalaması = #kesir([150], [5]) = 30 L → P sapmaları: 4, 0, 2, 4, 2 → OMS = #kesir([12], [5]) = 2,4 L. \
      #v(2pt)
      2\. R ortalaması = #kesir([120], [5]) = 24 L → R sapmaları: 2, 0, 2, 2, 2 → OMS = #kesir([8], [5]) = 1,6 L. \
      #v(2pt)
      3\. Fark = 2,4 − 1,6 = *0,8* L.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 12 — Analiz (B)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "Uç Değer Etkisi Analizi",
    metin: [Bir müzik kursundaki 7 öğrencinin haftalık keman çalışma süreleri (saat) *3, 4, 4, 5, 5, 6 ve 22* olarak belirlenmiştir.],
    kok: [Uç değer olan *22* saatlik veri gruptan çıkarıldığında, *aritmetik ortalamadaki azalma* miktarı *ortancadaki azalma* miktarının kaç katı olur?],
    secenekler: (
      ("A", [4]),
      ("B", [5]),
      ("C", [6]),
      ("D", [7]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      #v(2pt)
      1\. İlk ortalama = #kesir([49], [7]) = 7 saat, ilk ortanca = 5 saat. \
      #v(2pt)
      2\. 22 çıkarılınca: yeni ortalama = #kesir([27], [6]) = 4,5 saat; yeni ortanca = #kesir([4 + 5], [2]) = 4,5 saat. \
      #v(2pt)
      3\. Azalmalar: 7 − 4,5 = 2,5 ve 5 − 4,5 = 0,5 → Oran = #kesir([2,5], [0,5]) = *5* kat.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),
)
