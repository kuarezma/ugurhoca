#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#3730A3")
#let tema_acik = rgb("#EEF2FF")
#let tema_kenar = rgb("#C7D2FE")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

#set page(
  paper: "a4",
  margin: (top: 7.5mm, bottom: 9.5mm, left: 10.5mm, right: 10.5mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(0.9mm)
    #grid(
      columns: (1.2fr, 1.3fr, 0.7fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN • Matematik Öğretmeni | ugurhoca.com]],
      [#text(font: font_metin, weight: 600, size: 6.9pt, fill: rgb("#64748B"))[6\. Sınıf • 1. Dönem 2. Yazılı (MEB Senaryo 1)]],
      [#text(font: font_baslik, weight: 800, size: 7.6pt, fill: tema)[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: 8.15pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.41em, spacing: 0.42em)

// Yatay çizgili sıfır-kayma kesir makroları (eğik kesir yasağı!)
#let kesir(pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(baseline: 30%, inset: (x: 1.1pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.8pt, y: 1.3pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 { (bottom: 0.78pt + renk) } else { none },
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#pay],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#payda]
  )
]

#let tam_kesir(tam, pay, payda, renk: rgb("#0F172A"), boyut: 0.90em) = box(inset: (x: 1.2pt))[
  #text(font: font_metin, weight: 700, fill: renk)[#tam]#h(1.2pt)#kesir(pay, payda, renk: renk, boyut: boyut)
]

#let devirli(rakam) = box(inset: (x: 0.4pt))[
  #overline(offset: -0.6pt, stroke: 0.7pt + rgb("#0F172A"))[#rakam]
]

// Üst bilgi başlığı
#rect(width: 100%, stroke: 1.1pt + tema, radius: 5pt, fill: tema_acik, inset: (x: 3.5mm, y: 2.3mm))[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 3mm,
    align: (left + horizon, left + horizon, right + horizon),
    [
      #box(width: 30pt, height: 30pt, radius: 5pt, fill: white, stroke: 0.7pt + tema_kenar, inset: 3pt)[
        #align(center + horizon)[#image("../assets/ugurhoca-amblem.svg", width: 22pt)]
      ]
    ],
    [
      #text(font: font_metin, size: 6.9pt, weight: 700, fill: rgb("#475569"), tracking: 0.35pt)[2026–2027 EĞİTİM-ÖĞRETİM YILI • AÇIK UÇLU] \
      #v(0.9mm)
      #text(font: font_baslik, size: 11.8pt, weight: 800, fill: tema)[6\. SINIF MATEMATİK — 1. DÖNEM 2. YAZILI] \
      #v(0.5mm)
      #text(font: font_metin, size: 7.55pt, weight: 700, fill: rgb("#334155"))[Öğrenci Sınav Kâğıdı • MEB Senaryo 1]
    ],
    [
      #box(fill: tema, radius: 4pt, inset: (x: 3.1mm, y: 2.2mm))[
        #align(center)[
          #text(font: font_baslik, size: 7.6pt, weight: 800, fill: white)[MEB SENARYO 1] \
          #v(0.75mm)
          #text(font: font_metin, size: 6.8pt, weight: 700, fill: white)[7 SORU • 100 PUAN]
        ]
      ]
    ]
  )
  
  #v(1.6mm)
  #rect(width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 3.2mm, y: 1.7mm))[
    #grid(
      columns: (1.65fr, 0.9fr, 0.8fr, 0.88fr),
      gutter: 2mm,
      align: horizon,
      [#text(size: 7.8pt, weight: 700, fill: rgb("#334155"))[Adı Soyadı:] #text(size: 7.8pt, fill: rgb("#94A3B8"))[………………………………………]],
      [#text(size: 7.8pt, weight: 700, fill: rgb("#334155"))[Sınıf / Şube:] #text(size: 7.8pt, fill: rgb("#94A3B8"))[…………]],
      [#text(size: 7.8pt, weight: 700, fill: rgb("#334155"))[Okul No:] #text(size: 7.8pt, fill: rgb("#94A3B8"))[…………]],
      [#align(right)[#box(stroke: 0.9pt + tema, radius: 3pt, inset: (x: 2.2mm, y: 0.8mm), fill: tema_acik)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema)[Puan: #h(7mm) / 100]]]]
    )
  ]
]

#v(1.4mm)
#text(size: 6.9pt, weight: 700, fill: rgb("#475569"))[*Yönerge:* Tüm sorular açık uçludur. İşlem adımlarınızı her sorunun altındaki boş alana düzenli ve okunaklı biçimde yazınız. Yalnızca sonuç yazılan çözümlerde tam puan verilmez.]
#v(1.8mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 1]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.5 • Ondalık gösterimlerde basamak değeri ve çözümleme]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.8mm)
  Bir botanik laboratuvarında hassas terazide tartılan tohum örneğinin kütlesi 5,308 gramdır. Laboratuvar görevlisi bu değeri deftere yanlışlıkla 5,38 gram olarak yazmıştır.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* 5,308 sayısını kesirlerden yararlanarak basamak değerlerine göre çözümleyiniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 5,308 sayısındaki 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Deftere yazılan sayıda 8 rakamının basamak değeri nasıl değişmiştir? Bu hata, kütlenin gerçek değerinden büyük mü küçük mü yazılmasına neden olmuştur? Açıklayınız.]
  #v(23mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 2]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.6 • Kesir–bölme ilişkisi, sonlu ve devirli ondalık gösterimler]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  #grid(columns: (1fr, 19%), gutter: 2.5mm, align: (left + top, center + horizon),
    [Bir atölyede üretilen fındık ezmesi farklı denemelerde özdeş kaplara eşit olarak ve hiç artmayacak biçimde paylaştırılıyor. İlk denemenin sonucu aşağıdaki tabloda verilmiştir.],
    [#image("../assets/g6_s2_findik_kaplari_3d.png", width: 100%)]
  )
  #v(1.2mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.1pt, fill: rgb("#3730A3"))[Fındık Ezmesi Paylaştırma ve Ondalık Gösterim Tablosu]
  #v(1.2mm)
  #table(
    columns: (auto, auto, auto, auto, auto, auto),
    rows: (auto, 29pt, 29pt, 29pt, 29pt),
    align: center + horizon,
    inset: (x: 9pt, y: 5.4pt),
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Ezme (kg)]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Kap sayısı]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Bölme]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Kesir]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Ondalık]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Gösterim türü]],
    [#text(size: 7.9pt)[3]], [#text(size: 7.9pt)[8]], [#text(size: 7.9pt)[3 ÷ 8]], [#text(size: 7.9pt)[#kesir([3], [8], renk: rgb("#0F172A"))]], [#text(size: 7.9pt)[0,375]], [#text(size: 7.9pt)[Sonlu]], [#text(size: 7.9pt)[5]], [#text(size: 7.9pt)[4]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[2]], [#text(size: 7.9pt)[3]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[7]], [#text(size: 7.9pt)[6]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[#h(16pt)]]
  )
]
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Tablodaki boş yerleri doldurunuz (kesirleri sadeleştirmeyiniz; devirli gösterimlerde devreden rakamın üzerine çizgi koyunuz).]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Tablodaki örüntüden yararlanarak a ÷ b işlemini kesir olarak ifade eden genel kuralı yazınız (b sayısı hangi değeri alamaz?). Ayrıca bölme işleminde ondalık gösterimin ne zaman sonlu, ne zaman devirli olduğunu gözlemlerinize dayanarak açıklayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* 17 kg fındık ezmesi 5 özdeş kaba eşit paylaştırılırsa bir kaba düşen miktarı bileşik kesir, tam sayılı kesir ve ondalık gösterim olarak yazınız.]
  #v(18mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 3]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7 • İndirim, artış ve bütçe problemi]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  Bir yüzme kulübü, malzeme alımı için 1 500 TL bütçe ayırmıştır. Etiket fiyatı 80 TL olan bonelere %15 indirim yapılmıştır. Fiyatı 122,50 TL olan yüzücü gözlüklerine ise fiyatının #kesir([1], [10], renk: rgb("#0F172A")) kadarı zam gelmiştir. Kulüp önce 12 bone almış, kalan parayla da alabileceği en fazla sayıda gözlük almıştır.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Bir bonenin indirimli fiyatını ve bir gözlüğün zamlı fiyatını bulunuz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 12 bone alındıktan sonra kulübün kaç TL parası kalmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Kulüp kalan parayla en fazla kaç gözlük alabilir? Alışveriş sonunda kaç TL artar?]
  #v(30mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#pagebreak()
#rect(width: 100%, stroke: 0.6pt + tema, radius: 3.5pt, fill: tema_acik, inset: (x: 3mm, y: 1.2mm))[
  #grid(columns: (1fr, auto), align: horizon,
    [#text(font: font_baslik, size: 8pt, weight: 800, fill: tema)[6\. Sınıf Matematik • 1. Dönem 2. Yazılı — Öğrenci Sınav Kâğıdı (MEB Senaryo 1)]],
    [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#475569"))[Devamı]]
  )
]
#v(2mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 4]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7 • Kalanın kesri ile ilgili çok adımlı problem]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  #grid(columns: (1fr, 17%), gutter: 3mm, align: (left + top, center + horizon),
    [
      Bir zeytinyağı işliğinde bir günde 150 L zeytinyağı üretilmiştir. Üretilen yağın %30 kadarı bir lokantaya satılmıştır. Kalan yağın #kesir([2], [7], renk: rgb("#0F172A")) kadarı dinlendirme tankına aktarılmıştır. Geriye kalan yağın tamamı, her biri 1,25 L yağ alan şişelere tam dolu olarak konulmuştur.
      #v(0.45mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Lokantaya satıştan sonra işlikte kaç litre zeytinyağı kalmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Dinlendirme tankına kaç litre zeytinyağı aktarılmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Şişeleme işlemi için kaç şişe kullanılmıştır?]
    ],
    [#image("../assets/g6_s4_zeytinyagi_3d.png", width: 100%)]
  )
  #v(16mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 5]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.8 • Uzunluk ölçme birimleri ve dönüşümler]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  #grid(columns: (1fr, 17%), gutter: 3mm, align: (left + top, center + horizon),
    [
      Kıyıdaki eski bir deniz fenerinin bakımını yapan ekip; fenerin birkaç kilometre ötedeki limana uzaklığını, fener kulesinin yüksekliğini ve fener camının hassas kalınlığını ölçecektir. Ekibin elinde ayrıca bağlama işlerinde kullanılacak 12 m 6 dm uzunluğunda bir halat vardır.
      #v(0.45mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Ekibin yapacağı üç ölçümün her biri için km, m, dm, cm ve mm birimlerinden en uygun olanı seçiniz ve seçiminizin gerekçesini yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Aşağıdaki dönüşümleri yapınız:  2,45 km = ……………………… m   •   186 cm = ……………………… m   •   7 mm = ……………………… cm]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Halatın tamamı 84 cm uzunluğunda eş parçalara ayrılırsa kaç parça elde edilir?]
    ],
    [#image("../assets/g6_s5_deniz_feneri_3d.png", width: 100%)]
  )
  #v(14mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 6]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1 • Veri türleri ve sıklık tablosu]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  Bir gözlemevindeki gökyüzü şenliğine katılan öğrencilere iki soru sorulmuştur: \
#h(2.5mm)• 1. soru: Bu gece kaç meteor gördünüz? \
#h(2.5mm)• 2. soru: Teleskopla en çok hangi gezegeni gözlemlemek istersiniz? \
Öğrencilerin 1. soruya verdiği yanıtlar sırasıyla şöyledir: \
2, 4, 3, 5, 3, 2, 4, 3, 6, 3, 4, 5, 2, 3, 4, 3, 5, 4, 3, 6
  #v(1.2mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.1pt, fill: rgb("#3730A3"))[Görülen Meteor Sayısına Göre Öğrenci Sayıları]
  #v(1.2mm)
  #table(
    columns: (140pt, 140pt),
    rows: (auto, 14pt, 14pt, 14pt, 14pt, 14pt, 14pt),
    align: center + horizon,
    inset: (x: 7pt, y: 5.4pt),
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Görülen meteor sayısı]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt, fill: rgb("#3730A3"))[Öğrenci sayısı (sıklık)]],
    [#text(size: 7.9pt)[2]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[3]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[4]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[5]], [#text(size: 7.9pt)[#h(16pt)]], [#text(size: 7.9pt)[6]], [#text(size: 7.9pt)[#h(16pt)]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt)[Toplam]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.9pt)[#h(16pt)]]
  )
]
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Her iki sorudan elde edilecek verinin türünü (kategorik veya nicel kesikli) gerekçesiyle yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 1\. soruya verilen yanıtlara göre yukarıdaki sıklık tablosunu tamamlayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* En çok tekrar eden meteor sayısı kaçtır? 4 veya daha fazla meteor gören öğrenciler, tüm öğrencilerin yüzde kaçıdır?]
  #v(13mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 7]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1 • Sütun grafiğini yorumlama ve veriye dayalı karar verme]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(1mm)
  #grid(columns: (1fr, 50%), gutter: 3mm, align: (left + top, center + horizon),
    [
      Bir doğa ve bilim parkını gezen ziyaretçilere en beğendikleri bölüm sorulmuş ve her ziyaretçi yalnızca bir bölüm seçmiştir. Sonuçlar yandaki sütun grafiğinde gösterilmiştir.
      #v(0.5mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Ankete toplam kaç ziyaretçi katılmıştır? En çok ve en az seçilen bölümleri seçen ziyaretçi sayıları arasındaki fark kaçtır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Orkide bölümünü seçenlerin sayısının tüm ziyaretçilere oranını kesir ve yüzde olarak ifade ediniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Yönetim yalnızca iki bölümde rehberli tur düzenleyecek ve bu bölümleri seçen ziyaretçi sayısının en fazla olmasını istemektedir. Hangi iki bölüm seçilmelidir? Bu sayı tüm katılımcıların yarısından fazla mıdır? Ayrıca en az seçilen bölüm için grafik verisine dayalı bir öneri yazınız.]
    ],
    [
      #image("../assets/g6_s7_sutun_grafigi.svg", width: 100%)
    ]
  )
  #v(14mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#v(1fr)
#align(center)[#text(size: 7.1pt, weight: 700, fill: rgb("#64748B"))[Cevaplarınızı kontrol etmeyi unutmayınız. Başarılar dilerim!]]
