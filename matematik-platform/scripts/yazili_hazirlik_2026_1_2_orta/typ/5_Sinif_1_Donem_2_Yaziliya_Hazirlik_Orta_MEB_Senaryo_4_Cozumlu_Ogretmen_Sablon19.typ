#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#0F766E")
#let tema_koyu = rgb("#115E59")
#let tema_acik = rgb("#F0FDFA")
#let tema_kenar = rgb("#5EEAD4")
#let kutu_baslik = rgb("#ECFEFF")
#let kutu_kenar = rgb("#99F6E4")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

#set page(
  paper: "a4",
  margin: (top: 8.5mm, bottom: 10.5mm, left: 10mm, right: 10mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(1mm)
    #grid(
      columns: (1fr, 2.2fr, 0.8fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.3pt, fill: rgb("#475569"))[Uğur YAŞAYAN • ugurhoca.com]],
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[5\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 4 • Çözümlü Öğretmen Nüshası]],
      [#text(font: font_metin, weight: 700, size: 7.3pt, fill: rgb("#334155"))[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: 8.5pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.50em, spacing: 0.45em)

// Şablon 19 — Yatay çizgili, Quicksand fontlu, sıfır-kayma kesir makroları
#let kesir(a, b, renk: rgb("#0F172A"), boyut: 0.85em) = box(baseline: 36%, inset: (x: 0.9pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.5pt, y: 0.9pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 { (bottom: 0.72pt + renk) } else { none },
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#a],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#b]
  )
]
#let tam_kesir(t, a, b, renk: rgb("#0F172A"), boyut: 0.85em) = box(baseline: 0%, inset: (x: 0.6pt))[
  #text(font: font_metin, weight: 600, fill: renk)[#t]#h(0.8pt)#kesir(a, b, renk: renk, boyut: boyut)
]
#let devirli(d, renk: rgb("#0F172A")) = box(inset: (x: 0.2pt))[
  #stack(dir: ttb, spacing: 1.0pt,
    line(length: 4.8pt, stroke: 0.82pt + renk),
    text(font: font_metin, weight: 700, fill: renk)[#d]
  )
]
#let kok(x) = box(baseline: 0.02em, $sqrt(#x)$)

// Şablon 19 — 5 mm kareli defter çözüm alanı + sağ altta Cevap: kutusu
#let kareli_alan(yukseklik: 46mm, genislik_cevap: 34mm) = box(
  width: 100%,
  height: yukseklik,
  fill: white,
  clip: true,
)[
  #place(top + left)[
    #let step = 5mm
    #let max_x = 192mm
    #let cols = int(max_x / step)
    #let rows = int(yukseklik / step) + 1
    #for r in range(1, rows) {
      place(top + left, dy: r * step)[#line(length: max_x, stroke: 0.42pt + rgb("#E2E8F0"))]
    }
    #for c in range(1, cols) {
      place(top + left, dx: c * step)[#line(angle: 90deg, length: yukseklik, stroke: 0.42pt + rgb("#E2E8F0"))]
    }
  ]
  #place(bottom + right, dx: -2mm, dy: -1.8mm)[
    #box(
      width: genislik_cevap,
      height: 6.2mm,
      fill: white,
      stroke: 0.85pt + tema,
      radius: 3pt,
      inset: (x: 2.2mm, y: 0pt),
    )[
      #align(left + horizon)[
        #text(font: font_metin, size: 6.8pt, weight: 800, fill: tema_koyu)[Cevap:]
      ]
    ]
  ]
]

#let alt_madde_karti(harf, metin_icerik, puan_lbl, yukseklik: 46mm, baslik_yukseklik: auto) = block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + kutu_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    height: baslik_yukseklik,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.7mm),
  )[
    #set text(font: font_metin, size: 7.75pt, weight: 700, fill: rgb("#0F172A"))
    #set par(leading: 0.36em)
    #align(left + top)[#text(weight: 800, fill: tema_koyu)[#harf] #h(0.8mm) #metin_icerik #h(1.0mm) #box[#text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[(#puan_lbl)]]]
  ]
  #kareli_alan(yukseklik: yukseklik)
]

#let zorluk_rozet(z, lbl) = {
  let dots = range(3).map(i =>
    if i < z { text(fill: tema, size: 7.5pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 7.5pt)[○] }
  ).join()
  [#dots #h(2pt) #text(font: font_metin, size: 7.0pt, weight: 700, fill: rgb("#475569"))[#lbl]]
}

#let baslik_karti() = block(
  width: 100%,
  radius: 7pt,
  stroke: 1.1pt + tema,
  fill: white,
  clip: true,
)[
  #grid(
    columns: (auto, 1fr, auto),
    align: (center + horizon, left + horizon, right + horizon),
    block(fill: tema, inset: (x: 5.5mm, y: 3.4mm))[
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[5]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Çözümlü Öğretmen Nüshası] \
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\. Dönem 2\. Yazılı • MEB Senaryo 4 • 6 soru • 100 puan • Orta Düzey • 40 dk]
    ],
    block(inset: (x: 4mm, y: 2.2mm))[
      #grid(
        columns: (auto, auto),
        gutter: 4pt,
        align: horizon,
        image("../assets/ugurhoca-amblem.svg", width: 6.5mm),
        text(font: font_baslik, size: 8.6pt, weight: 800, fill: tema_koyu)[ugurhoca.com],
      )
      #v(0.5pt)
      #text(font: font_metin, size: 6.6pt, weight: 600, fill: rgb("#64748B"))[2026–2027 • Uğur YAŞAYAN]
    ]
  )
  #if not true [
    #line(length: 100%, stroke: 0.7pt + tema_kenar)
    #block(fill: tema_acik, width: 100%, inset: (x: 4.5mm, y: 2.2mm))[
      #grid(
        columns: (2.2fr, 1.1fr, 0.85fr, 0.95fr),
        gutter: 8pt,
        [#text(size: 7.6pt, weight: 800)[Adı Soyadı:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800)[Sınıf/Şube:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800)[No:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800, fill: tema_koyu)[Puanım:] #h(8pt) / 100],
      )
    ]
  ]
]

#baslik_karti()
#v(4mm)

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[1]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Çubuk ve Küre Atölyesi] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.3.6]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Defne’nin model setinde 20 eş uzunlukta ahşap çubuk ve 20 bağlantı küresi vardır. Defne, çokgen çerçeveler yaparken her kenar için bir çubuk, her köşe için bir küre kullanıyor. Görseldeki turuncu ve mavi çerçeveleri bu setin parçalarıyla yapmıştır. Çerçevelerin ortak çubuğu veya küresi yoktur.
  #v(3pt)
  #align(center)[#image("../assets/g5_s1_cokgenler_3d.png", width: 38%)]
  
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Turuncu ve mavi çerçevelerin hangi çokgenler olduğunu yazınız. Bu iki çerçeve yapıldıktan sonra sette kaç çubuk ve kaç küre kaldığını bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Turuncu çerçevenin beşgen, mavi çerçevenin altıgen olduğunu yazar (her biri 2 puan). (*4 p*) \
    • Kalan çubuk sayısını 9, kalan küre sayısını 9 bulur (her biri 2 puan). (*4 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Defne, kalan çubuk ve kürelerin tamamını kullanarak birbirinden ayrı iki çokgen çerçeve daha yapacaktır. Bu iki çokgen hangileri olabilir? Tüm durumları nedenleriyle yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Bir çokgenin en az 3 kenarı olduğunu ve kenar sayıları toplamının 9 olması gerektiğini açıklar. (*3 p*) \
    • Üçgen–altıgen ve dörtgen–beşgen durumlarını yazar (her biri 2 puan). (*4 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + Turuncu çerçevenin 5 kenarı ve 5 köşesi vardır; bu çerçeve beşgendir.
  + Mavi çerçevenin 6 kenarı ve 6 köşesi vardır; bu çerçeve altıgendir.
  + Kullanılan çubuk sayısı 5 + 6 = 11, kullanılan küre sayısı 5 + 6 = 11’dir.
  + Kalan çubuk sayısı 20 − 11 = 9, kalan küre sayısı 20 − 11 = 9’dur.
  + Bir çokgenin en az 3 kenarı vardır ve kenar sayısı köşe sayısına eşittir. Bu nedenle 9, her biri en az 3 olan iki sayının toplamı olarak yazılır.
  + 9 = 3 + 6 olduğundan üçgen ve altıgen; 9 = 4 + 5 olduğundan dörtgen ve beşgen yapılabilir. Başka durum yoktur.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Turuncu çerçeve beşgen, mavi çerçeve altıgendir; 9 çubuk ve 9 küre kalır.; b) Bir üçgen ile bir altıgen veya bir dörtgen ile bir beşgen olabilir.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.3.6)*], [*Puan*]),
    [a) Turuncu çerçevenin beşgen, mavi çerçevenin altıgen olduğunu yazar (her biri 2 puan).], [*4 p*], [a) Kalan çubuk sayısını 9, kalan küre sayısını 9 bulur (her biri 2 puan).], [*4 p*], [b) Bir çokgenin en az 3 kenarı olduğunu ve kenar sayıları toplamının 9 olması gerektiğini açıklar.], [*3 p*], [b) Üçgen–altıgen ve dörtgen–beşgen durumlarını yazar (her biri 2 puan).], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[2]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kesişen Çemberler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.3.7]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[20 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Kuzey, dinamik geometri yazılımında A ve B merkezli iki çember çiziyor. A merkezli çemberin yarıçapı 10 cm, B merkezli çemberin yarıçapı 7 cm, merkezler arasındaki uzaklık ise 13 cm’dir. Çemberler iki noktada kesişmektedir. Kuzey, kesişim noktalarından birine C adını verip ABC üçgenini oluşturuyor. Görselde bu çizimin modeli verilmiştir.
  #v(3pt)
  #align(center)[#image("../assets/g5_s2_cemberler_3d.png", width: 42%)]
  
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) ABC üçgeninin kenar uzunluklarını nedenleriyle yazınız. Üçgenin çevresini bulunuz ve üçgeni kenarlarına göre sınıflandırınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(10 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • |AB| = 13 cm, |AC| = 10 cm ve |BC| = 7 cm olduğunu merkez uzaklığı ve yarıçaplarla ilişkilendirerek yazar (her kenar 2 puan). (*6 p*) \
    • Çevreyi 30 cm bulur. (*2 p*) \
    • Üçgenin çeşitkenar olduğunu belirtir. (*2 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Kuzey, A merkezli çemberin yarıçapını ve merkezler arasındaki uzaklığı değiştirmeden yalnızca B merkezli çemberin yarıçapını değiştiriyor. Yeni kesişim noktalarından biri yine C olarak alındığında oluşan yeni ABC üçgeninin ikizkenar olması için B merkezli çemberin yarıçapı kaç santimetre olabilir? Tüm değerleri bulunuz ve her durumda üçgenin çevresini hesaplayınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(10 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • |AB| ile |AC| değişmediğinden |BC| uzunluğunun bunlardan birine eşit olması gerektiğini açıklar. (*2 p*) \
    • Yarıçapın 10 cm veya 13 cm olabileceğini bulur (her biri 2 puan). (*4 p*) \
    • Çevreleri sırasıyla 33 cm ve 36 cm bulur (her biri 2 puan). (*4 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + \[AB\] merkezleri birleştirir; |AB| = 13 cm’dir.
  + C noktası A merkezli çemberin üzerindedir; \[AC\] bu çemberin yarıçapıdır ve |AC| = 10 cm’dir.
  + C noktası B merkezli çemberin de üzerindedir; \[BC\] bu çemberin yarıçapıdır ve |BC| = 7 cm’dir.
  + Çevre 13 + 10 + 7 = 30 cm’dir. Üç kenarın uzunluğu birbirinden farklı olduğundan üçgen çeşitkenardır.
  + Yarıçap değiştiğinde |AB| = 13 cm ve |AC| = 10 cm aynı kalır. Bu iki kenar eşit olmadığından ikizkenar üçgen için \[BC\], bu kenarlardan birine eşit olmalıdır.
  + |BC| = 10 cm ise kenarlar 13 cm, 10 cm, 10 cm; çevre 33 cm olur. 10 + 10 \> 13 olduğundan çemberler iki noktada kesişir ve üçgen oluşur.
  + |BC| = 13 cm ise kenarlar 13 cm, 10 cm, 13 cm; çevre 36 cm olur. 10 + 13 \> 13 olduğundan çemberler iki noktada kesişir ve üçgen oluşur.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) |AB| = 13 cm, |AC| = 10 cm, |BC| = 7 cm; çevre 30 cm; çeşitkenar üçgen.; b) Yarıçap 10 cm olursa çevre 33 cm, yarıçap 13 cm olursa çevre 36 cm olur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.3.7)*], [*Puan*]),
    [a) |AB| = 13 cm, |AC| = 10 cm ve |BC| = 7 cm olduğunu merkez uzaklığı ve yarıçaplarla ilişkilendirerek yazar (her kenar 2 puan).], [*6 p*], [a) Çevreyi 30 cm bulur.], [*2 p*], [a) Üçgenin çeşitkenar olduğunu belirtir.], [*2 p*], [b) |AB| ile |AC| değişmediğinden |BC| uzunluğunun bunlardan birine eşit olması gerektiğini açıklar.], [*2 p*], [b) Yarıçapın 10 cm veya 13 cm olabileceğini bulur (her biri 2 puan).], [*4 p*], [b) Çevreleri sırasıyla 33 cm ve 36 cm bulur (her biri 2 puan).], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[3]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Baraj Göstergesi] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir barajın kontrol odasındaki görevli, barajda biriken su miktarını metreküp cinsinden not ediyor. Görevli, mart ayındaki miktarı deftere yazıyla “üç yüz kırk milyon yetmiş bin altı yüz beş” olarak yazmıştır. Nisan ayında ise dijital göstergede 352 008 040 sayısını okumuştur.
  #v(3pt)
  #align(center)[#image("../assets/g5_s3_baraj_3d.png", width: 32%)]
  
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Mart ayında not edilen sayıyı rakamlarla, bölüklerine ayırarak yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Milyonlar bölüğünü 340 olarak yazar. (*2 p*) \
    • Binler bölüğünü başındaki sıfırla birlikte 070 olarak yazar. (*3 p*) \
    • Birler bölüğünü 605 olarak yazar. (*2 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Nisan ayında göstergede görülen sayının okunuşunu yazınız. Bu sayıdaki 5 rakamının bulunduğu basamağın adını ve bu rakamın basamak değerini belirtiniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Sayının okunuşunu doğru yazar. (*4 p*) \
    • 5 rakamının on milyonlar basamağında olduğunu belirtir. (*2 p*) \
    • Basamak değerini 50 000 000 olarak yazar. (*2 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + Mart ayı sayısında milyonlar bölüğü 340, binler bölüğü 070, birler bölüğü 605’tir.
  + Sayı rakamlarla 340 070 605 biçiminde yazılır.
  + 352 008 040 sayısında milyonlar bölüğü 352, binler bölüğü 008, birler bölüğü 040’tır.
  + Sayının okunuşu “üç yüz elli iki milyon sekiz bin kırk”tır.
  + 5 rakamı on milyonlar basamağındadır; basamak değeri 5 × 10 000 000 = 50 000 000’dur.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 340 070 605; b) Üç yüz elli iki milyon sekiz bin kırk; 5 rakamı on milyonlar basamağındadır ve basamak değeri 50 000 000’dur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.1.1)*], [*Puan*]),
    [a) Milyonlar bölüğünü 340 olarak yazar.], [*2 p*], [a) Binler bölüğünü başındaki sıfırla birlikte 070 olarak yazar.], [*3 p*], [a) Birler bölüğünü 605 olarak yazar.], [*2 p*], [b) Sayının okunuşunu doğru yazar.], [*4 p*], [b) 5 rakamının on milyonlar basamağında olduğunu belirtir.], [*2 p*], [b) Basamak değerini 50 000 000 olarak yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[4]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Bölükleri Doğru Yerleştirme] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.1.1]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Öğretmen, tahtaya yazıyla “yirmi altı milyon dört bin elli sekiz” sayısını yazıyor. Kerem bu sayıyı defterine rakamlarla 26 040 058 olarak geçiriyor. Öğretmen daha sonra başka bir sayının her bölüğündeki sayıyı aşağıdaki tabloda veriyor.
  
  #v(3pt)
  #align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    rows: (auto, auto),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#ECFEFF"))[#text(weight: 800, size: 7.8pt, fill: rgb("#115E59"))[Milyarlar bölüğü]], table.cell(fill: rgb("#ECFEFF"))[#text(weight: 800, size: 7.8pt, fill: rgb("#115E59"))[Milyonlar bölüğü]], table.cell(fill: rgb("#ECFEFF"))[#text(weight: 800, size: 7.8pt, fill: rgb("#115E59"))[Binler bölüğü]], table.cell(fill: rgb("#ECFEFF"))[#text(weight: 800, size: 7.8pt, fill: rgb("#115E59"))[Birler bölüğü]],
    [#text(size: 7.8pt, weight: 600)[8]], [#text(size: 7.8pt, weight: 600)[34]], [#text(size: 7.8pt, weight: 600)[9]], [#text(size: 7.8pt, weight: 600)[72]]
  )
]
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Kerem’in yazdığı sayının okunuşunu yazınız. Kerem’in hatasını açıklayarak tahtadaki sayıyı rakamlarla doğru biçimde yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Kerem’in yazdığı sayının okunuşunu doğru yazar. (*3 p*) \
    • Binler bölüğüne 004 yerine 040 yazıldığını veya 4 rakamının yanlış basamakta olduğunu açıklar. (*2 p*) \
    • Doğru sayıyı 26 004 058 olarak yazar. (*3 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Tabloda bölükleri verilen sayıyı rakamlarla yazınız. Bu sayının kaç basamaklı olduğunu ve okunuşunu belirtiniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Sayıyı 8 034 009 072 olarak yazar. (*3 p*) \
    • Sayının 10 basamaklı olduğunu belirtir. (*2 p*) \
    • Sayının okunuşunu doğru yazar. (*2 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + 26 040 058 sayısının binler bölüğü 040’tır; sayı “yirmi altı milyon kırk bin elli sekiz” diye okunur.
  + Tahtadaki sayının binler bölüğünde 4 vardır. En soldaki bölük dışındaki bölükler üç basamakla yazıldığından bu bölük 004 olmalıdır.
  + Kerem 4 rakamını binler basamağı yerine on binler basamağına yazmıştır. Doğru yazılış 26 004 058’dir.
  + Tablodaki sayının bölükleri sırasıyla 8, 034, 009 ve 072 olarak yazılır; sayı 8 034 009 072’dir.
  + En soldaki bölükte 1, diğer üç bölükte üçer basamak vardır: 1 + 3 + 3 + 3 = 10 basamak.
  + Sayının okunuşu “sekiz milyar otuz dört milyon dokuz bin yetmiş iki”dir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Kerem’in yazdığı sayı “yirmi altı milyon kırk bin elli sekiz” diye okunur. Kerem binler bölüğüne 004 yerine 040 yazmıştır; doğru yazılış 26 004 058’dir.; b) 8 034 009 072; 10 basamaklıdır; “sekiz milyar otuz dört milyon dokuz bin yetmiş iki” diye okunur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.1.1)*], [*Puan*]),
    [a) Kerem’in yazdığı sayının okunuşunu doğru yazar.], [*3 p*], [a) Binler bölüğüne 004 yerine 040 yazıldığını veya 4 rakamının yanlış basamakta olduğunu açıklar.], [*2 p*], [a) Doğru sayıyı 26 004 058 olarak yazar.], [*3 p*], [b) Sayıyı 8 034 009 072 olarak yazar.], [*3 p*], [b) Sayının 10 basamaklı olduğunu belirtir.], [*2 p*], [b) Sayının okunuşunu doğru yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[5]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Tramvay Seferleri] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.1.2]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir tramvay hattında hafta içi her gün 36 sefer, cumartesi ve pazar günlerinin her birinde 24 sefer yapılmaktadır. Bir seferde 18 km yol gidilmektedir. Hatta 6 tramvay çalışmakta ve hafta boyunca tramvayların her biri seferlerde eşit uzunlukta yol gitmektedir.
  
  
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Bu hatta bir haftada toplam kaç sefer yapılır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Hafta içi sefer sayısını 180 bulur. (*3 p*) \
    • Hafta sonu sefer sayısını 48 bulur. (*2 p*) \
    • Toplam sefer sayısını 228 bulur. (*2 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Seferlerde bir tramvayın bir haftada gittiği yol kaç kilometredir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Toplam yolu 4104 km bulur (veya bir tramvaya düşen 228 ÷ 6 = 38 sefer sayısını bulur). (*4 p*) \
    • Bir tramvayın gittiği yolu 4104 ÷ 6 = 684 km (veya 38 × 18 = 684 km) olarak bulur. (*4 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + Hafta içi 5 gündür: 5 × 36 = 180 sefer.
  + Hafta sonu 2 gündür: 2 × 24 = 48 sefer.
  + Bir haftadaki toplam sefer sayısı 180 + 48 = 228’dir.
  + Bir haftada gidilen toplam yol 228 × 18 = 4104 km’dir.
  + Bir tramvayın gittiği yol 4104 ÷ 6 = 684 km’dir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 228 sefer; b) 684 km]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.1.2)*], [*Puan*]),
    [a) Hafta içi sefer sayısını 180 bulur.], [*3 p*], [a) Hafta sonu sefer sayısını 48 bulur.], [*2 p*], [a) Toplam sefer sayısını 228 bulur.], [*2 p*], [b) Toplam yolu 4104 km bulur (veya bir tramvaya düşen 228 ÷ 6 = 38 sefer sayısını bulur).], [*4 p*], [b) Bir tramvayın gittiği yolu 4104 ÷ 6 = 684 km (veya 38 × 18 = 684 km) olarak bulur.], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[6]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Mahalle Fırını] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.5.1.2]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[20 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir fırıncı, bir günde her biri görseldeki gibi dizilmiş 35 tepsi poğaça pişiriyor. Poğaçaların tamamını her kutuya tam 12 poğaça koyarak kutulara yerleştiriyor. Kutuların 46 tanesini gündüz, tanesi 180 TL’den satıyor. Kalan kutuların tamamını ise akşam indirim yaparak tanesi 150 TL’den satıyor. Fırıncının bu poğaçalar için yaptığı toplam gider 7450 TL’dir.
  #v(3pt)
  #align(center)[#image("../assets/g5_s6_pogaca_tepsi_3d.png", width: 40%)]
  
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Fırıncı o gün toplam kaç poğaça pişirmiş ve kaç kutu doldurmuştur? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Bir tepsideki poğaça sayısını 24 bulur. (*2 p*) \
    • Toplam poğaça sayısını 840 bulur. (*3 p*) \
    • Kutu sayısını 70 bulur. (*3 p*)
  ]
],
    block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Fırıncının bu satıştan elde ettiği kâr kaç Türk lirasıdır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(12 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Gündüz gelirini 8280 TL bulur. (*3 p*) \
    • Akşama kalan kutu sayısını 24 bulur. (*2 p*) \
    • Akşam gelirini 3600 TL bulur. (*3 p*) \
    • Toplam geliri 11 880 TL bulur. (*2 p*) \
    • Gideri çıkararak kârı 4430 TL bulur (70 × 150 + 46 × 30 − 7450 = 4430 gibi eşdeğer doğru yollar tam puan alır). (*2 p*)
  ]
],
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \
    #set text(size: 7.9pt, fill: rgb("#14532D"))
      + Görseldeki tepside 4 sıra ve her sırada 6 poğaça vardır: 4 × 6 = 24 poğaça.
  + Toplam poğaça sayısı 35 × 24 = 840’tır.
  + Kutu sayısı 840 ÷ 12 = 70’tir.
  + Gündüz satışından elde edilen gelir 46 × 180 = 8280 TL’dir.
  + Akşama kalan kutu sayısı 70 − 46 = 24’tür.
  + Akşam satışından elde edilen gelir 24 × 150 = 3600 TL’dir.
  + Toplam gelir 8280 + 3600 = 11 880 TL’dir.
  + Kâr 11 880 − 7450 = 4430 TL’dir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 840 poğaça, 70 kutu; b) 4430 TL]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.5.1.2)*], [*Puan*]),
    [a) Bir tepsideki poğaça sayısını 24 bulur.], [*2 p*], [a) Toplam poğaça sayısını 840 bulur.], [*3 p*], [a) Kutu sayısını 70 bulur.], [*3 p*], [b) Gündüz gelirini 8280 TL bulur.], [*3 p*], [b) Akşama kalan kutu sayısını 24 bulur.], [*2 p*], [b) Akşam gelirini 3600 TL bulur.], [*3 p*], [b) Toplam geliri 11 880 TL bulur.], [*2 p*], [b) Gideri çıkararak kârı 4430 TL bulur (70 × 150 + 46 × 30 − 7450 = 4430 gibi eşdeğer doğru yollar tam puan alır).], [*2 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: font_baslik, size: 10pt, weight: 800, fill: tema_koyu)[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 4)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { kutu_baslik } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [MAT.5.3.6], [Çokgenlerin kenar ve köşe özellikleri], [*15*], [2], [MAT.5.3.7], [Kesişen çemberlerle oluşturulan üçgenlerin kenar özellikleri], [*20*], [3], [MAT.5.1.1], [Çok basamaklı doğal sayıları okuma ve yazma], [*15*], [4], [MAT.5.1.1], [Bölükler ve çok basamaklı sayılarda sıfırın yeri], [*15*], [5], [MAT.5.1.2], [Doğal sayılarla çok adımlı problemler], [*15*], [6], [MAT.5.1.2], [Doğal sayılarla çok adımlı problemler], [*20*],
    [], [], [*Toplam*], [*100*]
  )
]
