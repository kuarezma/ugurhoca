#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#047857")
#let tema_koyu = rgb("#065F46")
#let tema_acik = rgb("#ECFDF5")
#let tema_kenar = rgb("#6EE7B7")
#let kutu_baslik = rgb("#D1FAE5")
#let kutu_kenar = rgb("#A7F3D0")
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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[8\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 1 • Çözümlü Öğretmen Nüshası]],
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
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[8]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Çözümlü Öğretmen Nüshası] \
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\. Dönem 2\. Yazılı • MEB Senaryo 1 • 11 soru • 100 puan • Orta Düzey • 40 dk]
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
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Fırın Tabelası] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir fırının dikdörtgen biçimindeki ahşap tabelasının uzun kenarı 5#kok[6] dm, kısa kenarı 2#kok[3] dm’dir. Fırıncı, vitrin için bu tabelayla aynı alana sahip, yine dikdörtgen biçiminde ikinci bir tabela yaptıracaktır.
  #v(3pt)
  #align(center)[#image("../assets/g8_s1_tabela_3d.png", width: 36%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Ahşap tabelanın alanının kaç desimetrekare olduğunu a#kok[b] biçiminde bulunuz. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Alan için 5#kok[6] · 2#kok[3] çarpımını kurup 10#kok[18] sonucunu bulma (*3 p*) \
    • 10#kok[18] ifadesini 30#kok[2] biçiminde yazma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) İkinci tabelanın bir kenarı #kok[50] dm olduğuna göre diğer kenarının uzunluğu kaç desimetredir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • #kok[50] = 5#kok[2] dönüşümünü yapma (*2 p*) \
    • Bölme işlemini yaparak 6 dm sonucunu bulma (*2 p*)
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
      + Alan = 5#kok[6] · 2#kok[3] = (5 · 2) · √(6 · 3) = 10#kok[18]
  + #kok[18] = 3#kok[2] olduğundan alan = 10 · 3#kok[2] = 30#kok[2] dm#super[2]
  + İkinci tabelanın verilen kenarı #kok[50] = 5#kok[2] dm
  + Diğer kenar = 30#kok[2] ÷ 5#kok[2] = 6 dm
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 30#kok[2] dm#super[2]; b) 6 dm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.4)*], [*Puan*]),
    [a) Alan için 5#kok[6] · 2#kok[3] çarpımını kurup 10#kok[18] sonucunu bulma], [*3 p*], [a) 10#kok[18] ifadesini 30#kok[2] biçiminde yazma], [*2 p*], [b) #kok[50] = 5#kok[2] dönüşümünü yapma], [*2 p*], [b) Bölme işlemini yaparak 6 dm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[2]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Marangozun Çıtaları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir marangoz; uzunlukları #kok[108] dm, #kok[75] dm ve #kok[27] dm olan üç ahşap çıtayı aralarında boşluk kalmadan ve üst üste gelmeden uç uca yapıştırarak tek bir uzun çıta elde ediyor. (Kesim payı dikkate alınmayacaktır.) (Görsel temsilîdir, ölçekli değildir.)
  #v(3pt)
  #align(center)[#image("../assets/g8_s2_citalar_3d.png", width: 38%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Elde edilen uzun çıtanın boyu kaç desimetredir? Sonucu a#kok[b] biçiminde yazınız. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Üç kareköklü ifadeyi 6#kok[3,] 5#kok[3] ve 3#kok[3] biçiminde yazma (her biri 1 puan) (*3 p*) \
    • Toplamı 14#kok[3] dm bulma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Marangoz bu uzun çıtadan #kok[48] dm ve #kok[12] dm uzunluğunda iki parça kesip ayırıyor. Geriye kalan çıtanın boyu kaç desimetredir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • #kok[48] = 4#kok[3] ve #kok[12] = 2#kok[3] dönüşümlerini yapma (*2 p*) \
    • Çıkarma işlemiyle 8#kok[3] dm sonucunu bulma (*2 p*)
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
      + #kok[108] = 6#kok[3,] #kok[75] = 5#kok[3,] #kok[27] = 3#kok[3]
  + Toplam boy = 6#kok[3] + 5#kok[3] + 3#kok[3] = 14#kok[3] dm
  + #kok[48] = 4#kok[3] ve #kok[12] = 2#kok[3]; kesilen toplam = 6#kok[3] dm
  + Kalan boy = 14#kok[3] − 6#kok[3] = 8#kok[3] dm
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 14#kok[3] dm; b) 8#kok[3] dm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.5)*], [*Puan*]),
    [a) Üç kareköklü ifadeyi 6#kok[3,] 5#kok[3] ve 3#kok[3] biçiminde yazma (her biri 1 puan)], [*3 p*], [a) Toplamı 14#kok[3] dm bulma], [*2 p*], [b) #kok[48] = 4#kok[3] ve #kok[12] = 2#kok[3] dönüşümlerini yapma], [*2 p*], [b) Çıkarma işlemiyle 8#kok[3] dm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[3]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kare Masa Örtüsü] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.7]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Üst yüzeyi kare biçiminde ve alanı 0,81 m#super[2] olan bir masanın üzerine, alanı 1,44 m#super[2] olan kare biçiminde bir örtü seriliyor. Örtünün kenarları masanın kenarlarına paraleldir ve örtü masanın dört kenarından eşit miktarda sarkmaktadır.
  #v(3pt)
  #align(center)[#image("../assets/g8_s3_masa_ortu_3d.png", width: 30%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Örtünün ve masanın üst yüzeyinin birer kenar uzunluğunu metre cinsinden bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • #kok[1,44] = 1,2 m sonucunu bulma (*3 p*) \
    • #kok[0,81] = 0,9 m sonucunu bulma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Örtü düz kabul edildiğinde, masanın her bir kenarından dik doğrultuda kaç santimetre taşmaktadır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Kenar uzunlukları farkını 0,3 m (30 cm) bulma (*2 p*) \
    • Farkı iki kenara paylaştırıp 15 cm sonucunu bulma (*2 p*)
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
      + Örtünün kenarı = #kok[1,44] = 1,2 m (1,2 · 1,2 = 1,44)
  + Masanın kenarı = #kok[0,81] = 0,9 m (0,9 · 0,9 = 0,81)
  + Kenar uzunlukları farkı = 1,2 − 0,9 = 0,3 m = 30 cm
  + Fark karşılıklı iki kenara eşit paylaşılır: 30 ÷ 2 = 15 cm
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Örtünün kenarı 1,2 m, masanın kenarı 0,9 m; b) 15 cm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.7)*], [*Puan*]),
    [a) #kok[1,44] = 1,2 m sonucunu bulma], [*3 p*], [a) #kok[0,81] = 0,9 m sonucunu bulma], [*2 p*], [b) Kenar uzunlukları farkını 0,3 m (30 cm) bulma], [*2 p*], [b) Farkı iki kenara paylaştırıp 15 cm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[4]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Bisiklet Kiralama İstasyonları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir belediyenin Sahil ve Park istasyonlarından beş gün boyunca kiralanan bisiklet sayıları aşağıdaki çizgi grafiğinde gösterilmiştir.
  #v(3pt)
  #align(center)[#image("../assets/g8_s4_cizgi_grafigi.svg", width: 82%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Sahil istasyonundan kiralanan bisiklet sayısının Park istasyonundan kiralanan bisiklet sayısından fazla olduğu günleri ve bu günlerin her birindeki farkı yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Salı, perşembe ve cuma günlerini belirleme (her biri 1 puan) (*3 p*) \
    • Farkları 10, 10 ve 50 olarak bulma (bir hata varsa 1 puan) (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Beş günün sonunda hangi istasyondan toplam kaç bisiklet daha fazla kiralanmıştır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Toplamları 260 ve 230 bulur (veya günlük işaretli farkları −20 + 10 − 20 + 10 + 50 = 30 biçiminde toplar). (*2 p*) \
    • Sahil istasyonunun 30 fazla olduğunu belirtme (*2 p*)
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
      + Salı: 50 − 40 = 10
  + Perşembe: 60 − 50 = 10
  + Cuma: 80 − 30 = 50
  + Pazartesi ve çarşamba günleri Park istasyonunun değeri daha büyüktür.
  + Sahil toplamı = 30 + 50 + 40 + 60 + 80 = 260
  + Park toplamı = 50 + 40 + 60 + 50 + 30 = 230
  + 260 − 230 = 30; Sahil istasyonundan 30 bisiklet daha fazla kiralanmıştır.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Salı 10, perşembe 10, cuma 50 bisiklet; b) Sahil istasyonundan 30 bisiklet daha fazla]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.1)*], [*Puan*]),
    [a) Salı, perşembe ve cuma günlerini belirleme (her biri 1 puan)], [*3 p*], [a) Farkları 10, 10 ve 50 olarak bulma (bir hata varsa 1 puan)], [*2 p*], [b) Toplamları 260 ve 230 bulur (veya günlük işaretli farkları −20 + 10 − 20 + 10 + 50 = 30 biçiminde toplar).], [*2 p*], [b) Sahil istasyonunun 30 fazla olduğunu belirtme], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[5]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kütüphanede Ödünç Alınan Kitaplar] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.2]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir ilçe kütüphanesinden bir hafta içinde ödünç alınan 120 kitabın türlerine göre dağılımı aşağıdaki daire grafiğinde verilmiştir. Grafikte her türe ait merkez açının ölçüsü yazılıdır.
  #v(3pt)
  #align(center)[#image("../assets/g8_s5_daire_ve_bos_sutun.svg", width: 82%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Her bir türden kaç kitap ödünç alındığını bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(6 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Merkez açı ile kitap sayısı arasındaki ilişkiyi (3° = 1 kitap) kurma (*2 p*) \
    • Dört türün kitap sayısını doğru bulma (her biri 1 puan) (*4 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Bulduğunuz verileri, verilen boş eksenler üzerinde sütun grafiği ile gösteriniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Dört sütunu doğru yükseklikte çizme (her biri 1 puan) (*4 p*)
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
      + 360° merkez açı 120 kitabı gösterdiğinden 360 ÷ 120 = 3; her 3° bir kitaba karşılık gelir.
  + Roman: 135 ÷ 3 = 45 ve Öykü: 90 ÷ 3 = 30
  + Bilim: 75 ÷ 3 = 25 ve Şiir: 60 ÷ 3 = 20
  + Kontrol: 45 + 30 + 25 + 20 = 120
  + Eksenlerde Roman 45, Öykü 30, Bilim 25, Şiir 20 yüksekliğinde eşit genişlikte sütunlar çizilir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Roman 45, Öykü 30, Bilim 25, Şiir 20; b) Sütun yükseklikleri Roman 45, Öykü 30, Bilim 25, Şiir 20 olan sütun grafiği]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.2)*], [*Puan*]),
    [a) Merkez açı ile kitap sayısı arasındaki ilişkiyi (3° = 1 kitap) kurma], [*2 p*], [a) Dört türün kitap sayısını doğru bulma (her biri 1 puan)], [*4 p*], [b) Dört sütunu doğru yükseklikte çizme (her biri 1 puan)], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[6]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Seradaki Saksılar] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.2]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir serada lavanta, menekşe, sardunya ve kaktüs olmak üzere toplam 180 saksı bitki vardır. Bitki türlerine göre saksı sayıları tabloda verilmiş, sardunya saksılarının sayısı yazılmamıştır. Bu veriler daire grafiği ile gösterilecektir.
  #v(3pt)
  #align(center)[#image("../assets/g8_s6_sera_saksilar_3d.png", width: 30%)]
  #v(3pt)
  #grid(
  columns: (1.15fr, 1fr),
  gutter: 8pt,
  align: horizon,
  [#align(center)[
  #table(
    columns: (auto, auto),
    rows: (auto, auto, auto, auto, auto, auto),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Bitki türü]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Saksı sayısı]],
    [#text(size: 7.8pt, weight: 600)[Lavanta]], [#text(size: 7.8pt, weight: 600)[60]], [#text(size: 7.8pt, weight: 600)[Menekşe]], [#text(size: 7.8pt, weight: 600)[45]], [#text(size: 7.8pt, weight: 600)[Sardunya]], [#text(size: 7.8pt, weight: 600)[?]], [#text(size: 7.8pt, weight: 600)[Kaktüs]], [#text(size: 7.8pt, weight: 600)[35]], [#text(size: 7.8pt, weight: 600)[Toplam]], [#text(size: 7.8pt, weight: 600)[180]]
  )
]],
  [#align(center)[
  #stack(
    dir: ttb,
    spacing: 3pt,
    box(width: 4.3cm, height: 4.3cm)[
      #place(center + horizon, circle(radius: 2.0cm, fill: white, stroke: 1.15pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2.0pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 6.9pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]],
)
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Sardunya saksılarının sayısını ve dört bitki türünün daire grafiğindeki merkez açılarının ölçülerini bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(6 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Sardunya saksılarının sayısını 40 bulma (*2 p*) \
    • Dört merkez açıyı doğru hesaplama (her biri 1 puan) (*4 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Bu verilere ait daire grafiğini çiziniz; her dilime bitki türünü ve merkez açısının ölçüsünü yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Dilimleri açı ölçülerine uygun çizme (*3 p*) \
    • Dilimlere bitki türünü ve açı ölçüsünü yazma (*1 p*)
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
      + Sardunya = 180 − (60 + 45 + 35) = 180 − 140 = 40 saksı
  + 360 ÷ 180 = 2; her saksı 2° ile gösterilir.
  + Lavanta: 60 · 2 = 120° ve Menekşe: 45 · 2 = 90°
  + Sardunya: 40 · 2 = 80° ve Kaktüs: 35 · 2 = 70°
  + Kontrol: 120 + 90 + 80 + 70 = 360
  + Daire, açıölçerle bu ölçülerde dört dilime ayrılır ve dilimler adlandırılır.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Sardunya 40 saksı; Lavanta 120°, Menekşe 90°, Sardunya 80°, Kaktüs 70°; b) Merkez açıları 120°, 90°, 80° ve 70° olan, dilimleri adlandırılmış daire grafiği]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.2)*], [*Puan*]),
    [a) Sardunya saksılarının sayısını 40 bulma], [*2 p*], [a) Dört merkez açıyı doğru hesaplama (her biri 1 puan)], [*4 p*], [b) Dilimleri açı ölçülerine uygun çizme], [*3 p*], [b) Dilimlere bitki türünü ve açı ölçüsünü yazma], [*1 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[7]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Numaralı Ahşap Küpler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[8 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Görseldeki eş büyüklükteki ahşap küplerin ön yüzlerinde birbirinden farklı sayılar yazılıdır. Küplerin tamamı bir torbaya konuluyor ve torbadan rastgele bir küp çekiliyor.
  #v(3pt)
  #align(center)[#image("../assets/g8_s7_ahsap_kupler_3d.png", width: 50%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Çekilen küpün üzerinde yazan sayı için tüm olası durumları yazınız ve olası durum sayısını belirtiniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Tüm olası durumları eksiksiz yazma (*3 p*) \
    • Olası durum sayısını 8 olarak belirtme (*1 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) “Çekilen küpün üzerindeki sayının karekökünün bir doğal sayı olması” olayına ait olası durumları yazınız ve sayısını belirtiniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 4, 16, 25 ve 36 sayılarını belirleme (*3 p*) \
    • Olası durum sayısını 4 olarak belirtme (*1 p*)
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
      + Her küp farklı bir sayı taşıdığından olası durumlar 4, 7, 12, 15, 16, 21, 25 ve 36’dır; sayısı 8’dir.
  + #kok[4] = 2, #kok[16] = 4, #kok[25] = 5 ve #kok[36] = 6 doğal sayıdır.
  + 7, 12, 15 ve 21 tam kare değildir.
  + Olaya ait olası durumlar 4, 16, 25 ve 36’dır; sayısı 4’tür.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 4, 7, 12, 15, 16, 21, 25, 36; 8 olası durum; b) 4, 16, 25, 36; 4 olası durum]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.1)*], [*Puan*]),
    [a) Tüm olası durumları eksiksiz yazma], [*3 p*], [a) Olası durum sayısını 8 olarak belirtme], [*1 p*], [b) 4, 16, 25 ve 36 sayılarını belirleme], [*3 p*], [b) Olası durum sayısını 4 olarak belirtme], [*1 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[8]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Tepsideki Renkli Küreler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.2]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[8 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir tepside renkleri dışında özdeş 5 kırmızı, 5 mavi, 3 sarı ve 2 yeşil küre vardır. Kürelerin tamamı boş bir torbaya konuluyor ve torbadan rastgele bir küre çekiliyor.
  #v(3pt)
  #align(center)[#image("../assets/g8_s8_kureler_3d.png", width: 36%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Çekilme olasılıkları eşit olan iki rengi ve çekilme olasılığı en az olan rengi nedenleriyle yazınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Kırmızı ve mavinin eşit olasılıklı olduğunu nedeniyle yazma (*2 p*) \
    • Yeşilin en az olasılıklı olduğunu nedeniyle yazma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) İlk durumdaki torbaya yalnızca, mevcut kürelerle renkleri dışında özdeş yeşil küreler eklenecektir. Yeşil küre çekilme olasılığının kırmızı küre çekilme olasılığından daha fazla olması için torbaya en az kaç yeşil küre eklenmelidir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Yeşil küre sayısının en az 6 olması gerektiğini belirleme (*2 p*) \
    • Eklenecek küre sayısını 4 bulma (*2 p*)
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
      + Kırmızı ve mavi kürelerin sayıları eşittir (5 ve 5), bu yüzden çekilme olasılıkları eşittir.
  + Sayısı en az olan renk yeşildir (2), bu yüzden çekilme olasılığı en az olan renk yeşildir.
  + Yeşil kürenin daha olasılıklı olması için yeşil küre sayısı 5’ten fazla, yani en az 6 olmalıdır.
  + 6 − 2 = 4; en az 4 yeşil küre eklenmelidir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Kırmızı ve mavi eşit olasılıklıdır; yeşil en az olasılıklıdır; b) En az 4 yeşil küre]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.2)*], [*Puan*]),
    [a) Kırmızı ve mavinin eşit olasılıklı olduğunu nedeniyle yazma], [*2 p*], [a) Yeşilin en az olasılıklı olduğunu nedeniyle yazma], [*2 p*], [b) Yeşil küre sayısının en az 6 olması gerektiğini belirleme], [*2 p*], [b) Eklenecek küre sayısını 4 bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[9]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Spor Salonu Dolapları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir spor salonunda 1’den 24’e kadar numaralandırılmış 24 eş dolap vardır. Her dolabın numarası farklıdır. Salona gelen bir sporcuya bu dolaplardan biri eşit olasılıkla rastgele veriliyor.
  #v(3pt)
  #align(center)[#image("../assets/g8_s9_dolaplar_3d.png", width: 38%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Sporcuya verilen dolabın numarasının asal sayı olma olasılığını en sade biçimde bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 9 asal sayıyı eksiksiz belirleme (*3 p*) \
    • Olasılığı #box[#kesir[9][24]] = #box[#kesir[3][8]] olarak bulma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Sporcuya verilen dolabın numarasının 24’ün bir çarpanı olma olasılığını en sade biçimde bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 24’ün 8 çarpanını belirleme (*2 p*) \
    • Olasılığı #box[#kesir[8][24]] = #box[#kesir[1][3]] olarak bulma (*2 p*)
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
      + Tüm olası durumların sayısı 24’tür.
  + 1’den 24’e kadar asal sayılar: 2, 3, 5, 7, 11, 13, 17, 19, 23; toplam 9 tane
  + Asal sayı olma olasılığı = #box[#kesir[9][24]] = #box[#kesir[3][8]]
  + 24’ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24; toplam 8 tane
  + 24’ün çarpanı olma olasılığı = #box[#kesir[8][24]] = #box[#kesir[1][3]]
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[#kesir[3][8]]; b) #box[#kesir[1][3]]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.5)*], [*Puan*]),
    [a) 9 asal sayıyı eksiksiz belirleme], [*3 p*], [a) Olasılığı #box[#kesir[9][24]] = #box[#kesir[3][8]] olarak bulma], [*2 p*], [b) 24’ün 8 çarpanını belirleme], [*2 p*], [b) Olasılığı #box[#kesir[8][24]] = #box[#kesir[1][3]] olarak bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[10]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Atölye Çalışmaları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.5]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir okulda hafta sonu atölyelerine katılan 7. ve 8. sınıf öğrencilerinin sayıları tabloda verilmiştir. Her öğrenci yalnızca bir atölyeye katılmıştır. Atölyelere katılan tüm öğrenciler arasından eşit olasılıkla rastgele bir öğrenci seçiliyor.
  
  #v(3pt)
  #align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    rows: (auto, auto, auto),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Sınıf]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Robotik]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Seramik]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Satranç]],
    [#text(size: 7.8pt, weight: 600)[7\. sınıf]], [#text(size: 7.8pt, weight: 600)[9]], [#text(size: 7.8pt, weight: 600)[14]], [#text(size: 7.8pt, weight: 600)[7]], [#text(size: 7.8pt, weight: 600)[8\. sınıf]], [#text(size: 7.8pt, weight: 600)[12]], [#text(size: 7.8pt, weight: 600)[6]], [#text(size: 7.8pt, weight: 600)[12]]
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Seçilen öğrencinin Robotik atölyesine katılmış olma olasılığını en sade biçimde bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Toplam öğrenci sayısını 60 bulma (*2 p*) \
    • Robotik atölyesine katılanların sayısını 21 bulma (*1 p*) \
    • Olasılığı #box[#kesir[21][60]] = #box[#kesir[7][20]] olarak bulma (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Seçilen öğrencinin 8. sınıfta okuyan ve Seramik atölyesine katılmamış bir öğrenci olma olasılığını en sade biçimde bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • İstenen koşula uyan öğrenci sayısını 24 bulma (*3 p*) \
    • Olasılığı #box[#kesir[24][60]] = #box[#kesir[2][5]] olarak bulma (*2 p*)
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
      + 7\. sınıf toplamı = 9 + 14 + 7 = 30 ve 8. sınıf toplamı = 12 + 6 + 12 = 30
  + Tüm öğrencilerin sayısı = 30 + 30 = 60
  + Robotik atölyesine katılanlar = 9 + 12 = 21
  + Olasılık = #box[#kesir[21][60]] = #box[#kesir[7][20]]
  + 8\. sınıfta olup Seramik atölyesine katılmayanlar = 12 + 12 = 24
  + Olasılık = #box[#kesir[24][60]] = #box[#kesir[2][5]]
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[#kesir[7][20]]; b) #box[#kesir[2][5]]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.5)*], [*Puan*]),
    [a) Toplam öğrenci sayısını 60 bulma], [*2 p*], [a) Robotik atölyesine katılanların sayısını 21 bulma], [*1 p*], [a) Olasılığı #box[#kesir[21][60]] = #box[#kesir[7][20]] olarak bulma], [*2 p*], [b) İstenen koşula uyan öğrenci sayısını 24 bulma], [*3 p*], [b) Olasılığı #box[#kesir[24][60]] = #box[#kesir[2][5]] olarak bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[11]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Cebir Karoları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.2.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Görseldeki cebir karolarında büyük kare karonun alanı x#super[2], dikdörtgen karonun alanı x ve küçük kare karonun alanı 1 birimkaredir. Masada 2 tane x#super[2] karosu, 4 tane x karosu ve 6 tane 1 karosu bulunmaktadır.
  #v(3pt)
  #align(center)[#image("../assets/g8_s11_cebir_karo_3d.png", width: 44%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Karoların toplam alanını gösteren cebirsel ifadeyi en sade biçimde yazınız. Bu ifadenin terim sayısını, değişkenli terimlerin katsayılarını ve sabit terimini belirtiniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(5 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 2x#super[2] + 4x + 6 ifadesini yazma (*2 p*) \
    • Terim sayısını (3), değişkenli terimlerin katsayılarını (2 ve 4) ve sabit terimi (6) belirtme (her biri 1 puan). (*3 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Karoların tamamı, her karo türü iki grup arasında eşit paylaştırılarak iki eş gruba ayrılıyor. Bir gruptaki karoların toplam alanını gösteren cebirsel ifadeyi yazınız. Ardından tüm karoların toplam alanını, bu ifadeyi kullanarak bir doğal sayı ile parantezli bir ifadenin çarpımı biçiminde gösteriniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(4 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Bir grubu x#super[2] + 2x + 3 olarak yazma (*2 p*) \
    • Tüm ifadeyi 2 · (x#super[2] + 2x + 3) biçiminde yazma (*2 p*)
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
      + Toplam alan = 2 · x#super[2] + 4 · x + 6 · 1 = 2x#super[2] + 4x + 6
  + Terimler 2x#super[2], 4x ve 6 olduğundan terim sayısı 3’tür.
  + Değişkenli terimlerin katsayıları 2 ve 4; sabit terim 6’dır.
  + İki eş grubun her birinde 1 tane x#super[2], 2 tane x ve 3 tane 1 karosu bulunur: x#super[2] + 2x + 3
  + Tüm karolar bu gruptan iki tane olduğundan 2x#super[2] + 4x + 6 = 2 · (x#super[2] + 2x + 3)
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 2x#super[2] + 4x + 6; 3 terim; değişkenli terimlerin katsayıları 2 ve 4; sabit terim 6; b) Bir grup x#super[2] + 2x + 3; tamamı 2 · (x#super[2] + 2x + 3)]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.2.1.1)*], [*Puan*]),
    [a) 2x#super[2] + 4x + 6 ifadesini yazma], [*2 p*], [a) Terim sayısını (3), değişkenli terimlerin katsayılarını (2 ve 4) ve sabit terimi (6) belirtme (her biri 1 puan).], [*3 p*], [b) Bir grubu x#super[2] + 2x + 3 olarak yazma], [*2 p*], [b) Tüm ifadeyi 2 · (x#super[2] + 2x + 3) biçiminde yazma], [*2 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: font_baslik, size: 10pt, weight: 800, fill: tema_koyu)[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 1)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { kutu_baslik } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [M.8.1.3.4], [Kareköklü İfadelerde Çarpma ve Bölme], [*9*], [2], [M.8.1.3.5], [Kareköklü İfadelerde Toplama ve Çıkarma], [*9*], [3], [M.8.1.3.7], [Ondalık İfadelerin Karekökleri], [*9*], [4], [M.8.4.1.1], [Çizgi Grafiği Yorumlama], [*9*], [5], [M.8.4.1.2], [Daire Grafiğinden Sütun Grafiğine Dönüşüm], [*10*], [6], [M.8.4.1.2], [Tablodan Daire Grafiğine Dönüşüm], [*10*], [7], [M.8.5.1.1], [Olası Durumlar], [*8*], [8], [M.8.5.1.2], [Olasılıkları Karşılaştırma], [*8*], [9], [M.8.5.1.5], [Basit Olayların Olasılığı], [*9*], [10], [M.8.5.1.5], [Tablodan Olasılık Hesaplama], [*10*], [11], [M.8.2.1.1], [Cebirsel İfadeler], [*9*],
    [], [], [*Toplam*], [*100*]
  )
]
