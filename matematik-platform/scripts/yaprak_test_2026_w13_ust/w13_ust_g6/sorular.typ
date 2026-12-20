#import "/ugur_yaprak_test_sablonu.typ": *

#let keys_g6 = ("D", "B", "C", "A", "B", "C", "D", "A", "C", "D", "B", "A")

#let sorular_uret(is_ogretmen: false) = {
  let s1 = test_soru(
    1,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [
      Aşağıda günlük yaşamdan dört farklı uzunluk ölçümü verilmiştir: \
      #v(2pt)
      *I.* Bir yemek masasının uzunluğu: *1,6 dam* \
      *II.* Bir dikiş iğnesinin kalınlığı: *0,8 mm* \
      *III.* Bir mahalleden şehir merkezine otobüs yolu: *4,5 km* \
      *IV.* Bir apartman katının yüksekliği: *32 dm*
    ],
    kok: [Yukarıdaki ölçümlerden hangileri günlük yaşam için gerçekçidir?],
    secenekler: (
      ("A", [I ve II]),
      ("B", [I, II ve IV]),
      ("C", [II ve III]),
      ("D", [II, III ve IV]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    islem_alani: 40pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      *I.* 1,6 dam = 16 m → yemek masası için gerçekçi değil (yaklaşık 1,6 m olur). \
      *II.* 0,8 mm → dikiş iğnesi kalınlığı için gerçekçidir. \
      *III.* 4,5 km = 4500 m → şehir içi otobüs yolu için gerçekçidir. \
      *IV.* 32 dm = 3,2 m → apartman kat yüksekliği için gerçekçidir. \
      Gerçekçi olanlar: *II, III ve IV* → *D*.
    ]
  )

  let s2 = test_soru(
    2,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir maket köprü yapımında kullanılan dört farklı renkteki çubuğun uzunlukları ve *2 m* ölçüt çizgisi aşağıda verilmiştir.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s2.svg", width: 71mm),
    kok: [Uzunluğu 2 m'den kısa olan çubukların toplam uzunluğu ile 2 m'den uzun olanların toplam uzunluğu arasındaki fark kaç cm'dir?],
    secenekler: (
      ("A", [25 cm]),
      ("B", [40 cm]),
      ("C", [55 cm]),
      ("D", [60 cm]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    islem_alani: 32pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Tümü cm'ye çevrilir: Sarı = 0,018 hm = 180 cm, Mavi = 205 cm, Yeşil = 1,95 m = 195 cm, Turuncu = 0,21 dam = 210 cm. \
      2 m (200 cm)'den kısa: 180 + 195 = 375 cm. \
      2 m'den uzun: 205 + 210 = 415 cm. \
      Fark: 415 − 375 = *40 cm*.
    ]
  )

  let s3 = test_soru(
    3,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir terzi, her biri *2,45 m* uzunluğundaki 4 özdeş kumaş şeridi uç uca ekleyerek uzun bir sahne örtüsü dikiyor. Her ek yerinde şeritler birbiri üzerine toplam *120 mm* bindiriliyor; en baştaki ve en sondaki serbest uçlardan da *7'şer cm* içe kıvrılıyor.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s3.svg", width: 73mm),
    kok: [Dikim tamamlandığında oluşan örtünün boyu kaç metredir?],
    secenekler: (
      ("A", [9,16 m]),
      ("B", [9,22 m]),
      ("C", [9,3 m]),
      ("D", [9,44 m]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    islem_alani: 32pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Toplam şerit: 4 × 245 cm = 980 cm. \
      3 ek yerinde bindirme: 3 × 120 mm = 360 mm = 36 cm. \
      2 serbest uç kıvırma: 2 × 7 cm = 14 cm. \
      Son boy: 980 − 36 − 14 = 930 cm = *9,3 m*.
    ]
  )

  let s4 = test_soru(
    4,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir apartmanın asansör boşluğu; zemin kat tabanının altında *1400 mm* derinliğinde bir kuyu bölümü, yüksekliği *0,42 dam* olan zemin kat, her biri *31,5 dm* yüksekliğinde 6 özdeş üst kat ve en üstte *230 cm* yüksekliğinde makine dairesinden oluşmaktadır.],
    kok: [Buna göre asansör boşluğunun en alt tabanından makine dairesi tavanına kadar toplam yüksekliği kaç dam'dır?],
    secenekler: (
      ("A", [2,68 dam]),
      ("B", [2,54 dam]),
      ("C", [2,45 dam]),
      ("D", [26,8 dam]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    islem_alani: 46pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Tümü metreye çevrilir: \
      Kuyu: 1400 mm = 1,4 m · Zemin: 0,42 dam = 4,2 m. \
      6 üst kat: 6 × 31,5 dm = 6 × 3,15 m = 18,9 m. \
      Makine dairesi: 230 cm = 2,3 m. \
      Toplam: 1,4 + 4,2 + 18,9 + 2,3 = 26,8 m = *2,68 dam*.
    ]
  )

  let s5 = test_soru(
    5,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Uzunluğu *0,108 km* olan düz bir koşu pistine, başlangıç ve bitiş çizgileri de dahil olmak üzere eşit aralıklarla toplam *10* bayrak dikiliyor (direk kalınlıkları önemsizdir).],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s5.svg", width: 73mm),
    kok: [Bir koşucu önce 3. bayraktan 8. bayrağa, ardından hiç durmadan 5. bayrağa geri koştuğuna göre toplam kaç dam koşmuştur?],
    secenekler: (
      ("A", [8,4 dam]),
      ("B", [9,6 dam]),
      ("C", [10,8 dam]),
      ("D", [12 dam]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    islem_alani: 30pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Pist boyu: 0,108 km = 108 m. \
      10 bayrak arasında 10 − 1 = 9 eşit aralık vardır. \
      1 aralık = 108 ÷ 9 = 12 m. \
      3 → 8 (5 aralık) + 8 → 5 (3 aralık) = 8 aralık. \
      Toplam: 8 × 12 = 96 m = *9,6 dam*.
    ]
  )

  let s6 = test_soru(
    6,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Bir marangoz, *27,25 dm* uzunluğundaki düz bir ahşap çıtayı testereyle *6* eşit parçaya ayıracaktır. Her kesimde testere nedeniyle *5 mm* çıta talaşa dönüşüp eksilmektedir.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s6.svg", width: 73mm),
    kok: [Buna göre elde edilen eş çıtalardan birinin uzunluğu kaç cm'dir?],
    secenekler: (
      ("A", [41,25 cm]),
      ("B", [42,5 cm]),
      ("C", [45 cm]),
      ("D", [54 cm]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    islem_alani: 32pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Çıta boyu: 27,25 dm = 2725 mm. \
      6 parça için 6 − 1 = 5 kesim yapılır. \
      Talaş kaybı: 5 × 5 mm = 25 mm. \
      Kalan: 2725 − 25 = 2700 mm. \
      1 parça: 2700 ÷ 6 = 450 mm = *45 cm*.
    ]
  )

  let s7 = test_soru(
    7,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [Aynı düz doğa yürüyüşü hattında sırasıyla *Giriş*, *Şelale*, *Seyir Tepesi* ve *Kamp* noktaları yer almaktadır. Levha ölçümleri aşağıda verilmiştir.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s7.svg", width: 71mm),
    kok: [Buna göre Şelale ile Seyir Tepesi arasındaki yürüyüş yolu kaç metredir?],
    secenekler: (
      ("A", [950 m]),
      ("B", [1050 m]),
      ("C", [1250 m]),
      ("D", [1150 m]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    islem_alani: 26pt,
    metin_punto: 7.9pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Tümü metreye çevrilir: Giriş–Kamp = 4,2 km = 4200 m, Giriş–Seyir Tepesi = 29,5 hm = 2950 m, Şelale–Kamp = 240 dam = 2400 m. \
      Şelale–Seyir = (2950 + 2400) − 4200 = 5350 − 4200 = *1150 m*.
    ]
  )

  let s8 = test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.1.8",
    metin: [
      Efe, üst çerçevesi dikdörtgen biçiminde olan *120 cm* boyunda ve *5 dm* enindeki akvaryumunu ve *6,5 m* uzaklıktaki lavaboya ulaşacak *0,08 hm*'lik su hortumunu inceleyip üç ifade yazıyor: \
      #v(2.5pt)
      *I.* Üst çerçevenin çevresi 0,34 dam'dır. \
      *II.* Uç uca eklenen 4 adet 850 mm şerit bant çerçeveyi tam sarar. \
      *III.* Su hortumu lavaboya 15 dm kısa gelir.
    ],
    kok: [Efe'nin ifadelerinden hangileri doğrudur?],
    secenekler: (
      ("A", [I ve II]),
      ("B", [I ve III]),
      ("C", [II ve III]),
      ("D", [I, II ve III]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    islem_alani: 32pt,
    metin_punto: 7.85pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      En = 5 dm = 50 cm → Çevre = 2 × (120 + 50) = 340 cm = 3,4 m. \
      *I.* 0,34 dam = 3,4 m → doğru. \
      *II.* 4 × 850 mm = 3400 mm = 3,4 m → doğru. \
      *III.* 0,08 hm = 8 m; 8 − 6,5 = 1,5 m = 15 dm *artar* (kısa gelmez) → yanlış.
    ]
  )

  let s9 = test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir müzik kursundaki 10 öğrencinin bir ayda yaptığı prova sayıları kök-yaprak grafiğinde gösterilmiştir.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s9.svg", width: 65mm),
    kok: [Bu veri grubunun aritmetik ortalaması ile açıklığının toplamı, ortancası ile tepe değerinin toplamından kaç fazladır?],
    secenekler: (
      ("A", [9]),
      ("B", [10]),
      ("C", [11]),
      ("D", [13]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    islem_alani: 24pt,
    metin_punto: 7.9pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Veriler: 12, 15, 15, 18, 20, 22, 24, 26, 31, 37. \
      Ortalama = 220 ÷ 10 = 22 · Açıklık = 37 − 12 = 25. \
      Ortanca = (20 + 22) ÷ 2 = 21 · Tepe değer = 15. \
      (22 + 25) − (21 + 15) = 47 − 36 = *11*.
    ]
  )

  let s10 = test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [Bir seradaki 12 gül fidanında bir haftada açan tomurcuk sayıları nokta grafiğinde verilmiştir.],
    gorsel: image("/w13_ust_g6/w13_ust_g6_s10.svg", width: 72mm),
    kok: [11 tomurcuklu uç değer gruptan çıkarıldığında açıklık, aritmetik ortalama ve ortanca için hangisi doğrudur?],
    secenekler: (
      ("A", [Açıklık 4 azalır, ort. değişmez, ortanca 0,5 azalır.]),
      ("B", [Açıklık 4 azalır, ort. 1 azalır, ortanca değişmez.]),
      ("C", [Açıklık değişmez, ort. 0,5 azalır, ortanca değişmez.]),
      ("D", [Açıklık 4 azalır, ort. 0,5 azalır, ortanca değişmez.]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    islem_alani: 24pt,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      12 fidan: toplam 66 → ort. = 5,5 · ortanca = (5 + 5) ÷ 2 = 5 \
      Açıklık = 11 − 3 = 8. \
      11 çıkarılınca (11 fidan): toplam 55 → ort. = 5 · ortanca = 5 \
      Açıklık = 7 − 3 = 4. \
      Açıklık 4 azalır, ort. 0,5 azalır, ortanca değişmez → *D*.
    ]
  )

  let s11 = test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      İki mahallenin 6'şar sokağındaki ağaç sayıları şöyledir:
      #v(3pt)
      #align(center)[
        #table(
          columns: (auto, 1fr),
          inset: (x: 5pt, y: 2.6pt),
          stroke: 0.6pt + rgb("#CBD5E1"),
          align: (left + horizon, center + horizon),
          fill: (_, row) => if row == 0 { rgb("#EEF2FF") } else { white },
          text(size: 7.3pt, fill: rgb("#3730A3"))[*Mahalle*],
          text(size: 7.3pt, fill: rgb("#3730A3"))[*6 Sokaktaki Ağaç Sayıları*],
          text(size: 7.3pt)[*Çınarlı*], text(size: 7.3pt)[12,  13,  14,  15,  16,  50],
          text(size: 7.3pt)[*Dereboyu*], text(size: 7.3pt)[16,  17,  18,  18,  19,  20],
        )
      ]
      #v(4.5pt)
      Belediye, *ortanca değeri daha küçük* ve *açıklığı daha büyük* olan mahalleye öncelikli fidan dikecektir.
    ],
    kok: [Hangi mahalle seçilmelidir ve gerekçesi nedir?],
    secenekler: (
      ("A", [Dereboyu; aritmetik ortalaması daha küçüktür (18).]),
      ("B", [Çınarlı; ortancası küçük (14,5), açıklığı büyüktür (38).]),
      ("C", [Dereboyu; ortancası büyük (18), açıklığı küçüktür (4).]),
      ("D", [Çınarlı; ortalaması büyük (20), uç değeri yoktur.]),
    ),
    layout_secenek: "4x1",
    dogru: "B",
    islem_alani: 24pt,
    metin_punto: 7.55pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Çınarlı: ort. = 20 · ortanca = 14,5 · açıklık = 50 − 12 = 38. \
      Dereboyu: ort. = 18 · ortanca = 18 · açıklık = 20 − 16 = 4. \
      Küçük ortanca ve büyük açıklık ölçütüyle *Çınarlı* → *B*.
    ]
  )

  let s12 = test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir kâğıt uçak yarışmasında iki takımın tam metreye yuvarlanan 5'er atış mesafesi farklı birimlerle kaydedilmiştir: \
      #v(2.5pt)
      • *Mavi Kanat:* 0,8 dam · 90 dm · 11 m · 1200 cm · 10 m \
      • *Yeşil Ok:* 60 dm · 1,1 dam · 900 cm · 14 m · 10 m \
      #v(3pt)
      Kurala göre ortalama eşitse ortancaya, o da eşitse *açıklığı daha küçük* (daha istikrarlı) olan takıma kupa verilir.
    ],
    kok: [Buna göre yarışmanın sonucu aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [Mavi Kanat kazanır; açıklık farkı 4 metredir.]),
      ("B", [Yeşil Ok kazanır; en uzun atışı 14 metredir.]),
      ("C", [Berabere kalırlar; ortalama ve ortanca eşittir.]),
      ("D", [Mavi Kanat kazanır; ortancası 1 m büyüktür.]),
    ),
    layout_secenek: "4x1",
    dogru: "A",
    islem_alani: 24pt,
    metin_punto: 7.55pt,
    is_ogretmen: is_ogretmen,
    cozum: [
      Mavi Kanat (m): 8, 9, 10, 11, 12 → ort. = 10, ortanca = 10 \
      Mavi Kanat açıklık = 12 − 8 = 4 m. \
      Yeşil Ok (m): 6, 9, 10, 11, 14 → ort. = 10, ortanca = 10 \
      Yeşil Ok açıklık = 14 − 6 = 8 m. \
      Açıklığı küçük olan *Mavi Kanat* kazanır; fark: 8 − 4 = *4 m* → *A*.
    ]
  )

  (s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12)
}
