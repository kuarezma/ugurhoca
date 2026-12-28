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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[6\. Sınıf Matematik • 1. Dönem 2. Yazılı • Öğretmen Cevap Anahtarı ve Barem • MEB Senaryo 1]],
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
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Öğretmen Cevap Anahtarı ve Barem] \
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

#table(
  columns: (28pt, 56pt, 1fr, 38pt),
  rows: auto,
  align: (center + horizon, center + horizon, left + horizon, center + horizon),
  inset: (x: 4pt, y: 2.5pt),
  stroke: 0.45pt + rgb("#CBD5E1"),
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[No]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Kazanım]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Soru Başlığı ve Konu (MEB Senaryo 1)]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Puan]],
  [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S1]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.5]], [#text(size: 7.2pt)[Tohum Terazisi ve Ondalıklar — Ondalık gösterimlerde basamak değeri ve çözümleme]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S2]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.6]], [#text(size: 7.2pt)[Fındık Ezmesi Paylaştırma — Kesir–bölme ilişkisi, sonlu ve devirli ondalık gösterimler]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S3]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.7]], [#text(size: 7.2pt)[Yüzme Kulübü Alışverişi — İndirim, artış ve bütçe problemi]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S4]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.7]], [#text(size: 7.2pt)[Zeytinyağı İşliği — Kalanın kesri ile ilgili çok adımlı problem]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S5]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.8]], [#text(size: 7.2pt)[Deniz Feneri Bakımı — Uzunluk ölçme birimleri ve dönüşümler]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S6]], [#text(size: 7.2pt, weight: 700)[MAT.6.5.1]], [#text(size: 7.2pt)[Gökyüzü Şenliği Verileri — Veri türleri ve sıklık tablosu]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S7]], [#text(size: 7.2pt, weight: 700)[MAT.6.5.1]], [#text(size: 7.2pt)[Doğa Parkı Anket Grafiği — Sütun grafiğini yorumlama ve veriye dayalı karar verme]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]],
  table.cell(colspan: 3, fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[TOPLAM PUAN]]],
  table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.6pt, fill: yesil)[100]]
)
#v(2mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[1]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Tohum Terazisi ve Ondalıklar] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.5]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[10 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir botanik laboratuvarında hassas terazide tartılan tohum örneğinin kütlesi 5,308 gramdır. Laboratuvar görevlisi bu değeri deftere yanlışlıkla 5,38 gram olarak yazmıştır.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) 5,308 sayısını kesirlerden yararlanarak çözümleyiniz; ayrıca 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Deftere yazılan 5,38 sayısında 8 rakamının basamak değeri nasıl değişmiştir? Kütle gerçek değerinden büyük mü küçük mü yazılmıştır? Açıklayınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) (5 × 1) + (3 × #kesir([1], [10], renk: rgb("#14532D"))) + (0 × #kesir([1], [100], renk: rgb("#14532D"))) + (8 × #kesir([1], [1000], renk: rgb("#14532D"))) (veya 5 + #kesir([3], [10], renk: rgb("#14532D")) + #kesir([8], [1000], renk: rgb("#14532D"))); b) #kesir([3], [10], renk: rgb("#14532D")) ve #kesir([8], [1000], renk: rgb("#14532D")); c) #kesir([8], [1000], renk: rgb("#14532D")) iken #kesir([8], [100], renk: rgb("#14532D")) olmuştur; gerçek değerinden büyük yazılmıştır.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 5,308 sayısında 5 birler, 3 onda birler, 0 yüzde birler, 8 binde birler basamağındadır.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Çözümleme: (5 × 1) + (3 × #kesir([1], [10], renk: rgb("#14532D"))) + (0 × #kesir([1], [100], renk: rgb("#14532D"))) + (8 × #kesir([1], [1000], renk: rgb("#14532D"))) veya kısaca 5 + #kesir([3], [10], renk: rgb("#14532D")) + #kesir([8], [1000], renk: rgb("#14532D")).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 3 rakamının basamak değeri #kesir([3], [10], renk: rgb("#14532D")), 8 rakamının basamak değeri #kesir([8], [1000], renk: rgb("#14532D"))’dir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 5,38 sayısında 8 rakamı yüzde birler basamağına geçtiği için değeri #kesir([8], [100], renk: rgb("#14532D")) olur. 5,380 \> 5,308 olduğundan kütle gerçek değerinden büyük yazılmıştır.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Sayıyı kesirlerle doğru çözümler (0’lı terimi atlayan 5 + #kesir([3], [10], renk: rgb("#0F172A")) + #kesir([8], [1000], renk: rgb("#0F172A")) gösterimi de tam puan alır).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[b) 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazar (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) 8 rakamının basamak değerinin #kesir([8], [1000], renk: rgb("#0F172A"))’den #kesir([8], [100], renk: rgb("#0F172A"))’e çıktığını belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Kütlenin gerçek değerinden büyük yazıldığını gerekçesiyle açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[2]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Fındık Ezmesi Paylaştırma] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.6]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir atölyede üretilen fındık ezmesi farklı denemelerde özdeş kaplara eşit olarak ve hiç artmayacak biçimde paylaştırılıyor. İlk denemenin sonucu aşağıdaki tabloda verilmiştir.]
  #v(0.8mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.2pt, fill: rgb("#9A3412"))[Fındık Ezmesi Paylaştırma ve Ondalık Gösterim Tablosu]
  #v(1mm)
  #table(
    columns: (auto, auto, auto, auto, auto, auto),
    rows: (auto, auto, auto, auto, auto),
    align: center + horizon,
    inset: (x: 8pt, y: 3.2pt),
    stroke: 0.65pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Ezme (kg)]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Kap sayısı]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Bölme]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Kesir]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Ondalık]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Gösterim türü]],
    [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[3]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[8]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[3 ÷ 8]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#kesir([3], [8], renk: rgb("#0F172A"))]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[0,375]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[Sonlu]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[5]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[4]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[2]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[3]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[7]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[6]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]]
  )
]
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Yukarıdaki tabloyu doldurunuz (devreden rakama çizgi koyunuz); örüntüden a ÷ b kesir kuralını (b ≠ 0) ve sonlu/devirli ondalık koşulunu açıklayınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) 17 kg fındık ezmesi 5 özdeş kaba eşit paylaştırılırsa bir kaba düşen miktarı bileşik kesir, tam sayılı kesir ve ondalık gösterim olarak yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Satır 2: 5÷4, #kesir([5], [4], renk: rgb("#14532D")), 1,25, Sonlu; Satır 3: 2÷3, #kesir([2], [3], renk: rgb("#14532D")), 0,#devirli([6], renk: rgb("#14532D")), Devirli; Satır 4: 7÷6, #kesir([7], [6], renk: rgb("#14532D")), 1,1#devirli([6], renk: rgb("#14532D")), Devirli; b) a ÷ b = #kesir([a], [b], renk: rgb("#14532D")) (b ≠ 0); kalan 0 olursa sonlu, kalan sürekli tekrar ederse devirli; c) #kesir([17], [5], renk: rgb("#14532D")) = #tam_kesir([3], [2], [5], renk: rgb("#14532D")) = 3,4 kg]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 5 ÷ 4 = #kesir([5], [4], renk: rgb("#14532D")) = 1,25 (kalan 0 olur, sonlu ondalık gösterim).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 2 ÷ 3 = #kesir([2], [3], renk: rgb("#14532D")) = 0,#devirli([6], renk: rgb("#14532D")) (kalan 2 sürekli tekrar eder, devirli ondalık gösterim).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 7 ÷ 6 = #kesir([7], [6], renk: rgb("#14532D")) = 1,1#devirli([6], renk: rgb("#14532D")) (kalan 4 sürekli tekrar eder, devirli ondalık gösterim).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Genel kural: Bölünen paya, bölen paydaya yazılır: a ÷ b = #kesir([a], [b], renk: rgb("#14532D")). Sıfıra bölme tanımsız olduğundan b ≠ 0 olmalıdır. Bölmede kalan 0’a ulaşıyorsa sonlu, aynı kalan tekrar ediyorsa devirli gösterim elde edilir (paydanın asal çarpanları yalnızca 2 ve/veya 5 ise sonlu olduğuna dayanan doğru açıklamalar da kabul edilir).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 17 ÷ 5 = #kesir([17], [5], renk: rgb("#14532D")) = #tam_kesir([3], [2], [5], renk: rgb("#14532D")) = 3,4 kg.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Tablodaki üç boş satırı tüm sütunlarıyla doğru doldurur (her satır 2 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[6 p]],
      [#text(size: 7.2pt)[b) a ÷ b = #kesir([a], [b], renk: rgb("#0F172A")) genel kuralını yazar ve b ≠ 0 şartını belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[b) Sonlu ve devirli gösterimin oluşma koşulunu tablo gözlemiyle doğru açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) #kesir([17], [5], renk: rgb("#0F172A")), #tam_kesir([3], [2], [5], renk: rgb("#0F172A")) ve 3,4 kg gösterimlerinin tamamını doğru yazar (kesirler 1+1, ondalık 2 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#pagebreak()

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[3]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Yüzme Kulübü Alışverişi] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir yüzme kulübü, malzeme alımı için 1 500 TL bütçe ayırmıştır. Etiket fiyatı 80 TL olan bonelere %15 indirim yapılmıştır. Fiyatı 122,50 TL olan yüzücü gözlüklerine ise fiyatının #kesir([1], [10], renk: rgb("#0F172A")) kadarı zam gelmiştir. Kulüp önce 12 bone almış, kalan parayla da alabileceği en fazla sayıda gözlük almıştır.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Bir bonenin indirimli ve bir gözlüğün zamlı fiyatını bulunuz; 12 bone alındıktan sonra kulübün kaç TL parası kaldığını hesaplayınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Kulüp kalan parayla en fazla kaç gözlük alabilir? Alışveriş sonunda kaç TL artar?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Bone 68 TL, gözlük 134,75 TL; b) 684 TL; c) En fazla 5 gözlük, 10,25 TL artar.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Bone indirimi: 80 × #kesir([15], [100], renk: rgb("#14532D")) = 12 TL; indirimli fiyat: 80 − 12 = 68 TL.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Gözlük zammı: 122,50 ÷ 10 = 12,25 TL; zamlı fiyat: 122,50 + 12,25 = 134,75 TL.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 12 bone tutarı: 12 × 68 = 816 TL. Kalan para: 1 500 − 816 = 684 TL.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 5 × 134,75 = 673,75 TL (≤ 684) ve 6 × 134,75 = 808,50 TL (\> 684) olduğundan en fazla 5 gözlük alınabilir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Artan para: 684 − 673,75 = 10,25 TL.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Bonenin indirimli fiyatını 68 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[a) Gözlüğün zamlı fiyatını 134,75 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[b) 12 bonenin toplam tutarını 816 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[b) Kalan parayı 684 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Alınabilecek en fazla gözlük sayısını 5 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[c) Artan parayı 10,25 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[4]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Zeytinyağı İşliği] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir zeytinyağı işliğinde bir günde 150 L zeytinyağı üretilmiştir. Üretilen yağın %30 kadarı bir lokantaya satılmıştır. Kalan yağın #kesir([2], [7], renk: rgb("#0F172A")) kadarı dinlendirme tankına aktarılmıştır. Geriye kalan yağın tamamı, her biri 1,25 L yağ alan şişelere tam dolu olarak konulmuştur.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Lokantaya satıştan sonra işlikte kalan yağı ve dinlendirme tankına aktarılan yağ miktarını bulunuz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Geriye kalan yağın tamamı 1,25 L’lik şişelere tam dolu konulursa kaç şişe kullanılır?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 105 L; b) 30 L; c) 60 şişe]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Lokantaya satılan yağ: 150 × #kesir([30], [100], renk: rgb("#14532D")) = 45 L; kalan yağ: 150 − 45 = 105 L. (Doğrudan 150 × #kesir([70], [100], renk: rgb("#14532D")) = 105 L yolu da geçerlidir.)]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Dinlendirme tankına aktarılan yağ: 105 ÷ 7 = 15 ve 15 × 2 = 30 L.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Şişelenecek yağ: 105 − 30 = 75 L.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Şişe sayısı: 75 ÷ 1,25 = 7 500 ÷ 125 = 60 şişe. (Kesir veya orantı ile 75 ÷ #kesir([5], [4], renk: rgb("#14532D")) = 75 × #kesir([4], [5], renk: rgb("#14532D")) = 60 yolu da geçerlidir.)]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Satılan yağı (45 L) hesaplayıp kalan 105 L’yi bulur (veya doğrudan 150 × %70 = 105 L).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[5 p]],
      [#text(size: 7.2pt)[b) Kalan 105 L’nin #kesir([2], [7], renk: rgb("#0F172A")) kadarını hesaplayarak 30 L bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[c) Şişelenecek yağ miktarını 75 L olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Ondalık bölme, kesirle bölme veya orantı kullanarak 60 şişe sonucuna ulaşır.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[5]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Deniz Feneri Bakımı] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.8]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Kıyıdaki eski bir deniz fenerinin bakımını yapan ekip; fenerin birkaç kilometre ötedeki limana uzaklığını, fener kulesinin yüksekliğini ve fener camının hassas kalınlığını ölçecektir. Ekibin elinde ayrıca bağlama işlerinde kullanılacak 12 m 6 dm uzunluğunda bir halat vardır.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Üç ölçümün her biri için km, m, dm, cm ve mm birimlerinden en uygun olanını gerekçesiyle seçiniz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Dönüşümleri yapınız (2,45 km = ……… m • 186 cm = ……… m • 7 mm = ……… cm) ve halat 84 cm’lik eş parçalara ayrılırsa kaç parça elde edileceğini bulunuz.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Liman uzaklığı: km, kule yüksekliği: m, cam kalınlığı: mm; b) 2 450 m; 1,86 m; 0,7 cm; c) 15 parça]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Limana uzaklık kilometre ölçeğinde olduğu için km, kule yüksekliği için m, camın hassas kalınlığı çok küçük olduğu için mm en uygundur. (Tutarlı gerekçeyle cam kalınlığında cm veya uzaklıkta m tercihi de barem dahilinde değerlendirilir.)]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 2,45 × 1 000 = 2 450 m;  186 ÷ 100 = 1,86 m;  7 ÷ 10 = 0,7 cm.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Halat uzunluğu: 12 m = 1 200 cm, 6 dm = 60 cm → toplam 1 260 cm.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Parça sayısı: 1 260 ÷ 84 = 15 parça.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Üç ölçüm için uygun birimi seçer (km, m, mm; tutarlı gerekçeli makul alternatifler kabul edilir — her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[a) Üç seçiminin her birini ölçek büyüklüğüne göre gerekçelendirir (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[b) Üç birim dönüşümünü doğru yapar (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[c) Halatın toplam uzunluğunu 1 260 cm’ye (veya 12,6 m / 126 dm) doğru çevirir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[c) Bölme işlemiyle 15 parça sonucunu bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#pagebreak()

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[6]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Gökyüzü Şenliği Verileri] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir gözlemevindeki gökyüzü şenliğine katılan öğrencilere iki soru sorulmuştur: \
#h(2.5mm)• 1. soru: Bu gece kaç meteor gördünüz? \
#h(2.5mm)• 2. soru: Teleskopla en çok hangi gezegeni gözlemlemek istersiniz? \
Öğrencilerin 1. soruya verdiği yanıtlar sırasıyla şöyledir: \
2, 4, 3, 5, 3, 2, 4, 3, 6, 3, 4, 5, 2, 3, 4, 3, 5, 4, 3, 6]
  #v(0.8mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.2pt, fill: rgb("#9A3412"))[Görülen Meteor Sayısına Göre Öğrenci Sayıları]
  #v(1mm)
  #table(
    columns: (135pt, 135pt),
    rows: (auto, auto, auto, auto, auto, auto, auto),
    align: center + horizon,
    inset: (x: 7pt, y: 3.2pt),
    stroke: 0.65pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Görülen meteor sayısı]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#9A3412"))[Öğrenci sayısı (sıklık)]],
    [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[2]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[3]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[4]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[5]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[6]], [#text(weight: 600, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#0F172A"))[Toplam]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.4pt, fill: rgb("#0F172A"))[#h(20pt)]]
  )
]
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Her iki sorunun veri türünü (kategorik veya nicel kesikli) gerekçesiyle yazınız ve yukarıdaki sıklık tablosunu tamamlayınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) En çok tekrar eden meteor sayısı kaçtır? 4 veya daha fazla meteor gören öğrenciler, tüm öğrencilerin yüzde kaçıdır?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 1. soru: nicel (kesikli), 2. soru: kategorik; b) Sıklıklar: 3, 7, 5, 3, 2; toplam 20; c) En çok tekrar eden 3 meteor; %50]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 1\. sorunun yanıtları sayılarak elde edilen doğal sayılardır; bu nedenle nicel (kesikli) veridir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 2\. sorunun yanıtları gezegen adları (kategori/grup) olduğundan kategorik veridir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Sayım: 2 → 3 kez, 3 → 7 kez, 4 → 5 kez, 5 → 3 kez, 6 → 2 kez. Toplam: 3 + 7 + 5 + 3 + 2 = 20 öğrenci.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• En büyük sıklık 7 olduğundan en çok tekrar eden değer 3 meteordur.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 4 veya daha fazla meteor görenler: 5 + 3 + 2 = 10 öğrenci. #kesir([10], [20], renk: rgb("#14532D")) = #kesir([50], [100], renk: rgb("#14532D")) = %50.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) İki veri türünü doğru belirler (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[a) İki veri türünü gerekçelendirir (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[b) Beş sıklık değerini doğru sayıp yazar (3, 7, 5, 3, 2 — her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[5 p]],
      [#text(size: 7.2pt)[b) Toplam sıklığı 20 olarak doğru hesaplar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[1 p]],
      [#text(size: 7.2pt)[c) En çok tekrar eden değeri 3 olarak belirler.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) 4 veya daha fazla meteor görenleri (10) bulup %50 olarak ifade eder.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[7]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Doğa Parkı Anket Grafiği] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir doğa ve bilim parkını gezen ziyaretçilere en beğendikleri bölüm sorulmuş ve her ziyaretçi yalnızca bir bölüm seçmiştir. Sonuçlar yandaki sütun grafiğinde gösterilmiştir.]
  
#v(1mm)
#align(center)[#image("../assets/g6_s7_sutun_grafigi.svg", width: 58%)]
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Ankete toplam kaç ziyaretçi katılmıştır? En çok ve en az seçilen bölümlerin farkı ile Orkide bölümünün tüm ziyaretçilere oranını (kesir ve yüzde) bulunuz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) En fazla ziyaretçiye ulaşmak için rehberli tur yapılacak iki bölümü belirleyiniz, sayının yarıdan fazla olup olmadığını gösteriniz ve en az seçilen bölüm için grafik verisine dayalı öneri yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 200 ziyaretçi; fark 55; b) #kesir([70], [200], renk: rgb("#14532D")) = #kesir([7], [20], renk: rgb("#14532D")) = %35; c) Orkide ve Kaktüs (115 \> 100, yarıdan fazladır); Bonsai (15 kişi) için veriye dayalı makul öneri.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Grafikten okunan değerler: Kaktüs = 45, Orkide = 70, Su Bitkileri = 30, Tıbbi Bitkiler = 40, Bonsai = 15.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Toplam: 45 + 70 + 30 + 40 + 15 = 200 ziyaretçi. En çok (Orkide 70) ve en az (Bonsai 15) farkı: 70 − 15 = 55.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Orkide oranı: #kesir([70], [200], renk: rgb("#14532D")) = #kesir([35], [100], renk: rgb("#14532D")) = %35 (sade hâli #kesir([7], [20], renk: rgb("#14532D")) de doğrudur).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• En çok seçilen iki bölüm Orkide (70) ve Kaktüs (45); toplam 70 + 45 = 115 kişidir. Katılımcıların yarısı 200 ÷ 2 = 100 olduğundan 115 \> 100, yani yarıdan fazladır.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Örnek öneri: Bonsai bölümü yalnızca 15 kişi tarafından seçildiği için bu bölümde hafta sonu uygulamalı budama/tanıtım etkinliği düzenlenerek ilgi artırılabilir.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.2pt)[a) Grafikteki değerleri doğru okuyup toplamı 200 bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[a) En çok ve en az seçilen bölümlerin farkını 55 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[b) Orkide oranını kesir olarak (#kesir([70], [200], renk: rgb("#0F172A")), #kesir([35], [100], renk: rgb("#0F172A")) veya #kesir([7], [20], renk: rgb("#0F172A"))) yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[b) Oranı %35 olarak ifade eder.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Orkide ve Kaktüs bölümlerini belirler.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Toplam 115 sayısını yarı (100) ile karşılaştırarak yarıdan fazla olduğunu gösterir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[c) Bonsai bölümünün 15 kişiyle en az seçildiğine dayanan makul bir öneri yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)
