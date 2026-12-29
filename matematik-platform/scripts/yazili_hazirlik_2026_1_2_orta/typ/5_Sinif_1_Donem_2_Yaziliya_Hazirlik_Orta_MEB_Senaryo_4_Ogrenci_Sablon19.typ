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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[5\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 4 • Yazılıya Hazırlık Sınavı]],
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
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı] \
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
  #if not false [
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

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Defne’nin model setinde 20 eş uzunlukta ahşap çubuk ve 20 bağlantı küresi vardır. Defne, çokgen çerçeveler yaparken her kenar için bir çubuk, her köşe için bir küre kullanıyor. Görseldeki turuncu ve mavi çerçeveleri bu setin parçalarıyla yapmıştır. Çerçevelerin ortak çubuğu veya küresi yoktur.],
  [#align(center)[#image("../assets/g5_s1_cokgenler_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Turuncu ve mavi çerçevelerin hangi çokgenler olduğunu yazınız. Bu iki çerçeve yapıldıktan sonra sette kaç çubuk ve kaç küre kaldığını bulunuz.], "8 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Defne, kalan çubuk ve kürelerin tamamını kullanarak birbirinden ayrı iki çokgen çerçeve daha yapacaktır. Bu iki çokgen hangileri olabilir? Tüm durumları nedenleriyle yazınız.], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Kuzey, dinamik geometri yazılımında A ve B merkezli iki çember çiziyor. A merkezli çemberin yarıçapı 10 cm, B merkezli çemberin yarıçapı 7 cm, merkezler arasındaki uzaklık ise 13 cm’dir. Çemberler iki noktada kesişmektedir. Kuzey, kesişim noktalarından birine C adını verip ABC üçgenini oluşturuyor. Görselde bu çizimin modeli verilmiştir.],
  [#align(center)[#image("../assets/g5_s2_cemberler_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [ABC üçgeninin kenar uzunluklarını nedenleriyle yazınız. Üçgenin çevresini bulunuz ve üçgeni kenarlarına göre sınıflandırınız.], "10 p", yukseklik: 42mm, baslik_yukseklik: 24mm),
  alt_madde_karti("b)", [Kuzey, A merkezli çemberin yarıçapını ve merkezler arasındaki uzaklığı değiştirmeden yalnızca B merkezli çemberin yarıçapını değiştiriyor. Yeni kesişim noktalarından biri yine C olarak alındığında oluşan yeni ABC üçgeninin ikizkenar olması için B merkezli çemberin yarıçapı kaç santimetre olabilir? Tüm değerleri bulunuz ve her durumda üçgenin çevresini hesaplayınız.], "10 p", yukseklik: 42mm, baslik_yukseklik: 24mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir barajın kontrol odasındaki görevli, barajda biriken su miktarını metreküp cinsinden not ediyor. Görevli, mart ayındaki miktarı deftere yazıyla “üç yüz kırk milyon yetmiş bin altı yüz beş” olarak yazmıştır. Nisan ayında ise dijital göstergede 352 008 040 sayısını okumuştur.],
  [#align(center)[#image("../assets/g5_s3_baraj_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Mart ayında not edilen sayıyı rakamlarla, bölüklerine ayırarak yazınız.], "7 p", yukseklik: 48mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Nisan ayında göstergede görülen sayının okunuşunu yazınız. Bu sayıdaki 5 rakamının bulunduğu basamağın adını ve bu rakamın basamak değerini belirtiniz.], "8 p", yukseklik: 48mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  Öğretmen, tahtaya yazıyla “yirmi altı milyon dört bin elli sekiz” sayısını yazıyor. Kerem bu sayıyı defterine rakamlarla 26 040 058 olarak geçiriyor. Öğretmen daha sonra başka bir sayının her bölüğündeki sayıyı aşağıdaki tabloda veriyor.
  #v(2.5mm)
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
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Kerem’in yazdığı sayının okunuşunu yazınız. Kerem’in hatasını açıklayarak tahtadaki sayıyı rakamlarla doğru biçimde yazınız.], "8 p", yukseklik: 42mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Tabloda bölükleri verilen sayıyı rakamlarla yazınız. Bu sayının kaç basamaklı olduğunu ve okunuşunu belirtiniz.], "7 p", yukseklik: 42mm, baslik_yukseklik: 11.5mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  Bir tramvay hattında hafta içi her gün 36 sefer, cumartesi ve pazar günlerinin her birinde 24 sefer yapılmaktadır. Bir seferde 18 km yol gidilmektedir. Hatta 6 tramvay çalışmakta ve hafta boyunca tramvayların her biri seferlerde eşit uzunlukta yol gitmektedir.
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Bu hatta bir haftada toplam kaç sefer yapılır?], "7 p", yukseklik: 60mm, baslik_yukseklik: 9mm),
  alt_madde_karti("b)", [Seferlerde bir tramvayın bir haftada gittiği yol kaç kilometredir?], "8 p", yukseklik: 60mm, baslik_yukseklik: 9mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir fırıncı, bir günde her biri görseldeki gibi dizilmiş 35 tepsi poğaça pişiriyor. Poğaçaların tamamını her kutuya tam 12 poğaça koyarak kutulara yerleştiriyor. Kutuların 46 tanesini gündüz, tanesi 180 TL’den satıyor. Kalan kutuların tamamını ise akşam indirim yaparak tanesi 150 TL’den satıyor. Fırıncının bu poğaçalar için yaptığı toplam gider 7450 TL’dir.],
  [#align(center)[#image("../assets/g5_s6_pogaca_tepsi_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Fırıncı o gün toplam kaç poğaça pişirmiş ve kaç kutu doldurmuştur?], "8 p", yukseklik: 48mm, baslik_yukseklik: 9mm),
  alt_madde_karti("b)", [Fırıncının bu satıştan elde ettiği kâr kaç Türk lirasıdır?], "12 p", yukseklik: 48mm, baslik_yukseklik: 9mm),
)
]

#v(5.5mm)
