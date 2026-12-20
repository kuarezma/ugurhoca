#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let cevap_anahtari = ("B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A")

#let test_bas(is_ogretmen: false) = {
  let sorular = (
    // -----------------------------------------------------------------
    // S1 — Uygulama (Sürekli vs kesikli / kategorik veri) — Cevap: B
    test_soru(
      1,
      seviye: "Uygulama",
      kazanim_etiketi: "Veri Türü",
      metin: [
        Bir kültür merkezinde yapılan araştırma için aşağıdaki veriler toplanmıştır: \
        *I.* En çok ödünç alınan kitap türü \
        *II.* Bir günde giriş yapan ziyaretçi sayısı \
        *III.* Ziyaretçilerin günlük okuma süresi (dk) \
        *IV.* Okula ulaşımda seçilen taşıt türü \
        *V.* Haftalık salon sıcaklığı değişimi (°C)
      ],
      kok: [Buna göre yukarıdakilerden hangileri nicel (sürekli) veridir?],
      secenekler: (
        ("A", [II ve III]),
        ("B", [III ve V]),
        ("C", [II, III ve V]),
        ("D", [I, IV ve V]),
      ),
      layout_secenek: "2x2",
      dogru: "B",
      cozum: [
        *I* ve *IV* sayısal ölçüm olmayan kategorik veridir. *II* sayma ile bulunan nicel *kesikli* veridir. *III* (süre) ve *V* (sıcaklık) ölçümle bulunan ve iki değer arasında ara değer alabilen nicel *sürekli* verilerdir.
      ],
      islem_alani: 16pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S2 — Uygulama (Araştırma planı ve grafik seçimi) — Cevap: D
    test_soru(
      2,
      seviye: "Uygulama",
      kazanim_etiketi: "Araştırma Planı",
      metin: [
        Bir öğrenci, okul bahçesindeki fidanların bir aylık boy değişimini incelemek istiyor. Planında "Sadece en güneşli köşedeki 3 fidanı seçip haftada bir ölçeceğim ve sonuçları sütun grafiğiyle göstereceğim." yazmıştır.
      ],
      kok: [Bu planı bilimsel ve uygun hâle getirmek için aşağıdaki değişikliklerden hangisi yapılmalıdır?],
      secenekler: (
        ("A", [Aynı 3 fidanı günde beş kez ölçüp pasta grafiği çizmek]),
        ("B", [Sadece en gölge köşedeki 3 fidanı ölçüp nokta grafiği çizmek]),
        ("C", [Boy yerine yaprak rengini kaydedip sütun grafiği çizmek]),
        ("D", [Bahçenin farklı yerlerinden fidanlar seçip düzenli ölçmek ve çizgi grafiği çizmek]),
      ),
      layout_secenek: "4x1",
      dogru: "D",
      cozum: [
        Planda iki hata vardır: Tek köşedeki fidanları seçmek taraflı örneklemedir; zamanla sürekli değişimi göstermede ise sütun grafiği yerine *çizgi grafiği* daha uygundur.
      ],
      islem_alani: 14pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S3 — Problem (Nokta grafiği + OMS hesabı) — Cevap: A — SVG 1
    test_soru(
      3,
      seviye: "Problem",
      kazanim_etiketi: "Nokta Grafiği & OMS",
      metin: [
        Bir serada aynı gün ölçülen 8 çeri domates fidesinin boyları aşağıdaki nokta grafiğinde verilmiştir.
      ],
      gorsel: image("/w14_ust_g7/w14_ust_g7_s3.svg", width: 97%),
      kok: [Buna göre bu fidelerin boylarına ait ortalama mutlak sapma (OMS) kaç santimetredir?],
      secenekler: (
        ("A", [3]),
        ("B", [2]),
        ("C", [4]),
        ("D", [6]),
      ),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        Veriler: 14, 16, 16, 18, 20, 20, 22, 26. \
        Toplam = 152 #sym.arrow Ortalama = #kesir(152, 8) = *19 cm*. \
        Sapmalar: 5 + 3 + 3 + 1 + 1 + 1 + 3 + 7 = 24. \
        OMS = #kesir(24, 8) = *3 cm*.
      ],
      islem_alani: 28pt,
      metin_punto: 8.0pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S4 — Problem (Eksik ölçüm + OMS) — Cevap: C
    test_soru(
      4,
      seviye: "Problem",
      kazanim_etiketi: "Eksik Veri & OMS",
      metin: [
        Bir yüzücünün 50 m kurbağalama stilindeki 6 tur süresi (saniye) 38, 41, 44, 42, 47 ve #emph[x] olarak kaydedilmiştir. Bu 6 turun aritmetik ortalaması 43 saniyedir.
      ],
      kok: [Buna göre bu 6 tur süresinin ortalama mutlak sapması (OMS) kaç saniyedir?],
      secenekler: (
        ("A", [2]),
        ("B", [#kesir(7, 3)]),
        ("C", [#kesir(8, 3)]),
        ("D", [3]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [
        6 turun toplamı = 6 #sym.dot 43 = 258 sn. \
        Bilinen toplam = 38 + 41 + 44 + 42 + 47 = 212 #sym.arrow #emph[x] = *46 sn*. \
        |veri #sym.minus 43|: 5, 2, 1, 1, 4, 3 #sym.arrow toplam = 16. \
        OMS = #kesir(16, 6) = *#kesir(8, 3) sn*.
      ],
      islem_alani: 34pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S5 — Problem (Yanıltıcı kırık eksen grafiği) — Cevap: D — SVG 2
    test_soru(
      5,
      seviye: "Problem",
      kazanim_etiketi: "Yanıltıcı Ölçek",
      metin: [
        Bir öğrencinin hafta içi elektrikli scooter pil kullanım yüzdeleri aşağıdaki grafikte gösterilmiştir.
      ],
      gorsel: image("/w14_ust_g7/w14_ust_g7_s5.svg", width: 97%),
      kok: [Grafikteki eksen seçimi dikkate alındığında aşağıdakilerden hangisi doğrudur?],
      secenekler: (
        ("A", [Perşembe kullanımı pazartesinin tam 5 katıdır.]),
        ("B", [Salı ile çarşamba arasındaki fark 10 puandır.]),
        ("C", [Beş günlük kullanım ortalaması %44'tür.]),
        ("D", [Eksen 40'tan başladığı için perşembe 5 kat gibi görünür; gerçek artış 8 puandır.]),
      ),
      layout_secenek: "4x1",
      dogru: "D",
      cozum: [
        Pzt = 42, Per = 50. Eksen 40'tan başladığından çubuk boyları 2 ve 10 birim (5 kat) çizilmiştir. Oysa gerçek artış 50 #sym.minus 42 = *8 puandır* (gerçek oran #kesir(50, 42) = #kesir(25, 21), %20'den azdır). Ortalama 46'dır.
      ],
      islem_alani: 18pt,
      metin_punto: 7.9pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S6 — Problem (Zeytin hasadı: ortalama, tepe değer, OMS) — Cevap: B
    test_soru(
      6,
      seviye: "Problem",
      kazanim_etiketi: "Merkez & Yayılım",
      metin: [
        Bir zeytin bahçesindeki 7 parselden elde edilen zeytinyağı miktarları (litre) sırasıyla *12, 14, 14, 18, 20, 21, 27* olarak ölçülmüştür.
      ],
      kok: [Buna göre bu veri grubunun aritmetik ortalaması ile OMS'sinin toplamı, tepe değerden kaç litre fazladır?],
      secenekler: (
        ("A", [6]),
        ("B", [8]),
        ("C", [10]),
        ("D", [12]),
      ),
      layout_secenek: "1x4",
      dogru: "B",
      cozum: [
        Toplam = 126 #sym.arrow Ortalama = #kesir(126, 7) = *18 L*. \
        En sık tekrar eden tepe değer = *14 L*. \
        Sapmalar: 6 + 4 + 4 + 0 + 2 + 3 + 9 = 28 #sym.arrow OMS = #kesir(28, 7) = *4 L*. \
        (18 + 4) #sym.minus 14 = *8 L*.
      ],
      islem_alani: 34pt,
      metin_punto: 8.1pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S7 — Muhakeme (İkili çizgi grafiği + OMS kararlılık) — Cevap: A — SVG 3
    test_soru(
      7,
      seviye: "Muhakeme",
      kazanim_etiketi: "İkili Karşılaştırma",
      metin: [
        İki soğuk hava deposunun (A ve B) 5 günlük öğlen sıcaklıkları grafikte verilmiştir. Sebzeler sıcaklığı en kararlı depoda saklanacaktır.
      ],
      gorsel: image("/w14_ust_g7/w14_ust_g7_s7.svg", width: 80%),
      kok: [Buna göre hangi depo seçilmelidir ve iki deponun OMS değerleri arasındaki fark kaç °C'dir?],
      secenekler: (
        ("A", [Depo A, fark 1,6 °C]),
        ("B", [Depo A, fark 1,2 °C]),
        ("C", [Depo B, fark 1,6 °C]),
        ("D", [Depo B, fark 4 °C]),
      ),
      layout_secenek: "2x2",
      dogru: "A",
      cozum: [
        A: 3, 5, 4, 2, 6 #sym.arrow ort. 4 °C, sapmalar 6 #sym.arrow OMS = *1,2 °C*. \
        B: 1, 7, 4, 0, 8 #sym.arrow ort. 4 °C, sapmalar 14 #sym.arrow OMS = *2,8 °C*. \
        OMS'si küçük olan *Depo A* kararlıdır. Fark: *1,6 °C*.
      ],
      islem_alani: 12pt,
      metin_punto: 7.7pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S8 — Muhakeme (İki terazi: eşit ortalama ve açıklıkta OMS kararı) — Cevap: C — SVG 4
    test_soru(
      8,
      seviye: "Muhakeme",
      kazanim_etiketi: "Tutarlılık Analizi",
      metin: [
        Aynı 100 g referans ağırlık, K ve L dijital mutfak terazileriyle 6'şar kez tartılmış ve sonuçlar nokta grafiklerinde gösterilmiştir.
      ],
      gorsel: image("/w14_ust_g7/w14_ust_g7_s8.svg", width: 79%),
      kok: [Grafiklere göre aşağıdaki değerlendirmelerden hangisi doğrudur?],
      secenekler: (
        ("A", [Açıklığı büyük olan L terazisi daha tutarlıdır.]),
        ("B", [K ve L terazilerinin OMS değerleri birbirine eşittir.]),
        ("C", [Ortalama ve açıklık aynıdır; OMS'si küçük olan K daha tutarlıdır.]),
        ("D", [K terazisinin ortancası L'den 2 g büyüktür.]),
      ),
      layout_secenek: "4x1",
      dogru: "C",
      cozum: [
        İki terazinin de ortalaması *100 g*, ortancası *100 g* ve açıklığı *8 g*'dir. \
        K OMS = #kesir(8, 6) = #kesir(4, 3) g; L OMS = #kesir(16, 6) = #kesir(8, 3) g #sym.arrow *K daha tutarlıdır*.
      ],
      islem_alani: 8pt,
      metin_punto: 7.6pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S9 — Muhakeme (Uç değer etkisi, önermeli) — Cevap: B
    test_soru(
      9,
      seviye: "Muhakeme",
      kazanim_etiketi: "Uç Değer Etkisi",
      metin: [
        Kütüphanedeki 7 gönüllü öğrencinin günlük çalışma süreleri (dk) *22, 23, 24, 24, 25, 26, 73*'tür. En büyük değer olan *73 dk* gruptan çıkarılıyor. Buna göre: \
        *I.* Ortanca değişmez. \
        *II.* Aritmetik ortalama 7 dk azalır. \
        *III.* OMS 12 dk'dan 1 dk'ya düşer. \
        *IV.* Açıklık 40 dk azalır.
      ],
      kok: [Yukarıdaki ifadelerden hangileri doğrudur?],
      secenekler: (
        ("A", [I ve II]),
        ("B", [I, II ve III]),
        ("C", [II, III ve IV]),
        ("D", [I, III ve IV]),
      ),
      layout_secenek: "2x2",
      dogru: "B",
      cozum: [
        İlk durum: ort = #kesir(217, 7) = 31, ortanca = 24, açıklık = 51, OMS = #kesir(84, 7) = 12. \
        73 çıkınca: ort = #kesir(144, 6) = 24 (*7 azalır*), ortanca = 24 (*değişmez*), açıklık = 4 (*47 azalır*), OMS = #kesir(6, 6) = 1 (*12'den 1'e düşer*). Doğrular: *I, II ve III*.
      ],
      islem_alani: 16pt,
      metin_punto: 7.8pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S10 — Muhakeme (Veri düzeltme ve OMS değişimi) — Cevap: D
    test_soru(
      10,
      seviye: "Muhakeme",
      kazanim_etiketi: "Veri Düzeltme",
      metin: [
        Altı su şişesinin dolum miktarları (mL) *499, 500, 500, 500, 506, 507* olarak deftere yazılmıştır. Kontrolde *507 mL* yazılan şişenin gerçek dolumunun *495 mL* olduğu anlaşılmış ve düzeltilmiştir.
      ],
      kok: [Bu düzeltme sonrasında aritmetik ortalama ve OMS nasıl değişir?],
      secenekler: (
        ("A", [Ortalama 2 mL azalır, OMS değişmez.]),
        ("B", [Ortalama 1 mL azalır, OMS 2 mL azalır.]),
        ("C", [Ortalama 2 mL azalır, OMS 1 mL artar.]),
        ("D", [Ortalama 2 mL azalır, OMS 1 mL azalır.]),
      ),
      layout_secenek: "4x1",
      dogru: "D",
      cozum: [
        Yanlış: ort. = #kesir(3012, 6) = 502 mL, sapmalar 18 #sym.arrow OMS = *3 mL*. \
        Doğru: 495, 499, 500, 500, 500, 506 #sym.arrow ort. = 500 mL. \
        Doğru sapmalar 12 #sym.arrow OMS = *2 mL*. \
        Ortalama *2 mL azalır*, OMS *1 mL azalır*.
      ],
      islem_alani: 20pt,
      metin_punto: 7.7pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S11 — Analiz (Çoklu ölçütlü karar verme) — Cevap: C — SVG 5
    test_soru(
      11,
      seviye: "Analiz",
      kazanim_etiketi: "Çoklu Ölçüt Kararı",
      metin: [
        Bir okul, çatısına kuracağı güneş paneli için P, R, S ve T gruplarının 5 günlük elektrik üretimlerini (kWh) incelemiştir: \
        P: 14, 18, 20, 22, 26  #h(6pt) R: 15, 16, 17, 18, 19 \
        S: 16, 18, 19, 20, 22  #h(6pt) T: 15, 18, 19, 21, 22
      ],
      gorsel: image("/w14_ust_g7/w14_ust_g7_s11.svg", width: 88%),
      kok: [Ortalama en az 18 kWh, OMS en fazla 2 kWh ve açıklık en fazla 6 kWh koşullarına göre hangi grup seçilmelidir?],
      secenekler: (
        ("A", [P]),
        ("B", [R]),
        ("C", [S]),
        ("D", [T]),
      ),
      layout_secenek: "1x4",
      dogru: "C",
      cozum: [
        P: ort=20, açıklık=12 (elenir), OMS=3,2. \
        R: ort=17 (elenir), açıklık=4, OMS=1,2. \
        S: ort=19, açıklık=6, OMS=#kesir(8, 5)=1,6 (#sym.checkmark *hepsi uygun*). \
        T: ort=19, açıklık=7 (elenir), OMS=2.
      ],
      islem_alani: 14pt,
      metin_punto: 7.5pt,
      is_ogretmen: is_ogretmen,
    ),

    // -----------------------------------------------------------------
    // S12 — Analiz (Hedef ortalama + OMS sağlayan ikili değer) — Cevap: A
    test_soru(
      12,
      seviye: "Analiz",
      kazanim_etiketi: "Hedef Ortalama & OMS",
      metin: [
        Bir koşucunun ilk 4 günlük antrenman süreleri *26, 28, 32 ve 34* dakikadır. Koşucu 5. ve 6. gün de antrenman yaptığında *6 günlük* ortalamanın *30 dk*, 6 günlük OMS'nin ise *4 dk* olmasını istiyor.
      ],
      kok: [6. gün antrenman süresi 5. günden daha uzun olduğuna göre 6. gün kaç dakika koşmalıdır?],
      secenekler: (
        ("A", [36]),
        ("B", [34]),
        ("C", [38]),
        ("D", [40]),
      ),
      layout_secenek: "1x4",
      dogru: "A",
      cozum: [
        İlk 4 gün: toplam = 120, ort. = 30 dk; sapma = *12*. \
        6 günde ort. = 30 #sym.arrow 5. + 6. gün = *60 dk* (30 #sym.minus #emph[d], 30 + #emph[d]). \
        OMS = 4 #sym.arrow toplam sapma 24 #sym.arrow 2#emph[d] = 12 #sym.arrow #emph[d] = *6*. \
        Yeni günler *24 dk* ve *36 dk* olur.
      ],
      islem_alani: 26pt,
      metin_punto: 7.8pt,
      is_ogretmen: is_ogretmen,
    ),
  )

  yaprak_test_sayfalari(
    sinif: "7",
    tema: "6",
    test: "4",
    konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
    alt_konu: "Orta-Üst Düzey • Sürekli Veri ve OMS • MAT.7.6.1",
    keys: cevap_anahtari,
    qr_path: "/w14_ust_g7/qr_w14_ust_g7.png",
    is_ogretmen: is_ogretmen,
    sorular: sorular,
  )
}
