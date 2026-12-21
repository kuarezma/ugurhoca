#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari
#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.0pt, x: 0.4pt), baseline: 0%)[#d]

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 56mm } else { 64mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Ardışık Tam Sayılar",
      metin: [Bir soğuk hava deposunda ölçülen sıcaklık −#kesir("17", "4") °C'dir.],
      kok: [Bu değer hangi iki ardışık tam sayı arasındadır?],
      secenekler: (
        ("A", [−3 ile −2]), ("B", [3 ile 4]), ("C", [4 ile 5]), ("D", [−5 ile −4]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [−#kesir("17", "4") = −4,25 olup *−5 < −4,25 < −4* aralığındadır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Farklı Gösterim",
      metin: [İki sulama havuzunun doluluk oranları P = #kesir("7", "10") ve R = 0,69 olarak ölçülüyor.],
      kok: [Aşağıdaki karşılaştırmalardan hangisi doğrudur?],
      secenekler: (
        ("A", [P < R]), ("B", [P > R]), ("C", [P = R]), ("D", [P < 0,6]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [P = 0,70 ve R = 0,69 olduğundan *P > R* olur.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Negatif Yön",
      metin: [Bir deniz araştırmasında A sensörü −#kesir("9", "8") m, B sensörü −1,1 m konumundadır.],
      gorsel: image("/m713/m713_s3.svg", width: svg_w),
      kok: [A noktasının sayı doğrusundaki yeri nasıl açıklanır?],
      secenekler: (
        ("A", [B'nin sağında, sıfıra daha yakın]),
        ("B", [B ile aynı noktada]),
        ("C", [B'nin solunda, sıfıra daha uzak]),
        ("D", [B'nin sağında, sıfıra daha uzak]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [A = −1,125 < −1,1 = B. Daha küçük olduğu için *B'nin solunda ve 0'a daha uzak*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eşit Pay",
      metin: [Üç seranın gölgelenen alan oranları K = #kesir("5", "11"), L = #kesir("5", "9") ve M = #kesir("5", "13")'tür.],
      kok: [Küçükten büyüğe doğru sıralama hangisidir?],
      secenekler: (
        ("A", [M < K < L]), ("B", [L < K < M]), ("C", [K < M < L]), ("D", [M < L < K]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Pozitif ve payları eşit kesirlerde paydası büyük olan küçüktür: *M < K < L*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Aralık Değer",
      metin: [Bir elektronik parçanın kalınlığı #kesir("3", "5") mm'den büyük, #kesir("5", "8") mm'den küçük olmalıdır.],
      kok: [Aşağıdaki kalınlıklardan hangisi kabul edilir?],
      secenekler: (
        ("A", [0,600 mm]), ("B", [0,620 mm]), ("C", [0,625 mm]), ("D", [0,630 mm]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [#kesir("3", "5") = 0,600 ve #kesir("5", "8") = 0,625. Ara değer *0,620 mm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Karma Sıralama",
      metin: [Bir harita uygulamasındaki dört noktanın koordinatları: \
        K = −#kesir("4", "3") ,  L = 0 ,  M = #kesir("1", "2") ,  N = −1,4],
      kok: [Sayı doğrusunda soldan sağa doğru diziliş hangisidir?],
      secenekler: (
        ("A", [K – L – M – N]), ("B", [K – N – L – M]), ("C", [N – K – M – L]), ("D", [N – K – L – M]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [−1,4 < −1,#devir[3] < 0 < 0,5 → *N – K – L – M*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eşik Değeri",
      metin: [
        Bir güneş enerjisi sisteminde verim oranı *en az* #kesir("2", "3") olan paneller seçilecektir.
        #v(4pt)
        #table(
          columns: (1fr, 1fr, 1fr, 1fr),
          align: center + horizon,
          inset: 3pt,
          stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*K*], [*L*], [*M*], [*N*],
          [0,66], [0,#devir[6]], [0,67], [#kesir("13", "20")],
        )
      ],
      kok: [Hangi paneller seçilir?],
      secenekler: (
        ("A", [L ve M]), ("B", [Yalnız M]), ("C", [K, L ve M]), ("D", [L, M ve N]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [#kesir("2", "3") = 0,#devir[6]. 0,65 < 0,66 < 0,#devir[6] < 0,67 → *L ve M*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Yakın Değerler",
      metin: [Üç kargo firmasının ücret katsayıları X = 1,08, Y = #kesir("13", "12") ve Z = 1,0#devir[8]'dir.],
      kok: [En düşükten en yükseğe doğru sıralama hangisidir?],
      secenekler: (
        ("A", [Z < Y < X]), ("B", [X < Z < Y]), ("C", [X < Y < Z]), ("D", [Y < X < Z]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [X = 1,0800 < Y = 1,0833... < Z = 1,0888... → *X < Y < Z*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Sıfıra Yakınlık",
      metin: [Bir robot kolunun hedefe (0'a) göre konum hataları dört denemede aşağıda verilmiştir.],
      kok: [Hangi konum hedefe *en yakındır*?],
      secenekler: (
        ("A", [−#kesir("7", "20")]), ("B", [#kesir("1", "3")]), ("C", [−0,34]), ("D", [+0,36]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Mutlak değerler: 0,35 ; *0,#devir[3]* ; 0,34 ; 0,36. En küçük uzaklık #kesir("1", "3").],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Açık Aralık",
      metin: [−1 ile 0 arası 10 eş aralığa bölünmüştür. Bir müzik mikserinin ayarı −#kesir("5", "6") ile −#kesir("2", "3") arasında olmalıdır (sınırlar hariç).],
      gorsel: image("/m713/m713_s10.svg", width: svg_w),
      kok: [Hangi işaretler uygun ayarı gösterir?],
      secenekler: (
        ("A", [K ve L]), ("B", [M ve N]), ("C", [L ve M]), ("D", [K, L ve M]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [−#kesir("5", "6") ≈ −0,833 ve −#kesir("2", "3") ≈ −0,667. K=−0,9, *L=−0,8*, *M=−0,7*, N=−0,6.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eşitsizlikte Tam Sayı",
      metin: [Bir dalış simülatöründe *n* bir tam sayı olmak üzere konum #kesir("n", "18") metreyle gösteriliyor. Güvenli aralık: \
        #align(center)[−#kesir("5", "6") < #kesir("n", "18") < −#kesir("2", "3")]],
      kok: [n kaç farklı tam sayı değeri alabilir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [1])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Paydalar 18 yapılır: −#kesir("15", "18") < #kesir("n", "18") < −#kesir("12", "18"). n ∈ {−14, −13} → *2* değer.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eşitlikli Sıralama",
      metin: [Bir renk analizinde dört numunenin parlaklık oranları: \
        P = #kesir("11", "15") ,  R = 0,74 ,  S = 0,7#devir[3] ,  T = 0,735],
      kok: [Doğru sıralama aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [P < S < T < R]),
        ("B", [S < P < R < T]),
        ("C", [P = S < R < T]),
        ("D", [P = S < T < R]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [#kesir("11", "15") = 0,7333... = S. Ve 0,7333... < 0,735 < 0,740 → *P = S < T < R*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Karşılaştırma ve Sıralama • MAT.7.1.3",
    keys: keys, qr_path: "/m713/qr_m713.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
