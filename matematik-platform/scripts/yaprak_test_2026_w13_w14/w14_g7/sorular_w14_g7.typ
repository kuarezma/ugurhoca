#import "../ugur_yaprak_test_sablonu.typ": *

#let cevap_anahtari = ("A", "C", "D", "B", "D", "A", "C", "B", "A", "D", "B", "C")

#let tablo_stili = (
  stroke: 0.6pt + rgb("#CBD5E1"),
  fill: (_, row) => if row == 0 { rgb("#EEF2FF") } else if calc.odd(row) { white } else { rgb("#F8FAFC") },
  inset: (x: 4.5pt, y: 2.2pt),
  align: center + horizon,
)

#let sorular_listesi(is_ogretmen: false) = (
  // SORU 1 — Kavrama (A)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "Uç Değer ve Doğru Ölçü",
    metin: [Bir mahalledeki 7 küçük kırtasiyenin günlük defter satış gelirleri (TL): *800, 850, 900, 950, 1000, 1050 ve 4950* olarak kaydedilmiştir.],
    kok: [Tipik bir kırtasiyenin günlük gelirini en doğru temsil eden ölçü ve gerekçesi hangisidir?],
    secenekler: (
      ("A", [Ortanca (950 TL); çünkü 4950 TL’lik uç değer ortalamayı yukarı çeker.]),
      ("B", [Aritmetik ortalama (1500 TL); çünkü uç değerlerden hiç etkilenmez.]),
      ("C", [Açıklık (4150 TL); çünkü kırtasiyelerin tipik günlük gelirini verir.]),
      ("D", [Tepe değer; çünkü her gelir birbirinden farklı olsa da ortalamayı verir.]),
    ),
    layout_secenek: "4x1",
    dogru: "A",
    cozum: [
      #v(2pt)
      1\. Ortalama = #kesir([10500], [7]) = 1500 TL olup 4950 TL’lik uç değerden çok etkilenmiştir. \
      2\. Ortanca (4. veri) = *950 TL*'dir ve uç değerden etkilenmediği için grubu en iyi temsil eder.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 2 — Kavrama (C)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "Araştırmayı Yeniden Planlama",
    metin: [Bir belediye, şehirdeki vatandaşların bisiklet yolu memnuniyetini ölçmek için yalnızca hafta sonu bisiklet kiralama noktasında bekleyen 60 kişiyle anket yapmıştır.],
    kok: [Bu araştırma sürecinin güvenilir sonuç vermesi için *yeniden planlama* aşamasında hangisi düzeltilmelidir?],
    secenekler: (
      ("A", [Anketi yalnız sabah saatlerinde tekrarlamak]),
      ("B", [Ankete katılan kişi sayısını 60’tan 20’ye indirmek]),
      ("C", [Örneklemi farklı mahallelerden bisiklet kullanan ve kullanmayanları kapsayacak biçimde genişletmek]),
      ("D", [Toplanan yanıtlardan yalnızca olumlu olanları grafiğe aktarmak]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      1\. Sadece bisiklet kiralama noktasından seçilen kişiler şehrin tamamını temsil etmez; örneklem yanlıdır. \
      2\. Farklı mahallelerden tüm kesimleri kapsayan dengeli bir örneklem seçilerek süreç yeniden planlanmalıdır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 3 — Kavrama (D)
  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "İkili Nokta Grafiği Karşılaştırma",
    metin: [Fen dersinde tasarlanan *X* ve *Y* kâğıt uçaklarının 6’şar denemedeki uçuş mesafeleri (m) nokta grafiğinde verilmiştir.],
    gorsel: image("w14_s3_nokta_ucak.svg", height: 21mm),
    kok: [Grafiğe göre aşağıdaki yargılardan hangisi *yanlıştır*?],
    secenekler: (
      ("A", [Y uçağının ortalama uçuş mesafesi X uçağından 1 m fazladır.]),
      ("B", [X uçağının uçuş mesafelerinin açıklığı 4 m’dir.]),
      ("C", [X uçağının ölçümleri ortalamasına Y uçağına göre daha yakındır.]),
      ("D", [Her iki uçağın da uçuş mesafelerinin ortancası (medyanı) 8 m’dir.]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      1\. X: 6, 7, 8, 8, 9, 10 → Ortalama = 8 m, Ortanca = 8 m, Açıklık = 4 m, OMS = 1 m. \
      2\. Y: 5, 7, 9, 9, 11, 13 → Ortalama = 9 m, *Ortanca = 9 m*, Açıklık = 8 m, OMS = 2 m. Dolayısıyla *D* yanlıştır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 4 — Uygulama (B)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "Grafik Ölçeği ve Yanıltıcı Gösterim",
    metin: [*M* ve *N* fener pillerinin kesintisiz yanma sürelerini (saat) karşılaştıran bir reklam broşüründe aşağıdaki grafik kullanılmıştır.],
    gorsel: image("w14_s4_yaniltici_pil.svg", height: 20mm),
    kok: [Dikey eksenin *0 yerine 46’dan* başlatıldığını fark eden Kerem’in hangi değerlendirmesi *doğrudur*?],
    secenekler: (
      ("A", [N pili, M pilinin tam 3 katı süre dayanmaktadır.]),
      ("B", [Eksen 46’dan başladığı için 4 saatlik fark, grafikte 3 katmış gibi abartılmıştır.]),
      ("C", [Eksen 0’dan başlarsa N pilinin yanma süresi 52 saatten 48 saate düşer.]),
      ("D", [M ve N pillerinin gerçek yanma süreleri arasında 2 saat fark vardır.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    cozum: [
      1\. Gerçek fark 52 − 48 = 4 saattir. Ancak eksen 46’dan başladığı için sütun boyları 2 ve 6 birim görünür. \
      2\. Bu durum 4 saatlik farkı *3 katmış gibi* abartır; grafik ekseni 0’dan başlatılarak düzeltilmelidir.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 5 — Uygulama (D)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "İki Grubun OMS Karşılaştırması",
    metin: [Bir satranç turnuvasında *Ege* ve *Mert*'in 5’er maçta hamle başına harcadığı ortalama süreler (sn) tabloda verilmiştir.],
    gorsel: box(width: 98%)[
      #set text(size: 7.2pt, font: font_metin, weight: 700)
      #table(
        columns: (auto, 1fr, 1fr, 1fr, 1fr, 1fr),
        ..tablo_stili,
        [*Oyuncu*], [*1.*], [*2.*], [*3.*], [*4.*], [*5.*],
        [*Ege*], [18], [22], [24], [26], [30],
        [*Mert*], [20], [23], [24], [25], [28],
      )
    ],
    kok: [Ege’nin sürelerinin *OMS* değeri, Mert’in OMS değerinden kaç saniye fazladır?],
    secenekler: (
      ("A", [0,6]),
      ("B", [0,8]),
      ("C", [1,0]),
      ("D", [1,2]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      #v(2pt)
      1\. Her ikisinin ortalaması = #kesir([120], [5]) = 24 sn. \
      #v(2pt)
      2\. Ege OMS = #kesir([6 + 2 + 0 + 2 + 6], [5]) = 3,2 sn; Mert OMS = #kesir([4 + 1 + 0 + 1 + 4], [5]) = 2,0 sn. Fark = *1,2* sn.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 6 — Uygulama (A)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "Uç Değer Ekleme Etkisi",
    metin: [Bir fırında sabah tartılan 5 somun ekmeğin kütleleri (g) *248, 250, 250, 252, 255* olarak kaydedilmiştir. Listeye yanlışlıkla *305 g*'lık özel bir ekmek daha eklenmiştir.],
    kok: [Bu ekleme sonrasında grubun *aritmetik ortalaması* ve *ortancası* sırasıyla kaçar gram artar?],
    secenekler: (
      ("A", [9 g ve 1 g]),
      ("B", [9 g ve 2 g]),
      ("C", [10 g ve 1 g]),
      ("D", [11 g ve 2 g]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      #v(2pt)
      1\. İlk ortalama = #kesir([1255], [5]) = 251 g, ilk ortanca = 250 g. \
      #v(2pt)
      2\. Yeni ortalama = #kesir([1560], [6]) = 260 g (+9 g); yeni ortanca = #kesir([250 + 252], [2]) = 251 g (+1 g).
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 7 — Problem (C)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "Bilinmeyen Ölçüm ve OMS",
    metin: [Bir seramik kursunda 4 vazonun yükseklikleri (cm) *20, 22, 26 ve a* olarak ölçülmüştür. Bu dört vazonun yüksekliklerinin *aritmetik ortalaması 24 cm*'dir.],
    kok: [Buna göre dört vazonun yüksekliklerinin *ortalama mutlak sapması (OMS)* kaç santimetredir?],
    secenekler: (
      ("A", [2]),
      ("B", [2,5]),
      ("C", [3]),
      ("D", [4]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Toplam = 4 × 24 = 96 cm → a = 96 − (20 + 22 + 26) = 28 cm. \
      #v(2pt)
      2\. 24’e uzaklıklar: 4, 2, 2, 4 → OMS = #kesir([12], [4]) = *3* cm.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 8 — Muhakeme (B)
  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "Hatalı Ölçüm Düzeltme",
    metin: [Bir okul bahçesindeki 5 güneş saatinin gölge uzunlukları (cm) *34, 36, 38, 40 ve 52* olarak kaydedilmiştir. Kontrol sırasında 52 cm yazılan ölçümün aslında *42 cm* olduğu anlaşılmıştır.],
    kok: [Hatalı ölçüm düzeltildiğinde veri grubunun *ortalama mutlak sapması (OMS)* kaç santimetre azalır?],
    secenekler: (
      ("A", [2,0]),
      ("B", [2,4]),
      ("C", [3,2]),
      ("D", [4,8]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      #v(2pt)
      1\. Hatalı ortalama = #kesir([200], [5]) = 40 cm → sapmalar: 6, 4, 2, 0, 12 → OMS = #kesir([24], [5]) = 4,8 cm. \
      #v(2pt)
      2\. Doğru ortalama = #kesir([190], [5]) = 38 cm → sapmalar: 4, 2, 0, 2, 4 → OMS = #kesir([12], [5]) = 2,4 cm. \
      3\. Azalma = 4,8 − 2,4 = *2,4* cm.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 9 — Problem (A)
  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "İkili Çizgi Grafiği ve OMS",
    metin: [*Yayla* ve *Vadi* ölçüm noktalarında 5 gün boyunca kaydedilen rüzgâr hızları (saatte km) grafikte verilmiştir.],
    gorsel: image("w14_s9_ikili_cizgi_ruzgar.svg", height: 21mm),
    kok: [*Yayla* ve *Vadi* noktalarının 5 günlük rüzgâr hızlarının *OMS değerlerinin toplamı* kaçtır?],
    secenekler: (
      ("A", [3,6]),
      ("B", [3,2]),
      ("C", [2,8]),
      ("D", [4,0]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      #v(2pt)
      1\. Yayla ort = #kesir([130], [5]) = 26 → sapmalar: 4, 2, 4, 0, 2 → OMS = #kesir([12], [5]) = 2,4. \
      #v(2pt)
      2\. Vadi ort = #kesir([90], [5]) = 18 → sapmalar: 2, 1, 1, 0, 2 → OMS = #kesir([6], [5]) = 1,2. Toplam = *3,6*.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 10 — Muhakeme (D)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "Çok Ölçütlü Karar Verme",
    metin: [Bir kargo firması 4 farklı güzergâhı onar kez test etmiş, teslimat sürelerine (dk) ait verileri tabloda özetlemiştir.],
    gorsel: box(width: 98%)[
      #set text(size: 7.1pt, font: font_metin, weight: 700)
      #table(
        columns: (1.2fr, 1fr, 1fr, 1fr),
        ..tablo_stili,
        [*Güzergâh*], [*Ortalama*], [*Ortanca*], [*OMS*],
        [1\. Güzergâh], [30 dk], [30 dk], [4,6 dk],
        [2\. Güzergâh], [36 dk], [30 dk], [5,4 dk],
        [3\. Güzergâh], [35 dk], [35 dk], [1,1 dk],
        [4\. Güzergâh], [31 dk], [31 dk], [1,5 dk],
      )
    ],
    kok: [Firma, *ortalama süresi en fazla 32 dakika* olanlar arasından *en tutarlı (OMS en küçük)* güzergâhı seçeceğine göre hangisini seçmelidir?],
    secenekler: (
      ("A", [1\. Güzergâh]),
      ("B", [2\. Güzergâh]),
      ("C", [3\. Güzergâh]),
      ("D", [4\. Güzergâh]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Ortalama ≤ 32 dk koşulunu 1. Güzergâh (30 dk) ve 4. Güzergâh (31 dk) sağlar. \
      2\. Bu ikisinden OMS değeri daha küçük olan *4. Güzergâh* (1,5 < 4,6) daha tutarlıdır.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 11 — Analiz (B)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "Nokta Grafiğinde Yayılım Analizi",
    metin: [Bir doğa müzesindeki *Kuzey* ve *Güney* akvaryumlarının 5 günlük su sıcaklıkları (°C) ikili nokta grafiğinde verilmiştir.],
    gorsel: image("w14_s11_nokta_akvaryum.svg", height: 21mm),
    kok: [Bakım sonrası Güney akvaryumundaki 20 °C ve 28 °C’lik iki ölçüm sırasıyla 22 °C ve 26 °C’ye düzeltilirse, Güney’in *yeni OMS* değeri Kuzey’in OMS değerinin kaç katı olur?],
    secenekler: (
      ("A", [1,5]),
      ("B", [2]),
      ("C", [2,5]),
      ("D", [3]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      #v(2pt)
      1\. Kuzey (23, 23, 24, 25, 25): ort = 24 → OMS = #kesir([1 + 1 + 0 + 1 + 1], [5]) = 0,8 °C. \
      #v(2pt)
      2\. Yeni Güney (22, 22, 24, 26, 26): ort = 24 → OMS = #kesir([2 + 2 + 0 + 2 + 2], [5]) = 1,6 °C. Oran = #kesir([1,6], [0,8]) = *2*.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),

  // SORU 12 — Analiz (C)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "Veri Yenileme ve Hedef OMS",
    metin: [Bir resim atölyesinde 5 öğrencinin sulu boya çalışmasını tamamlama süreleri (dk) *28, 32, 34, 36 ve 70*'tir. Uç değer olan 70 dk çıkarılıp yerine yeni bir öğrenci eklendiğinde 5 kişilik yeni grubun *aritmetik ortalaması 34 dk* olmuştur.],
    kok: [Buna göre oluşan yeni 5 kişilik grubun *ortalama mutlak sapması (OMS)* kaç dakikadır?],
    secenekler: (
      ("A", [2,4]),
      ("B", [2,8]),
      ("C", [3,2]),
      ("D", [4,0]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Yeni 5 toplamı = 5 × 34 = 170 dk → Yeni öğrenci = 170 − (28 + 32 + 34 + 36) = 40 dk. \
      #v(2pt)
      2\. Yeni grup (28, 32, 34, 36, 40) için 34’e uzaklıklar: 6, 2, 0, 2, 6 → OMS = #kesir([16], [5]) = *3,2* dk.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen,
  ),
)
