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
      align(center)[ugurhoca.com • 7. Sınıf MEB Senaryo 5],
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
    if i < z { text(fill: rgb("#4338CA"), size: 8pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 8pt)[○] }
  )
  items.join()
}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("#A5B4FC"),
  fill: rgb("#EEF2FF"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[2026–2027 EĞİTİM ÖĞRETİM YILI • 1\. DÖNEM 2. YAZILIYA HAZIRLIK] \
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("#3730A3"))[7. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("#4338CA"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[MEB Senaryo 5]] \
      #text(size: 7.8pt, fill: rgb("#334155"))[7 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÖĞRENCİ NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#4338CA"))[ugurhoca.com]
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
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#3730A3"))[*Puanım:* #h(8pt) / 100]],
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
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Dağ Teleferiği] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.1.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Bir dağ teleferiğinin alt istasyonunda hava sıcaklığı #box[#tam_kesir[4][1][2]] °C ölçülüyor. Teleferik hattı boyunca her 100 m yükseldikçe hava sıcaklığı #box[#kesir[3][5]] °C azalıyor. Üst istasyon, alt istasyondan 1500 m daha yüksektedir.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Üst istasyondaki hava sıcaklığı kaç °C’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Hat üzerindeki seyir terasında hava sıcaklığı #box[−#kesir[3][10]] °C ölçülüyor. Seyir terası, alt istasyondan kaç metre daha yüksektedir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s1_teleferik_3d.png", width: 100%)]],
)

  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Arıcının Bal Kavanozları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.1.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  Bir arıcı, kovanlarından 36 kg bal elde ediyor. Balın #box[#kesir[2][9]] kadarını ailesi için ayırıyor. Kalan balın tamamını, her birine #box[#kesir[7][8]] kg bal koyarak eş kavanozlara dolduruyor.


#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Arıcı kaç kavanoz bal doldurmuştur? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Arıcı, doldurduğu kavanozların #box[#kesir[3][4]] kadarını tanesi 212,50 TL’den, geri kalanını tanesi 187,50 TL’den satıyor. Arıcının bu satıştan elde ettiği toplam para kaç TL’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Şeffaf Kutu ve Birim Küpler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.3] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Görselde dikdörtgenler prizması biçiminde şeffaf bir kutu ve içine yerleştirilmiş eş birim küpler verilmiştir. Küpler, kutunun tabanında arka ve sol kenar boyunca bir duvardan diğerine kadar aralıksız dizilmiştir. Sağ arka köşede ise küpler tabandan kutunun üst yüzüne kadar üst üste konmuştur.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Kutu tamamen dolduğunda, görseldeki küpler de dâhil, içinde toplam kaç birim küp bulunur? Bir katmandaki küp sayısından yararlanarak bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Kutu boşaltılıyor ve 4 birim küpün 2 × 2 × 1 biçiminde birleştirilmesiyle oluşan eş bloklarla boşluk kalmadan dolduruluyor. Kaç blok kullanılır? Blok sayısının birim küp sayısından neden farklı olduğunu açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s3_birim_kup_3d.png", width: 100%)]],
)

  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Mum Atölyesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Bir mum atölyesinde dikdörtgenler prizması biçiminde iki farklı mum üretiliyor. A mumunun taban ayrıtları 8 cm ve 6 cm, yüksekliği 15 cm’dir. B mumunun taban ayrıtları 10 cm ve 9 cm’dir. İki mumun hacimleri birbirine eşittir. (Çizim ölçekli değildir.)
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* B mumunun yüksekliği kaç cm’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Atölye, A mumunun yüksekliğini değiştirmeden iki taban ayrıtını da 2 katına çıkararak yeni bir mum tasarlıyor. Yeni mumun hacmi, A mumunun hacminin kaç katıdır? Hacim bağıntısını kullanarak gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s4_mumlar_3d.png", width: 100%)]],
)

  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Yağmur Suyu Deposu] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Bir okulun bahçesindeki depoda 1,2 m#super[3] yağmur suyu birikmiştir. Öğrenciler bu suyla, her biri 16 L su alan 45 sulama bidonunu tamamen dolduruyor. Depoda kalan suyu ise fideleri sulamak için kullanacaklardır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Bidonlar doldurulduktan sonra depoda kaç dm#super[3] su kalır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Depoda kalan suyun tamamı, 750 mL su alan ölçülü bir şişeyle fidelere veriliyor. Her fideye bir dolu şişe su verildiğine göre kaç fide sulanır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s5_yagmur_depo_3d.png", width: 100%)]],
)

  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Üstü Açık Cam Teraryum] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.6] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Bir öğrenci, bitkileri için dikdörtgenler prizması biçiminde üstü açık bir cam teraryum yapıyor. Teraryumun taban ayrıtları 60 cm ve 30 cm, yüksekliği 40 cm’dir. Camın kalınlığı önemsenmeyecektir.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Teraryumun yapımında kullanılan camın alanı toplam kaç cm#super[2]’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Boş teraryuma 27 L toprak dökülüp toprağın üst yüzeyi düz hâle getiriliyor. Toprağın üst yüzeyi, teraryumun üst kenarından kaç cm aşağıda kalır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s6_teraryum_3d.png", width: 100%)]],
)

  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[7]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Sergi Kaidesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.6] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(4pt)
  #grid(
  columns: (1fr, 42%),
  gutter: 10pt,
  align: top,
  [
    Bir sanat salonunda heykel sergilemek için içi dolu beton bir kaide yapılıyor. Kaide, üst üste konmuş iki dikdörtgenler prizmasından oluşuyor. Alttaki prizmanın taban ayrıtları 10 dm ve 6 dm, yüksekliği 3 dm’dir. Üstteki prizmanın taban ayrıtları 5 dm ve 4 dm, yüksekliği 6 dm’dir. Üstteki prizmanın tabanının tamamı, alttaki prizmanın üst yüzüne oturmaktadır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Kaidenin hacmi kaç dm#super[3]’tür? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Kaide zemine yerleştirildikten sonra dışarıdan görünen bütün yüzeyleri boyanıyor. Zemine değen yüz ile iki prizmanın birbirine değen bölümleri boyanmıyor. Boyanan yüzeyin alanı kaç dm#super[2]’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(9 puan)]]
  ],
  [#align(center)[#image("../assets/g7_s7_kaide_3d.png", width: 100%)]],
)

  #v(24mm)
]
