#import "../ugur_yaprak_test_sablonu.typ": test_soru

#let cevap_anahtari_5 = ("A", "C", "B", "D", "C", "A", "B", "D", "C", "A", "D", "B")

#let sorular_getir(is_ogretmen: false) = (
  // S1 — Kavrama (A)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir okulun geri dönüşüm kampanyasında 5. sınıflar $1.460$ adet, 6. sınıflar ise 5. sınıflardan $285$ adet eksik atık pil toplamıştır.],
    kok: [Buna göre 5. ve 6. sınıfların topladığı toplam atık pil sayısı kaçtır?],
    secenekler: (
      ("A", [$2.635$]),
      ("B", [$2.745$]),
      ("C", [$2.920$]),
      ("D", [$3.205$]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      1\. 6. sınıfların topladığı: $1.460 - 285 = 1.175$ atık pil. \
      2\. Toplam atık pil: $1.460 + 1.175 = 2.635$.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S2 — Kavrama (C)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir okul kitaplığına yeni gelen $310$ adet hikâye kitabı, her biri en fazla $24$ kitap alabilen özdeş raflara sırayla dizilecektir.],
    kok: [Kitapların tamamını yerleştirebilmek için en az kaç rafa ihtiyaç vardır?],
    secenekler: (
      ("A", [$11$]),
      ("B", [$12$]),
      ("C", [$13$]),
      ("D", [$14$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. $310 div 24 = 12$ raf tam dolar ve $22$ kitap artar ($24 times 12 = 288$). \
      2\. Kalan $22$ kitap için $1$ raf daha gerekir: $12 + 1 = 13$ raf.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S3 — Kavrama, SVG (B)
  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir arkadaş grubu hafta sonu şehir akvaryumunu gezmek için aşağıdaki bilet tarifesine göre $4$ yetişkin ve $7$ öğrenci bileti alıyor.],
    gorsel: image("w14_g5_s3_akvaryum_bilet.svg", height: 20mm),
    kok: [Tarifeye göre bu grup gişeye toplam kaç TL öder?],
    secenekler: (
      ("A", [$1.185$]),
      ("B", [$1.205$]),
      ("C", [$1.265$]),
      ("D", [$1.325$]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Toplam $4 + 7 = 11$ bilet ($10$'dan fazla, indirim geçerli). \
      2\. Tutar: $4 times 165 + 7 times 95 = 660 + 665 = 1.325$; indirimli: $1.325 - 120 = 1.205$ TL.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen
  ),

  // S4 — Uygulama (D)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir doğal sayıyı $50$ ile zihinden çarpmak isteyen Kerem, sayıyı önce $2$'ye bölüp ardından bulduğu sonucu $100$ ile çarpıyor. Kerem birinci adımın sonunda $43$ sayısını elde ediyor.],
    kok: [Buna göre Kerem’in başlangıçtaki sayısı ile işlemin sonucunun toplamı kaçtır?],
    secenekler: (
      ("A", [$4.300$]),
      ("B", [$4.343$]),
      ("C", [$4.368$]),
      ("D", [$4.386$]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Başlangıç sayısı: $43 times 2 = 86$. İşlemin sonucu: $43 times 100 = 4.300$. \
      2\. Toplam: $4.300 + 86 = 4.386$.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S5 — Uygulama (C)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir izcilik kulübü, fiyatı $2.840$ TL olan çadırdan $1$ adet ve fiyatı $1.370$ TL olan uyku tulumundan $2$ adet alacaktır. Sorumlu, birim fiyatları en yakın yüzlüğe yuvarlayarak toplam tutarı tahmin ediyor.],
    kok: [Buna göre tahmini toplam tutar, gerçek toplam tutardan kaç TL fazladır?],
    secenekler: (
      ("A", [$10$]),
      ("B", [$15$]),
      ("C", [$20$]),
      ("D", [$40$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Gerçek toplam: $2.840 + 2 times 1.370 = 5.580$ TL. \
      2\. Tahmin: $2.800 + 2 times 1.400 = 5.600$ TL; fark: $5.600 - 5.580 = 20$ TL.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S6 — Uygulama (A)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir ahşap oyuncak atölyesinde günde $144$ adet küp blok üretilmektedir. Atölyede $6$ gün boyunca üretilen tüm bloklar, her kutuda $36$ blok olacak şekilde paketlenip tanesi $210$ TL’den satılıyor.],
    kok: [Bu $6$ günlük üretimin tamamı satıldığında atölye kaç TL gelir elde eder?],
    secenekler: (
      ("A", [$5.040$]),
      ("B", [$4.840$]),
      ("C", [$5.240$]),
      ("D", [$5.400$]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      1\. Toplam blok: $144 times 6 = 864$; kutu sayısı: $864 div 36 = 24$ kutu. \
      2\. Toplam gelir: $24 times 210 = 5.040$ TL.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen
  ),

  // S7 — Problem, SVG (B)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Kenar uzunlukları santimetre cinsinden doğal sayı olan bir dikdörtgen kartonun çevre uzunluğu $20$ cm’dir.],
    gorsel: image("w14_g5_s7_dikdortgen_cevre.svg", height: 19.5mm),
    kok: [Kare de bir dikdörtgen olduğuna göre, bu çevreye sahip farklı boyutlarda kaç değişik dikdörtgen çizilebilir?],
    secenekler: (
      ("A", [$4$]),
      ("B", [$5$]),
      ("C", [$6$]),
      ("D", [$9$]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Kısa $+$ Uzun $= 20 div 2 = 10$ cm olmalıdır. \
      2\. Olası kenar çiftleri: $(1,9)$, $(2,8)$, $(3,7)$, $(4,6)$, $(5,5)$ $->$ toplam $5$ farklı dikdörtgen.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S8 — Problem (D)
  test_soru(
    8,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Dikdörtgen biçimindeki bir sebze bahçesinin etrafına $2$ sıra dikenli tel çekmek için toplam $288$ metre tel kullanılmıştır. Bu bahçenin uzun kenarı, kısa kenarının $3$ katına eşittir.],
    kok: [Buna göre bahçenin uzun kenarı kaç metredir?],
    secenekler: (
      ("A", [$18$]),
      ("B", [$36$]),
      ("C", [$48$]),
      ("D", [$54$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Bahçenin çevresi: $288 div 2 = 144$ m; kısa $+$ uzun $= 144 div 2 = 72$ m. \
      2\. $1$ kat $+ 3$ kat $= 4$ kat $= 72 =>$ kısa $= 18$ m, uzun $= 3 times 18 = 54$ m.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen
  ),

  // S9 — Muhakeme, SVG (C)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Çevre uzunlukları birbirine eşit olan dikdörtgen biçimindeki iki sınıf panosunun kenar uzunlukları aşağıda verilmiştir.],
    gorsel: image("w14_g5_s9_es_cevre_pano.svg", height: 19.5mm),
    kok: [Şekle göre 2. panonun kısa kenarı kaç santimetredir?],
    secenekler: (
      ("A", [$7$]),
      ("B", [$8$]),
      ("C", [$9$]),
      ("D", [$11$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. 1. Panoda kısa $+$ uzun $= 14 + 28 = 42$ cm (Çevre $= 84$ cm). \
      2\. Çevreler eşit olduğundan 2. panoda da toplam $42$ cm olur: $42 - 33 = 9$ cm.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S10 — Muhakeme (A)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Kenar uzunlukları santimetre cinsinden doğal sayı ve çevre uzunluğu $36$ cm olan bir dikdörtgen çizilecektir. Bu dikdörtgenin kısa kenarı $4$ cm’den uzun olacak ve dikdörtgen kare olmayacaktır.],
    kok: [Bu şartlara uygun dikdörtgenin uzun kenarı en fazla kaç santimetre olabilir?],
    secenekler: (
      ("A", [$13$]),
      ("B", [$14$]),
      ("C", [$15$]),
      ("D", [$17$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Kısa $+$ Uzun $= 36 div 2 = 18$ cm. \
      2\. Uzun kenarın en fazla olması için kısa kenar en küçük ($> 4$) yani $5$ cm seçilir: $18 - 5 = 13$ cm.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen
  ),

  // S11 — Analiz, SVG (D)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Bir kenarı $15$ cm olan kare biçimindeki tel çerçeve açılarak hiç tel artmadan dikdörtgen yapılıyor. Oluşan dikdörtgenin uzun kenarı, kısa kenarından $6$ cm fazladır.],
    gorsel: image("w14_g5_s11_tel_bukme.svg", height: 19.5mm),
    kok: [Buna göre oluşturulan dikdörtgenin uzun kenarı kaç santimetredir?],
    secenekler: (
      ("A", [$12$]),
      ("B", [$15$]),
      ("C", [$16$]),
      ("D", [$18$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Telin uzunluğu (çevre): $4 times 15 = 60$ cm; kısa $+$ uzun $= 60 div 2 = 30$ cm. \
      2\. Kısa kenar: $(30 - 6) div 2 = 12$ cm; uzun kenar: $12 + 6 = 18$ cm.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S12 — Analiz (B)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.4.1",
    metin: [Çevre uzunluğu $32$ cm olan dikdörtgen bir kartonun kısa kenarı $6$ cm’dir. Bu kartondan $3$ tanesi, uzun kenarları boyunca boşluk kalmadan yan yana getirilerek büyük bir dikdörtgen oluşturuluyor.],
    kok: [Buna göre elde edilen büyük dikdörtgenin çevre uzunluğu kaç santimetredir?],
    secenekler: (
      ("A", [$48$]),
      ("B", [$56$]),
      ("C", [$72$]),
      ("D", [$96$]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Küçük kartonun uzun kenarı: $(32 div 2) - 6 = 16 - 6 = 10$ cm. \
      2\. $3$ karton uzun kenardan birleşince kenarlar $10$ cm ve $3 times 6 = 18$ cm olur. Çevre: $2 times (18 + 10) = 56$ cm.
    ],
    islem_alani: 24pt,
    is_ogretmen: is_ogretmen
  ),
)
