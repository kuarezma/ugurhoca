#import "/ugur_yaprak_test_sablonu.typ": kesir, test_soru, yaprak_test_sayfalari

#let g8_keys = ("B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A")

#let test_bas(is_ogretmen: false) = {
  let k = kesir
  let sorular = (
    // ================= SAYFA 1 — SÜTUN 1 (S1, S2, S3) =================
    test_soru(
      1,
      seviye: "Uygulama",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Aşağıda dört rastgele deney düzeneği verilmiştir: \
        #v(2pt)
        *1. Düzenek:* Alanları birbirinden farklı dört dikdörtgene bölünmüş bir hedef tahtasına isabet eden okun hangi bölgeye geleceğinin gözlemlenmesi \
        *2. Düzenek:* Üzerinde 2, 4, 6, 8, 10, 12 yazılı özdeş altı plastik fişten rastgele birinin çekilmesi \
        *3. Düzenek:* Aynı büyüklükte 3 naneli, 2 limonlu ve 1 portakallı şeker bulunan kâseden seçilen şekerin tadının belirlenmesi \
        *4. Düzenek:* Yüzlerine 1, 1, 2, 3, 4, 5 yazılmış hilesiz bir küpün atılıp üst yüze gelen sayının kaydedilmesi],
      kok: [Buna göre hangi düzenekte olası her bir çıktının gerçekleşme olasılığı birbirine eşittir?],
      secenekler: (
        ("A", [1. düzenek]),
        ("B", [2. düzenek]),
        ("C", [3. düzenek]),
        ("D", [4. düzenek]),
      ),
      layout_secenek: "2x2",
      dogru: "B",
      cozum: [
        1. düzenekte alanlar eşit değildir. 3. düzenekte şeker sayıları (3, 2, 1) farklıdır. 4. düzenekte 1 sayısı iki kez yazıldığı için sayıların şansı eşit değildir. \
        2. düzenekte altı fiş özdeştir ve her sayı bir kez yazılmıştır. Her bir çıktının olasılığı #k([1], [6]) olup eşittir.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 36pt },
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      2,
      seviye: "Uygulama",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Bir müzik kursunda, her birinin üzerinde farklı bir ezgi numarası yazılı olan özdeş ahşap çubuklardan oluşan bir desteden rastgele bir çubuk seçildiğinde herhangi bir ezginin seçilme olasılığı #k([1], [15])'tir. Bu desteye aynı özellikte ve numaraları öncekilerden farklı birkaç yeni çubuk eklendikten sonra, her bir ezginin seçilme olasılığı #k([1], [24]) olmuştur.],
      kok: [Buna göre desteye kaç yeni ahşap çubuk eklenmiştir?],
      secenekler: (
        ("A", [6]),
        ("B", [7]),
        ("C", [8]),
        ("D", [9]),
      ),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [
        Eşit şanslı bir olayda her çıktının olasılığı #k([1], [n])'dir. \
        İlk durumda #k([1], [n#sub[1]]) = #k([1], [15]) olduğu için başlangıçta n#sub[1] = 15 çubuk vardır. \
        Son durumda #k([1], [n#sub[2]]) = #k([1], [24]) olduğu için n#sub[2] = 24 çubuk vardır. \
        Eklenen çubuk sayısı = 24 − 15 = *9* bulunur.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 44pt },
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      3,
      seviye: "Problem",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Bir okul kermesinde kullanılan O merkezli dairesel ödül çarkı, merkez açıları aşağıda verilen 6 dilime ayrılmıştır. Yalnızca Güneş ve Bulut dilimleri arasındaki kırmızı kesikli sınır çizgisi O merkezi etrafında kaydırılarak tüm dilimlerin eşit şansa sahip olması sağlanacaktır.],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s3.svg", width: 57mm),
      kok: [Buna göre sınır çizgisi kaç derece kaydırılmalıdır ve düzenleme sonunda herhangi bir simgenin gelme olasılığı kaç olur?],
      secenekler: (
        ("A", [15° kaydırılır; #k([1], [6])]),
        ("B", [15° kaydırılır; #k([1], [5])]),
        ("C", [30° kaydırılır; #k([1], [6])]),
        ("D", [30° kaydırılır; #k([1], [4])]),
      ),
      layout_secenek: "2x2",
      dogru: "A",
      cozum: [
        6 dilimin eşit şanslı olması için her bir merkez açısı 360° ÷ 6 = 60° olmalıdır. \
        Güneş (45°) ve Bulut (75°) arasındaki sınır çizgisi Güneş'i büyütecek biçimde 60° − 45° = *15°* kaydırılırsa tüm dilimler 60° olur. \
        6 eş dilim oluştuğu için her bir simgenin olasılığı *#k([1], [6])* olur.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 32pt },
      metin_punto: 7.9pt,
      is_ogretmen: is_ogretmen,
    ),

    // ================= SAYFA 1 — SÜTUN 2 (S4, S5, S6) =================
    test_soru(
      4,
      seviye: "Problem",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Özdeş kâğıt kartların üzerine iki basamaklı, 6'nın katı olup 4'ün katı *olmayan* ve rakamları birbirinden farklı olan tüm doğal sayılar birer kez yazılarak bir torbaya atılıyor.],
      kok: [Bu torbadan rastgele çekilen bir kartta belirli bir sayının yazma olasılığı kaçtır?],
      secenekler: (
        ("A", [#k([1], [15])]),
        ("B", [#k([1], [7])]),
        ("C", [#k([1], [6])]),
        ("D", [#k([1], [5])]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [
        İki basamaklı 6'nın katları: 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96 (15 sayı). \
        4'ün katı olanları (12'nin katları) çıkaralım: 18, 30, 42, 54, 66, 78, 90 (7 sayı). \
        Rakamları aynı olan 66 elenirse: 18, 30, 42, 54, 78, 90 → n = 6 kart. \
        Kartlar özdeş olduğundan her bir sayının çekilme olasılığı *#k([1], [6])*'dır.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 52pt },
      metin_punto: 8.3pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      5,
      seviye: "Problem",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Birim karelerden oluşan 10 × 4'lük bir hedef panosu beş farklı renkte geometrik bölgeye ayrılmıştır. Bu panoya rastgele atılan bir okun pano üzerindeki herhangi bir noktaya isabet etme şansı eşittir.],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s5.svg", width: 69mm),
      kok: [Okun panoya isabet ettiği bilindiğine göre bölgelerin renkleriyle ilgili aşağıdakilerden hangisi doğrudur?],
      secenekler: (
        ("A", [Şekiller farklı olduğundan bölgeler eşit şanslı değildir.]),
        ("B", [Mavi ve Turuncu dikdörtgen olduğu için her birinin olasılığı #k([1], [4])'tür.]),
        ("C", [Her bölgenin alanı eşit olduğundan her rengin olasılığı #k([1], [8])'dir.]),
        ("D", [Her bölgenin alanı 8 birimkare olduğundan her rengin olasılığı #k([1], [5])'tir.]),
      ),
      layout_secenek: "4x1",
      dogru: "D",
      cozum: [
        Bölgelerin alanları hesaplanır: Mavi = 2×4 = 8, Sarı = (4×4)÷2 = 8, Yeşil = 2×4 = 8, Mor = (4×4)÷2 = 8, Turuncu = 2×4 = 8 birimkaredir. \
        Alanlar birbirine eşit olduğu için 5 renk eşit şanslıdır ve her birinin isabet olasılığı *#k([1], [5])*'tir.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 30pt },
      metin_punto: 7.8pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      6,
      seviye: "Problem",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [İçi görünmeyen bir çantada aynı boyut ve ağırlıkta bulunan dört farklı renkteki boya sayıları aşağıdaki sütun grafiğinde gösterilmiştir. Çantadan rastgele bir boya çekildiğinde *dört rengin* eşit şansa sahip olması için çantadan yalnızca boya çıkarılarak en az sayıda değişiklik yapılıyor.],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s6.svg", width: 62mm),
      kok: [Kalan boyalar 1'den başlayarak farklı ardışık sayılarla etiketlendiğinde en az kaç boya çıkarılmıştır ve belirli bir numaralı boyanın çekilme olasılığı kaç olur?],
      secenekler: (
        ("A", [8 boya çıkarılır; #k([1], [4])]),
        ("B", [8 boya çıkarılır; #k([1], [16])]),
        ("C", [12 boya çıkarılır; #k([1], [16])]),
        ("D", [8 boya çıkarılır; #k([1], [24])]),
      ),
      layout_secenek: "2x2",
      dogru: "B",
      cozum: [
        Yalnızca çıkarma ile en az değişiklik için her renk en küçük sayı olan 4'e eşitlenir: (5−4)+(9−4)+(6−4) = 1+5+2 = *8* boya çıkarılır. \
        Kalan toplam boya = 4 × 4 = 16'dır. Farklı numaralı her bir boyanın olasılığı *#k([1], [16])* olur.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 26pt },
      metin_punto: 7.8pt,
      is_ogretmen: is_ogretmen,
    ),

    // ================= SAYFA 2 — SÜTUN 1 (S7, S8, S9) =================
    test_soru(
      7,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Üç farklı hobi atölyesindeki çekiliş kutularında birbirinden farklı ve özdeş kartlar bulunmaktadır. Her bir kutudan rastgele bir kart çekildiğinde tek bir kartın gelme olasılığı p ile gösterilmiştir.],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s7.svg", width: 65mm),
      kok: [Verilen bilgilere göre bu üç atölyedeki tek bir kartın çekilme olasılıklarının küçükten büyüğe sıralaması hangisidir?],
      secenekler: (
        ("A", [Origami < Seramik < Ahşap]),
        ("B", [Ahşap < Seramik < Origami]),
        ("C", [Origami < Ahşap < Seramik]),
        ("D", [Seramik < Origami < Ahşap]),
      ),
      layout_secenek: "4x1",
      dogru: "A",
      cozum: [
        Seramik: n#sub[1] ∈ {17, 19}. Ahşap: #k([1], [x]) > #k([1], [17]) ⇒ x ≤ 16. Origami: n#sub[3] = 20. \
        x ≤ 16 < n#sub[1] < 20 olduğundan payda büyüdükçe kesir küçülür: *Origami < Seramik < Ahşap*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 26pt },
      metin_punto: 7.5pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      8,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Bir doğa parkındaki yürüyüş rotaları 12'den 39'a kadar (12 ve 39 dâhil) ardışık doğal sayılarla numaralandırılmış ve her numara özdeş bir ahşap levhaya yazılarak sandığa konmuştur. Sandıktan rakamlarının çarpımı *tek sayı* olan tüm levhalar çıkarılıyor; ardından daha önce kullanılmamış 40, 41, 42, 43, 44 numaralı levhalar ekleniyor.],
      kok: [Son durumda sandıktan rastgele çekilen bir levhanın belirli bir numaraya sahip olma olasılığı kaçtır?],
      secenekler: (
        ("A", [#k([1], [19])]),
        ("B", [#k([1], [23])]),
        ("C", [#k([1], [24])]),
        ("D", [#k([1], [28])]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [
        Başlangıç: 39 − 12 + 1 = 28 levha. Rakam çarpımı tek olanlar (iki rakam da tek): 13, 15, 17, 19, 31, 33, 35, 37, 39 → 9 levha çıkar. \
        Kalan = 28 − 9 = 19; +5 yeni levha ⇒ n = 24. Olasılık = *#k([1], [24])*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 32pt },
      metin_punto: 7.6pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      9,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Özdeş çekiliş biletleri 1'den n'ye kadar numaralandırılmıştır. Herhangi bir biletin çekilme olasılığı #k([1], [n]) aşağıdaki açık aralıktadır. Ayrıca biletler eşit sayıda 3 farklı renge ayrılmıştır, n sayısı 4'ün katı değildir ve biletler 5'li gruplara ayrıldığında 2 bilet artmaktadır.],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s9.svg", width: 64mm),
      kok: [Buna göre bu çekilişte herhangi bir biletin çekilme olasılığı kaçtır?],
      secenekler: (
        ("A", [#k([1], [21])]),
        ("B", [#k([1], [27])]),
        ("C", [#k([1], [30])]),
        ("D", [#k([1], [33])]),
      ),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [
        #k([1], [36]) < #k([1], [n]) < #k([1], [20]) ⇒ 20 < n < 36. 3'ün katları: 21, 24, 27, 30, 33. \
        4'ün katı olan 24 elenir; 5'e bölümünden 2 kalan tek sayı *27*'dir. Olasılık = *#k([1], [27])*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 26pt },
      metin_punto: 7.5pt,
      is_ogretmen: is_ogretmen,
    ),

    // ================= SAYFA 2 — SÜTUN 2 (S10, S11, S12) =================
    test_soru(
      10,
      seviye: "Muhakeme",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Bir müze mağazasında tümü birbirinden farklı ve özdeş mıknatıslardan oluşan iki set vardır. 1. sette m adet Kuş serisi, 2. sette k adet Deniz serisi mıknatısı bulunur. 1. setteki mıknatıs sayısı 2. setten 6 fazladır. İki set aynı sepette karıştırıldığında rastgele çekilen herhangi bir mıknatısın seçilme olasılığı #k([1], [22]) olmaktadır.],
      kok: [Buna göre yalnız 1. setten rastgele bir mıknatıs çekildiğinde belirli bir mıknatısın seçilme olasılığı kaçtır?],
      secenekler: (
        ("A", [#k([1], [22])]),
        ("B", [#k([1], [16])]),
        ("C", [#k([1], [8])]),
        ("D", [#k([1], [14])]),
      ),
      layout_secenek: "1x4",
      dogru: "D",
      cozum: [
        Karışım: m + k = 22. Fark: m − k = 6. Toplarsak 2m = 28 ⇒ m = 14 (k = 8). \
        Yalnız 1. setten belirli bir mıknatısın olasılığı = *#k([1], [14])*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 36pt },
      metin_punto: 7.6pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      11,
      seviye: "Analiz",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Aşağıda dört farklı rastgele deney düzeneği çizilmiştir. Bu düzeneklerle ilgili şu ifadeler veriliyor:],
      gorsel: image("/w14_ust_g8/w14_ust_g8_s11.svg", width: 65mm),
      kok: [
        *I.* 1. ve 3. düzeneklerin her biri kendi içinde eşit şanslıdır; ancak tekli çıktı olasılıkları birbirinden farklıdır (#k([1], [4]) ≠ #k([1], [3])). \
        #v(1.5pt)
        *II.* 2. düzenekte 6 yüz bulunduğundan her bir yüzün üstte kalma olasılığı #k([1], [6])'dır. \
        #v(1.5pt)
        *III.* 4. düzenekte iki farklı sonuç olsa da simetrik olmadığı için her birinin olasılığı #k([1], [2]) değildir. \
        #v(2.5pt)
        Buna göre yukarıdaki ifadelerden hangileri doğrudur?
      ],
      secenekler: (
        ("A", [Yalnız I]),
        ("B", [I ve II]),
        ("C", [I ve III]),
        ("D", [I, II ve III]),
      ),
      layout_secenek: "2x2",
      dogru: "C",
      cozum: [
        *I:* Düzgün dört yüzlü #k([1], [4]), 3 eş dilimli çark #k([1], [3]) olasılıklıdır (Doğru). \
        *II:* Kare prizmada yüz alanları farklıdır; eşit şans yoktur (Yanlış). \
        *III:* Kapak yüzleri özdeş değildir; #k([1], [2]) olmaz (Doğru). Sonuç: *I ve III*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 14pt },
      metin_punto: 7.4pt,
      is_ogretmen: is_ogretmen,
    ),

    test_soru(
      12,
      seviye: "Analiz",
      kazanim_etiketi: "M.8.5.1.3",
      metin: [Bir yürüyüş kulübünün çantasında özdeş Kuzey, Güney ve Doğu rotası rozetlerinden sırasıyla (2x + 5), (3x − 1) ve (x + 11) adet vardır. Rastgele seçilen bir rozetin bu üç rotadan herhangi birine ait olma olasılıkları eşittir. Daha sonra çantaya özdeş Batı rotası rozetleri eklenerek dört rotanın da eşit şansa sahip olması sağlanıyor ve tüm rozetler 1'den başlayarak farklı numaralarla etiketleniyor.],
      kok: [Son durumda çantadan rastgele seçilen bir rozetin belirli bir numaraya sahip olma olasılığı kaçtır?],
      secenekler: (
        ("A", [#k([1], [68])]),
        ("B", [#k([1], [51])]),
        ("C", [#k([1], [34])]),
        ("D", [#k([1], [17])]),
      ),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        2x + 5 = 3x − 1 ⇒ x = 6. Her rotada 17 rozet vardır (2·6+5 = 3·6−1 = 6+11 = 17). \
        Batı rotası da 17 olunca toplam n = 4 × 17 = 68. Her numaralı rozetin olasılığı = *#k([1], [68])*.
      ],
      islem_alani: if is_ogretmen { 0pt } else { 34pt },
      metin_punto: 7.6pt,
      is_ogretmen: is_ogretmen,
    ),
  )

  yaprak_test_sayfalari(
    sinif: "8",
    tema: "5",
    test: "2",
    konu: "BASİT OLAYLARIN OLMA OLASILIĞI",
    alt_konu: "Orta-Üst Düzey • Eşit Şans ve Birim Olasılık • M.8.5.1.3",
    keys: g8_keys,
    qr_path: "/w14_ust_g8/qr_w14_ust_g8.png",
    is_ogretmen: is_ogretmen,
    sorular: sorular,
  )
}
