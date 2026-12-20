#import "/ugur_yaprak_test_sablonu.typ": test_soru, kesir

#let anahtar_g5 = ("C", "A", "D", "B", "C", "D", "A", "B", "D", "C", "A", "B")

#let soru_listesi(is_ogretmen: false) = (
  // S1 — Uygulama (Doğru: C)
  test_soru(
    1,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir çiçek serasında her birinde 24 saksı bulunan 18 raf vardır. Saksıların 145 tanesine gül fidesi, geriye kalanlara ise papatya fidesi dikilmiştir. Her papatya fidesi günde 2 su bardağı su ile sulanmaktadır.],
    kok: [Buna göre papatya fidelerini bir günde sulamak için toplam kaç su bardağı su gerekir?],
    secenekler: (("A", [287]), ("B", [554]), ("C", [574]), ("D", [864])),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [Toplam saksı: $24 times 18 = 432$ \ Papatya fidesi: $432 - 145 = 287$ \ Gerekli su: $287 times 2 = 574$ su bardağı],
    islem_alani: 86pt,
    metin_punto: 8.6pt,
    is_ogretmen: is_ogretmen,
  ),

  // S2 — Uygulama (Doğru: A)
  test_soru(
    2,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir el halısı atölyesinde iki usta aynı siparişi birlikte dokuyor. Çalışma planı aşağıdaki şemada verilmiştir.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s2.svg", width: 97%),
    kok: [İki usta bu siparişi 2 günde tamamladığına göre toplam kaç düğüm atılmıştır?],
    secenekler: (("A", [$4.260$]), ("B", [$3.960$]), ("C", [$2.130$]), ("D", [$4.560$])),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [1 saatte toplam: $165 + 190 = 355$ düğüm \ 1 günde (6 saat): $355 times 6 = 2.130$ düğüm \ 2 günde: $2.130 times 2 = 4.260$ düğüm],
    islem_alani: 68pt,
    metin_punto: 8.6pt,
    is_ogretmen: is_ogretmen,
  ),

  // S3 — Problem (Doğru: D)
  test_soru(
    3,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir okul korosunun yıl sonu konserinde yetişkin seyirci sayısı, öğrenci seyirci sayısının 3 katından 45 eksiktir. Seyirci dağılımı şerit modeliyle gösterilmiştir.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s3.svg", width: 97%),
    kok: [Konser salonunda toplam 515 seyirci olduğuna göre yetişkin seyirci sayısı kaçtır?],
    secenekler: (("A", [140]), ("B", [330]), ("C", [420]), ("D", [375])),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [4 eşit parça: $515 + 45 = 560$ \ 1 parça (öğrenci): $560 div 4 = 140$ \ Yetişkin: $3 times 140 - 45 = 420 - 45 = 375$],
    islem_alani: 64pt,
    metin_punto: 8.5pt,
    is_ogretmen: is_ogretmen,
  ),

  // S4 — Problem (Doğru: B)
  test_soru(
    4,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir çömlekçi atölyesinde üretilen 475 toprak kâsenin 19 tanesi fırınlamada kırıldığı için ayrılmıştır. Kalan sağlam kâseler, her biri en fazla 18 kâse alan ahşap sandıklara yerleştirilecektir.],
    kok: [Tüm sağlam kâseleri taşımak için en az kaç ahşap sandık gerekir?],
    secenekler: (("A", [25]), ("B", [26]), ("C", [27]), ("D", [28])),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [Sağlam kâse: $475 - 19 = 456$ \ $456 div 18 = 25$ (kalan 6 kâse) \ Kalan 6 kâse için 1 sandık daha gerekir: $25 + 1 = 26$ sandık],
    islem_alani: 90pt,
    metin_punto: 8.6pt,
    is_ogretmen: is_ogretmen,
  ),

  // S5 — Problem (Doğru: C)
  test_soru(
    5,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Arda, bir doğal sayıyı 15 ile zihinden çarpmak için aşağıdaki kısa yolu kullanmaktadır. Bir $A$ sayısını bu yöntemle 15 ile çarparken 1. adımda $1.240$ bulmuştur.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s5.svg", width: 97%),
    kok: [Buna göre $15 times (A - 18)$ işleminin sonucu kaçtır?],
    secenekler: (("A", [$1.222$]), ("B", [$1.680$]), ("C", [$1.590$]), ("D", [$1.842$])),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [$A times 10 = 1.240$ ise $A = 124$ \ $A - 18 = 124 - 18 = 106$ \ 1. adım: $106 times 10 = 1.060$, yarısı $530$ \ Sonuç: $1.060 + 530 = 1.590$],
    islem_alani: 64pt,
    metin_punto: 8.5pt,
    is_ogretmen: is_ogretmen,
  ),

  // S6 — Problem (Doğru: D)
  test_soru(
    6,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Kıyı hattında çalışan bir vapur A iskelesinden 245 yolcu ile hareket ediyor. Ara iskelelerde inen ve binen yolcu sayıları tabloda verilmiştir.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s6.svg", width: 96%),
    kok: [Vapur D iskelesinden ayrıldığında, en fazla 300 olan yolcu kapasitesinin 48 eksiği kadar yolcu bulunduğuna göre D iskelesinde kaç yolcu binmiştir?],
    secenekler: (("A", [75]), ("B", [83]), ("C", [137]), ("D", [89])),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [B çıkışı: $245 - 78 + 114 = 281$ \ C çıkışı: $281 - 95 + 63 = 249$ \ D çıkışı hedefi: $300 - 48 = 252$ \ D'de binen: $252 - (249 - 86) = 252 - 163 = 89$],
    islem_alani: 58pt,
    metin_punto: 8.4pt,
    is_ogretmen: is_ogretmen,
  ),

  // S7 — Muhakeme (Doğru: A)
  test_soru(
    7,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir spor salonu için $4.840$ TL'ye koşu bandı ve $2.385$ TL'ye kondisyon bisikleti alınacaktır. Kerem, fiyatları en yakın yüzlüğe; Deniz ise en yakın onluğa yuvarlayarak toplamı tahmin ediyor.],
    kok: [Buna göre Kerem'in tahmini gerçek sonuçtan kaç TL eksik, Deniz'in tahmini gerçek sonuçtan kaç TL fazladır?],
    secenekler: (
      ("A", [25 eksik, 5 fazla]),
      ("B", [5 eksik, 25 fazla]),
      ("C", [25 eksik, 15 fazla]),
      ("D", [75 eksik, 5 fazla]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [Gerçek toplam: $4.840 + 2.385 = 7.225$ TL \ Kerem (yüzlük): $4.800 + 2.400 = 7.200$ TL (25 eksik) \ Deniz (onluk): $4.840 + 2.390 = 7.230$ TL (5 fazla)],
    islem_alani: 76pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  // S8 — Muhakeme (Doğru: B)
  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Defne aklından bir doğal sayı tutuyor. Bu sayıdan 15 çıkarıyor, bulduğu sonucu 4'e bölüyor, ardından 28 ekleyip 3 ile çarpıyor ve sonuç olarak 135 buluyor.],
    kok: [Buna göre Defne'nin aklından tuttuğu sayının 2 katının 17 eksiği kaçtır?],
    secenekler: (("A", [83]), ("B", [149]), ("C", [89]), ("D", [183])),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [Ters işlem: $135 div 3 = 45$ ve $45 - 28 = 17$ \ $17 times 4 = 68$ ve tutulan sayı: $68 + 15 = 83$ \ İstenen: $2 times 83 - 17 = 166 - 17 = 149$],
    islem_alani: 82pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  // S9 — Muhakeme (Doğru: D)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir doğal sayı bölme işleminde bölen 14, bölüm ise 23 olarak verilmiştir. Bu işlemde kalanın 0 da olabileceği bilinmektedir.],
    kok: [Buna göre bölünen sayının alabileceği en büyük değer ile en küçük değerin toplamı kaçtır?],
    secenekler: (("A", [335]), ("B", [644]), ("C", [658]), ("D", [657])),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [$14 times 23 = 322$ \ En küçük (kalan 0): $322 + 0 = 322$ \ En büyük (kalan 13): $322 + 13 = 335$ \ Toplam: $322 + 335 = 657$],
    islem_alani: 82pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  // S10 — Muhakeme (Doğru: C)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir kooperatif, her biri 12 kg ağırlığında 15 koli balı başka bir şehre gönderecektir. İki kargo firmasının ücret tarifeleri aşağıda verilmiştir.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s10.svg", width: 96%),
    kok: [Daha uygun olan firmayı seçen kooperatif, diğer firmaya göre kaç TL tasarruf eder?],
    secenekler: (("A", [80]), ("B", [180]), ("C", [40]), ("D", [320])),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [Toplam ağırlık: $15 times 12 = 180$ kg \ Yıldız: $360 + (80 times 5) = 360 + 400 = 760$ TL \ Rüzgâr: $15 times 48 = 720$ TL \ Tasarruf: $760 - 720 = 40$ TL],
    islem_alani: 48pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  // S11 — Analiz (Doğru: A)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Fiyatı $6.600$ TL olan bir piyano iki ödeme planıyla satılmaktadır: \ #box(fill: rgb("#EEF2FF"), radius: 2pt, inset: (x: 3pt, y: 0.8pt))[#text(fill: rgb("#3730A3"), size: 7.4pt)[1. Plan]] $1.000$ TL peşin indirimi uygulanır. \ #box(fill: rgb("#FEF3C7"), radius: 2pt, inset: (x: 3pt, y: 0.8pt))[#text(fill: rgb("#B45309"), size: 7.4pt)[2. Plan]] $1.260$ TL peşinat verilir, kalan tutara 420 TL eklenip 12 eşit taksite bölünür.],
    kok: [İlk plandaki tutarı 10 eşit parçada ödeyen bir kişi, her ödemesinde ikinci plandaki bir taksitten kaç TL fazla öder?],
    secenekler: (("A", [80]), ("B", [25]), ("C", [115]), ("D", [150])),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [1. Plan: $6.600 - 1.000 = 5.600$ TL \ 10 eşit parça: $5.600 div 10 = 560$ TL \ 2. Plan kalan: $6.600 - 1.260 + 420 = 5.760$ TL \ 1 taksit: $5.760 div 12 = 480$ TL; fark: $560 - 480 = 80$ TL],
    islem_alani: 52pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  // S12 — Analiz (Doğru: B)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Dört şubenin ilk 2 haftada topladığı atık kâğıt miktarları grafiktedir. 3. haftada toplam 280 kg kâğıt toplanmıştır: *5-A* ilk 2 haftanın 15 kg fazlasının yarısını; *5-B*, 5-A'nın 3. haftasından 22 kg az; *5-D*, 5-B'nin 3. haftasından 19 kg fazla toplamıştır.],
    gorsel: image("/w13_ust_g5/w13_ust_g5_s12.svg", width: 92%),
    kok: [3 hafta sonunda en çok ve en az kâğıt toplayan şubeler arasındaki fark kaç kg'dır?],
    secenekler: (("A", [28]), ("B", [35]), ("C", [36]), ("D", [29])),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [3. hafta → 5-A: $(145 + 15) div 2 = 80$; 5-B: $80 - 22 = 58$ \ 5-D: $58 + 19 = 77$; 5-C: $280 - (80 + 58 + 77) = 65$ \ Toplamlar: 5-A: 225, 5-B: 226, 5-C: 197, 5-D: 232 \ Fark: $232 - 197 = 35$ kg],
    islem_alani: 30pt,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
  ),
)
