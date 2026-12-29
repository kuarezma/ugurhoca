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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[7\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 5 • Yazılıya Hazırlık Sınavı]],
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
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı] \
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
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Dağ Teleferiği] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.7.1.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[14 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir dağ teleferiğinin alt istasyonunda hava sıcaklığı #box[#tam_kesir[4][1][2]] °C ölçülüyor. Teleferik hattı boyunca her 100 m yükseldikçe hava sıcaklığı #box[#kesir[3][5]] °C azalıyor. Üst istasyon, alt istasyondan 1500 m daha yüksektedir.],
  [#align(center)[#image("../assets/g7_s1_teleferik_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Üst istasyondaki hava sıcaklığı kaç °C’dir?], "7 p", yukseklik: 38mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Hat üzerindeki seyir terasında hava sıcaklığı #box[#text(weight: 600)[−]#h(0.25pt)#kesir[3][10]] °C ölçülüyor. Seyir terası, alt istasyondan kaç metre daha yüksektedir?], "7 p", yukseklik: 38mm, baslik_yukseklik: 11.5mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  Bir arıcı, kovanlarından 36 kg bal elde ediyor. Balın #box[#kesir[2][9]] kadarını ailesi için ayırıyor. Kalan balın tamamını, her birine #box[#kesir[7][8]] kg bal koyarak eş kavanozlara dolduruyor.
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Arıcı kaç kavanoz bal doldurmuştur?], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Arıcı, doldurduğu kavanozların #box[#kesir[3][4]] kadarını tanesi 212,50 TL’den, geri kalanını tanesi 187,50 TL’den satıyor. Arıcının bu satıştan elde ettiği toplam para kaç TL’dir?], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Görselde dikdörtgenler prizması biçiminde şeffaf bir kutu ve içine yerleştirilmiş eş birim küpler verilmiştir. Küpler, kutunun tabanında arka ve sol kenar boyunca bir duvardan diğerine kadar aralıksız dizilmiştir. Sağ arka köşede ise küpler tabandan kutunun üst yüzüne kadar üst üste konmuştur.],
  [#align(center)[#image("../assets/g7_s3_birim_kup_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Kutu tamamen dolduğunda, görseldeki küpler de dâhil, içinde toplam kaç birim küp bulunur? Bir katmandaki küp sayısından yararlanarak bulunuz.], "7 p", yukseklik: 38mm, baslik_yukseklik: 20mm),
  alt_madde_karti("b)", [Kutu boşaltılıyor ve 4 birim küpün 2 × 2 × 1 biçiminde birleştirilmesiyle oluşan eş bloklarla boşluk kalmadan dolduruluyor. Kaç blok kullanılır? Blok sayısının birim küp sayısından neden farklı olduğunu açıklayınız.], "7 p", yukseklik: 38mm, baslik_yukseklik: 20mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir mum atölyesinde dikdörtgenler prizması biçiminde iki farklı mum üretiliyor. A mumunun taban ayrıtları 8 cm ve 6 cm, yüksekliği 15 cm’dir. B mumunun taban ayrıtları 10 cm ve 9 cm’dir. İki mumun hacimleri birbirine eşittir. (Çizim ölçekli değildir.)],
  [#align(center)[#image("../assets/g7_s4_mumlar_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [B mumunun yüksekliği kaç cm’dir?], "7 p", yukseklik: 38mm, baslik_yukseklik: 20mm),
  alt_madde_karti("b)", [Atölye, A mumunun yüksekliğini değiştirmeden iki taban ayrıtını da 2 katına çıkararak yeni bir mum tasarlıyor. Yeni mumun hacmi, A mumunun hacminin kaç katıdır? Hacim bağıntısını kullanarak gösteriniz.], "7 p", yukseklik: 38mm, baslik_yukseklik: 20mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir okulun bahçesindeki depoda 1,2 m#super[3] yağmur suyu birikmiştir. Öğrenciler bu suyla, her biri 16 L su alan 45 sulama bidonunu tamamen dolduruyor. Depoda kalan suyu ise fideleri sulamak için kullanacaklardır. (Görsel temsilîdir.)],
  [#align(center)[#image("../assets/g7_s5_yagmur_depo_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Bidonlar doldurulduktan sonra depoda kaç dm#super[3] su kalır?], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Depoda kalan suyun tamamı, 750 mL su alan ölçülü bir şişeyle fidelere veriliyor. Her fideye bir dolu şişe su verildiğine göre kaç fide sulanır?], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir öğrenci, bitkileri için dikdörtgenler prizması biçiminde üstü açık bir cam teraryum yapıyor. Teraryumun taban ayrıtları 60 cm ve 30 cm, yüksekliği 40 cm’dir. Camın kalınlığı önemsenmeyecektir.],
  [#align(center)[#image("../assets/g7_s6_teraryum_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Teraryumun yapımında kullanılan camın alanı toplam kaç cm#super[2]’dir?], "7 p", yukseklik: 40mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Boş teraryuma 27 L toprak dökülüp toprağın üst yüzeyi düz hâle getiriliyor. Toprağın üst yüzeyi, teraryumun üst kenarından kaç cm aşağıda kalır?], "8 p", yukseklik: 40mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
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
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir sanat salonunda heykel sergilemek için içi dolu beton bir kaide yapılıyor. Kaide, üst üste konmuş iki dikdörtgenler prizmasından oluşuyor. Alttaki prizmanın taban ayrıtları 10 dm ve 6 dm, yüksekliği 3 dm’dir. Üstteki prizmanın taban ayrıtları 5 dm ve 4 dm, yüksekliği 6 dm’dir. Üstteki prizmanın tabanının tamamı, alttaki prizmanın üst yüzüne oturmaktadır.],
  [#align(center)[#image("../assets/g7_s7_kaide_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Kaidenin hacmi kaç dm#super[3]’tür?], "6 p", yukseklik: 82mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Kaide zemine yerleştirildikten sonra dışarıdan görünen bütün yüzeyleri boyanıyor. Zemine değen yüz ile iki prizmanın birbirine değen bölümleri boyanmıyor. Boyanan yüzeyin alanı kaç dm#super[2]’dir?], "9 p", yukseklik: 82mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)
