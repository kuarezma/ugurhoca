#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let cevap_anahtari = ("C", "D", "B", "A", "D", "C", "A", "B", "A", "D", "C", "B")

#let soru_listesi(is_ogretmen: false) = {
  let g_w = 73mm
  let g_w_tall = 61mm
  let g_w_s12 = 63mm
  let g_w_wide = 74mm

  (
    // SORU 1 — C (M.8.4.1.2, Uygulama)
    test_soru(
      1,
      seviye: "Uygulama",
      kazanim_etiketi: "M.8.4.1.2",
      metin: [Bir araştırmacı, dört farklı veri grubunu göstermek için aşağıdaki grafik türlerini seçmiştir: \
        #v(2.5pt)
        *I.* Bir gölün su seviyesinin 12 ay boyunca nasıl değiştiğini göstermek için _daire grafiği_ \
        *II.* Bir kültür merkezindeki 4 salonun aylık katılımcı paylarını kıyaslamak için _daire grafiği_ \
        *III.* Beş atölyeye kayıtlı öğrenci sayılarını tek tek karşılaştırmak için _sütun grafiği_ \
        *IV.* Bir bitkinin 8 haftalık uzama eğilimini izlemek için _çizgi grafiği_],
      kok: [Hangi durum için seçilen grafik türü uygun değildir ve yerine hangi grafik kullanılmalıdır?],
      secenekler: (
        ("A", [IV. durum → sütun grafiği]),
        ("B", [II. durum → çizgi grafiği]),
        ("C", [I. durum → çizgi grafiği]),
        ("D", [III. durum → daire grafiği]),
      ),
      layout_secenek: "2x2",
      dogru: "C",
      cozum: [Zamana bağlı artış ve azalış değişimini izlemek için *çizgi grafiği* uygundur. I. durumda gölün 12 aylık su seviyesi değişimi daire grafiğiyle gösterilemez; yerine çizgi grafiği kullanılmalıdır. II, III ve IV. seçimler doğrudur.],
      islem_alani: 26pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 2 — D (M.8.4.1.2, Uygulama)
    test_soru(
      2,
      seviye: "Uygulama",
      kazanim_etiketi: "M.8.4.1.2",
      metin: [Aşağıdaki sütun grafiğinde bir kültür merkezinde bir yıl içinde düzenlenen etkinliklerin sayıları verilmiştir.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s2.svg", width: g_w),
      kok: [Merkeze 15 yeni sergi programı daha eklendiğinde, tüm etkinlikler bir daire grafiğine dönüştürülürse tiyatro diliminin merkez açısı kaç derece olur?],
      secenekler: (
        ("A", [105°]),
        ("B", [135°]),
        ("C", [110°]),
        ("D", [120°]),
      ),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [Mevcut toplam: $45 + 30 + 15 + 30 = 120$ program. \
        15 sergi eklenince yeni toplam: $120 + 15 = 135$ program. \
        Tiyatro (45): #kesir[45][135] $times 360 degree = 120 degree$ bulunur.],
      islem_alani: 28pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 3 — B (M.8.4.1.2, Problem)
    test_soru(
      3,
      seviye: "Problem",
      kazanim_etiketi: "M.8.4.1.2",
      metin: [Aşağıdaki daire grafiğinde bir atölyede bir ayda üretilen dört güneş enerjili lamba modelinin dağılımı, sütun grafiğinde ise yalnız L-3 modelinin üretim sayısı verilmiştir.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s3.svg", width: g_w_wide),
      kok: [Buna göre, L-1 modelinin üretim sayısı L-2 modelinden kaç fazladır?],
      secenekler: (
        ("A", [15]),
        ("B", [18]),
        ("C", [24]),
        ("D", [36]),
      ),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [L-2 açısı: $360 degree - (108 degree + 120 degree + 60 degree) = 72 degree$. \
        L-3 ($120 degree$) = 60 adet ise $2 degree = 1$ lamba olur. \
        Açı farkı: $108 degree - 72 degree = 36 degree arrow.r 36 div 2 = 18$ lamba.],
      islem_alani: 26pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 4 — A (M.8.4.1.2, Problem)
    test_soru(
      4,
      seviye: "Problem",
      kazanim_etiketi: "M.8.4.1.2",
      metin: [Bir köy kooperatifinin 2025 ve 2026 yıllarındaki ürün gelirlerinin dağılımı aşağıdaki iki daire grafiğinde gösterilmiştir.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s4.svg", width: g_w_wide),
      kok: [Buna göre, aşağıdakilerden hangisi kesinlikle doğrudur?],
      secenekler: (
        ("A", [Zeytinyağı açısı küçüldüğü hâlde geliri 30 000 TL artmıştır.]),
        ("B", [Balın merkez açısı küçüldüğü için geliri 30 000 TL azalmıştır.]),
        ("C", [En fazla gelir artışı reçel satışında gerçekleşmiştir.]),
        ("D", [İki yılın bal gelirleri toplamı 150 000 TL'dir.]),
      ),
      layout_secenek: "4x1",
      dogru: "A",
      cozum: [2025 ($1 degree = 1000$ TL): Zeytinyağı 120 000, Bal 90 000, Peynir 100 000, Reçel 50 000 TL. \
        2026 ($1 degree = 1500$ TL): Zeytinyağı 150 000, Bal 90 000, Peynir 180 000, Reçel 120 000 TL. \
        Zeytinyağı açısı $120 degree arrow.r 100 degree$ küçüldü; geliri 30 000 TL arttı. (Bal değişmedi, en çok artış peynirde 80 000 TL, bal toplamı 180 000 TL.)],
      islem_alani: 24pt,
      metin_punto: 7.9pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 5 — D (M.8.4.1.2, Problem)
    test_soru(
      5,
      seviye: "Problem",
      kazanim_etiketi: "M.8.4.1.2",
      metin: [Bir balıkçı teknesinin dört gün boyunca tuttuğu hamsi ve istavrit miktarları aşağıdaki çizgi grafiğinde verilmiştir.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s5.svg", width: g_w),
      kok: [Günlük toplam balık miktarları (hamsi + istavrit) daire grafiğine dönüştürülürse, en fazla ve en az balık tutulan günlerin merkez açıları arasındaki fark kaç derece olur?],
      secenekler: (
        ("A", [60°]),
        ("B", [90°]),
        ("C", [100°]),
        ("D", [75°]),
      ),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [Günlük toplamlar: Pzt 80, Sal 120, Çar 100, Per 180 kg. Genel toplam: 480 kg. \
        En fazla Per: #kesir[180][480] $times 360 degree = 135 degree$. \
        En az Pzt: #kesir[80][480] $times 360 degree = 60 degree$. Fark: $135 degree - 60 degree = 75 degree$.],
      islem_alani: 28pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 6 — C (M.8.5.1.1, Muhakeme)
    test_soru(
      6,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.1",
      metin: [Bir torbada 10'dan 39'a kadar (10 ve 39 dâhil) numaralandırılmış eş büyüklükte 30 kart vardır. Torbadan rastgele *bir* kart çekilecektir.],
      kok: [Çekilen karttaki sayının iki farklı asal çarpanı olan çift bir sayı olması olayına ait olası durum sayısı kaçtır?],
      secenekler: (
        ("A", [10]),
        ("B", [11]),
        ("C", [12]),
        ("D", [13]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [10–39 arası çift sayılar (15 tane): 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38. \
        Tek asal çarpanlı: $16 = 2^4$, $32 = 2^5$ (2 tane). \
        Üç asal çarpanlı: $30 = 2 times 3 times 5$ (1 tane). \
        Kalanlar iki farklı asal çarpanlıdır: $15 - 2 - 1 = 12$ olası durum.],
      islem_alani: 38pt,
      metin_punto: 8.2pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 7 — A (M.8.5.1.1, Muhakeme)
    test_soru(
      7,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.1",
      metin: [Bir kutuda üzerlerinde aşağıdaki 8 üslü ifadenin yazılı olduğu özdeş kartlar vardır. Rastgele bir kart çekilip ifadenin tam sayı değeri not ediliyor.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s7.svg", width: g_w),
      kok: [Elde edilebilecek tüm farklı sonuçlara ait olası durum sayısı kaçtır?],
      secenekler: (
        ("A", [6]),
        ("B", [5]),
        ("C", [7]),
        ("D", [8]),
      ),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [Değerler sırasıyla: $-8$, $-16$, $9$, $-9$, $1$, $1$, $-9$, $-5$. \
        Farklı tam sayı sonuçları: $-16$, $-9$, $-8$, $-5$, $1$, $9$. \
        Toplam 6 farklı olası durum vardır.],
      islem_alani: 28pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 8 — B (M.8.5.1.1, Muhakeme)
    test_soru(
      8,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.1",
      metin: [25 ile 95 arasındaki (25 ve 95 dâhil) tüm doğal sayılar eş kartlara yazılıp bir zarfa konuluyor. Zarftan rastgele *bir* kart çekilecektir.],
      kok: [Çekilen karttaki sayının rakamları yer değiştirildiğinde sayının 18 büyümesi olayına ait olası durum sayısı kaçtır?],
      secenekler: (
        ("A", [4]),
        ("B", [5]),
        ("C", [6]),
        ("D", [7]),
      ),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [İki basamaklı _ab_ sayısı için (10b + a) − (10a + b) = 18 → 9(b − a) = 18 → *b − a = 2*. \
        25 ile 95 arasındaki uygun sayılar: *35, 46, 57, 68, 79*. \
        (24 sayısı 25'ten küçük olduğu için dâhil edilmez.) Toplam 5 durum.],
      islem_alani: 32pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 9 — A (M.8.5.1.1, Muhakeme)
    test_soru(
      9,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.1",
      metin: [$sqrt(x)$ ifadesinin değeri sayı doğrusunda 7 ile 8 arasında ve 8'e 7'den daha yakın olacak biçimde seçilen tüm $x$ doğal sayıları ayrı ayrı eş kartlara yazılıp bir kâseye atılıyor.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s9.svg", width: g_w),
      kok: [Kâseden rastgele bir kart çekildiğinde bu olaya ait olası durum sayısı kaçtır?],
      secenekler: (
        ("A", [7]),
        ("B", [8]),
        ("C", [6]),
        ("D", [14]),
      ),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [7² = 49 ve 8² = 64. _x_ sayısı 7,5² = 56,25'ten büyük olmalıdır. \
        (Kontrol: 56 için 56 − 49 = 7 < 64 − 56 = 8, 7'ye yakın; 57 için 64 − 57 = 7 < 57 − 49 = 8, 8'e yakın.) \
        Uygun değerler: *57, 58, 59, 60, 61, 62, 63* → 7 durum.],
      islem_alani: 26pt,
      metin_punto: 7.9pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 10 — D (M.8.5.1.2, Analiz)
    test_soru(
      10,
      seviye: "Analiz",
      kazanim_etiketi: "M.8.5.1.2",
      metin: [Bir doğa kampındaki öğrencilerin seçtikleri dört atölyenin dağılımı aşağıdaki daire grafiğinde verilmiştir. Kamptan rastgele bir öğrenci seçilecektir. \
        #v(2pt)
        *I.* İlk Yardım ile Yön Bulma'dan seçilme _eşit_ olasılıklıdır. \
        *II.* Yıldız Gözlemi'nden seçilme, Okçuluk'tan _daha az_ olasılıklıdır. \
        *III.* Yalnız Okçuluk'tan bazıları İlk Yardım'a geçerse dört atölye _eşit_ olasılıklı olur. \
        *IV.* Yıldız Gözlemi ile İlk Yardım birlikte seçilme, Okçuluk'tan _daha fazla_ olasılıklıdır.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s10.svg", width: g_w_tall),
      kok: [Yukarıdaki ifadelerden hangileri doğrudur?],
      secenekler: (
        ("A", [I ve II]),
        ("B", [II ve III]),
        ("C", [I, II ve III]),
        ("D", [I, II ve IV]),
      ),
      layout_secenek: "2x2",
      dogru: "D",
      cozum: [Yıldız Gözlemi açısı: 360° − (120° + 90° + 90°) = 60°. \
        I: 90° = 90° (D). II: 60° < 120° (D). \
        III: Yıldız Gözlemi 60° kaldığından eşitlenemez (Y). \
        IV: 60° + 90° = 150° > 120° (D). Cevap *I, II ve IV*.],
      islem_alani: 10pt,
      metin_punto: 7.3pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 11 — C (M.8.5.1.2, Analiz)
    test_soru(
      11,
      seviye: "Analiz",
      kazanim_etiketi: "M.8.5.1.2",
      metin: [Kapalı bir fırın sepetinde aynı büyüklükte ve poşetlenmiş *18 susamlı*, *12 çörek otlu* ve *15 sade* poğaça vardır. Sepete dışarıdan *x çörek otlu* ve *y sade* poğaça eklendiğinde rastgele çekilen bir poğaçanın; \
        #v(2pt)
        • _çörek otlu_ olmasının _susamlı_ olmasından *daha fazla*, \
        • _susamlı_ ile _sade_ olmasının ise *eşit* olasılıklı olması isteniyor.],
      kok: [Buna göre, eklenecek x + y poğaça sayısı en az kaçtır?],
      secenekler: (
        ("A", [8]),
        ("B", [9]),
        ("C", [10]),
        ("D", [11]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [Susamlı sayısı 18 sabit kalır. \
        Çörek otlu > susamlı → 12 + x > 18 → x en az *7* (19 poğaça). \
        Sade = susamlı → 15 + y = 18 → y = 3 (18 poğaça). \
        En az toplam: x + y = 7 + 3 = 10 poğaça.],
      islem_alani: 18pt,
      metin_punto: 7.6pt,
      is_ogretmen: is_ogretmen,
    ),

    // SORU 12 — B (M.8.5.1.2, Analiz)
    test_soru(
      12,
      seviye: "Analiz",
      kazanim_etiketi: "M.8.5.1.2",
      metin: [İki kutuda bulunan özdeş mavi, sarı ve kırmızı düğmelerin sayıları aşağıda gösterilmiştir.],
      gorsel: image("/w13_ust_g8/w13_ust_g8_s12.svg", width: g_w_s12),
      kok: [Kutulardan rastgele bir düğme çekildiğine göre, hangisi yanlıştır?],
      secenekler: (
        ("A", [2. kutudan her üç rengin seçilmesi eşit olasılıklıdır.]),
        ("B", [İki kutu birleşirse sarı seçilmesi maviden daha fazla olasılıklıdır.]),
        ("C", [1. kutudan 2 mavi alınıp 2 kırmızı eklenirse renkler eşitlenir.]),
        ("D", [Birleşime 4 kırmızı ve 2 sarı eklenirse renkler eşitlenir.]),
      ),
      layout_secenek: "4x1",
      dogru: "B",
      cozum: [2. kutu: 5 M, 5 S, 5 K → eşit (A doğru). \
        Birleşim: 11 M, 9 S, 7 K. Sarı (9) maviden (11) azdır (B *yanlış*). \
        C: 1. kutu 4, 4, 4 eşit (D). D: Birleşim 11, 11, 11 eşit (D).],
      islem_alani: 10pt,
      metin_punto: 7.3pt,
      is_ogretmen: is_ogretmen,
    ),
  )
}
