#set page(
  paper: "a4",
  margin: (top: 1.1cm, bottom: 1.15cm, left: 1.25cm, right: 1.25cm),
  footer: context [
    #set text(font: ("Outfit", "Quicksand", "Helvetica"), size: 7.5pt, fill: rgb("#64748B"))
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(2pt)
    #grid(
      columns: (1fr, auto, 1fr),
      align(left)[Uğur YAŞAYAN • Matematik Öğretmeni],
      align(center)[ugurhoca.com • 8. Sınıf MEB Senaryo 1],
      align(right)[Sayfa #counter(page).display("1 / 1", both: true)],
    )
  ]
)
#set text(font: ("Outfit", "Quicksand", "Helvetica"), size: 9pt, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.58em, justify: false)

#let kesir(a, b) = box(baseline: 0.34em, inset: (x: 1pt), $frac(#a, #b)$)
#let tam_kesir(t, a, b) = box(baseline: 0.0em)[#t#h(0.8pt)#kesir(a, b)]
#let devirli(d) = box(stack(dir: ttb, spacing: 1.4pt,
  align(center, line(length: 0.56em, stroke: 0.75pt + rgb("#0F172A"))),
  align(center)[#d],
))
#let kok(x) = box(baseline: 0.02em, $sqrt(#x)$)

#let zorluk_nokta(z) = {
  let items = range(3).map(i =>
    if i < z { text(fill: rgb("#047857"), size: 8pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 8pt)[○] }
  )
  items.join()
}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("#6EE7B7"),
  fill: rgb("#ECFDF5"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[2026–2027 EĞİTİM ÖĞRETİM YILI • 1\. DÖNEM 2. YAZILIYA HAZIRLIK] \
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("#065F46"))[8. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("#047857"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[MEB Senaryo 1]] \
      #text(size: 7.8pt, fill: rgb("#334155"))[11 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÖĞRENCİ NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#047857"))[ugurhoca.com]
      ]
    ]
  )
  #if not false {
    v(6pt)
    grid(
      columns: (2.2fr, 1fr, 0.9fr, 0.9fr),
      gutter: 8pt,
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*Adı Soyadı:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*Sınıf / Şube:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*No:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#065F46"))[*Puanım:* #h(8pt) / 100]],
    )
  }
]

#baslik_karti()
#v(6pt)

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Fırın Tabelası] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir fırının dikdörtgen biçimindeki ahşap tabelasının uzun kenarı 5#kok[6] dm, kısa kenarı 2#kok[3] dm’dir. Fırıncı, vitrin için bu tabelayla aynı alana sahip, yine dikdörtgen biçiminde ikinci bir tabela yaptıracaktır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Ahşap tabelanın alanının kaç desimetrekare olduğunu a√b biçiminde bulunuz. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* İkinci tabelanın bir kenarı #kok[50] dm olduğuna göre diğer kenarının uzunluğu kaç desimetredir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s1_tabela_3d.png", width: 100%)]],
)

  #v(13mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Marangozun Çıtaları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir marangoz; uzunlukları #kok[108] dm, #kok[75] dm ve #kok[27] dm olan üç ahşap çıtayı aralarında boşluk kalmadan ve üst üste gelmeden uç uca yapıştırarak tek bir uzun çıta elde ediyor. (Kesim payı dikkate alınmayacaktır.) (Görsel temsilîdir, ölçekli değildir.)
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Elde edilen uzun çıtanın boyu kaç desimetredir? Sonucu a√b biçiminde yazınız. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Marangoz bu uzun çıtadan #kok[48] dm ve #kok[12] dm uzunluğunda iki parça kesip ayırıyor. Geriye kalan çıtanın boyu kaç desimetredir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s2_citalar_3d.png", width: 100%)]],
)

  #v(13mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Kare Masa Örtüsü] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Üst yüzeyi kare biçiminde ve alanı 0,81 m#super[2] olan bir masanın üzerine, alanı 1,44 m#super[2] olan kare biçiminde bir örtü seriliyor. Örtünün kenarları masanın kenarlarına paraleldir ve örtü masanın dört kenarından eşit miktarda sarkmaktadır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Örtünün ve masanın üst yüzeyinin birer kenar uzunluğunu metre cinsinden bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Örtü düz kabul edildiğinde, masanın her bir kenarından dik doğrultuda kaç santimetre taşmaktadır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s3_masa_ortu_3d.png", width: 100%)]],
)

  #v(13mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Bisiklet Kiralama İstasyonları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  Bir belediyenin Sahil ve Park istasyonlarından beş gün boyunca kiralanan bisiklet sayıları aşağıdaki çizgi grafiğinde gösterilmiştir.
#v(3pt)
#align(center)[#image("../assets/g8_s4_cizgi_grafigi.svg", width: 70%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sahil istasyonundan kiralanan bisiklet sayısının Park istasyonundan kiralanan bisiklet sayısından fazla olduğu günleri ve bu günlerin her birindeki farkı yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Beş günün sonunda hangi istasyondan toplam kaç bisiklet daha fazla kiralanmıştır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  #v(10mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Kütüphanede Ödünç Alınan Kitaplar] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.2] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  Bir ilçe kütüphanesinden bir hafta içinde ödünç alınan 120 kitabın türlerine göre dağılımı aşağıdaki daire grafiğinde verilmiştir. Grafikte her türe ait merkez açının ölçüsü yazılıdır.
#v(3pt)
#align(center)[#image("../assets/g8_s5_daire_ve_bos_sutun.svg", width: 70%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Her bir türden kaç kitap ödünç alındığını bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Bulduğunuz verileri, verilen boş eksenler üzerinde sütun grafiği ile gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  #v(10mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Seradaki Saksılar] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.2] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir serada lavanta, menekşe, sardunya ve kaktüs olmak üzere toplam 180 saksı bitki vardır. Bitki türlerine göre saksı sayıları tabloda verilmiş, sardunya saksılarının sayısı yazılmamıştır. Bu veriler daire grafiği ile gösterilecektir.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sardunya saksılarının sayısını ve dört bitki türünün daire grafiğindeki merkez açılarının ölçülerini bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Bu verilere ait daire grafiğini çiziniz; her dilime bitki türünü ve merkez açısının ölçüsünü yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s6_sera_saksilar_3d.png", width: 100%)]],
)
#v(3pt)
#grid(
  columns: (1.15fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [#align(center)[
  #table(
    columns: (auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#ECFDF5") } else { white },
    table.header([*Bitki türü*], [*Saksı sayısı*]),
    [Lavanta], [60], [Menekşe], [45], [Sardunya], [?], [Kaktüs], [35], [Toplam], [180]
  )
]],
  [#align(center)[
  #stack(
    dir: ttb,
    spacing: 4pt,
    box(width: 3.8cm, height: 3.8cm)[
      #place(center + horizon, circle(radius: 1.72cm, fill: white, stroke: 1.2pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 7.2pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]],
)
  #v(10mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[7]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Numaralı Ahşap Küpler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[8 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Görseldeki eş büyüklükteki ahşap küplerin ön yüzlerinde birbirinden farklı sayılar yazılıdır. Küplerin tamamı bir torbaya konuluyor ve torbadan rastgele bir küp çekiliyor.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Çekilen küpün üzerinde yazan sayı için tüm olası durumları yazınız ve olası durum sayısını belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  - *b)* “Çekilen küpün üzerindeki sayının karekökünün bir doğal sayı olması” olayına ait olası durumları yazınız ve sayısını belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s7_ahsap_kupler_3d.png", width: 100%)]],
)

  #v(13mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[8]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Tepsideki Renkli Küreler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.2] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[8 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir tepside renkleri dışında özdeş 5 kırmızı, 5 mavi, 3 sarı ve 2 yeşil küre vardır. Kürelerin tamamı boş bir torbaya konuluyor ve torbadan rastgele bir küre çekiliyor.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Çekilme olasılıkları eşit olan iki rengi ve çekilme olasılığı en az olan rengi nedenleriyle yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  - *b)* İlk durumdaki torbaya yalnızca, mevcut kürelerle renkleri dışında özdeş yeşil küreler eklenecektir. Yeşil küre çekilme olasılığının kırmızı küre çekilme olasılığından daha fazla olması için torbaya en az kaç yeşil küre eklenmelidir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s8_kureler_3d.png", width: 100%)]],
)

  #v(13mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[9]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Spor Salonu Dolapları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir spor salonunda 1’den 24’e kadar numaralandırılmış 24 eş dolap vardır. Her dolabın numarası farklıdır. Salona gelen bir sporcuya bu dolaplardan biri eşit olasılıkla rastgele veriliyor.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sporcuya verilen dolabın numarasının asal sayı olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Sporcuya verilen dolabın numarasının 24’ün bir çarpanı olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s9_dolaplar_3d.png", width: 100%)]],
)

  #v(10mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[10]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Atölye Çalışmaları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.5] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  Bir okulda hafta sonu atölyelerine katılan 7. ve 8. sınıf öğrencilerinin sayıları tabloda verilmiştir. Her öğrenci yalnızca bir atölyeye katılmıştır. Atölyelere katılan tüm öğrenciler arasından eşit olasılıkla rastgele bir öğrenci seçiliyor.

#v(3pt)
#align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#ECFDF5") } else { white },
    table.header([*Sınıf*], [*Robotik*], [*Seramik*], [*Satranç*]),
    [7\. sınıf], [9], [14], [7], [8\. sınıf], [12], [6], [12]
  )
]
#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Seçilen öğrencinin Robotik atölyesine katılmış olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Seçilen öğrencinin 8. sınıfta okuyan ve Seramik atölyesine katılmamış bir öğrenci olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  #v(10mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[11]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Cebir Karoları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.2.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Görseldeki cebir karolarında büyük kare karonun alanı x#super[2], dikdörtgen karonun alanı x ve küçük kare karonun alanı 1 birimkaredir. Masada 2 tane x#super[2] karosu, 4 tane x karosu ve 6 tane 1 karosu bulunmaktadır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Karoların toplam alanını gösteren cebirsel ifadeyi en sade biçimde yazınız. Bu ifadenin terim sayısını, değişkenli terimlerin katsayılarını ve sabit terimini belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Karoların tamamı, her karo türü iki grup arasında eşit paylaştırılarak iki eş gruba ayrılıyor. Bir gruptaki karoların toplam alanını gösteren cebirsel ifadeyi yazınız. Ardından tüm karoların toplam alanını, bu ifadeyi kullanarak bir doğal sayı ile parantezli bir ifadenin çarpımı biçiminde gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  ],
  [#align(center)[#image("../assets/g8_s11_cebir_karo_3d.png", width: 100%)]],
)

  #v(13mm)
]
