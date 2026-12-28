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

// Kareli defter arka plan deseni (5 mm aralık — öğretmen nüshasında çözümler doğrudan buraya yazılır!)
#let kareli_alan(yukseklik: 48mm, cevap_etiket: true, genislik_cevap: 38mm, cozum_icerik: none, cevap_deger: none) = box(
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
  #if cozum_icerik != none [
    #place(top + left, dx: 2.6mm, dy: 2.4mm)[
      #box(
        width: 100% - 5.2mm,
        fill: rgb(255, 255, 255, 228),
        radius: 2.5pt,
        inset: (x: 1.8mm, y: 1.3mm),
      )[
        #text(font: font_metin, size: 7.75pt, weight: 700, fill: rgb("#14532D"))[#cozum_icerik]
      ]
    ]
  ]
  #if cevap_etiket [
    #place(bottom + right, dx: -2mm, dy: -1.8mm)[
      #box(
        width: if cevap_deger != none { auto } else { genislik_cevap },
        height: 6.4mm,
        fill: if cevap_deger != none { yesil_acik } else { white },
        stroke: 0.9pt + (if cevap_deger != none { yesil } else { tema }),
        radius: 3pt,
        inset: (x: 2.3mm, y: 0pt),
      )[
        #align(left + horizon)[
          #if cevap_deger != none [
            #text(font: font_metin, size: 6.9pt, weight: 800, fill: yesil)[Cevap:] #h(1.2mm) #text(font: font_metin, size: 7.2pt, weight: 800, fill: rgb("#14532D"))[#cevap_deger]
          ] else [
            #text(font: font_metin, size: 6.9pt, weight: 800, fill: tema_koyu)[Cevap:]
          ]
        ]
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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[6\. Sınıf Matematik • 1. Dönem 2. Yazılı • Çözümlü Öğrenci Kitapçığı • MEB Senaryo 1]],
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

#let devirli(rakam, renk: rgb("#0F172A")) = box(inset: (x: 0.2pt))[
  #stack(dir: ttb, spacing: 0.9pt,
    line(length: 4.6pt, stroke: 0.85pt + renk),
    text(fill: renk)[#rakam]
  )
]

// === ŞABLON 19 ANA ÜST BAŞLIK KARTI ===
#rect(
  width: 100%,
  stroke: 1.35pt + yesil,
  radius: 6pt,
  fill: white,
  inset: 0pt,
)[
  #grid(
    columns: (28mm, 1fr, 40mm),
    align: (center + horizon, left + horizon, right + horizon),
    [
      #rect(width: 100%, height: 18mm, fill: yesil, radius: (top-left: 4.8pt, bottom-left: 4.8pt), inset: 0pt)[
        #align(center + horizon)[
          #text(font: font_baslik, size: 22pt, weight: 800, fill: white)[6]#text(font: font_baslik, size: 10pt, weight: 800, fill: white)[\.Sınıf]
        ]
      ]
    ],
    [
      #block(inset: (left: 4.5mm, right: 2mm))[
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Çözümlü Öğrenci Kitapçığı] \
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
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[5,308 sayısını kesirlerden yararlanarak çözümleyiniz; ayrıca 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[5 + (3 × #kesir([1], [10], renk: rgb("#14532D"))) + (0 × #kesir([1], [100], renk: rgb("#14532D"))) + (8 × #kesir([1], [1000], renk: rgb("#14532D")))] \
#box(inset: (bottom: 2.2pt))[3 rakamı → #kesir([3], [10], renk: rgb("#14532D"))   •   8 rakamı → #kesir([8], [1000], renk: rgb("#14532D"))]], cevap_deger: [#kesir([3], [10], renk: rgb("#14532D")) ve #kesir([8], [1000], renk: rgb("#14532D"))])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Deftere yazılan 5,38 sayısında 8 rakamının basamak değeri nasıl değişmiştir? Kütle gerçek değerinden büyük mü küçük mü yazılmıştır? Açıklayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[5,38’de 8 rakamı yüzde birler basamağındadır (#kesir([8], [100], renk: rgb("#14532D"))).] \
#box(inset: (bottom: 2.2pt))[5,380 \> 5,308 → gerçek değerinden büyük yazılmıştır.]], cevap_deger: [Büyük yazılmış])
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
    [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[3]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[8]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[3 ÷ 8]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[#kesir([3], [8], renk: rgb("#0F172A"))]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[0,375]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[Sonlu]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[5]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[4]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[5 ÷ 4]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[#kesir([5], [4], renk: rgb("#15803D"))]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[1,25]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[Sonlu]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[2]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[3]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[2 ÷ 3]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[#kesir([2], [3], renk: rgb("#15803D"))]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[0,#devirli([6], renk: rgb("#15803D"))]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[Devirli]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[7]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[6]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[7 ÷ 6]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[#kesir([7], [6], renk: rgb("#15803D"))]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[1,1#devirli([6], renk: rgb("#15803D"))]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[Devirli]]
  )
]
  #v(2.2mm)
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Yukarıdaki tabloyu doldurunuz (devreden rakama çizgi koyunuz); örüntüden a ÷ b kesir kuralını (b ≠ 0) ve sonlu/devirli ondalık koşulunu açıklayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(11 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 34mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Kural: a ÷ b = #kesir([a], [b], renk: rgb("#14532D"))  (b sayısı 0 olamaz).] \
#box(inset: (bottom: 2.2pt))[Kalan 0 ise sonlu; kalan tekrar ederse devirli olur.]], cevap_deger: [a÷b = #kesir([a], [b], renk: rgb("#14532D")), b ≠ 0])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[17 kg fındık ezmesi 5 özdeş kaba eşit paylaştırılırsa bir kaba düşen miktarı bileşik kesir, tam sayılı kesir ve ondalık gösterim olarak yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 34mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[17 ÷ 5 = #kesir([17], [5], renk: rgb("#14532D")) = #tam_kesir([3], [2], [5], renk: rgb("#14532D"))] \
#box(inset: (bottom: 2.2pt))[Ondalık hâli: 3,4 kg]], cevap_deger: [#tam_kesir([3], [2], [5], renk: rgb("#14532D")) = 3,4 kg])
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
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Bir bonenin indirimli ve bir gözlüğün zamlı fiyatını bulunuz; 12 bone alındıktan sonra kulübün kaç TL parası kaldığını hesaplayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(10 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 64mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Bone: 80 × #kesir([15], [100], renk: rgb("#14532D")) = 12 TL indirim → 68 TL] \
#box(inset: (bottom: 2.2pt))[Gözlük: 122,50 ÷ 10 = 12,25 TL zam → 134,75 TL] \
#box(inset: (bottom: 2.2pt))[12 bone: 12 × 68 = 816 TL → Kalan: 1 500 − 816 = 684 TL]], cevap_deger: [684 TL])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Kulüp kalan parayla en fazla kaç gözlük alabilir? Alışveriş sonunda kaç TL artar?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 64mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[5 × 134,75 = 673,75 TL  (bütçeye sığar)] \
#box(inset: (bottom: 2.2pt))[6 × 134,75 = 808,50 TL  (yetmez)] \
#box(inset: (bottom: 2.2pt))[Artan: 684 − 673,75 = 10,25 TL]], cevap_deger: [5 gözlük, 10,25 TL])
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
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Lokantaya satıştan sonra işlikte kalan yağı ve dinlendirme tankına aktarılan yağ miktarını bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(9 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 54mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Satılan: 150 × #kesir([30], [100], renk: rgb("#14532D")) = 45 L → Kalan: 150 − 45 = 105 L] \
#box(inset: (bottom: 2.2pt))[Tanka: 105 ÷ 7 = 15 → 15 × 2 = 30 L]], cevap_deger: [105 L ve 30 L])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Geriye kalan yağın tamamı 1,25 L’lik şişelere tam dolu konulursa kaç şişe kullanılır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 54mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Şişelenecek yağ: 105 − 30 = 75 L] \
#box(inset: (bottom: 2.2pt))[Şişe sayısı: 75 ÷ 1,25 = 60 şişe]], cevap_deger: [60 şişe])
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
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Üç ölçümün her biri için km, m, dm, cm ve mm birimlerinden en uygun olanını gerekçesiyle seçiniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Liman uzaklığı → km  (uzun mesafe)] \
#box(inset: (bottom: 2.2pt))[Kule yüksekliği → m  (orta uzunluk)] \
#box(inset: (bottom: 2.2pt))[Cam kalınlığı → mm  (çok ince ölçü)]], cevap_deger: [km • m • mm])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Dönüşümleri yapınız (2,45 km = ……… m • 186 cm = ……… m • 7 mm = ……… cm) ve halat 84 cm’lik eş parçalara ayrılırsa kaç parça elde edileceğini bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(9 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[2 450 m   •   1,86 m   •   0,7 cm] \
#box(inset: (bottom: 2.2pt))[Halat: 12 m 6 dm = 1 260 cm] \
#box(inset: (bottom: 2.2pt))[1 260 ÷ 84 = 15 parça]], cevap_deger: [15 parça])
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
    [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[2]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[3]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[3]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[7]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[4]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[5]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[5]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[3]], [#text(weight: 600, size: 8.1pt, fill: rgb("#0F172A"))[6]], [#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[2]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#0F172A"))[Toplam]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 8.1pt, fill: rgb("#15803D"))[20]]
  )
]
  #v(2.2mm)
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Her iki sorunun veri türünü (kategorik veya nicel kesikli) gerekçesiyle yazınız ve yukarıdaki sıklık tablosunu tamamlayınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(10 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 38mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[1\. soru → Nicel (kesikli)  (sayılarak bulunur)] \
#box(inset: (bottom: 2.2pt))[2\. soru → Kategorik  (gezegen adı)] \
#box(inset: (bottom: 2.2pt))[Tablo yukarıda yeşil renkle tamamlandı.]], cevap_deger: [Kesikli / Kategorik])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[En çok tekrar eden meteor sayısı kaçtır? 4 veya daha fazla meteor gören öğrenciler, tüm öğrencilerin yüzde kaçıdır?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 38mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[En çok görülen: 3 meteor (7 öğrenci)] \
#box(inset: (bottom: 2.2pt))[4 ve üzeri: 5 + 3 + 2 = 10 öğrenci] \
#box(inset: (bottom: 2.2pt))[Oran: #kesir([10], [20], renk: rgb("#14532D")) = %50]], cevap_deger: [3 meteor • %50])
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
  #grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Ankete toplam kaç ziyaretçi katılmıştır? En çok ve en az seçilen bölümlerin farkı ile Orkide bölümünün tüm ziyaretçilere oranını (kesir ve yüzde) bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(9 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 84mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Değerler: 45 + 70 + 30 + 40 + 15 = 200 ziyaretçi] \
#box(inset: (bottom: 2.2pt))[Fark: 70 − 15 = 55] \
#box(inset: (bottom: 2.2pt))[Orkide: #kesir([70], [200], renk: rgb("#14532D")) = #kesir([7], [20], renk: rgb("#14532D")) = %35]], cevap_deger: [200 • 55 • %35])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[En fazla ziyaretçiye ulaşmak için rehberli tur yapılacak iki bölümü belirleyiniz, sayının yarıdan fazla olup olmadığını gösteriniz ve en az seçilen bölüm için grafik verisine dayalı öneri yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 84mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Orkide (70) ve Kaktüs (45) seçilmeli.] \
#box(inset: (bottom: 2.2pt))[70 + 45 = 115 \> 100 (yarısından fazla).] \
#box(inset: (bottom: 2.2pt))[Öneri: Bonsai (15 kişi) için tanıtım etkinliği yapılabilir.]], cevap_deger: [Orkide ve Kaktüs])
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
