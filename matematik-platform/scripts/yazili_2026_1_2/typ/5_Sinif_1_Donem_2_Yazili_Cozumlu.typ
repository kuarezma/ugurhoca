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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[5\. Sınıf Matematik • 1. Dönem 2. Yazılı • Çözümlü Öğrenci Kitapçığı • MEB Senaryo 1]],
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
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Çözümlü Öğrenci Kitapçığı] \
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

#block(breakable: false, width: 100%)[
  #grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[1]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Uzay Gözlemevi ve Uydular] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#16A34A")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#16A34A"))[Kolay])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[10 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 35%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Bir uzay gözlemevi, iki uydunun bugüne kadar aldığı yolu kaydetmiştir. Birinci uydu 307 046 590 kilometre, ikinci uydu altmış iki milyon dokuz bin dört yüz on sekiz kilometre yol almıştır. Aşağıdaki soruları cevaplayınız.],
  [#align(center)[#image("../assets/g5_s1_uydu_3d.png", width: 94%)]]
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Birinci uydunun aldığı yolu okunuşla, ikinci uydunun aldığı yolu rakamlarla yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[307 046 590 → Üç yüz yedi milyon kırk altı bin] \
#box(inset: (bottom: 2.2pt))[beş yüz doksan.] \
#box(inset: (bottom: 2.2pt))[İkinci uydu → 62 009 418]], cevap_deger: [62 009 418])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Üçüncü uydunun kod numarası; 0, 2, 3, 5, 6, 8 ve 9 rakamlarının her biri birer kez kullanılarak yazılabilen yedi basamaklı en küçük çift sayıdır. Gerekçesiyle bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 42mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[0 başa gelemez → en küçük sıra: 2 0 3 5 6] \
#box(inset: (bottom: 2.2pt))[Kalan 8 ve 9’dan çift olması için sona 8 gelir.] \
#box(inset: (bottom: 2.2pt))[Sayı: 2 035 698]], cevap_deger: [2 035 698])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Müze Dijital Envanteri] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#16A34A")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#16A34A"))[Kolay])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[10 puan]])]
)
  #v(2mm)
  Bir arkeoloji müzesinin dijital envanteri, açıldığı günden bugüne 46 286 713 kez görüntülenmiştir. Aşağıdaki soruları bu sayıya göre cevaplayınız.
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[8 rakamının basamak adını, basamak değerini ve sayı değerini yazınız; iki 6 rakamının basamak değerlerini karşılaştırınız (büyük olan küçüğün kaç katıdır?).] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 50mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[8 → On binler basamağı • Değeri: 80 000 • Sayı değ.: 8] \
#box(inset: (bottom: 2.2pt))[Soldaki 6 → 6 000 000   |   Sağdaki 6 → 6 000] \
#box(inset: (bottom: 2.2pt))[6 000 000 ÷ 6 000 = 1 000 katıdır.]], cevap_deger: [1 000 katı])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[46 286 713 sayısını çözümleyiniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 50mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[(4 × 10 000 000) + (6 × 1 000 000)] \
#box(inset: (bottom: 2.2pt))[\+ (2 × 100 000) + (8 × 10 000) + (6 × 1 000)] \
#box(inset: (bottom: 2.2pt))[\+ (7 × 100) + (1 × 10) + (3 × 1)]], cevap_deger: [Çözümlendi])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Geri Dönüşüm Tesisi] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  Bir geri dönüşüm tesisine bir günde 1 248 kg kâğıt gelmiştir. Gelen plastiğin kütlesi, kâğıdın kütlesinin yarısından 136 kg fazladır. Gelen camın kütlesi ise plastiğin kütlesinin 3 katından 425 kg azdır. Tesisin günlük hedefi, bu üç atıktan toplam 4 000 kg toplamaktır.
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Tesise gelen plastik ve cam atıkların kütlelerini ayrı ayrı bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(7 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 68mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Kâğıdın yarısı: 1 248 ÷ 2 = 624 kg] \
#box(inset: (bottom: 2.2pt))[Plastik: 624 + 136 = 760 kg] \
#box(inset: (bottom: 2.2pt))[Cam: 760 × 3 = 2 280 → 2 280 − 425 = 1 855 kg]], cevap_deger: [760 kg ve 1 855 kg])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Tesis o gün hedefine ulaşmış mıdır? Hedefin kaç kilogram altında veya üstünde kaldığını işlemlerle gösteriniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(8 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 68mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Toplam: 1 248 + 760 + 1 855 = 3 863 kg] \
#box(inset: (bottom: 2.2pt))[4 000 − 3 863 = 137 kg] \
#box(inset: (bottom: 2.2pt))[Hedefe ulaşamadı, 137 kg altında kaldı.]], cevap_deger: [137 kg altında])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Festival Servis Planı] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  Bir kültür-sanat festivaline katılacak 640 kişi, 46 yolcu koltuğu bulunan servis otobüsleriyle taşınacaktır. Her otobüs yalnızca bir sefer yapacak ve ayakta yolcu alınmayacaktır. Bir otobüsün kirası 975 TL, ulaşım için ayrılan bütçe ise 15 000 TL’dir.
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Bütün katılımcıların taşınabilmesi için en az kaç otobüs gerekir? Kalanı yorumlayınız ve toplam kaç koltuğun boş kalacağını bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(10 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 66mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[640 ÷ 46 = 13, kalan 42 kişi.] \
#box(inset: (bottom: 2.2pt))[Kalan 42 kişi için 1 otobüs daha → 14 otobüs.] \
#box(inset: (bottom: 2.2pt))[Boş koltuk: (14 × 46) − 640 = 644 − 640 = 4]], cevap_deger: [14 otobüs, 4 boş])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Ayrılan bütçe yeterli midir? Artan veya eksik kalan parayı bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 66mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Toplam kira: 14 × 975 = 13 650 TL] \
#box(inset: (bottom: 2.2pt))[15 000 − 13 650 = 1 350 TL] \
#box(inset: (bottom: 2.2pt))[Bütçe yeterlidir, 1 350 TL artar.]], cevap_deger: [1 350 TL artar])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Meteoroloji Radar İstasyonları] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 43%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [A ve B tepelerinde bulunan iki meteoroloji radarının tarama sınırları iki noktada kesişen iki çember ile modellenmiştir. A merkezli çemberin yarıçapı 7 km, B merkezli çemberin yarıçapı 9 km’dir. Çemberlerin kesişim noktalarından biri olan C noktası ile merkezler birleştirilerek çevre uzunluğu 28 km olan ABC üçgeni elde edilmiştir.],
  [#align(center)[#image("../assets/g5_s5_cemberler_3d.png", width: 100%)
#v(-1mm)
#text(size: 6.5pt, style: "italic", fill: rgb("#64748B"))[(Temsilî çizimdir; ölçekli değildir.)]]]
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[AC ve BC kenarlarının uzunluklarını çemberin temel özelliğini kullanarak bulunuz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 44mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[C noktası iki çemberin de üzerindedir.] \
#box(inset: (bottom: 2.2pt))[Merkeze uzaklığı yarıçapa eşittir:] \
#box(inset: (bottom: 2.2pt))[|AC| = 7 km   •   |BC| = 9 km]], cevap_deger: [7 km ve 9 km])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 14.1mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[İki radar istasyonu arasındaki uzaklığı (AB) işlemle bulunuz ve ABC üçgeninin kenarlarına göre türünü gerekçesiyle yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(9 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 44mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[|AB| = 28 − (7 + 9) = 28 − 16 = 12 km] \
#box(inset: (bottom: 2.2pt))[Kenarlar: 7 km, 9 km, 12 km (hepsi farklı).] \
#box(inset: (bottom: 2.2pt))[Bu yüzden çeşitkenar üçgendir.]], cevap_deger: [12 km, çeşitkenar])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Sergi Afişi Çemberleri] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[10 puan]])]
)
  #v(2mm)
  Bir sergi afişi tasarlanırken iki noktada kesişen çember çiftleriyle üç farklı çizim yapılmıştır. Her çizimde merkezler ile kesişim noktalarından biri birleştirilerek bir üçgen oluşturulmuştur. \
#h(2.5mm)• 1. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 8 cm \
#h(2.5mm)• 2. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 13 cm \
#h(2.5mm)• 3. çizim: Yarıçaplar 5 cm ve 9 cm, merkezler arası uzaklık 11 cm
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Her çizimde oluşan üçgenin kenar uzunluklarını belirterek kenarlarına göre türünü yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(6 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 62mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[1\. çizim: 8, 8, 8 cm → Eşkenar üçgen] \
#box(inset: (bottom: 2.2pt))[2\. çizim: 8, 8, 13 cm → İkizkenar üçgen] \
#box(inset: (bottom: 2.2pt))[3\. çizim: 5, 9, 11 cm → Çeşitkenar üçgen]], cevap_deger: [Eş / İkiz / Çeşit])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 21.6mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[3\. çizimdeki yarıçaplar değiştirilmeden yalnızca merkezler arası uzaklık değiştirilerek ikizkenar üçgen oluşturulmak isteniyor. Merkezler arası uzaklık kaç santimetre olabilir? Olası değerleri eşit kenar koşulunu açıklayarak yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(4 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 62mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[İki kenarın eşit olması gerekir.] \
#box(inset: (bottom: 2.2pt))[Uzaklık, yarıçaplardan birine eşit olur:] \
#box(inset: (bottom: 2.2pt))[5 cm (5, 5, 9)   veya   9 cm (5, 9, 9)]], cevap_deger: [5 cm veya 9 cm])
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
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Arkeolojik Kazı Alanı] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.1]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#D97706")), box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#D97706"))[Orta])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[10 puan]])]
)
  #v(2mm)
  Bir arkeolojik kazıda dikdörtgen biçimindeki çalışma alanının çevresi, 26 m uzunluğundaki şeridin tamamı kullanılarak bir kez çevrilecektir. Alanın kenar uzunlukları metre cinsinden birer doğal sayıdır.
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Alanın kısa ve uzun kenarı için olası bütün uzunlukları bir tablo yaparak gösteriniz.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(7 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 64mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Kısa + uzun = 26 ÷ 2 = 13 m] \
#box(inset: (bottom: 2.2pt))[1 ve 12  •  2 ve 11  •  3 ve 10] \
#box(inset: (bottom: 2.2pt))[4 ve 9   •  5 ve 8   •  6 ve 7  (6 çift)]], cevap_deger: [6 farklı çift])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Kazı ekibi, uzun kenarın kısa kenarın 2 katından 1 m fazla olmasını istiyor. Tablonuzdan yararlanarak uygun kenar uzunluklarını bulunuz ve gerekçesini yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(3 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 64mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Kısa kenarın 2 katının 1 fazlası uzun kenar olmalı:] \
#box(inset: (bottom: 2.2pt))[4 × 2 + 1 = 9 m  ✓] \
#box(inset: (bottom: 2.2pt))[Kısa kenar 4 m, uzun kenar 9 m.]], cevap_deger: [4 m ve 9 m])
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
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[8]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[Güneş Paneli Sahası] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.2]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[#stack(dir: ltr, spacing: 2.2pt, box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("#DC2626")), h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("#DC2626"))[Zor])], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[15 puan]])]
)
  #v(2mm)
  #grid(columns: (1fr, 50%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [Şekildeki kareli zemin, bir güneş enerjisi santralinde panel döşenecek dikdörtgen biçimindeki alanı göstermektedir. Her birim karenin alanı 1 m#super[2]’dir ve her birim kareye bir panel yerleştirilecektir. K ve L ile gösterilen boyalı bölgelere paneller döşenmiştir, diğer birim kareler boştur.],
  [#align(center)[#image("../assets/g5_s8_gunes_paneli_3d.png", width: 100%)]]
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
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[a)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Zeminin tamamının alanını (birim kareleri tek tek saymadan) ve K ile L bölgelerinin alanlarını bularak hangisinin kaç m#super[2] fazla olduğunu yazınız.] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(10 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 44mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Tüm alan: 7 × 12 = 84 m#super[2]] \
#box(inset: (bottom: 2.2pt))[K = 4 × 5 = 20 m#super[2]   •   L = 3 × 7 = 21 m#super[2]] \
#box(inset: (bottom: 2.2pt))[L bölgesi, K’den 21 − 20 = 1 m#super[2] fazladır.]], cevap_deger: [84 m#super[2], L 1 m#super[2] fazla])
]],
  [#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: 17.8mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: 8.6pt, fill: tema_koyu)[b)] #h(1mm) #text(size: 7.9pt, weight: 700, fill: rgb("#1E293B"))[Zeminin tamamının kaplanması için kaç panel daha gerekir?] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[(5 p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  #kareli_alan(yukseklik: 44mm, genislik_cevap: 38mm, cozum_icerik: [#box(inset: (bottom: 2.2pt))[Döşenen panel: 20 + 21 = 41] \
#box(inset: (bottom: 2.2pt))[Gereken panel: 84 − 41 = 43]], cevap_deger: [43 panel])
]]
)
]

#v(1fr)
#line(length: 100%, stroke: 0.5pt + rgb("#E2E8F0"))
#v(1fr)
