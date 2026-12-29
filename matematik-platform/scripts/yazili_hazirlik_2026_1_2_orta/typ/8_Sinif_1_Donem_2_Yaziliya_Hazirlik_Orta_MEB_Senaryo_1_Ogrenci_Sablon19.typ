#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#047857")
#let tema_koyu = rgb("#065F46")
#let tema_acik = rgb("#ECFDF5")
#let tema_kenar = rgb("#6EE7B7")
#let kutu_baslik = rgb("#D1FAE5")
#let kutu_kenar = rgb("#A7F3D0")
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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[8\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 1 • Yazılıya Hazırlık Sınavı]],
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
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[8]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı] \
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\. Dönem 2\. Yazılı • MEB Senaryo 1 • 11 soru • 100 puan • Orta Düzey • 40 dk]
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
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Fırın Tabelası] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.4]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir fırının dikdörtgen biçimindeki ahşap tabelasının uzun kenarı 5#kok[6] dm, kısa kenarı 2#kok[3] dm’dir. Fırıncı, vitrin için bu tabelayla aynı alana sahip, yine dikdörtgen biçiminde ikinci bir tabela yaptıracaktır.],
  [#align(center)[#image("../assets/g8_s1_tabela_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Ahşap tabelanın alanının kaç desimetrekare olduğunu a#kok[b] biçiminde bulunuz. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.)], "5 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [İkinci tabelanın bir kenarı #kok[50] dm olduğuna göre diğer kenarının uzunluğu kaç desimetredir?], "4 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[2]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Marangozun Çıtaları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir marangoz; uzunlukları #kok[108] dm, #kok[75] dm ve #kok[27] dm olan üç ahşap çıtayı aralarında boşluk kalmadan ve üst üste gelmeden uç uca yapıştırarak tek bir uzun çıta elde ediyor. (Kesim payı dikkate alınmayacaktır.) (Görsel temsilîdir, ölçekli değildir.)],
  [#align(center)[#image("../assets/g8_s2_citalar_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Elde edilen uzun çıtanın boyu kaç desimetredir? Sonucu a#kok[b] biçiminde yazınız. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.)], "5 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Marangoz bu uzun çıtadan #kok[48] dm ve #kok[12] dm uzunluğunda iki parça kesip ayırıyor. Geriye kalan çıtanın boyu kaç desimetredir?], "4 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[3]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kare Masa Örtüsü] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.1.3.7]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Üst yüzeyi kare biçiminde ve alanı 0,81 m#super[2] olan bir masanın üzerine, alanı 1,44 m#super[2] olan kare biçiminde bir örtü seriliyor. Örtünün kenarları masanın kenarlarına paraleldir ve örtü masanın dört kenarından eşit miktarda sarkmaktadır.],
  [#align(center)[#image("../assets/g8_s3_masa_ortu_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Örtünün ve masanın üst yüzeyinin birer kenar uzunluğunu metre cinsinden bulunuz.], "5 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Örtü düz kabul edildiğinde, masanın her bir kenarından dik doğrultuda kaç santimetre taşmaktadır?], "4 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[4]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Bisiklet Kiralama İstasyonları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir belediyenin Sahil ve Park istasyonlarından beş gün boyunca kiralanan bisiklet sayıları aşağıdaki çizgi grafiğinde gösterilmiştir.
#v(2.5pt)
#align(center)[#image("../assets/g8_s4_cizgi_grafigi.svg", width: 82%)]
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Sahil istasyonundan kiralanan bisiklet sayısının Park istasyonundan kiralanan bisiklet sayısından fazla olduğu günleri ve bu günlerin her birindeki farkı yazınız.], "5 p", yukseklik: 32mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Beş günün sonunda hangi istasyondan toplam kaç bisiklet daha fazla kiralanmıştır?], "4 p", yukseklik: 32mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[5]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kütüphanede Ödünç Alınan Kitaplar] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.2]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir ilçe kütüphanesinden bir hafta içinde ödünç alınan 120 kitabın türlerine göre dağılımı aşağıdaki daire grafiğinde verilmiştir. Grafikte her türe ait merkez açının ölçüsü yazılıdır.
#v(2.5pt)
#align(center)[#image("../assets/g8_s5_daire_ve_bos_sutun.svg", width: 82%)]
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Her bir türden kaç kitap ödünç alındığını bulunuz.], "6 p", yukseklik: 32mm, baslik_yukseklik: 9mm),
  alt_madde_karti("b)", [Bulduğunuz verileri, verilen boş eksenler üzerinde sütun grafiği ile gösteriniz.], "4 p", yukseklik: 32mm, baslik_yukseklik: 9mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[6]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Seradaki Saksılar] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.4.1.2]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir serada lavanta, menekşe, sardunya ve kaktüs olmak üzere toplam 180 saksı bitki vardır. Bitki türlerine göre saksı sayıları tabloda verilmiş, sardunya saksılarının sayısı yazılmamıştır. Bu veriler daire grafiği ile gösterilecektir.],
  [#align(center)[#image("../assets/g8_s6_sera_saksilar_3d.png", width: 96%)]],
)
  #v(2.5mm)
  #grid(
  columns: (1.15fr, 1fr),
  gutter: 8pt,
  align: horizon,
  [#align(center)[
  #table(
    columns: (auto, auto),
    rows: (auto, auto, auto, auto, auto, auto),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Bitki türü]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Saksı sayısı]],
    [#text(size: 7.8pt, weight: 600)[Lavanta]], [#text(size: 7.8pt, weight: 600)[60]], [#text(size: 7.8pt, weight: 600)[Menekşe]], [#text(size: 7.8pt, weight: 600)[45]], [#text(size: 7.8pt, weight: 600)[Sardunya]], [#text(size: 7.8pt, weight: 600)[?]], [#text(size: 7.8pt, weight: 600)[Kaktüs]], [#text(size: 7.8pt, weight: 600)[35]], [#text(size: 7.8pt, weight: 600)[Toplam]], [#text(size: 7.8pt, weight: 600)[180]]
  )
]],
  [#align(center)[
  #stack(
    dir: ttb,
    spacing: 3pt,
    box(width: 4.3cm, height: 4.3cm)[
      #place(center + horizon, circle(radius: 2.0cm, fill: white, stroke: 1.15pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2.0pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 6.9pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]],
)
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Sardunya saksılarının sayısını ve dört bitki türünün daire grafiğindeki merkez açılarının ölçülerini bulunuz.], "6 p", yukseklik: 24mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Bu verilere ait daire grafiğini çiziniz; her dilime bitki türünü ve merkez açısının ölçüsünü yazınız.], "4 p", yukseklik: 24mm, baslik_yukseklik: 11.5mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[7]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Numaralı Ahşap Küpler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[8 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Görseldeki eş büyüklükteki ahşap küplerin ön yüzlerinde birbirinden farklı sayılar yazılıdır. Küplerin tamamı bir torbaya konuluyor ve torbadan rastgele bir küp çekiliyor.
#v(2pt)
#align(center)[#image("../assets/g8_s7_ahsap_kupler_3d.png", width: 60%)]
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Çekilen küpün üzerinde yazan sayı için tüm olası durumları yazınız ve olası durum sayısını belirtiniz.], "4 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [“Çekilen küpün üzerindeki sayının karekökünün bir doğal sayı olması” olayına ait olası durumları yazınız ve sayısını belirtiniz.], "4 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[8]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Tepsideki Renkli Küreler] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.2]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[8 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir tepside renkleri dışında özdeş 5 kırmızı, 5 mavi, 3 sarı ve 2 yeşil küre vardır. Kürelerin tamamı boş bir torbaya konuluyor ve torbadan rastgele bir küre çekiliyor.],
  [#align(center)[#image("../assets/g8_s8_kureler_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Çekilme olasılıkları eşit olan iki rengi ve çekilme olasılığı en az olan rengi nedenleriyle yazınız.], "4 p", yukseklik: 48mm, baslik_yukseklik: 20mm),
  alt_madde_karti("b)", [İlk durumdaki torbaya yalnızca, mevcut kürelerle renkleri dışında özdeş yeşil küreler eklenecektir. Yeşil küre çekilme olasılığının kırmızı küre çekilme olasılığından daha fazla olması için torbaya en az kaç yeşil küre eklenmelidir?], "4 p", yukseklik: 48mm, baslik_yukseklik: 20mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[9]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Spor Salonu Dolapları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir spor salonunda 1’den 24’e kadar numaralandırılmış 24 eş dolap vardır. Her dolabın numarası farklıdır. Salona gelen bir sporcuya bu dolaplardan biri eşit olasılıkla rastgele veriliyor.],
  [#align(center)[#image("../assets/g8_s9_dolaplar_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Sporcuya verilen dolabın numarasının asal sayı olma olasılığını en sade biçimde bulunuz.], "5 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Sporcuya verilen dolabın numarasının 24’ün bir çarpanı olma olasılığını en sade biçimde bulunuz.], "4 p", yukseklik: 48mm, baslik_yukseklik: 11.5mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[10]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Atölye Çalışmaları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.5.1.5]],
    zorluk_rozet(3, "Zor"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[10 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir okulda hafta sonu atölyelerine katılan 7. ve 8. sınıf öğrencilerinin sayıları tabloda verilmiştir. Her öğrenci yalnızca bir atölyeye katılmıştır. Atölyelere katılan tüm öğrenciler arasından eşit olasılıkla rastgele bir öğrenci seçiliyor.
  #v(2.5mm)
  #align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    rows: (auto, auto, auto),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Sınıf]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Robotik]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Seramik]], table.cell(fill: rgb("#D1FAE5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#065F46"))[Satranç]],
    [#text(size: 7.8pt, weight: 600)[7\. sınıf]], [#text(size: 7.8pt, weight: 600)[9]], [#text(size: 7.8pt, weight: 600)[14]], [#text(size: 7.8pt, weight: 600)[7]], [#text(size: 7.8pt, weight: 600)[8\. sınıf]], [#text(size: 7.8pt, weight: 600)[12]], [#text(size: 7.8pt, weight: 600)[6]], [#text(size: 7.8pt, weight: 600)[12]]
  )
]
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Seçilen öğrencinin Robotik atölyesine katılmış olma olasılığını en sade biçimde bulunuz.], "5 p", yukseklik: 42mm, baslik_yukseklik: 11.5mm),
  alt_madde_karti("b)", [Seçilen öğrencinin 8. sınıfta okuyan ve Seramik atölyesine katılmamış bir öğrenci olma olasılığını en sade biçimde bulunuz.], "5 p", yukseklik: 42mm, baslik_yukseklik: 11.5mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[11]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Cebir Karoları] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[M.8.2.1.1]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[9 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Görseldeki cebir karolarında büyük kare karonun alanı x#super[2], dikdörtgen karonun alanı x ve küçük kare karonun alanı 1 birimkaredir. Masada 2 tane x#super[2] karosu, 4 tane x karosu ve 6 tane 1 karosu bulunmaktadır.],
  [#align(center)[#image("../assets/g8_s11_cebir_karo_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Karoların toplam alanını gösteren cebirsel ifadeyi en sade biçimde yazınız. Bu ifadenin terim sayısını, değişkenli terimlerin katsayılarını ve sabit terimini belirtiniz.], "5 p", yukseklik: 82mm, baslik_yukseklik: 24mm),
  alt_madde_karti("b)", [Karoların tamamı, her karo türü iki grup arasında eşit paylaştırılarak iki eş gruba ayrılıyor. Bir gruptaki karoların toplam alanını gösteren cebirsel ifadeyi yazınız. Ardından tüm karoların toplam alanını, bu ifadeyi kullanarak bir doğal sayı ile parantezli bir ifadenin çarpımı biçiminde gösteriniz.], "4 p", yukseklik: 82mm, baslik_yukseklik: 24mm),
)
]

#v(5.5mm)
