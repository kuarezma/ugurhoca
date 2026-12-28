#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#C2410C")
#let tema_koyu = rgb("#9A3412")
#let tema_acik = rgb("#FFF7ED")
#let tema_kenar = rgb("#FDBA74")
#let kutu_baslik = rgb("#FFEDD5")
#let kutu_kenar = rgb("#FED7AA")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

// Kareli defter arka plan deseni (5 mm aralık — fotokopide temiz, elle yazmaya ideal!)
#let kareli_alan(yukseklik: 48mm, cevap_etiket: true, genislik_cevap: 28mm) = box(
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
  #if cevap_etiket [
    #place(bottom + right, dx: -2mm, dy: -1.8mm)[
      #box(
        width: genislik_cevap,
        height: 6.2mm,
        fill: white,
        stroke: 0.85pt + tema,
        radius: 3pt,
        inset: (x: 2mm, y: 0pt),
      )[
        #align(left + horizon)[#text(font: font_metin, size: 6.9pt, weight: 800, fill: tema_koyu)[Cevap:]]
      ]
    ]
  ]
]

#set page(
  paper: "a4",
  margin: (top: 8.5mm, bottom: 11mm, left: 10mm, right: 10mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(1.1mm)
    #grid(
      columns: (0.8fr, 2.2fr, 0.7fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.4pt, fill: rgb("#475569"))[ugurhoca.com]],
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[6\. Sınıf Matematik • 1. Dönem 2. Yazılı • Yazılıya Hazırlık Sınavı • MEB Senaryo 1]],
      [#text(font: font_metin, weight: 700, size: 7.4pt, fill: rgb("#334155"))[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: 8.65pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.46em, spacing: 0.48em)

// Yatay çizgili sıfır-kayma kesir makroları (rows: auto iç içe tablo miras kilidi!)
#let kesir(pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(baseline: 30%, inset: (x: 1.1pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.8pt, y: 1.25pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 { (bottom: 0.78pt + renk) } else { none },
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#pay],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#payda]
  )
]

#let tam_kesir(tam, pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(inset: (x: 1.1pt))[
  #text(font: font_metin, weight: 700, fill: renk)[#tam]#h(1.1pt)#kesir(pay, payda, renk: renk, boyut: boyut)
]

#let devirli(rakam) = box(inset: (x: 0.4pt))[
  #overline(offset: -0.6pt, stroke: 0.7pt + rgb("#0F172A"))[#rakam]
]

// === ŞABLON 19 ANA ÜST BAŞLIK KARTI ===
#rect(
  width: 100%,
  stroke: 1.35pt + tema,
  radius: 6pt,
  fill: white,
  inset: 0pt,
)[
  #grid(
    columns: (28mm, 1fr, 40mm),
    align: (center + horizon, left + horizon, right + horizon),
    [
      #rect(width: 100%, height: 18mm, fill: tema, radius: (top-left: 4.8pt, bottom-left: 0pt), inset: 0pt)[
        #align(center + horizon)[
          #text(font: font_baslik, size: 22pt, weight: 800, fill: white)[6]#text(font: font_baslik, size: 10pt, weight: 800, fill: white)[\.Sınıf]
        ]
      ]
    ],
    [
      #block(inset: (left: 4.5mm, right: 2mm))[
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı] \
        #v(0.8mm)
        #text(font: font_metin, size: 7.9pt, weight: 700, fill: rgb("#475569"))[1. Dönem 2. Yazılı • MEB Senaryo 1 • 7 soru • 100 puan • 40 dakika]
      ]
    ],
    [
      #block(inset: (right: 3.5mm))[
        #grid(columns: (auto, auto), gutter: 1.6mm, align: horizon,
          [#image("../assets/ugurhoca-amblem.svg", width: 17pt)],
          [#text(font: font_baslik, size: 9.2pt, weight: 800, fill: rgb("#3730A3"))[ugurhoca.com]]
        )
        #v(0.7mm)
        #text(font: font_metin, size: 6.7pt, weight: 700, fill: rgb("#64748B"))[2026–2027 • Uğur YAŞAYAN]
      ]
    ]
  )
  
  #line(length: 100%, stroke: 0.75pt + tema_kenar)
  #block(width: 100%, inset: (x: 4mm, y: 2.4mm))[
    #grid(
      columns: (1.75fr, 0.9fr, 0.7fr, 0.85fr),
      gutter: 3mm,
      align: horizon,
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Adı Soyadı:] #text(size: 8pt, fill: rgb("#94A3B8"))[………………………………]],
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Sınıf/Şube:] #text(size: 8pt, fill: rgb("#94A3B8"))[……………]],
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[No:] #text(size: 8pt, fill: rgb("#94A3B8"))[……………]],
      [#align(right)[#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Puanım:] #text(size: 8pt, fill: rgb("#94A3B8"))[………] #text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[\/ 100]]]
    )
  ]
]
#v(2.6mm)

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[1]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Tohum Terazisi ve Ondalıklar] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.5]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#16A34A")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#16A34A"))[Kolay])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[10 puan]])]
)
  #v(2mm)
  Bir botanik laboratuvarında hassas terazide tartılan tohum örneğinin kütlesi 5,308 gramdır. Laboratuvar görevlisi bu değeri deftere yanlışlıkla 5,38 gram olarak yazmıştır.
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.7mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[5,308 sayısını kesirlerden yararlanarak basamak değerlerine göre çözümleyiniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 38mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.7mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[5,308 sayısındaki 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(2 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 38mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.7mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Deftere yazılan sayıda 8 rakamının basamak değeri nasıl değişmiştir? Bu hata, kütlenin gerçek değerinden büyük mü küçük mü yazılmasına neden olmuştur? Açıklayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 38mm, genislik_cevap: 26mm)
]]
)
]

#v(1fr)
#line(length: 100%, stroke: 0.5pt + rgb("#E2E8F0"))
#v(1fr)

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[2]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Fındık Ezmesi Paylaştırma] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.6]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 34%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Bir atölyede üretilen fındık ezmesi farklı denemelerde özdeş kaplara eşit olarak ve hiç artmayacak biçimde paylaştırılıyor. İlk denemenin sonucu aşağıdaki tabloda verilmiştir.],
  [#align(center)[#image("../assets/g6_s2_findik_kaplari_3d.png", width: 92%)]]
)
#v(0.8mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.2pt, fill: rgb("#9A3412"))[Fındık Ezmesi Paylaştırma ve Ondalık Gösterim Tablosu]
  #v(1mm)
  #table(
    columns: (auto, auto, auto, auto, auto, auto),
    rows: (auto, 26pt, 26pt, 26pt, 26pt),
    align: center + horizon,
    inset: (x: 8pt, y: 4.8pt),
    stroke: 0.65pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Ezme (kg)]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Kap sayısı]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Bölme]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Kesir]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Ondalık]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Gösterim türü]],
    [#text(size: 8.1pt)[3]], [#text(size: 8.1pt)[8]], [#text(size: 8.1pt)[3 ÷ 8]], [#text(size: 8.1pt)[#kesir([3], [8], renk: rgb("#0F172A"))]], [#text(size: 8.1pt)[0,375]], [#text(size: 8.1pt)[Sonlu]], [#text(size: 8.1pt)[5]], [#text(size: 8.1pt)[4]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[2]], [#text(size: 8.1pt)[3]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[7]], [#text(size: 8.1pt)[6]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[#h(20pt)]]
  )
]
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 28.0mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Tablodaki boş yerleri doldurunuz (kesirleri sadeleştirmeyiniz; devirli gösterimlerde devreden rakamın üzerine çizgi koyunuz).] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 32mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 28.0mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Tablodaki örüntüden yararlanarak a ÷ b işlemini kesir olarak ifade eden genel kuralı yazınız (b sayısı hangi değeri alamaz?). Ayrıca bölme işleminde ondalık gösterimin ne zaman sonlu, ne zaman devirli olduğunu gözlemlerinize dayanarak açıklayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 32mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 28.0mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[17 kg fındık ezmesi 5 özdeş kaba eşit paylaştırılırsa bir kaba düşen miktarı bileşik kesir, tam sayılı kesir ve ondalık gösterim olarak yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 32mm, genislik_cevap: 26mm)
]]
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[3]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Yüzme Kulübü Alışverişi] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  Bir yüzme kulübü, malzeme alımı için 1 500 TL bütçe ayırmıştır. Etiket fiyatı 80 TL olan bonelere %15 indirim yapılmıştır. Fiyatı 122,50 TL olan yüzücü gözlüklerine ise fiyatının #kesir([1], [10], renk: rgb("#0F172A")) kadarı zam gelmiştir. Kulüp önce 12 bone almış, kalan parayla da alabileceği en fazla sayıda gözlük almıştır.
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Bir bonenin indirimli fiyatını ve bir gözlüğün zamlı fiyatını bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 62mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[12 bone alındıktan sonra kulübün kaç TL parası kalmıştır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 62mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Kulüp kalan parayla en fazla kaç gözlük alabilir? Alışveriş sonunda kaç TL artar?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 62mm, genislik_cevap: 26mm)
]]
)
]

#v(1fr)
#line(length: 100%, stroke: 0.5pt + rgb("#E2E8F0"))
#v(1fr)

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[4]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Zeytinyağı İşliği] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 35%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Bir zeytinyağı işliğinde bir günde 150 L zeytinyağı üretilmiştir. Üretilen yağın %30 kadarı bir lokantaya satılmıştır. Kalan yağın #kesir([2], [7], renk: rgb("#0F172A")) kadarı dinlendirme tankına aktarılmıştır. Geriye kalan yağın tamamı, her biri 1,25 L yağ alan şişelere tam dolu olarak konulmuştur.],
  [#align(center)[#image("../assets/g6_s4_zeytinyagi_3d.png", width: 94%)]]
)
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Lokantaya satıştan sonra işlikte kaç litre zeytinyağı kalmıştır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 52mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Dinlendirme tankına kaç litre zeytinyağı aktarılmıştır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 52mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 12.2mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Şişeleme işlemi için kaç şişe kullanılmıştır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 52mm, genislik_cevap: 26mm)
]]
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[5]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Deniz Feneri Bakımı] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.8]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 35%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Kıyıdaki eski bir deniz fenerinin bakımını yapan ekip; fenerin birkaç kilometre ötedeki limana uzaklığını, fener kulesinin yüksekliğini ve fener camının hassas kalınlığını ölçecektir. Ekibin elinde ayrıca bağlama işlerinde kullanılacak 12 m 6 dm uzunluğunda bir halat vardır.],
  [#align(center)[#image("../assets/g6_s5_deniz_feneri_3d.png", width: 94%)]]
)
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 18.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Ekibin yapacağı üç ölçümün her biri için km, m, dm, cm ve mm birimlerinden en uygun olanı seçiniz ve seçiminizin gerekçesini yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 40mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 18.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Aşağıdaki dönüşümleri yapınız:  2,45 km = ……………………… m   •   186 cm = ……………………… m   •   7 mm = ……………………… cm] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(3 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 40mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 18.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Halatın tamamı 84 cm uzunluğunda eş parçalara ayrılırsa kaç parça elde edilir?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 40mm, genislik_cevap: 26mm)
]]
)
]

#v(1fr)
#line(length: 100%, stroke: 0.5pt + rgb("#E2E8F0"))
#v(1fr)

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[6]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Gökyüzü Şenliği Verileri] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#16A34A")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#16A34A"))[Kolay])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  Bir gözlemevindeki gökyüzü şenliğine katılan öğrencilere iki soru sorulmuştur: \
#h(2.5mm)• 1. soru: Bu gece kaç meteor gördünüz? \
#h(2.5mm)• 2. soru: Teleskopla en çok hangi gezegeni gözlemlemek istersiniz? \
Öğrencilerin 1. soruya verdiği yanıtlar sırasıyla şöyledir: \
2, 4, 3, 5, 3, 2, 4, 3, 6, 3, 4, 5, 2, 3, 4, 3, 5, 4, 3, 6
#v(0.8mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.2pt, fill: rgb("#9A3412"))[Görülen Meteor Sayısına Göre Öğrenci Sayıları]
  #v(1mm)
  #table(
    columns: (135pt, 135pt),
    rows: (auto, 19pt, 19pt, 19pt, 19pt, 19pt, 19pt),
    align: center + horizon,
    inset: (x: 7pt, y: 4.8pt),
    stroke: 0.65pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Görülen meteor sayısı]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#9A3412"))[Öğrenci sayısı (sıklık)]],
    [#text(size: 8.1pt)[2]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[3]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[4]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[5]], [#text(size: 8.1pt)[#h(20pt)]], [#text(size: 8.1pt)[6]], [#text(size: 8.1pt)[#h(20pt)]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt)[Toplam]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt)[#h(20pt)]]
  )
]
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 15.4mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Her iki sorudan elde edilecek verinin türünü (kategorik veya nicel kesikli) gerekçesiyle yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 36mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 15.4mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[1\. soruya verilen yanıtlara göre yukarıdaki sıklık tablosunu tamamlayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 36mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 15.4mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[En çok tekrar eden meteor sayısı kaçtır? 4 veya daha fazla meteor gören öğrenciler, tüm öğrencilerin yüzde kaçıdır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 36mm, genislik_cevap: 26mm)
]]
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[7]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Doğa Parkı Anket Grafiği] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#DC2626"))[Zor])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 58%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Bir doğa ve bilim parkını gezen ziyaretçilere en beğendikleri bölüm sorulmuş ve her ziyaretçi yalnızca bir bölüm seçmiştir. Sonuçlar yandaki sütun grafiğinde gösterilmiştir.],
  [#align(center)[#image("../assets/g6_s7_sutun_grafigi.svg", width: 100%)]]
)
  #v(2.2mm)
  #grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 34.3mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Ankete toplam kaç ziyaretçi katılmıştır? En çok ve en az seçilen bölümleri seçen ziyaretçi sayıları arasındaki fark kaçtır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 76mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 34.3mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Orkide bölümünü seçenlerin sayısının tüm ziyaretçilere oranını kesir ve yüzde olarak ifade ediniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 76mm, genislik_cevap: 26mm)
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 34.3mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.1pt, fill: tema_koyu)[c)] #h(1mm) #text(size: 7.15pt, weight: 700, fill: rgb("#1E293B"))[Yönetim yalnızca iki bölümde rehberli tur düzenleyecek ve bu bölümleri seçen ziyaretçi sayısının en fazla olmasını istemektedir. Hangi iki bölüm seçilmelidir? Bu sayı tüm katılımcıların yarısından fazla mıdır? Ayrıca en az seçilen bölüm için grafik verisine dayalı bir öneri yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 76mm, genislik_cevap: 26mm)
]]
)
]

#v(1fr)
#line(length: 100%, stroke: 0.5pt + rgb("#E2E8F0"))
#v(1fr)

#v(6mm)
#rect(width: 100%, stroke: 0.9pt + tema_kenar, radius: 5pt, fill: tema_acik, inset: (x: 5mm, y: 4mm))[
  #text(font: font_baslik, size: 9.8pt, weight: 800, fill: tema_koyu)[Sınav Sonu Kontrol Listem]
  #v(1.6mm)
  #grid(columns: (1fr, 1fr), gutter: 3mm,
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Tüm işlem adımlarımı kareli alanlara yazdım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Her şıkkın sonucunu “Cevap:” kutusuna aktardım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Birim yazmayı (TL, L, kg, cm, m, %) unutmadım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Sonuçlarımın mantıklı olduğunu kontrol ettim.]]
  )
  #v(2.5mm)
  #text(size: 7.7pt, weight: 700, fill: tema_koyu)[En çok zorlandığım soru no: ………   •   Kendime notum / değerlendirmem: ……………………………………………………………]
]
#v(1fr)
#align(center)[#text(size: 7.8pt, weight: 700, fill: rgb("#64748B"))[Başarılar dilerim! • Uğur YAŞAYAN]]
