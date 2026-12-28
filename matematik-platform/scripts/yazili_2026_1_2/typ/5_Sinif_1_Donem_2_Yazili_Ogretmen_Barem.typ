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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[5\. Sınıf Matematik • 1. Dönem 2. Yazılı • Öğretmen Cevap Anahtarı ve Barem • MEB Senaryo 1]],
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
          #text(font: font_baslik, size: 22pt, weight: 800, fill: white)[5]#text(font: font_baslik, size: 10pt, weight: 800, fill: white)[\.Sınıf]
        ]
      ]
    ],
    [
      #block(inset: (left: 4.5mm, right: 2mm))[
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Öğretmen Cevap Anahtarı ve Barem] \
        #v(0.8mm)
        #text(font: font_metin, size: 7.9pt, weight: 700, fill: rgb("#475569"))[1. Dönem 2. Yazılı • MEB Senaryo 1 • 8 soru • 100 puan • 40 dakika]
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
  [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S1]], [#text(size: 7.2pt, weight: 700)[MAT.5.1.1]], [#text(size: 7.2pt)[Uzay Gözlemevi ve Uydular — Çok basamaklı sayıları okuma, yazma ve oluşturma]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S2]], [#text(size: 7.2pt, weight: 700)[MAT.5.1.1]], [#text(size: 7.2pt)[Müze Dijital Envanteri — Basamak adı, basamak değeri, sayı değeri ve çözümleme]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S3]], [#text(size: 7.2pt, weight: 700)[MAT.5.1.2]], [#text(size: 7.2pt)[Geri Dönüşüm Tesisi — Dört işlem gerektiren çok adımlı problemler]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S4]], [#text(size: 7.2pt, weight: 700)[MAT.5.1.2]], [#text(size: 7.2pt)[Festival Servis Planı — Kalanlı bölmeyi yorumlama, kapasite ve bütçe]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S5]], [#text(size: 7.2pt, weight: 700)[MAT.5.3.7]], [#text(size: 7.2pt)[Meteoroloji Radar İstasyonları — Kesişen iki çember ve üçgenin kenarları]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S6]], [#text(size: 7.2pt, weight: 700)[MAT.5.3.7]], [#text(size: 7.2pt)[Sergi Afişi Çemberleri — Yarıçap ve merkezler arası uzaklığa göre üçgen türleri]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S7]], [#text(size: 7.2pt, weight: 700)[MAT.5.4.1]], [#text(size: 7.2pt)[Arkeolojik Kazı Alanı — Çevre uzunluğu verilen dikdörtgenin kenarları]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S8]], [#text(size: 7.2pt, weight: 700)[MAT.5.4.2]], [#text(size: 7.2pt)[Güneş Paneli Sahası — Birim karelerle dikdörtgenin alanı]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]],
  table.cell(colspan: 3, fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[TOPLAM PUAN]]],
  table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.6pt, fill: yesil)[100]]
)
#v(2mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[1]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Uzay Gözlemevi ve Uydular] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[10 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir uzay gözlemevi, iki uydunun bugüne kadar aldığı yolu kaydetmiştir. Birinci uydu 307 046 590 kilometre, ikinci uydu altmış iki milyon dokuz bin dört yüz on sekiz kilometre yol almıştır. Aşağıdaki soruları cevaplayınız.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Birinci uydunun aldığı yolu okunuşla, ikinci uydunun aldığı yolu rakamlarla yazınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Üçüncü uydunun kod numarası; 0, 2, 3, 5, 6, 8 ve 9 rakamlarının her biri birer kez kullanılarak yazılabilen yedi basamaklı en küçük çift sayıdır. Gerekçesiyle bulunuz.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Üç yüz yedi milyon kırk altı bin beş yüz doksan; b) 62 009 418; c) 2 035 698]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 307 046 590 sayısının milyonlar bölüğünde 307, binler bölüğünde 046, birler bölüğünde 590 vardır. Okunuşu: “Üç yüz yedi milyon kırk altı bin beş yüz doksan”.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• İkinci sayının milyonlar bölüğü 62, binler bölüğü 009, birler bölüğü 418’dir. Rakamlarla yazılışı: 62 009 418.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• En küçük sayı için rakamlar soldan sağa küçükten büyüğe dizilir; 0 başa gelemeyeceği için ilk beş basamak 20356 olur.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Kalan 8 ve 9 rakamlarından sayının çift olması için birler basamağına yalnızca 8 gelebilir. Dolayısıyla en küçük çift sayı 2 035 698’dir.]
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
    [#text(size: 7.2pt)[Birinci sayının okunuşunu eksiksiz ve doğru yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[İkinci sayıyı binler bölüğündeki sıfırlara dikkat ederek 62 009 418 olarak yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[0’ı başa getirmeden ilk beş basamağı 20356 olacak şekilde sıralar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Birler basamağına 8’i koyma gerekçesini belirterek 2 035 698 sonucunu bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[2]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Müze Dijital Envanteri] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[10 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir arkeoloji müzesinin dijital envanteri, açıldığı günden bugüne 46 286 713 kez görüntülenmiştir. Aşağıdaki soruları bu sayıya göre cevaplayınız.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) 8 rakamının basamak adını, basamak değerini ve sayı değerini yazınız; iki 6 rakamının basamak değerlerini karşılaştırınız (büyük olan küçüğün kaç katıdır?).]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) 46 286 713 sayısını çözümleyiniz.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) On binler basamağı, 80 000, sayı değeri 8; b) 6 000 000 ve 6 000 (büyük olan küçük olanın 1 000 katıdır); c) (4 × 10 000 000) + (6 × 1 000 000) + (2 × 100 000) + (8 × 10 000) + (6 × 1 000) + (7 × 100) + (1 × 10) + (3 × 1)]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 8 rakamı on binler basamağındadır. Basamak değeri 8 × 10 000 = 80 000, sayı değeri 8’dir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Soldaki 6 milyonlar basamağında (6 000 000), sağdaki 6 binler basamağındadır (6 000). 6 000 000 sayısı 6 000’in 1 000 katıdır.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Çözümleme: (4 × 10 000 000) + (6 × 1 000 000) + (2 × 100 000) + (8 × 10 000) + (6 × 1 000) + (7 × 100) + (1 × 10) + (3 × 1).]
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
    [#text(size: 7.2pt)[8 rakamının basamak adını, basamak değerini ve sayı değerini doğru yazar (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[6 rakamlarının basamak değerlerini 6 000 000 ve 6 000 olarak yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Büyük olanın küçük olanın 1 000 katı olduğunu belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[1 p]],
      [#text(size: 7.2pt)[Sayıyı oluşturan sekiz terimin tamamını doğru çözümler (her iki doğru terim 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[3]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Geri Dönüşüm Tesisi] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir geri dönüşüm tesisine bir günde 1 248 kg kâğıt gelmiştir. Gelen plastiğin kütlesi, kâğıdın kütlesinin yarısından 136 kg fazladır. Gelen camın kütlesi ise plastiğin kütlesinin 3 katından 425 kg azdır. Tesisin günlük hedefi, bu üç atıktan toplam 4 000 kg toplamaktır.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Tesise gelen plastik ve cam atıkların kütlelerini ayrı ayrı bulunuz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Tesis o gün hedefine ulaşmış mıdır? Hedefin kaç kilogram altında veya üstünde kaldığını işlemlerle gösteriniz.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Plastik 760 kg, cam 1 855 kg; b) Toplam 3 863 kg; hedefine ulaşamamış, hedefin 137 kg altında kalmıştır.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Kâğıdın yarısı: 1 248 ÷ 2 = 624 kg. Plastik: 624 + 136 = 760 kg.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Plastiğin 3 katı: 760 × 3 = 2 280 kg. Cam: 2 280 − 425 = 1 855 kg.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Üç atığın toplam kütlesi: 1 248 + 760 + 1 855 = 3 863 kg.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 3 863 \< 4 000 olduğundan hedefe ulaşılamamıştır. Fark: 4 000 − 3 863 = 137 kg altındadır.]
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
    [#text(size: 7.2pt)[Plastiğin kütlesini 760 kg olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Camın kütlesini 1 855 kg olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[Üç atığın toplam kütlesini 3 863 kg olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[Hedefe ulaşılamadığını belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Hedefin 137 kg altında kalındığını işlemle gösterir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#pagebreak()

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[4]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Festival Servis Planı] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir kültür-sanat festivaline katılacak 640 kişi, 46 yolcu koltuğu bulunan servis otobüsleriyle taşınacaktır. Her otobüs yalnızca bir sefer yapacak ve ayakta yolcu alınmayacaktır. Bir otobüsün kirası 975 TL, ulaşım için ayrılan bütçe ise 15 000 TL’dir.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Bütün katılımcıların taşınabilmesi için en az kaç otobüs gerekir? Kalanı yorumlayınız ve toplam kaç koltuğun boş kalacağını bulunuz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Ayrılan bütçe yeterli midir? Artan veya eksik kalan parayı bulunuz.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) En az 14 otobüs; b) 4 koltuk boş kalır; c) Bütçe yeterlidir, 1 350 TL artar.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 640 ÷ 46 işleminde bölüm 13, kalan 42’dir (46 × 13 = 598 ve 640 − 598 = 42).]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 13 otobüs dolduğunda kalan 42 kişi için bir otobüs daha gerekir: 13 + 1 = 14 otobüs.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 14 otobüsteki toplam koltuk: 14 × 46 = 644. Boş koltuk sayısı: 644 − 640 = 4.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Toplam kira: 14 × 975 = 13 650 TL. (3 basamaklı çarpan kuralına uygundur.)]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 13 650 \< 15 000 olduğundan bütçe yeterlidir. Artan para: 15 000 − 13 650 = 1 350 TL.]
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
    [#text(size: 7.2pt)[Bölme işlemini doğru yaparak bölüm 13, kalan 42 bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[Kalan 42 kişi için bir otobüs daha gerektiğini açıklayıp 14 otobüs sonucuna ulaşır.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Boş kalan koltuk sayısını 4 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Toplam kirayı 13 650 TL olarak hesaplar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Bütçenin yeterli olduğunu ve 1 350 TL arttığını yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[5]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Meteoroloji Radar İstasyonları] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[A ve B tepelerinde bulunan iki meteoroloji radarının tarama sınırları iki noktada kesişen iki çember ile modellenmiştir. A merkezli çemberin yarıçapı 7 km, B merkezli çemberin yarıçapı 9 km’dir. Çemberlerin kesişim noktalarından biri olan C noktası ile merkezler birleştirilerek çevre uzunluğu 28 km olan ABC üçgeni elde edilmiştir.]
  
#v(1mm)
#align(center)[#image("../assets/g5_s5_cemberler_3d.png", width: 40%)]
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) AC ve BC kenarlarının uzunluklarını çemberin temel özelliğini kullanarak bulunuz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) İki radar istasyonu arasındaki uzaklığı (AB) işlemle bulunuz ve ABC üçgeninin kenarlarına göre türünü gerekçesiyle yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) AC = 7 km, BC = 9 km; b) AB = 12 km; c) Çeşitkenar üçgen]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Çember üzerindeki her noktanın merkeze uzaklığı yarıçapa eşittir. C noktası A merkezli çember üzerinde olduğundan |AC| = 7 km’dir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• C noktası B merkezli çemberin de üzerinde olduğundan |BC| = 9 km’dir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Çevre = |AC| + |BC| + |AB| = 28 km ve |AC| + |BC| = 7 + 9 = 16 km’dir. O hâlde |AB| = 28 − 16 = 12 km’dir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Kenar uzunlukları 7 km, 9 km ve 12 km’dir. Üç kenar da birbirinden farklı olduğundan ABC üçgeni çeşitkenardır.]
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
    [#text(size: 7.2pt)[|AC| = 7 km ve |BC| = 9 km değerlerini doğru yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Çember üzerindeki noktanın merkeze uzaklığının yarıçapa eşit olduğunu açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
      [#text(size: 7.2pt)[Çevre uzunluğunu kullanarak |AB| = 12 km sonucunu işlemle bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[5 p]],
      [#text(size: 7.2pt)[Üçgenin çeşitkenar olduğunu belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Üç kenar uzunluğunun birbirinden farklı olduğunu gerekçe gösterir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)

#pagebreak()

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[6]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Sergi Afişi Çemberleri] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[10 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir sergi afişi tasarlanırken iki noktada kesişen çember çiftleriyle üç farklı çizim yapılmıştır. Her çizimde merkezler ile kesişim noktalarından biri birleştirilerek bir üçgen oluşturulmuştur. \
#h(2.5mm)• 1. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 8 cm \
#h(2.5mm)• 2. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 13 cm \
#h(2.5mm)• 3. çizim: Yarıçaplar 5 cm ve 9 cm, merkezler arası uzaklık 11 cm]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Her çizimde oluşan üçgenin kenar uzunluklarını belirterek kenarlarına göre türünü yazınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) 3. çizimdeki yarıçaplar değiştirilmeden yalnızca merkezler arası uzaklık değiştirilerek ikizkenar üçgen oluşturulmak isteniyor. Merkezler arası uzaklık kaç santimetre olabilir? Olası değerleri eşit kenar koşulunu açıklayarak yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 1. çizim: eşkenar (8, 8, 8 cm); 2. çizim: ikizkenar (8, 8, 13 cm); 3. çizim: çeşitkenar (5, 9, 11 cm). b) 5 cm veya 9 cm]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Oluşan üçgenin iki kenarı çemberlerin yarıçaplarına, üçüncü kenarı ise merkezler arası uzaklığa eşittir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 1\. çizimde kenarlar 8 cm, 8 cm, 8 cm olduğundan eşkenar üçgendir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 2\. çizimde kenarlar 8 cm, 8 cm, 13 cm olduğundan ikizkenar üçgendir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 3\. çizimde kenarlar 5 cm, 9 cm, 11 cm olduğundan çeşitkenar üçgendir.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 3\. çizimde yarıçaplar 5 cm ve 9 cm olarak kaldığında ikizkenar üçgen için merkezler arası uzaklık yarıçaplardan birine eşit olmalıdır: 5 cm (5, 5, 9 cm) veya 9 cm (5, 9, 9 cm). İki durumda da çemberler iki noktada kesişir (pergel çizimiyle de doğrulanabilir).]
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
    [#text(size: 7.2pt)[1\. çizimin kenarlarını ve eşkenar üçgen olduğunu yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[2\. çizimin kenarlarını ve ikizkenar üçgen olduğunu yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[3\. çizimin kenarlarını ve çeşitkenar üçgen olduğunu yazar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Merkezler arası uzaklığın 5 cm veya 9 cm olabileceğini bulur (her değer 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[İkizkenarlık için bu uzaklığın yarıçaplardan birine eşit olması gerektiğini açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[7]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Arkeolojik Kazı Alanı] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.1]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[10 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Bir arkeolojik kazıda dikdörtgen biçimindeki çalışma alanının çevresi, 26 m uzunluğundaki şeridin tamamı kullanılarak bir kez çevrilecektir. Alanın kenar uzunlukları metre cinsinden birer doğal sayıdır.]
  
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Alanın kısa ve uzun kenarı için olası bütün uzunlukları bir tablo yaparak gösteriniz.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Kazı ekibi, uzun kenarın kısa kenarın 2 katından 1 m fazla olmasını istiyor. Tablonuzdan yararlanarak uygun kenar uzunluklarını bulunuz ve gerekçesini yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) (1, 12), (2, 11), (3, 10), (4, 9), (5, 8), (6, 7) metre; b) Kısa kenar 4 m, uzun kenar 9 m]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Bir kısa kenar ile bir uzun kenarın toplamı: 26 ÷ 2 = 13 m.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Toplamı 13 olan doğal sayı çiftleri (kısa ≤ uzun): 1 ve 12, 2 ve 11, 3 ve 10, 4 ve 9, 5 ve 8, 6 ve 7.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Her kısa kenarın 2 katının 1 fazlası sırasıyla 3, 5, 7, 9, 11, 13 olur.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Uzun kenarla eşleşen tek çift: kısa kenar 4 m, uzun kenar 9 m’dir (4 × 2 + 1 = 9).]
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
    [#text(size: 7.2pt)[Bir kısa ve bir uzun kenar toplamını 13 m olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[1 p]],
      [#text(size: 7.2pt)[Altı kenar çiftini doğru ve eksiksiz yazar (her çift 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[6 p]],
      [#text(size: 7.2pt)[Şartı sağlayan kenarları 4 m ve 9 m olarak belirler.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[4 × 2 + 1 = 9 işlemini göstererek seçimini gerekçelendirir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[1 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.6mm)

#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[8]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[Güneş Paneli Sahası] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.2]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[15 p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[Şekildeki kareli zemin, bir güneş enerjisi santralinde panel döşenecek dikdörtgen biçimindeki alanı göstermektedir. Her birim karenin alanı 1 m#super[2]’dir ve her birim kareye bir panel yerleştirilecektir. K ve L ile gösterilen boyalı bölgelere paneller döşenmiştir, diğer birim kareler boştur.]
  
#v(1mm)
#align(center)[#image("../assets/g5_s8_gunes_paneli_3d.png", width: 46%)]
  #v(0.2mm)
    #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[a) Zeminin tamamının alanını (birim kareleri tek tek saymadan) ve K ile L bölgelerinin alanlarını bularak hangisinin kaç m#super[2] fazla olduğunu yazınız.]]
  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[b) Zeminin tamamının kaplanması için kaç panel daha gerekir?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 84 m#super[2]; b) K = 20 m#super[2], L = 21 m#super[2] (L bölgesi 1 m#super[2] fazladır); c) 43 panel]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• Zeminde 7 satır ve her satırda 12 birim kare vardır. Tüm alan: 7 × 12 = 84 m#super[2].]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• K bölgesi 4 satır × 5 sütun = 20 m#super[2]; L bölgesi 3 satır × 7 sütun = 21 m#super[2].]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 21 − 20 = 1 olduğundan L bölgesinin alanı K bölgesinden 1 m#super[2] fazladır.]
      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• 1\. yol: Döşenen panel 20 + 21 = 41’dir; gereken 84 − 41 = 43 paneldir. 2. yol: Boş iki dikdörtgen (4 × 7) + (3 × 5) = 28 + 15 = 43 paneldir.]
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
    [#text(size: 7.2pt)[Satır ve sütun sayılarını çarparak zeminin alanını 84 m#super[2] bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[4 p]],
      [#text(size: 7.2pt)[K bölgesinin alanını 20 m#super[2] olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[L bölgesinin alanını 21 m#super[2] olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[L bölgesinin 1 m#super[2] fazla olduğunu belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Döşenen toplam 41 paneli veya boş dikdörtgen alanlarını (28 ve 15) doğru hesaplar.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[2 p]],
      [#text(size: 7.2pt)[Gereken panel sayısını 43 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[3 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.6mm)
