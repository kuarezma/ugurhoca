#import "/ugur_yaprak_test_sablonu.typ": test_soru, kesir

#let test_keys = ("B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A")

#let soru_listesi(is_ogretmen: false) = (
  // === SAYFA 1 SOL SÜTUN: S1, S2, S3 ===
  test_soru(
    1,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir mahalle bostanındaki gönüllüler, dönem sonu değerlendirmesi için dört farklı araştırma sorusu hazırlıyor: \
      *I.* "Gönüllülerin en sevdiği sebze türü hangisidir?" \
      *II.* "Her parselden bir haftada kaç tane domates toplandı?" \
      *III.* "Bostan görevlilerinin memleketi hangi ildir?" \
      *IV.* "Yağmur suyu deposu bir ayda kaç kez dolduruldu?"
    ],
    kok: [Buna göre, nicel (kesikli) veri toplamayı gerektiren ve nokta grafiğiyle doğrudan gösterilebilen sorular hangileridir?],
    secenekler: (
      ("A", [I ve III]),
      ("B", [II ve IV]),
      ("C", [I, II ve IV]),
      ("D", [II, III ve IV]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      • I (sebze türü) ve III (memleket) sayısal değildir; kategorik veridir. \
      • II (domates adedi) ve IV (dolum sayısı) sayılarak bulunur; nicel (kesikli) veridir ve nokta grafiğiyle doğrudan gösterilir.
    ],
    islem_alani: 40pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    2,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Ece, "İlçedeki gençlerin bir ayda ödünç aldığı kitap sayısı ortalama kaçtır?" sorusunu araştırmak için bir plan hazırlıyor. Planında yalnızca hafta sonu kütüphanenin ders çalışma salonunda bulunan ve kendi sınıf arkadaşı olan 10 kişiye soru sormaya karar veriyor.
    ],
    kok: [Ece’nin bu veri toplama planındaki en temel hata ve en uygun düzeltme aşağıdakilerden hangisidir?],
    secenekler: (
      ("A", [Kitap sayısı kategorik olduğu için sayı yerine renkli sembol kullanmalıdır.]),
      ("B", [Ortalama yerine yalnızca veri grubunun açıklığını hesaplamalıdır.]),
      ("C", [Hata yoktur; sınıf arkadaşlarının verileri tüm ilçeyi temsil eder.]),
      ("D", [Örneklem taraflı ve dardır; farklı gün ve yaşlardan rastgele daha fazla genç seçmelidir.]),
    ),
    layout_secenek: "4x1",
    dogru: "D",
    cozum: [
      • Yalnızca aynı salondaki 10 sınıf arkadaşını seçmek taraflı ve yetersiz bir örneklemdir. \
      • İlçedeki gençleri temsil edebilmesi için farklı gün, ortam ve yaş gruplarından rastgele daha fazla kişi seçilmelidir.
    ],
    islem_alani: 32pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    3,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Aşağıdaki kök-yaprak gösteriminde bir satranç kulübündeki 12 üyenin yıl boyunca kazandığı maç sayıları verilmiştir.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s3.svg", width: 97%),
    kok: [Buna göre bu veri grubunun ortalaması, ortancası ve açıklığının toplamı kaçtır?],
    secenekler: (
      ("A", [65]),
      ("B", [64]),
      ("C", [66]),
      ("D", [68]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      Veriler: 12, 14, 14, 17, 20, 23, 25, 25, 25, 28, 30, 31. \
      • Toplam = 264 ⇒ Ortalama = #kesir[264][12] = 22. \
      • Ortanca (6. ve 7. terim) = #kesir[23 + 25][2] = 24. \
      • Açıklık = 31 − 12 = 19. Toplam = 22 + 24 + 19 = 65.
    ],
    islem_alani: 44pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  // === SAYFA 1 SAĞ SÜTUN: S4, S5, S6 ===
  test_soru(
    4,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir parktaki ıhlamur ağacında 12 gün boyunca sabah saatlerinde sayılan serçe adetleri aşağıdaki nokta grafiğinde gösterilmiştir.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s4.svg", width: 97%),
    kok: [Bu nokta grafiğine göre aşağıdaki ifadelerden hangisi yanlıştır?],
    secenekler: (
      ("A", [Tepe değer 6’dır.]),
      ("B", [Aritmetik ortalama 7’dir.]),
      ("C", [Ortanca 7’dir.]),
      ("D", [Açıklık 6’dır.]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      Veriler: 4, 5, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10 (12 gün, toplam 84). \
      • Tepe değer = 6 (4 kez) [D]. Açıklık = 10 − 4 = 6 [D]. \
      • Ortalama = #kesir[84][12] = 7 [D]. Ortanca = #kesir[6 + 7][2] = #kesir[13][2] = 6,5 [Y].
    ],
    islem_alani: 40pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    5,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir seramik atölyesinin pazartesi–cuma arası 5 günde ürettiği el yapımı fincan sayıları sütun grafiğinde verilmiştir. Atölye cumartesi günü de üretim yaparak 6 günlük ortalamayı 25 fincana çıkarmayı hedefliyor.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s5.svg", width: 96%),
    kok: [Buna göre cumartesi günü üretilecek fincan sayısı ile 6 günlük verinin açıklığı sırasıyla kaçtır?],
    secenekler: (
      ("A", [35 ve 19]),
      ("B", [40 ve 14]),
      ("C", [25 ve 24]),
      ("D", [40 ve 24]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      • İlk 5 gün toplamı: 18 + 24 + 16 + 22 + 30 = 110. \
      • 6 günlük hedef toplam: 6 × 25 = 150 ⇒ Cumartesi = 150 − 110 = 40. \
      • 6 günlük açıklık = 40 − 16 = 24.
    ],
    islem_alani: 42pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    6,
    seviye: "Problem",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir arılıkta iki ayrı bölmedeki kovanlardan süzülen bal kavanozu sayıları inceleniyor: \
      • 1. bölmedeki 3 kovanın ortalaması 13 kavanozdur. \
      • 2. bölmedeki 5 kovanın ortalaması 21 kavanozdur.
    ],
    kok: [Buna göre bu iki bölmedeki 8 kovanın tümünden elde edilen bal kavanozu sayılarının aritmetik ortalaması kaçtır?],
    secenekler: (
      ("A", [16]),
      ("B", [18]),
      ("C", [17]),
      ("D", [19]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      • 1. bölme toplamı: 3 × 13 = 39 kavanoz. \
      • 2. bölme toplamı: 5 × 21 = 105 kavanoz. \
      • Birleşik ortalama = #kesir[39 + 105][3 + 5] = #kesir[144][8] = 18.
    ],
    islem_alani: 50pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  // === SAYFA 2 SOL SÜTUN: S7, S8, S9 ===
  test_soru(
    7,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Doğa ve Bilim kulüplerinin 10’ar üyesinin bir dönemde hazırladığı deney raporu sayıları aşağıdaki nokta grafiklerinde verilmiştir.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s7.svg", width: if is_ogretmen { 76% } else { 88% }),
    kok: [İki kulübün verileri karşılaştırıldığında aşağıdaki yorumlardan hangisi kesinlikle doğrudur?],
    secenekler: (
      ("A", [Ortalama ve ortancaları eşittir; Doğa Kulübü verileri daha dengeli dağılmıştır.]),
      ("B", [Bilim Kulübü’nün ortalaması daha büyük olduğu için daha tutarlıdır.]),
      ("C", [Tepe değerleri Doğa için 6, Bilim için 5’tir.]),
      ("D", [İki grubun da açıklığı 5 olduğundan dağılımlar aynıdır.]),
    ),
    layout_secenek: "4x1",
    dogru: "A",
    cozum: [
      • Doğa: top=50, ort=5, ortanca=5, tepe=5, açıklık=7−3=4. \
      • Bilim: top=50, ort=5, ortanca=5, tepe=7, açıklık=7−2=5. \
      • Doğa’nın açıklığı daha küçük olduğundan verileri daha dengelidir.
    ],
    islem_alani: none,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir fidan dikim etkinliğinde 6 gönüllünün diktiği fidan sayıları küçükten büyüğe *8, 10, □, 14, 14, △* olarak sıralanmıştır. Bu veri grubunun açıklığı 12 ve aritmetik ortalaması 13’tür.
    ],
    kok: [Buna göre □ sayısı ile bu veri grubunun ortancasının toplamı kaçtır?],
    secenekler: (
      ("A", [24]),
      ("B", [26]),
      ("C", [25]),
      ("D", [32]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      • Açıklık 12 ⇒ △ = 8 + 12 = 20. \
      • Toplam = 6 × 13 = 78 ⇒ □ = 78 − (8+10+14+14+20) = 12. \
      • Ortanca = #kesir[12 + 14][2] = 13 ⇒ Toplam = 12 + 13 = 25.
    ],
    islem_alani: 34pt,
    metin_punto: 7.8pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir sahil bisiklet kiralama istasyonunun 7 günlük kiralama sayıları grafikte gösterilmiştir. Pazar günü ilçede festival düzenlenmiştir.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s9.svg", width: if is_ogretmen { 77% } else { 86% }),
    kok: [Buna göre uç değer olan pazar günü (44) veriden çıkarılırsa, ortalama ve ortancadaki değişim nasıl olur?],
    secenekler: (
      ("A", [Ortalama 4 artar, ortanca 1 azalır.]),
      ("B", [Ortalama 4 azalır, ortanca değişmez.]),
      ("C", [Ortalama değişmez, ortanca 4 azalır.]),
      ("D", [Hem ortalama hem ortanca 4 azalır.]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      • 7 gün: top = 140 ⇒ ort = #kesir[140][7] = 20, ortanca = 16. \
      • 6 gün: top = 96 ⇒ ort = #kesir[96][6] = 16, ortanca = #kesir[16+16][2] = 16. \
      • Ortalama 4 azalır, ortanca değişmez.
    ],
    islem_alani: none,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
  ),

  // === SAYFA 2 SAĞ SÜTUN: S10, S11, S12 ===
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Beş şubenin bir haftada topladığı atık pil kutusu sayıları küçükten büyüğe dizildiğinde en küçük değer 9, grubun açıklığı 11, ortancası 14 ve tek tepe değeri 14 olarak bulunuyor.
    ],
    kok: [Buna göre bu beş şubenin topladığı pil kutusu sayılarının toplamı en fazla kaç olabilir?],
    secenekler: (
      ("A", [71]),
      ("B", [75]),
      ("C", [77]),
      ("D", [76]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      • En büyük değer = 9 + 11 = 20. Sıralı dizi: 9, a, 14, b, 20. \
      • Tek tepe değer 14 olduğu için 14 en az iki kez geçmeli ve başka değer tekrarlanmamalıdır. \
      • En büyük toplam için a = 14, b = 19 (20 olursa çift tepe oluşur) ⇒ 9+14+14+19+20 = 76.
    ],
    islem_alani: 38pt,
    metin_punto: 7.8pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir kültür merkezi, iki atölyenin 6 haftalık katılımcı verilerini tabloya almıştır. Büyük salon yalnızca şu *iki koşulu birlikte sağlayan* atölyeye verilecektir: haftalık ortalama en az 20 kişi ve açıklık en fazla 6 olmalıdır.
    ],
    gorsel: image("/w14_ust_g6/w14_ust_g6_s11.svg", width: if is_ogretmen { 88% } else { 96% }),
    kok: [Buna göre veriye dayalı olarak alınması gereken doğru karar hangisidir?],
    secenekler: (
      ("A", [Ortalaması 21 olduğu için Ebru atölyesine verilmelidir.]),
      ("B", [İkisinin de ortalaması 20’den az olmadığı için eşit sayılır.]),
      ("C", [İki koşulu da sağlayan Ahşap Oyma atölyesine verilmelidir.]),
      ("D", [İkisi de açıklık koşulunu sağlamadığı için verilmemelidir.]),
    ),
    layout_secenek: "4x1",
    dogru: "C",
    cozum: [
      • Ahşap Oyma: ort = #kesir[120][6] = 20 (≥20 ✓), açıklık = 21−18 = 3 (≤6 ✓). \
      • Ebru: ort = #kesir[126][6] = 21 (≥20 ✓), açıklık = 32−12 = 20 (>6 ✗). \
      • İki koşulu birlikte yalnız Ahşap Oyma sağlar.
    ],
    islem_alani: 26pt,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.6.5.1",
    metin: [
      Bir botanik bahçesindeki 7 saksının yaprak sayıları *10, 12, 14, 14, 16, 18, 21* şeklindedir. En az yapraklı saksı (10) kaldırılıp yerine *18* ve *23* yapraklı 2 yeni saksı ekleniyor. \
      *I.* Aritmetik ortalama 2 artmıştır. \
      *II.* Ortanca 3 artmıştır. \
      *III.* Açıklık değişmemiştir. \
      *IV.* Yeni grubun yine tek tepe değeri vardır.
    ],
    kok: [Buna göre yukarıdaki yargılardan hangileri doğrudur?],
    secenekler: (
      ("A", [I, II ve III]),
      ("B", [I ve II]),
      ("C", [II, III ve IV]),
      ("D", [I, III ve IV]),
    ),
    layout_secenek: "2x2",
    dogru: "A",
    cozum: [
      • Eski (7): ort = #kesir[105][7] = 15, ortanca = 14, açıklık = 11, tepe = 14. \
      • Yeni (8): 12, 14, 14, 16, 18, 18, 21, 23 ⇒ ort = #kesir[136][8] = 17 (+2 ✓). \
      • Ortanca = #kesir[16+18][2] = 17 (+3 ✓), açıklık = 23−12 = 11 (✓), tepe = 14 ve 18 (✗).
    ],
    islem_alani: 34pt,
    metin_punto: 7.7pt,
    is_ogretmen: is_ogretmen,
  ),
)
