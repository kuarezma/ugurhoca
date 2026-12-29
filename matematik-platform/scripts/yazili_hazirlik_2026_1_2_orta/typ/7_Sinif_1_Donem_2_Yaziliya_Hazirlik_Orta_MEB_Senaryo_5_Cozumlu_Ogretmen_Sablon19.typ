#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#4338CA")
#let tema_koyu = rgb("#3730A3")
#let tema_acik = rgb("#EEF2FF")
#let tema_kenar = rgb("#A5B4FC")
#let kutu_baslik = rgb("#E0E7FF")
#let kutu_kenar = rgb("#C7D2FE")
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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[7\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 5 • Çözümlü Öğretmen Nüshası]],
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
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[7]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Çözümlü Öğretmen Nüshası] \
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\. Dönem 2\. Yazılı • MEB Senaryo 5 • 7 soru • 100 puan • Orta Düzey • 40 dk]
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
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Dağ Teleferiği] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.1.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir dağ teleferiğinin alt istasyonunda hava sıcaklığı #box[#tam_kesir[4][1][2]] °C ölçülüyor. Teleferik hattı boyunca her 100 m yükseldikçe hava sıcaklığı #box[#kesir[3][5]] °C azalıyor. Üst istasyon, alt istasyondan 1500 m daha yüksektedir.
  #v(3pt)
  #align(center)[#image("../assets/g7_s1_teleferik_3d.png", width: 38%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Üst istasyondaki hava sıcaklığı kaç °C’dir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 1500 m içinde 15 tane 100 m olduğunu bulur. (*2 p*) \
    • Toplam azalmayı 9 °C olarak hesaplar. (*3 p*) \
    • Üst istasyonun sıcaklığını #box[#text(weight: 600)[−]#h(0.25pt)#tam_kesir[4][1][2]] °C bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Hat üzerindeki seyir terasında hava sıcaklığı #box[#text(weight: 600)[−]#h(0.25pt)#kesir[3][10]] °C ölçülüyor. Seyir terası, alt istasyondan kaç metre daha yüksektedir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • İki sıcaklık arasındaki farkı #box[#kesir[24][5]] °C bulur. (*3 p*) \
    • Farkı #box[#kesir[3][5]] ile bölerek 8 sonucuna ulaşır. (*2 p*) \
    • Yükseklik farkını 800 m olarak yazar. (*2 p*)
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
      + a) 1500 m yükseklikte 1500 ÷ 100 = 15 tane 100 m vardır.
  + Sıcaklıktaki toplam azalma 15 · #box[#kesir[3][5]] = 9 °C’dir.
  + Üst istasyonun sıcaklığı #box[#tam_kesir[4][1][2]] − 9 = #box[#text(weight: 600)[−]#h(0.25pt)#tam_kesir[4][1][2]] °C olur.
  + b) Seyir terasına kadar sıcaklıktaki azalma #box[#tam_kesir[4][1][2]] − (#box[#text(weight: 600)[−]#h(0.25pt)#kesir[3][10]]) = #box[#kesir[45][10]] + #box[#kesir[3][10]] = #box[#kesir[48][10]] = #box[#kesir[24][5]] °C’dir.
  + #box[#kesir[24][5]] ÷ #box[#kesir[3][5]] = 8 olduğundan 8 tane 100 m yükselmiştir.
  + Seyir terası alt istasyondan 8 · 100 = 800 m daha yüksektedir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[#text(weight: 600)[−]#h(0.25pt)#tam_kesir[4][1][2]] °C; b) 800 m]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.1.4)*], [*Puan*]),
    [a) 1500 m içinde 15 tane 100 m olduğunu bulur.], [*2 p*], [a) Toplam azalmayı 9 °C olarak hesaplar.], [*3 p*], [a) Üst istasyonun sıcaklığını #box[#text(weight: 600)[−]#h(0.25pt)#tam_kesir[4][1][2]] °C bulur.], [*2 p*], [b) İki sıcaklık arasındaki farkı #box[#kesir[24][5]] °C bulur.], [*3 p*], [b) Farkı #box[#kesir[3][5]] ile bölerek 8 sonucuna ulaşır.], [*2 p*], [b) Yükseklik farkını 800 m olarak yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[2]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Arıcının Bal Kavanozları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.1.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir arıcı, kovanlarından 36 kg bal elde ediyor. Balın #box[#kesir[2][9]] kadarını ailesi için ayırıyor. Kalan balın tamamını, her birine #box[#kesir[7][8]] kg bal koyarak eş kavanozlara dolduruyor.
  
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Arıcı kaç kavanoz bal doldurmuştur? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Aile için ayrılan balı 8 kg bulur. (*2 p*) \
    • Kalan balı 28 kg bulur. (*2 p*) \
    • 28 ÷ #box[#kesir[7][8]] işlemini yaparak 32 kavanoz sonucuna ulaşır. (*3 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Arıcı, doldurduğu kavanozların #box[#kesir[3][4]] kadarını tanesi 212,50 TL’den, geri kalanını tanesi 187,50 TL’den satıyor. Arıcının bu satıştan elde ettiği toplam para kaç TL’dir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Kavanoz sayılarını 24 ve 8 olarak bulur. (*2 p*) \
    • İki satış tutarını 5100 TL ve 1500 TL olarak hesaplar. (*3 p*) \
    • Toplam parayı 6600 TL bulur. (*2 p*)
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
      + a) Aile için ayrılan bal 36 · #box[#kesir[2][9]] = 8 kg’dır.
  + Kalan bal 36 − 8 = 28 kg’dır.
  + Kavanoz sayısı 28 ÷ #box[#kesir[7][8]] = 28 · #box[#kesir[8][7]] = 32’dir.
  + b) 212,50 TL’den satılan kavanoz sayısı 32 · #box[#kesir[3][4]] = 24, geri kalan kavanoz sayısı 32 − 24 = 8’dir.
  + 24 · 212,50 = 5100 TL ve 8 · 187,50 = 1500 TL’dir.
  + Toplam para 5100 + 1500 = 6600 TL’dir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 32 kavanoz; b) 6600 TL]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.1.4)*], [*Puan*]),
    [a) Aile için ayrılan balı 8 kg bulur.], [*2 p*], [a) Kalan balı 28 kg bulur.], [*2 p*], [a) 28 ÷ #box[#kesir[7][8]] işlemini yaparak 32 kavanoz sonucuna ulaşır.], [*3 p*], [b) Kavanoz sayılarını 24 ve 8 olarak bulur.], [*2 p*], [b) İki satış tutarını 5100 TL ve 1500 TL olarak hesaplar.], [*3 p*], [b) Toplam parayı 6600 TL bulur.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[3]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Şeffaf Kutu ve Birim Küpler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.4.3]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Görselde dikdörtgenler prizması biçiminde şeffaf bir kutu ve içine yerleştirilmiş eş birim küpler verilmiştir. Küpler, kutunun tabanında arka ve sol kenar boyunca bir duvardan diğerine kadar aralıksız dizilmiştir. Sağ arka köşede ise küpler tabandan kutunun üst yüzüne kadar üst üste konmuştur.
  #v(3pt)
  #align(center)[#image("../assets/g7_s3_birim_kup_3d.png", width: 34%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Kutu tamamen dolduğunda, görseldeki küpler de dâhil, içinde toplam kaç birim küp bulunur? Bir katmandaki küp sayısından yararlanarak bulunuz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Ayrıtlar boyunca 6, 4 ve 5 küp olduğunu görselden okur. (*3 p*) \
    • Bir katmandaki küp sayısını 24 bulur. (*2 p*) \
    • Toplam küp sayısını 120 bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Kutu boşaltılıyor ve 4 birim küpün 2 × 2 × 1 biçiminde birleştirilmesiyle oluşan eş bloklarla boşluk kalmadan dolduruluyor. Kaç blok kullanılır? Blok sayısının birim küp sayısından neden farklı olduğunu açıklayınız. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Blok sayısını 30 bulur. (*4 p*) \
    • Kutunun hacmi aynı kalırken parça hacmi büyüdüğü için parça sayısının azaldığını açıklar. (*3 p*)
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
      + a) Görselde arka kenar boyunca 6, sol kenar boyunca 4, yükseklik boyunca 5 küp sayılır.
  + Bir katmanda 6 · 4 = 24 birim küp vardır.
  + 5 katman olduğundan toplam 24 · 5 = 120 birim küp gerekir.
  + b) Bir bloğun hacmi 4 birim küptür; 120 ÷ 4 = 30 blok kullanılır.
  + Bloklar tabana 3 · 2 = 6 tane yerleşir ve 5 katman oluşur; 6 · 5 = 30 olduğundan kutu boşluksuz dolar.
  + Kutunun hacmi değişmez. Kullanılan parçanın hacmi 4 katına çıktığı için gereken parça sayısı dörtte birine iner.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 120 birim küp; b) 30 blok. Bir blok 4 birim küp hacminde olduğundan blok sayısı, birim küp sayısının dörtte biridir.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.3)*], [*Puan*]),
    [a) Ayrıtlar boyunca 6, 4 ve 5 küp olduğunu görselden okur.], [*3 p*], [a) Bir katmandaki küp sayısını 24 bulur.], [*2 p*], [a) Toplam küp sayısını 120 bulur.], [*2 p*], [b) Blok sayısını 30 bulur.], [*4 p*], [b) Kutunun hacmi aynı kalırken parça hacmi büyüdüğü için parça sayısının azaldığını açıklar.], [*3 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[4]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Mum Atölyesi] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.4.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir mum atölyesinde dikdörtgenler prizması biçiminde iki farklı mum üretiliyor. A mumunun taban ayrıtları 8 cm ve 6 cm, yüksekliği 15 cm’dir. B mumunun taban ayrıtları 10 cm ve 9 cm’dir. İki mumun hacimleri birbirine eşittir. (Çizim ölçekli değildir.)
  #v(3pt)
  #align(center)[#image("../assets/g7_s4_mumlar_3d.png", width: 38%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) B mumunun yüksekliği kaç cm’dir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • A mumunun hacmini 720 cm#super[3] bulur. (*3 p*) \
    • B mumunun taban alanını 90 cm#super[2] bulur. (*2 p*) \
    • B mumunun yüksekliğini 8 cm bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Atölye, A mumunun yüksekliğini değiştirmeden iki taban ayrıtını da 2 katına çıkararak yeni bir mum tasarlıyor. Yeni mumun hacmi, A mumunun hacminin kaç katıdır? Hacim bağıntısını kullanarak gösteriniz. #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Yeni taban ayrıtlarını 16 cm ve 12 cm olarak belirler. (*2 p*) \
    • Yeni hacmi 2880 cm#super[3] bulur veya hacim bağıntısında 2 · 2 çarpanını gösterir. (*3 p*) \
    • Yeni hacmin 4 kat olduğunu yazar. (*2 p*)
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
      + a) A mumunun hacmi 8 · 6 · 15 = 720 cm#super[3]’tür.
  + B mumunun taban alanı 10 · 9 = 90 cm#super[2]’dir.
  + Hacimler eşit olduğundan B mumunun yüksekliği 720 ÷ 90 = 8 cm’dir.
  + b) Yeni mumun taban ayrıtları 16 cm ve 12 cm, yüksekliği 15 cm’dir.
  + Yeni mumun hacmi 16 · 12 · 15 = 2880 cm#super[3]’tür.
  + 2880 ÷ 720 = 4 olduğundan yeni hacim, A mumunun hacminin 4 katıdır. Bağıntıyla: (2 · 8) · (2 · 6) · 15 = 4 · (8 · 6 · 15).
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 8 cm; b) 4 katı]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.4)*], [*Puan*]),
    [a) A mumunun hacmini 720 cm#super[3] bulur.], [*3 p*], [a) B mumunun taban alanını 90 cm#super[2] bulur.], [*2 p*], [a) B mumunun yüksekliğini 8 cm bulur.], [*2 p*], [b) Yeni taban ayrıtlarını 16 cm ve 12 cm olarak belirler.], [*2 p*], [b) Yeni hacmi 2880 cm#super[3] bulur veya hacim bağıntısında 2 · 2 çarpanını gösterir.], [*3 p*], [b) Yeni hacmin 4 kat olduğunu yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[5]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Yağmur Suyu Deposu] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.4.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir okulun bahçesindeki depoda 1,2 m#super[3] yağmur suyu birikmiştir. Öğrenciler bu suyla, her biri 16 L su alan 45 sulama bidonunu tamamen dolduruyor. Depoda kalan suyu ise fideleri sulamak için kullanacaklardır. (Görsel temsilîdir.)
  #v(3pt)
  #align(center)[#image("../assets/g7_s5_yagmur_depo_3d.png", width: 38%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Bidonlar doldurulduktan sonra depoda kaç dm#super[3] su kalır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 1,2 m#super[3] suyu 1200 dm#super[3] veya 1200 L olarak yazar. (*3 p*) \
    • Bidonlara doldurulan suyu 720 L bulur. (*2 p*) \
    • Kalan suyu 480 dm#super[3] bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Depoda kalan suyun tamamı, 750 mL su alan ölçülü bir şişeyle fidelere veriliyor. Her fideye bir dolu şişe su verildiğine göre kaç fide sulanır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 480 dm#super[3] suyu 480 000 mL’ye (veya 750 mL’yi 0,75 L’ye) dönüştürür. (*4 p*) \
    • Fide sayısını 640 bulur (480 ÷ 0,75 = 640 yolu da tam puan alır). (*3 p*)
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
      + a) 1 m#super[3] = 1000 dm#super[3] ve 1 dm#super[3] = 1 L olduğundan 1,2 m#super[3] = 1200 dm#super[3] = 1200 L’dir.
  + Bidonlara doldurulan su 45 · 16 = 720 L = 720 dm#super[3]’tür.
  + Depoda kalan su 1200 − 720 = 480 dm#super[3]’tür.
  + b) 480 dm#super[3] = 480 L = 480 000 mL’dir.
  + Sulanan fide sayısı 480 000 ÷ 750 = 640’tır.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 480 dm#super[3]; b) 640 fide]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.5)*], [*Puan*]),
    [a) 1,2 m#super[3] suyu 1200 dm#super[3] veya 1200 L olarak yazar.], [*3 p*], [a) Bidonlara doldurulan suyu 720 L bulur.], [*2 p*], [a) Kalan suyu 480 dm#super[3] bulur.], [*2 p*], [b) 480 dm#super[3] suyu 480 000 mL’ye (veya 750 mL’yi 0,75 L’ye) dönüştürür.], [*4 p*], [b) Fide sayısını 640 bulur (480 ÷ 0,75 = 640 yolu da tam puan alır).], [*3 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[6]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Üstü Açık Cam Teraryum] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.4.6]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir öğrenci, bitkileri için dikdörtgenler prizması biçiminde üstü açık bir cam teraryum yapıyor. Teraryumun taban ayrıtları 60 cm ve 30 cm, yüksekliği 40 cm’dir. Camın kalınlığı önemsenmeyecektir.
  #v(3pt)
  #align(center)[#image("../assets/g7_s6_teraryum_3d.png", width: 40%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Teraryumun yapımında kullanılan camın alanı toplam kaç cm#super[2]’dir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(7 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Üst yüzü katmadan taban alanını 1800 cm#super[2] bulur. (*2 p*) \
    • Yan yüzlerin alanlarını 4800 cm#super[2] ve 2400 cm#super[2] bulur. (*3 p*) \
    • Toplam cam alanını 9000 cm#super[2] bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Boş teraryuma 27 L toprak dökülüp toprağın üst yüzeyi düz hâle getiriliyor. Toprağın üst yüzeyi, teraryumun üst kenarından kaç cm aşağıda kalır? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(8 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • 27 L’yi 27 000 cm#super[3]’e dönüştürür. (*2 p*) \
    • Toprağın yüksekliğini 15 cm bulur. (*4 p*) \
    • Üst kenara olan uzaklığı 25 cm bulur. (*2 p*)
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
      + a) Taban camının alanı 60 · 30 = 1800 cm#super[2]’dir.
  + Ön ve arka yüzlerin alanı 2 · 60 · 40 = 4800 cm#super[2]’dir.
  + Sağ ve sol yüzlerin alanı 2 · 30 · 40 = 2400 cm#super[2]’dir.
  + Üst yüz açık olduğundan toplam cam alanı 1800 + 4800 + 2400 = 9000 cm#super[2]’dir.
  + b) 27 L = 27 dm#super[3] = 27 000 cm#super[3]’tür.
  + Toprağın yüksekliği 27 000 ÷ 1800 = 15 cm’dir.
  + Toprağın üst yüzeyi, üst kenardan 40 − 15 = 25 cm aşağıdadır.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 9000 cm#super[2]; b) 25 cm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.6)*], [*Puan*]),
    [a) Üst yüzü katmadan taban alanını 1800 cm#super[2] bulur.], [*2 p*], [a) Yan yüzlerin alanlarını 4800 cm#super[2] ve 2400 cm#super[2] bulur.], [*3 p*], [a) Toplam cam alanını 9000 cm#super[2] bulur.], [*2 p*], [b) 27 L’yi 27 000 cm#super[3]’e dönüştürür.], [*2 p*], [b) Toprağın yüksekliğini 15 cm bulur.], [*4 p*], [b) Üst kenara olan uzaklığı 25 cm bulur.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[7]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Sergi Kaidesi] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.4.6]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3pt)
  Bir sanat salonunda heykel sergilemek için içi dolu beton bir kaide yapılıyor. Kaide, üst üste konmuş iki dikdörtgenler prizmasından oluşuyor. Alttaki prizmanın taban ayrıtları 10 dm ve 6 dm, yüksekliği 3 dm’dir. Üstteki prizmanın taban ayrıtları 5 dm ve 4 dm, yüksekliği 6 dm’dir. Üstteki prizmanın tabanının tamamı, alttaki prizmanın üst yüzüne oturmaktadır.
  #v(3pt)
  #align(center)[#image("../assets/g7_s7_kaide_3d.png", width: 40%)]
  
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
    #text(weight: 800, fill: tema_koyu)[a)] #h(0.8mm) Kaidenin hacmi kaç dm#super[3]’tür? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(6 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Alttaki prizmanın hacmini 180 dm#super[3] bulur. (*2 p*) \
    • Üstteki prizmanın hacmini 120 dm#super[3] bulur. (*2 p*) \
    • Kaidenin hacmini 300 dm#super[3] bulur. (*2 p*)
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
    #text(weight: 800, fill: tema_koyu)[b)] #h(0.8mm) Kaide zemine yerleştirildikten sonra dışarıdan görünen bütün yüzeyleri boyanıyor. Zemine değen yüz ile iki prizmanın birbirine değen bölümleri boyanmıyor. Boyanan yüzeyin alanı kaç dm#super[2]’dir? #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[(9 p)]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    • Alttaki prizmanın yan yüzlerinin alanını 96 dm#super[2] bulur. (*2 p*) \
    • Üstteki prizmanın yan yüzlerinin alanını 108 dm#super[2] bulur. (*2 p*) \
    • Değme bölgesini çıkararak üstten görünen alanları 40 dm#super[2] ve 20 dm#super[2] (toplam 60 dm#super[2]; doğrudan üst yüz korunumuyla 10 × 6 = 60 dm#super[2] da tam puan alır) bulur. (*3 p*) \
    • Boyanan toplam alanı 264 dm#super[2] bulur. (*2 p*)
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
      + a) Alttaki prizmanın hacmi 10 · 6 · 3 = 180 dm#super[3]’tür.
  + Üstteki prizmanın hacmi 5 · 4 · 6 = 120 dm#super[3]’tür.
  + Kaidenin hacmi 180 + 120 = 300 dm#super[3]’tür.
  + b) Alttaki prizmanın yan yüzlerinin alanı 2 · (10 · 3 + 6 · 3) = 96 dm#super[2]’dir.
  + Üstteki prizmanın yan yüzlerinin alanı 2 · (5 · 6 + 4 · 6) = 108 dm#super[2]’dir.
  + Alttaki prizmanın üst yüzünde boyanan bölüm 10 · 6 − 5 · 4 = 40 dm#super[2]’dir.
  + Üstteki prizmanın üst yüzünün alanı 5 · 4 = 20 dm#super[2]’dir.
  + Boyanan yüzeyin alanı 96 + 108 + 40 + 20 = 264 dm#super[2]’dir.
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 300 dm#super[3]; b) 264 dm#super[2]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.6)*], [*Puan*]),
    [a) Alttaki prizmanın hacmini 180 dm#super[3] bulur.], [*2 p*], [a) Üstteki prizmanın hacmini 120 dm#super[3] bulur.], [*2 p*], [a) Kaidenin hacmini 300 dm#super[3] bulur.], [*2 p*], [b) Alttaki prizmanın yan yüzlerinin alanını 96 dm#super[2] bulur.], [*2 p*], [b) Üstteki prizmanın yan yüzlerinin alanını 108 dm#super[2] bulur.], [*2 p*], [b) Değme bölgesini çıkararak üstten görünen alanları 40 dm#super[2] ve 20 dm#super[2] (toplam 60 dm#super[2]; doğrudan üst yüz korunumuyla 10 × 6 = 60 dm#super[2] da tam puan alır) bulur.], [*3 p*], [b) Boyanan toplam alanı 264 dm#super[2] bulur.], [*2 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: font_baslik, size: 10pt, weight: 800, fill: tema_koyu)[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 5)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { kutu_baslik } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [MAT.7.1.4], [Rasyonel Sayılarla Problemler], [*14*], [2], [MAT.7.1.4], [Rasyonel Sayılarla Problemler], [*14*], [3], [MAT.7.4.3], [Dikdörtgenler Prizmasının Hacmi], [*14*], [4], [MAT.7.4.4], [Dikdörtgenler Prizmasının Hacim Bağıntısı], [*14*], [5], [MAT.7.4.5], [Hacim Ölçme Birimleri], [*14*], [6], [MAT.7.4.6], [Yüzey Alanı ve Hacim Problemleri], [*15*], [7], [MAT.7.4.6], [Yüzey Alanı ve Hacim Problemleri], [*15*],
    [], [], [*Toplam*], [*100*]
  )
]
