#import "../ugur_yaprak_test_sablonu.typ": test_soru

#let cevap_anahtari_5 = ("B", "D", "A", "C", "A", "B", "D", "C", "A", "D", "B", "C")

#let sorular_getir(is_ogretmen: false) = (
  // S1 — Kavrama (B)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir köy çiftliğinde pazartesi günü $1.845$, salı günü ise pazartesi gününden $375$ fazla yumurta toplanmıştır. Toplanan yumurtaların $1.290$ tanesi mahalle pazarına gönderilmiştir.],
    kok: [Buna göre çiftlikte geriye kaç yumurta kalmıştır?],
    secenekler: (
      ("A", [$2.400$]),
      ("B", [$2.775$]),
      ("C", [$2.875$]),
      ("D", [$3.150$]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Salı günü toplanan: $1.845 + 375 = 2.220$ yumurta. \
      2\. Toplam yumurta: $1.845 + 2.220 = 4.065$; kalan: $4.065 - 1.290 = 2.775$.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S2 — Kavrama (D)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir okulun düzenlediği bilim şenliğine $234$ öğrenci ve $14$ öğretmen katılacaktır. Katılımcıların tamamı, her biri en fazla $18$ yolcu alabilen özdeş servis araçlarıyla taşınacaktır.],
    kok: [Tüm katılımcıların aynı anda gidebilmesi için en az kaç servis aracı gerekir?],
    secenekler: (
      ("A", [$11$]),
      ("B", [$12$]),
      ("C", [$13$]),
      ("D", [$14$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Toplam katılımcı: $234 + 14 = 248$ kişi. \
      2\. $248 div 18 = 13$ araç dolar, $14$ kişi artar. Artan kişiler için $1$ araç daha gerekir: $13 + 1 = 14$.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S3 — Kavrama, SVG (A)
  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Mert, kırtasiyeden aşağıdaki fiyat listesine göre $3$ adet resim defteri, $4$ kutu boya kalemi ve $2$ adet makas alıp kasaya $1.000$ TL ödüyor.],
    gorsel: image("w13_g5_s3_kirtasiye.svg", height: 20mm),
    kok: [Fiyat listesine göre Mert kasiyerden kaç TL para üstü alır?],
    secenekler: (
      ("A", [$135$]),
      ("B", [$145$]),
      ("C", [$165$]),
      ("D", [$235$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Tutar: $3 times 85 = 255$, $4 times 120 = 480$, $2 times 65 = 130$ TL. \
      2\. Toplam: $255 + 480 + 130 = 865$ TL; para üstü: $1.000 - 865 = 135$ TL.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen
  ),

  // S4 — Uygulama (C)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir aile, çocuk odası için $14.380$ TL’ye çalışma masası ve $9.740$ TL’ye kitaplık satın alıyor. Baba, ödeyeceği toplam tutarı her iki fiyatı da en yakın binliğe yuvarlayarak tahmin ediyor.],
    kok: [Buna göre babanın tahmini, gerçek toplam tutardan kaç TL eksiktir?],
    secenekler: (
      ("A", [$80$]),
      ("B", [$100$]),
      ("C", [$120$]),
      ("D", [$220$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Gerçek toplam: $14.380 + 9.740 = 24.120$ TL. \
      2\. Binliğe yuvarlama: $14.000 + 10.000 = 24.000$ TL; fark: $24.120 - 24.000 = 120$ TL.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S5 — Uygulama (A)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir doğal sayıyı $9$ ile zihinden çarpmak isteyen Zeynep, sayıyı önce $10$ ile çarpıyor ve bulduğu sonuçtan sayının kendisini çıkarıyor. Zeynep birinci adımın sonunda $780$ sayısını elde ediyor.],
    kok: [Buna göre Zeynep’in yaptığı çarpma işleminin sonucu kaçtır?],
    secenekler: (
      ("A", [$702$]),
      ("B", [$712$]),
      ("C", [$720$]),
      ("D", [$771$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Başlangıçtaki sayı: $780 div 10 = 78$. \
      2\. Çarpma sonucu: $780 - 78 = 702$ ($78 times 9 = 702$).
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S6 — Uygulama, SVG (B)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Aşağıdaki sayı makinesine girilen bir doğal sayı, sırasıyla kutulardaki işlemlere uygulanarak çıkışta $195$ olarak elde ediliyor.],
    gorsel: image("w13_g5_s6_sayi_makinesi.svg", height: 19mm),
    kok: [Şemaya göre makineye başlangıçta girilen doğal sayı kaçtır?],
    secenekler: (
      ("A", [$59$]),
      ("B", [$69$]),
      ("C", [$78$]),
      ("D", [$87$]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Sondan başa ters işlem: $195 times 2 = 390$, ardından $390 - 45 = 345$. \
      2\. Başlangıç sayısı: $345 div 5 = 69$.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen
  ),

  // S7 — Problem (D)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir spor kulübü, fiyatı $8.640$ TL olan masa tenisi masasını almak için $2.160$ TL peşinat ödüyor. Kalan borcu ise $12$ eşit taksite böldürüyor.],
    kok: [İlk $5$ taksit ödendikten sonra spor kulübünün geriye kaç TL borcu kalır?],
    secenekler: (
      ("A", [$2.700$]),
      ("B", [$3.240$]),
      ("C", [$3.680$]),
      ("D", [$3.780$]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Taksitlendirilen borç: $8.640 - 2.160 = 6.480$ TL; bir taksit: $6.480 div 12 = 540$ TL. \
      2\. Kalan $12 - 5 = 7$ taksit tutarı: $7 times 540 = 3.780$ TL.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen
  ),

  // S8 — Problem, SVG (C)
  test_soru(
    8,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir bisiklet takımı $420$ km uzunluğundaki parkuru üç etapta tamamlayacaktır. Parkurdaki etap uzunlukları şemada verilmiştir.],
    gorsel: image("w13_g5_s8_bisiklet_parkuru.svg", height: 20mm),
    kok: [Şemaya göre 1. durak ile 2. durak arasındaki mesafe kaç kilometredir?],
    secenekler: (
      ("A", [$157$]),
      ("B", [$167$]),
      ("C", [$177$]),
      ("D", [$187$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. 3. Etap uzunluğu: $135 - 27 = 108$ km. \
      2\. 1. ve 3. etap toplamı: $135 + 108 = 243$ km; 2. etap: $420 - 243 = 177$ km.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S9 — Muhakeme (A)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir pastanede sabah üretilen simit sayısı, poğaça sayısının $3$ katından $18$ fazladır. Pastanede sabah toplam $354$ adet simit ve poğaça üretilmiştir.],
    kok: [Buna göre sabah üretilen simit sayısı, poğaça sayısından kaç fazladır?],
    secenekler: (
      ("A", [$186$]),
      ("B", [$168$]),
      ("C", [$196$]),
      ("D", [$270$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. $4$ kat $= 354 - 18 = 336 =>$ Poğaça: $336 div 4 = 84$. \
      2\. Simit: $3 times 84 + 18 = 270$; fark: $270 - 84 = 186$.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen
  ),

  // S10 — Muhakeme (D)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Efe’nin kumbarasında $450$ TL, kardeşi Ela’nın kumbarasında ise $130$ TL vardır. Bugünden itibaren her hafta Efe $25$ TL, Ela ise $65$ TL biriktirmeye başlıyor.],
    kok: [Kaç hafta sonra Efe ve Ela’nın kumbaralarındaki para miktarları eşit olur?],
    secenekler: (
      ("A", [$5$]),
      ("B", [$6$]),
      ("C", [$7$]),
      ("D", [$8$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Başlangıç farkı: $450 - 130 = 320$ TL. \
      2\. Ela her hafta farkı $65 - 25 = 40$ TL kapatır; süre: $320 div 40 = 8$ hafta.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen
  ),

  // S11 — Analiz, SVG (B)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir serada dört günde toplanan çilek kasalarının sayısı grafikte verilmiştir. Her kasa $6$ kg çilek almakta ve $1$ kg çilek $45$ TL’den satılmaktadır.],
    gorsel: image("w13_g5_s11_cilek_hasat.svg", height: 20.5mm),
    kok: [Grafiğe göre bu dört günde satılan tüm çileklerden kaç TL gelir elde edilir?],
    secenekler: (
      ("A", [$14.400$]),
      ("B", [$16.200$]),
      ("C", [$16.800$]),
      ("D", [$18.000$]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Toplam kasa: $14 + 18 + 12 + 16 = 60$ kasa; toplam kütle: $60 times 6 = 360$ kg. \
      2\. Toplam gelir: $360 times 45 = 16.200$ TL.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S12 — Analiz (C)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir kuruyemişçi kilogramı $240$ TL olan $35$ kg fındık satın alıyor. Fındıkları $500$ gramlık paketlere doldurup her paketi $155$ TL’den satıyor. ($1$ kg $= 1.000$ g)],
    kok: [Tüm fındıklar satıldığında kuruyemişçi bu satıştan kaç TL kâr elde eder?],
    secenekler: (
      ("A", [$2.150$]),
      ("B", [$2.350$]),
      ("C", [$2.450$]),
      ("D", [$2.650$]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. Alış tutarı: $35 times 240 = 8.400$ TL. Paket sayısı: $35 times 2 = 70$ paket. \
      2\. Satış geliri: $70 times 155 = 10.850$ TL; kâr: $10.850 - 8.400 = 2.450$ TL.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen
  ),
)
