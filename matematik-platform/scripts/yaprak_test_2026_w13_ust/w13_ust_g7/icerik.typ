#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "A", "B", "C", "D", "B", "A", "D", "C")
  let pt = if is_ogretmen { 7.6pt } else { 7.9pt }
  let svg_w = if is_ogretmen { 58mm } else { 66mm }

  let sorular = (
    // 1. Uygulama (A)
    test_soru(
      1,
      seviye: "Uygulama",
      kazanim_etiketi: "Veri Toplama",
      metin: [
        Bir gençlik merkezi, hafta sonu açacağı atölyelere karar vermek için öğrencilere iki soruluk bir anket taslağı hazırlamıştır: \
        *1.* "Çok eğlenceli olan seramik kursuna katılmak ister misiniz?" \
        *2.* "Haftada kaç saat masa tenisi oynarsınız?"
      ],
      kok: [Güvenilir veri toplamak için hangi düzeltme yapılmalı ve soruların veri türleri nasıl eşleşmelidir?],
      secenekler: (
        ("A", [1. sorudaki "Çok eğlenceli olan" ifadesi kaldırılmalı; 1. soru kategorik, 2. soru nicel (sürekli) veri üretir.]),
        ("B", [1. soruya "kesinlikle" kelimesi eklenmeli; her iki soru da nicel (sürekli) veri üretir.]),
        ("C", [2. soru "Masa tenisini sever misiniz?" olarak yazılmalı; 1. soru nicel (sürekli), 2. soru kategorik olur.]),
        ("D", [1. soru olduğu gibi bırakılmalı; 2. soru "evet" veya "hayır" yanıtı aldığı için kategorik veri üretir.])
      ),
      layout_secenek: "4x1",
      dogru: "A",
      cozum: [
        "Çok eğlenceli olan" ifadesi öğrenciyi yönlendirir; kaldırılmalıdır. \
        1. soru kategoriye (katılmak isterim, istemem) göre yanıtlanır → *kategorik*. \
        2. soru ölçülebilir zaman (ör. 1,5 saat; 2,4 saat) verir → *nicel (sürekli)*.
      ],
      islem_alani: 26pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 2. Uygulama (C)
    test_soru(
      2,
      seviye: "Uygulama",
      kazanim_etiketi: "Grafik Seçimi",
      metin: [
        Bir doğa gözlem kulübü, aynı göletin sabit bir noktasındaki su derinliğini marttan ağustosa kadar her ayın 15'inde metre cinsinden (1,8; 2,1; 1,9; 1,6; 1,3; 1,1) ölçerek kaydetmiştir.
      ],
      kok: [Verilerin zaman içindeki artış ve azalış eğilimini en uygun göstermek için hangi araç, hangi gerekçeyle seçilmelidir?],
      secenekler: (
        ("A", [Nokta grafiği; veriler kategorik olup her ölçümün birbirinden bağımsız sıklığını gösterir.]),
        ("B", [Daire grafiği; altı ayın derinlikleri aynı bütünün birbirini tamamlayan parçalarıdır.]),
        ("C", [Çizgi grafiği; aynı noktadan alınan sürekli ölçümlerin zamana göre değişim yönü kolayca izlenir.]),
        ("D", [Çetele tablosu; ondalıklı ölçümler yalnızca tam sayıya yuvarlanınca anlamlı olur.])
      ),
      layout_secenek: "4x1",
      dogru: "C",
      cozum: [
        Aynı yerde belirli zaman aralıklarında alınan derinlik verisi *nicel (sürekli)* veridir. \
        Zaman içindeki artış ve azalış eğilimini en açık biçimde *çizgi grafiği* gösterir.
      ],
      islem_alani: 26pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 3. Problem (B) — SVG #1
    test_soru(
      3,
      seviye: "Problem",
      kazanim_etiketi: "Çizgi Grafiği • OMS",
      metin: [Aşağıdaki çizgi grafiği bir arı kovanının beş aylık bal verimini (kg) göstermektedir.],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s3.svg", width: svg_w),
      kok: [Bu beş aylık verinin ortalama mutlak sapması (OMS) kaç kg'dır?],
      secenekler: (
        ("A", [1,7]),
        ("B", [1,8]),
        ("C", [1,9]),
        ("D", [2,25])
      ),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [
        Ortalama = #kesir("6,5 + 8,5 + 13,0 + 10,5 + 9,0", "5") = #kesir("47,5", "5") = 9,5 kg. \
        Sapmalar: |6,5−9,5|=3,0; |8,5−9,5|=1,0; |13,0−9,5|=3,5; \
        |10,5−9,5|=1,0; |9,0−9,5|=0,5. \
        OMS = #kesir("3,0 + 1,0 + 3,5 + 1,0 + 0,5", "5") = #kesir("9,0", "5") = 1,8 kg.
      ],
      islem_alani: 30pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 4. Problem (D) — SVG #2
    test_soru(
      4,
      seviye: "Problem",
      kazanim_etiketi: "Nokta Grafiği • OMS",
      metin: [Bir şehir parkındaki yürüyüş parkurunu tamamlayan 8 kişinin süreleri (dk) nokta grafiğinde verilmiştir.],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s4.svg", width: svg_w),
      kok: [Sürelerden kaç tanesi aritmetik ortalamanın üzerindedir ve grubun ortalama mutlak sapması (OMS) kaç dakikadır?],
      secenekler: (
        ("A", [3 kişi ve 0,875 dk]),
        ("B", [5 kişi ve 1,0 dk]),
        ("C", [4 kişi ve 1,25 dk]),
        ("D", [3 kişi ve 1,0 dk])
      ),
      layout_secenek: "2x2",
      dogru: "D",
      cozum: [
        Toplam = 14 + 14,5 + 3 × 15 + 16 + 16,5 + 18 = 124 dk. \
        Ortalama = #kesir("124", "8") = 15,5 dk. Üstündekiler: 16; 16,5; 18 → *3 kişi*. \
        Sapmalar: 1,5+1+0,5+0,5+0,5+0,5+1+2,5 = 8 → OMS = #kesir("8", "8") = 1,0 dk.
      ],
      islem_alani: 30pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 5. Problem (A)
    test_soru(
      5,
      seviye: "Problem",
      kazanim_etiketi: "Sürekli Veri • OMS",
      metin: [
        Bir çay atölyesinde 6 tepside kurutulan eşit kütledeki yaprakların son kütleleri gram cinsinden şöyle ölçülmüştür: \
        *47,3 ; 48,5 ; 49,7 ; 50,6 ; 51,2 ; 52,7* \
        Atölye, ortalamadan uzaklığı grubun *OMS değerine eşit veya küçük* olan tepsileri ideal kabul etmektedir.
      ],
      kok: [Buna göre kaç tepsi ideal aralıktadır ve grubun ortanca kütlesi kaç gramdır?],
      secenekler: (
        ("A", [4 tepsi ve 50,15 g]),
        ("B", [3 tepsi ve 50,15 g]),
        ("C", [4 tepsi ve 50,0 g]),
        ("D", [3 tepsi ve 50,3 g])
      ),
      layout_secenek: "2x2",
      dogru: "A",
      cozum: [
        Ortalama = #kesir("300,0", "6") = 50,0 g. Ortanca = #kesir("49,7 + 50,6", "2") = 50,15 g. \
        Sapmalar: 2,7+1,5+0,3+0,6+1,2+2,7 = 9,0 → OMS = #kesir("9,0", "6") = 1,5 g. \
        İdeal aralık [48,5 ; 51,5]: 48,5; 49,7; 50,6; 51,2 → *4 tepsi*.
      ],
      islem_alani: 40pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 6. Problem (B) — SVG #3
    test_soru(
      6,
      seviye: "Problem",
      kazanim_etiketi: "Veri Eleme • Açıklık",
      metin: [
        El yapımı 6 sabun kalıbının kütleleri aşağıdadır. Etiket kuralına göre hedef olan *100 g*'dan farkı *en fazla 3,5 g* olan kalıplar satışa ayrılmaktadır.
      ],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s6.svg", width: svg_w),
      kok: [Kurala uymayan kalıplar ayrıldığında kalan grubun aritmetik ortalaması ve açıklığı tüm gruba göre nasıl değişir?],
      secenekler: (
        ("A", [Ortalama 0,3 g artar; açıklık 4,4 g azalır.]),
        ("B", [Ortalama 0,3 g azalır; açıklık 4,4 g azalır.]),
        ("C", [Ortalama değişmez; açıklık 3,6 g azalır.]),
        ("D", [Ortalama 0,3 g azalır; açıklık 5,2 g azalır.])
      ),
      layout_secenek: "4x1",
      dogru: "B",
      cozum: [
        Tüm 6 kalıp: Ort. = #kesir("598,8", "6") = 99,8 g; Aç. = 105,2 − 95,6 = 9,6 g. \
        K1 ve K6 ayrılır. Kalan 4: Ort. = #kesir("398,0", "4") = 99,5 g (*0,3 g azalır*); \
        Aç. = 102,2 − 97,0 = 5,2 g (9,6 − 5,2 = *4,4 g azalır*).
      ],
      islem_alani: 30pt,
      metin_punto: pt,
      is_ogretmen: is_ogretmen
    ),

    // 7. Muhakeme (C) — SVG #4
    test_soru(
      7,
      seviye: "Muhakeme",
      kazanim_etiketi: "Çift Çizgi • Karşılaştırma",
      metin: [İki tren hattının 5 seferde planlanan varış saatinden sapma (gecikme) süreleri grafikte verilmiştir.],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s7.svg", width: if is_ogretmen { 54mm } else { 61mm }),
      kok: [Daha tutarlı bir ulaşım hattı seçmek isteyen biri için aşağıdaki yorumlardan hangisi doğrudur?],
      secenekler: (
        ("A", [Açıklıkları eşit olduğu için iki hattın tutarlılığı aynıdır.]),
        ("B", [Ortalaması küçük olduğundan Kuzey Hattı daha tutarlıdır.]),
        ("C", [Ortalama, ortanca ve açıklık eşit olsa da OMS'si küçük (0,8 dk) olduğundan Kuzey Hattı daha tutarlıdır.]),
        ("D", [Güney Hattı'nın OMS değeri 0,8 dk olduğundan daha kararlıdır.])
      ),
      layout_secenek: "4x1",
      dogru: "C",
      cozum: [
        İki hatta Ort. = #kesir("20", "5") = 4,0 dk; Ortanca = 4,0 dk; Aç. = 6 − 2 = 4,0 dk. \
        Kuzey: #kesir("2+0+0+0+2", "5") = 0,8 dk | Güney: #kesir("2+1,5+0+1,5+2", "5") = 1,4 dk. \
        OMS daha küçük olduğu için *Kuzey Hattı* daha tutarlıdır.
      ],
      islem_alani: 14pt,
      metin_punto: if is_ogretmen { 7.3pt } else { 7.6pt },
      is_ogretmen: is_ogretmen
    ),

    // 8. Muhakeme (D)
    test_soru(
      8,
      seviye: "Muhakeme",
      kazanim_etiketi: "Eksik Veri • OMS",
      metin: [
        Bir atletin aynı antrenmandaki 5 uzun atlama derecesi metre cinsinden *4,30 ; 4,50 ; 4,60 ; 4,90 ; x* şeklindedir. Bu beş atlayışın aritmetik ortalaması *4,70 m*'dir.
      ],
      kok: [Beş atlayışlık veri grubunun açıklığı ve ortalama mutlak sapması (OMS) sırasıyla hangisidir?],
      secenekler: (
        ("A", [0,60 m ve 0,24 m]),
        ("B", [0,90 m ve 0,35 m]),
        ("C", [0,60 m ve 0,28 m]),
        ("D", [0,90 m ve 0,28 m])
      ),
      layout_secenek: "2x2",
      dogru: "D",
      cozum: [
        Toplam = 5 × 4,70 = 23,50 m → x = 23,50 − 18,30 = 5,20 m. \
        Açıklık = 5,20 − 4,30 = 0,90 m. \
        OMS = #kesir("0,40 + 0,20 + 0,10 + 0,20 + 0,50", "5") = #kesir("1,40", "5") = 0,28 m.
      ],
      islem_alani: 30pt,
      metin_punto: if is_ogretmen { 7.4pt } else { 7.7pt },
      is_ogretmen: is_ogretmen
    ),

    // 9. Muhakeme (B)
    test_soru(
      9,
      seviye: "Muhakeme",
      kazanim_etiketi: "Uç Değer Etkisi",
      metin: [
        Bir taş fırında 5 farklı partideki ekşi maya ekmeklerinin pişme süreleri (dk) *34,0 ; 35,0 ; 36,0 ; 36,5 ; 38,5* olarak ölçülmüştür. Daha sonra kapağı açık kalan 6. parti *48,0 dk* sürmüş ve gruba eklenmiştir.
      ],
      kok: [6. ölçüm eklendiğinde ortalama, ortanca ve OMS değerlerindeki artışlar sırasıyla hangisidir?],
      secenekler: (
        ("A", [Ortalama 2,0 dk; ortanca 1,5 dk; OMS 2,3 dk artar.]),
        ("B", [Ortalama 2,0 dk; ortanca 0,25 dk; OMS 2,3 dk artar.]),
        ("C", [Ortalama 2,0 dk; ortanca 0,25 dk; OMS 1,8 dk artar.]),
        ("D", [Ortalama 2,4 dk; ortanca 0,5 dk; OMS 2,3 dk artar.])
      ),
      layout_secenek: "4x1",
      dogru: "B",
      cozum: [
        İlk 5: Ort. = 36,0; Ortanca = 36,0; OMS = #kesir("2+1+0+0,5+2,5", "5") = 1,2 dk. \
        Yeni 6: Ort. = #kesir("228", "6") = 38,0 (*+2,0*); Ortanca = #kesir("36+36,5", "2") = 36,25 (*+0,25*). \
        Yeni OMS = #kesir("4+3+2+1,5+0,5+10", "6") = #kesir("21", "6") = 3,5 (*+2,3 dk*).
      ],
      islem_alani: 28pt,
      metin_punto: if is_ogretmen { 7.3pt } else { 7.6pt },
      is_ogretmen: is_ogretmen
    ),

    // 10. Muhakeme (A) — SVG #5
    test_soru(
      10,
      seviye: "Muhakeme",
      kazanim_etiketi: "Yanıltıcı Grafik",
      metin: [Bir mahalle geri dönüşüm noktasında 4 ayda toplanan kâğıt kütlesi (kg) iki farklı grafikle gösterilmiştir.],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s10.svg", width: if is_ogretmen { 45mm } else { 57mm }),
      kok: [Grafik I'in okuyucuyu nasıl yanılttığını ve Eylülden Aralığa gerçek artış oranını doğru belirten ifade hangisidir?],
      secenekler: (
        ("A", [Düşey eksen 396'dan başladığı için Aralık ayı Eylül'ün 5 katı gibi görünür; gerçek artış %4'tür.]),
        ("B", [Düşey eksen 396'dan başladığı için Aralık ayı Eylül'ün 4 katı gibi görünür; gerçek artış %16'dır.]),
        ("C", [Grafik I doğru ölçeklidir; çünkü gerçek artış 4 kat değil 5 kattır.]),
        ("D", [Grafik II'nin düşey ekseni 0'dan başladığı için 16 kg'lık artış %40 okunmalıdır.])
      ),
      layout_secenek: "4x1",
      dogru: "A",
      cozum: [
        Grafik I: Eyl = 400 − 396 = 4, Ara = 416 − 396 = 20 (*5 kat*). \
        Gerçek artış = #kesir("416 − 400", "400") = #kesir("16", "400") = %4.
      ],
      islem_alani: 14pt,
      metin_punto: if is_ogretmen { 7.0pt } else { 7.6pt },
      is_ogretmen: is_ogretmen
    ),

    // 11. Analiz (D) — SVG #6
    test_soru(
      11,
      seviye: "Analiz",
      kazanim_etiketi: "Çoklu Ölçütlü Karar",
      metin: [
        Üç tedarikçiden 5'er adet 500 g'lık kuru kayısı paketi tartılmıştır: \
        *K:* 494, 499, 500, 502, 505  |  *L:* 497, 498, 501, 501, 503  |  *M:* 498, 500, 501, 502, 504. \
        Seçim ölçütleri: *(1)* Ortalama en az 500 g, *(2)* Açıklık en fazla 6 g, *(3)* OMS en fazla 1,8 g.
      ],
      gorsel: image("/w13_ust_g7/w13_ust_g7_s11.svg", width: if is_ogretmen { 44mm } else { 54mm }),
      kok: [Tüm ölçütleri sağlayan tedarikçi ve L'nin elenme nedeni hangisidir?],
      secenekler: (
        ("A", [K tedarikçisi; L'nin ortalaması 500 g'ın altındadır.]),
        ("B", [L tedarikçisi; üç ölçütün tamamını yalnızca L sağlamaktadır.]),
        ("C", [M tedarikçisi; L'nin açıklığı 6 g'dan büyüktür.]),
        ("D", [M tedarikçisi; L'nin ortalama ve açıklığı uygun olsa da OMS değeri 2,0 g olduğu için sınırı aşar.])
      ),
      layout_secenek: "4x1",
      dogru: "D",
      cozum: [
        *K:* Ort. 500, Aç. 11 (uygun değil), OMS = #kesir("14", "5") = 2,8 g. \
        *L:* Ort. 500, Aç. 6, OMS = #kesir("10", "5") = 2,0 g (sınırı aşar). \
        *M:* Ort. 501, Aç. 6, OMS = #kesir("8", "5") = 1,6 g (tümüne uyar).
      ],
      islem_alani: 14pt,
      metin_punto: if is_ogretmen { 6.95pt } else { 7.45pt },
      is_ogretmen: is_ogretmen
    ),

    // 12. Analiz (C)
    test_soru(
      12,
      seviye: "Analiz",
      kazanim_etiketi: "Ortalama & OMS Dengesi",
      metin: [
        Altı gün ölçülen deniz suyu sıcaklığı (°C) verileri *19,0 ; 20,0 ; 21,0 ; 21,0 ; 22,0 ; 23,0* şeklindedir. \
        Bu grubun aritmetik ortalaması *21,0 °C* ve OMS değeri *1,0 °C*'dir. \
        Yalnızca *iki ölçüm* değiştirilerek aritmetik ortalamanın *21,0 °C* olarak sabit kalması, OMS değerinin ise *1,5 °C*'ye çıkması istenmektedir.
      ],
      kok: [Buna göre aşağıdaki değişikliklerden hangisi istenen koşulu sağlar?],
      secenekler: (
        ("A", [19,0 yerine 18,0 ve 23,0 yerine 24,0 yazmak]),
        ("B", [19,0 yerine 17,5 ve 22,0 yerine 24,0 yazmak]),
        ("C", [19,0 yerine 17,5 ve 23,0 yerine 24,5 yazmak]),
        ("D", [20,0 yerine 18,0 ve 22,0 yerine 24,0 yazmak])
      ),
      layout_secenek: "4x1",
      dogru: "C",
      cozum: [
        Toplam 126,0 kalmalıdır. Hedef sapma = 6 × 1,5 = 9,0 °C. \
        *A:* Sap. 8,0. *B:* Toplam 126,5. *D:* Sap. 10,0. \
        *C:* Toplam 126,0; sap. 3,5+1+0+0+1+3,5 = 9,0 \
        OMS = #kesir("9,0", "6") = 1,5 °C.
      ],
      islem_alani: 12pt,
      metin_punto: if is_ogretmen { 7.0pt } else { 7.6pt },
      is_ogretmen: is_ogretmen
    )
  )

  yaprak_test_sayfalari(
    sinif: "7",
    tema: "6",
    test: "5",
    konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
    alt_konu: "Orta-Üst Düzey • Sürekli Veri • MAT.7.6.1",
    keys: keys,
    qr_path: "/w13_ust_g7/qr_w13_ust_g7.png",
    is_ogretmen: is_ogretmen,
    sorular: sorular
  )
}
