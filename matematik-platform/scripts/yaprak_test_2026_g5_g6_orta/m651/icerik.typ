#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "A", "C", "D", "A", "C", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 53mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Araştırma Sorusu",
      metin: [Bir araştırmacı 6. sınıf öğrencilerinin kitap tercihlerini incelemek istemektedir.],
      kok: [Aşağıdaki sorulardan hangisi *kategorik* veri toplar?],
      secenekler: (
        ("A", [Haftada kaç kitap okursunuz?]), ("B", [Kitaplığınızda kaç kitap var?]),
        ("C", [Bu ay kaç kitap aldınız?]), ("D", [En sevdiğiniz kitap türü hangisidir?]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Tür adları sözel kategoridir → *En sevdiğiniz kitap türü hangisidir?*],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Tarafsız Anket",
      metin: [Öğrencilerin *geçen haftaki* bisiklet kullanım günleri araştırılmaktadır.],
      kok: [En uygun anket sorusu hangisidir?],
      secenekler: (
        ("A", [Bisiklet sürmek harika değil mi?]), ("B", [Geçen hafta kaç gün bisiklet sürdünüz?]),
        ("C", [Bisiklet ve pateni seviyor musunuz?]), ("D", [Sık sık bisiklet sürer misiniz?]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Yönlendirmesiz, net zaman aralıklı ve sayılabilir: *B*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Veri Türü",
      metin: [Bir turnuvada oyuncuların *forma numaraları* ve attıkları *gol sayıları* kaydediliyor.],
      kok: [Bu iki bilginin veri türleri sırasıyla hangisidir?],
      secenekler: (
        ("A", [Kategorik – kesikli]), ("B", [Kesikli – kategorik]),
        ("C", [İkisi de kesikli]), ("D", [İkisi de kategorik]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Forma numarası kimlik etiketidir (*kategorik*); gol sayısı sayımdır (*kesikli*).],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eksik Sıklık",
      metin: [*53 katılımcının* her biri yalnız bir etkinlik seçmiştir: Satranç *14*, Resim *?*, Müzik *22*.],
      kok: [Resim etkinliğini kaç kişi seçmiştir?],
      secenekler: (("A", [14]), ("B", [22]), ("C", [17]), ("D", [36])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [53 − (14 + 22) = *17* kişi.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Nokta Grafiği",
      metin: [Her nokta bir çocuğu göstermek üzere tamamlanan yapboz sayıları verilmiştir.],
      gorsel: image("/m651/m651_s5.svg", width: sw),
      kok: [*En az 2 yapboz* tamamlayan kaç çocuk vardır?],
      secenekler: (("A", [4]), ("B", [3]), ("C", [6]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4 + 2 + 1 = *7* çocuk.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kök-Yaprak",
      metin: [Kök-yaprak gösteriminde 7 günde üretilen oyuncak sayıları yer almaktadır.],
      gorsel: image("/m651/m651_s6.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Bu verilerin *açıklığı* kaçtır?],
      secenekler: (("A", [19]), ("B", [43]), ("C", [2]), ("D", [7])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [En büyük 43, en küçük 24 → 43 − 24 = *19*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Ortalama",
      metin: [Bir atölyenin 4 günlük oyuncak üretimi sütun grafiğinde verilmiştir.],
      gorsel: image("/m651/m651_s7.svg", width: sw),
      kok: [Günlük ortalama üretim kaç oyuncaktır?],
      secenekler: (("A", [39,5]), ("B", [80]), ("C", [40]), ("D", [160])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(32 + 38 + 41 + 49) ÷ 4 = 160 ÷ 4 = *40*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ortanca",
      metin: [Altı grubun topladığı kozalak sayıları: *59, 46, 61, 48, 55, 52*.],
      kok: [Bu veri grubunun *ortancası* kaçtır?],
      secenekler: (("A", [52]), ("B", [53,5]), ("C", [54,5]), ("D", [55])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Sıralı: 46, 48, *52, 55*, 59, 61. (52+55)÷2 = *53,5*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Tepe Değer",
      metin: [
        Doğru cevap sayıları ve sıklıkları:
        #v(3pt)
        #table(
          columns: (1fr, 1fr, 1fr, 1fr, 1fr),
          align: center + horizon, inset: 2.5pt, stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*Puan*], [10], [11], [12], [13],
          [*Sıklık*], [3], [8], [5], [2],
        )
      ],
      kok: [Bu veri grubunun *tepe değeri (modu)* kaçtır?],
      secenekler: (("A", [11]), ("B", [8]), ("C", [12]), ("D", [13])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [En yüksek sıklık 8'dir; karşılık gelen veri *11*'dir.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Grafikle Karar",
      metin: [Oturum oyları: Drama (23–4), Koro (14–10), Dans (9–21), Ritim (12–13). *Her oturumda en az 10 oy* alanlardan toplamı en yüksek olan seçilecektir.],
      gorsel: image("/m651/m651_s10.svg", width: if is_ogretmen { 44mm } else { 51mm }),
      kok: [Hangi etkinlik seçilir?],
      secenekler: (("A", [Drama]), ("B", [Koro]), ("C", [Dans]), ("D", [Ritim])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Drama ve Dans elenir. Koro = 24, *Ritim = 25* → *Ritim*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Veri",
      metin: [5 günlük bilet satış ortalaması *26*'dır. İlk 4 gün *20, 23, 25 ve 30* bilet satılmıştır.],
      kok: [Son günün satışı ve 5 günün ortancası sırasıyla kaçtır?],
      secenekler: (
        ("A", [32 – 26]), ("B", [32 – 25]), ("C", [26 – 25]), ("D", [32 – 27,5]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [130 − 98 = *32*. Sıralı: 20, 23, *25*, 30, 32 → *32 – 25*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Hatalı Veri",
      metin: [İzleyici sayıları *27, 60, 64, 66, 68* kaydedilmiş; ilk değerin aslında *72* olduğu anlaşılmıştır.],
      kok: [Düzeltmeyle *ortanca artış miktarı* ve *yeni açıklık* sırasıyla kaçtır?],
      secenekler: (
        ("A", [0 – 41]), ("B", [0 – 12]), ("C", [2 – 12]), ("D", [2 – 45]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Eski ortanca 64. Yeni: 60, 64, *66*, 68, 72 → artış *2*, açıklık 72−60 = *12*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "5", test: "3",
    konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
    alt_konu: "Orta Düzey • Kategorik ve Kesikli Veri • MAT.6.5.1",
    keys: keys, qr_path: "/m651/qr_m651.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
