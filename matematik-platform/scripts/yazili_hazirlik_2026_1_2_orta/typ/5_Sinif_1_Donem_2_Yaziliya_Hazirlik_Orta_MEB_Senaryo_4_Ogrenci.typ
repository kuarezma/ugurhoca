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
      align(center)[ugurhoca.com • 5. Sınıf MEB Senaryo 4],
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
    if i < z { text(fill: rgb("#0F766E"), size: 8pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 8pt)[○] }
  )
  items.join()
}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("#5EEAD4"),
  fill: rgb("#F0FDFA"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[2026–2027 EĞİTİM ÖĞRETİM YILI • 1\. DÖNEM 2. YAZILIYA HAZIRLIK] \
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("#115E59"))[5. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("#0F766E"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[MEB Senaryo 4]] \
      #text(size: 7.8pt, fill: rgb("#334155"))[6 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÖĞRENCİ NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#0F766E"))[ugurhoca.com]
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
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#115E59"))[*Puanım:* #h(8pt) / 100]],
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
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Çubuk ve Küre Atölyesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.3.6] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  Defne’nin model setinde 20 eş uzunlukta ahşap çubuk ve 20 bağlantı küresi vardır. Defne, çokgen çerçeveler yaparken her kenar için bir çubuk, her köşe için bir küre kullanıyor. Görseldeki turuncu ve mavi çerçeveleri bu setin parçalarıyla yapmıştır. Çerçevelerin ortak çubuğu veya küresi yoktur.
#v(3pt)
#align(center)[#image("../assets/g5_s1_cokgenler_3d.png", width: 46%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Turuncu ve mavi çerçevelerin hangi çokgenler olduğunu yazınız. Bu iki çerçeve yapıldıktan sonra sette kaç çubuk ve kaç küre kaldığını bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Defne, kalan çubuk ve kürelerin tamamını kullanarak birbirinden ayrı iki çokgen çerçeve daha yapacaktır. Bu iki çokgen hangileri olabilir? Tüm durumları nedenleriyle yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Kesişen Çemberler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.3.7] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  Kuzey, dinamik geometri yazılımında A ve B merkezli iki çember çiziyor. A merkezli çemberin yarıçapı 10 cm, B merkezli çemberin yarıçapı 7 cm, merkezler arasındaki uzaklık ise 13 cm’dir. Çemberler iki noktada kesişmektedir. Kuzey, kesişim noktalarından birine C adını verip ABC üçgenini oluşturuyor. Görselde bu çizimin modeli verilmiştir.
#v(3pt)
#align(center)[#image("../assets/g5_s2_cemberler_3d.png", width: 46%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* ABC üçgeninin kenar uzunluklarını nedenleriyle yazınız. Üçgenin çevresini bulunuz ve üçgeni kenarlarına göre sınıflandırınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  - *b)* Kuzey, A merkezli çemberin yarıçapını ve merkezler arasındaki uzaklığı değiştirmeden yalnızca B merkezli çemberin yarıçapını değiştiriyor. Yeni kesişim noktalarından biri yine C olarak alındığında oluşan yeni ABC üçgeninin ikizkenar olması için B merkezli çemberin yarıçapı kaç santimetre olabilir? Tüm değerleri bulunuz ve her durumda üçgenin çevresini hesaplayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Baraj Göstergesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  #grid(
  columns: (1fr, 36%),
  gutter: 10pt,
  align: top,
  [
    Bir barajın kontrol odasındaki görevli, barajda biriken su miktarını metreküp cinsinden not ediyor. Görevli, mart ayındaki miktarı deftere yazıyla “üç yüz kırk milyon yetmiş bin altı yüz beş” olarak yazmıştır. Nisan ayında ise dijital göstergede 352 008 040 sayısını okumuştur.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Mart ayında not edilen sayıyı rakamlarla, bölüklerine ayırarak yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Nisan ayında göstergede görülen sayının okunuşunu yazınız. Bu sayıdaki 5 rakamının bulunduğu basamağın adını ve bu rakamın basamak değerini belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  ],
  [#align(center)[#image("../assets/g5_s3_baraj_3d.png", width: 100%)]],
)

  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Bölükleri Doğru Yerleştirme] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.1.1] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  Öğretmen, tahtaya yazıyla “yirmi altı milyon dört bin elli sekiz” sayısını yazıyor. Kerem bu sayıyı defterine rakamlarla 26 040 058 olarak geçiriyor. Öğretmen daha sonra başka bir sayının her bölüğündeki sayıyı aşağıdaki tabloda veriyor.

#v(3pt)
#align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#F0FDFA") } else { white },
    table.header([*Milyarlar bölüğü*], [*Milyonlar bölüğü*], [*Binler bölüğü*], [*Birler bölüğü*]),
    [8], [34], [9], [72]
  )
]
#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Kerem’in yazdığı sayının okunuşunu yazınız. Kerem’in hatasını açıklayarak tahtadaki sayıyı rakamlarla doğru biçimde yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Tabloda bölükleri verilen sayıyı rakamlarla yazınız. Bu sayının kaç basamaklı olduğunu ve okunuşunu belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Tramvay Seferleri] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.1.2] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  Bir tramvay hattında hafta içi her gün 36 sefer, cumartesi ve pazar günlerinin her birinde 24 sefer yapılmaktadır. Bir seferde 18 km yol gidilmektedir. Hatta 6 tramvay çalışmakta ve bir haftanın sonunda seferlerde her tramvay eşit uzunlukta yol gitmiş olmaktadır.


#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Bu hatta bir haftada toplam kaç sefer yapılır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Seferlerde bir tramvayın bir haftada gittiği yol kaç kilometredir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#0F766E"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#115E59"))[Mahalle Fırını] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.5.1.2] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#5EEAD4"), fill: rgb("#F0FDFA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#115E59"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#5EEAD4"))
  #v(4pt)
  Bir fırıncı, bir günde her biri görseldeki gibi dizilmiş 35 tepsi poğaça pişiriyor. Poğaçaların tamamını her kutuya tam 12 poğaça koyarak kutulara yerleştiriyor. Kutuların 46 tanesini gündüz, tanesi 180 TL’den satıyor. Kalan kutuların tamamını ise akşam indirim yaparak tanesi 150 TL’den satıyor. Fırıncının bu poğaçalar için yaptığı toplam gider 7450 TL’dir.
#v(3pt)
#align(center)[#image("../assets/g5_s6_pogaca_tepsi_3d.png", width: 46%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Fırıncı o gün toplam kaç poğaça pişirmiş ve kaç kutu doldurmuştur? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Fırıncının bu satıştan elde ettiği kâr kaç Türk lirasıdır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(12 puan)]]
  #v(24mm)
]
