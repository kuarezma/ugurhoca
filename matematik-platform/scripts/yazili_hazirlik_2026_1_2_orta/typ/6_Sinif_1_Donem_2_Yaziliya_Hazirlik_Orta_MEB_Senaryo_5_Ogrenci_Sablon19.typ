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
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[6\. Sınıf Matematik • 1\. Dönem 2\. Yazılı • MEB Senaryo 5 • Yazılıya Hazırlık Sınavı]],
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
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[6]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı] \
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\. Dönem 2\. Yazılı • MEB Senaryo 5 • 6 soru • 100 puan • Orta Düzey • 40 dk]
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
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Seramik Atölyesinde Kil Modeli] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir seramik atölyesinde Elif, vazo yapımında kullanacağı kilin kütlesini görseldeki bloklarla modellemiştir. Modelde bir büyük plaka 1 kilogramı göstermektedir. Bir büyük plaka 10 eş çubuktan, bir çubuk ise 10 eş küçük küpten oluşmaktadır. Görseldeki blokların tamamı, Elif’in kullanacağı kilin kütlesini göstermektedir.
#v(2pt)
#align(center)[#image("../assets/g6_s1_onluk_blok_3d.png", width: 54%)]
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Modeldeki çubukların toplamının ve küçük küplerin toplamının gösterdiği kütleleri kilogram cinsinden ayrı ayrı kesirle ifade ediniz. Kilin toplam kütlesini ondalık gösterimle yazınız.], "8 p", yukseklik: 30mm, baslik_yukseklik: 20mm),
  alt_madde_karti("b)", [Elif modele 5 küçük küp daha eklerse kilin kütlesi kaç kilogram olur? Onda birler ve yüzde birler basamaklarındaki rakamların nasıl değiştiğini, bloklar arasındaki ilişkiden yararlanarak açıklayınız.], "7 p", yukseklik: 30mm, baslik_yukseklik: 20mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[2]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kızak Yarışında Kronometre] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.5]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir kızak yarışında sporcuların parkuru tamamlama süreleri, saniyenin binde birini ölçebilen bir kronometreyle belirlenmektedir. Ece parkuru 52,386 saniyede tamamlamıştır. Kerem’in parkuru tamamlama süresi ise 52 + #box[#kesir[3][10]] + #box[#kesir[9][1000]] saniyedir.
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Ece’nin süresini gösteren sayıdaki 3, 8 ve 6 rakamlarının basamak değerlerini kesirle yazınız. Bu kesirlerden yararlanarak 52,386 sayısını çözümleyiniz.], "8 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Kerem’in süresini ondalık gösterimle yazınız. Parkuru hangi sporcunun daha kısa sürede tamamladığını basamak değerlerini karşılaştırarak açıklayınız.], "7 p", yukseklik: 42mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[3]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Mahalle Şenliğinde Börek Paylaşımı] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.6]],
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
  [Bir mahalle şenliğinde özdeş tepsilerdeki börekler 9 masaya eşit olarak paylaştırılacaktır. Tepsi sayısına göre bir masaya düşen börek miktarı aşağıdaki tabloda incelenmektedir. Tablonun ilk satırı örnek olarak doldurulmuştur.],
  [#align(center)[#image("../assets/g6_s3_borek_tepsi_3d.png", width: 96%)]],
)
  #v(2.5mm)
  #align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    rows: (auto, auto, 10.5mm, 10.5mm, 10.5mm),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#9A3412"))[Tepsi sayısı]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#9A3412"))[Bölme işlemi]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#9A3412"))[Bir masaya düşen miktar (kesir)]], table.cell(fill: rgb("#FFEDD5"))[#text(weight: 800, size: 7.8pt, fill: rgb("#9A3412"))[Bir masaya düşen miktar (ondalık gösterim)]],
    [#text(size: 7.8pt, weight: 600)[1]], [#text(size: 7.8pt, weight: 600)[1 ÷ 9]], [#text(size: 7.8pt, weight: 600)[#box[#kesir[1][9]]]], [#text(size: 7.8pt, weight: 600)[0,#devirli[1]]], [#text(size: 7.8pt, weight: 600)[2]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[4]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[5]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]], [#text(size: 7.8pt, weight: 600)[ ]]
  )
]
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Tabloda boş bırakılan yerleri uygun bölme işlemi, kesir ve ondalık gösterimlerle doldurunuz.], "9 p", yukseklik: 19mm, baslik_yukseklik: 24mm),
  alt_madde_karti("b)", [Tablodaki örüntüden yararlanarak, 1 ile 8 arasında (1 ve 8 dâhil) tam tepsi sayısı olduğunda bir masaya düşen miktarın ondalık gösterimi için bir genelleme yazınız ve bu genellemeyle 7 tepsi için sonucu bulunuz. 3 tepsi börek 5 masaya eşit paylaştırılsaydı bir masaya düşen miktarın ondalık gösterimi sonlu mu, devirli mi olurdu? Bölme işlemi yaparak gösteriniz.], "6 p", yukseklik: 19mm, baslik_yukseklik: 24mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[4]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Kamp Malzemesi Alışverişi] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.7]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[20 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  #grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [Bir kamp malzemeleri mağazasında indirimden önce bir çadırın fiyatı 3200 TL, bir uyku tulumunun fiyatı 1250 TL’dir. Mağaza, çadırın fiyatında %25 indirim yapmıştır. Uyku tulumunun fiyatında ise indirimden önceki fiyatının #box[#kesir[1][5]]’i kadar indirim yapmıştır. Bir kamp feneri indirimsiz olarak 149,75 TL’ye satılmaktadır.],
  [#align(center)[#image("../assets/g6_s4_kamp_3d.png", width: 96%)]],
)
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Bir çadırın ve bir uyku tulumunun indirimli fiyatlarını ayrı ayrı bulunuz.], "10 p", yukseklik: 26mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [Bu mağazadan indirimli fiyatlarla 1 çadır ve 2 uyku tulumu ile birlikte 2 kamp feneri alan bir aile kasaya 5000 TL verirse kaç TL para üstü alır?], "10 p", yukseklik: 26mm, baslik_yukseklik: 15mm),
)
]

#pagebreak()

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[5]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Okul Kermesinde Meyveli İçecek] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.7]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[20 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Bir okulun kermesi için elma suyu, su ve nar suyu karıştırılarak 18 litre meyveli içecek hazırlanmıştır. İçeceğin #box[#kesir[1][3]]’i elma suyu, %45’i su, geri kalanı nar suyudur. Hazırlanan içeceğin 1,5 litresi görevli öğrencilere ikram edilmiş, kalanı ise her birine 0,25 litre konularak bardaklara doldurulmuştur.
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Hazırlanan içecekte kaç litre elma suyu, kaç litre su ve kaç litre nar suyu vardır?], "10 p", yukseklik: 48mm, baslik_yukseklik: 15mm),
  alt_madde_karti("b)", [İkramdan sonra kalan içecekle kaç bardak doldurulmuştur? Bir bardak içecek 12,50 TL’ye satılmış ve bardakların tamamı satılmışsa kaç TL gelir elde edilmiştir?], "10 p", yukseklik: 48mm, baslik_yukseklik: 15mm),
)
]

#v(5.5mm)

#block(breakable: false, width: 100%)[
  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[6]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[Oyuncak Tren Rayı] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[MAT.6.1.8]],
    zorluk_rozet(2, "Orta"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[15 puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)
  #v(3mm)
  Mert, oyuncak treni için görseldeki kırmızı, mavi ve sarı ray parçalarını uç uca ekleyerek düz bir ray hattı kurmuştur. Kırmızı parçanın uzunluğu 1,2 m, mavi parçanın uzunluğu 85 cm, sarı parçanın uzunluğu 640 mm’dir. Parçalar birleştirilirken aralarında boşluk kalmamış ve parçalar üst üste gelmemiştir. (Görsel temsilîdir, ölçekli değildir.)
#v(2pt)
#align(center)[#image("../assets/g6_s6_tren_ray_3d.png", width: 54%)]
  
  #v(3mm)
  #grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  alt_madde_karti("a)", [Her bir ray parçasının uzunluğunu santimetre cinsinden yazınız ve ray hattının toplam uzunluğunun kaç santimetre olduğunu bulunuz.], "8 p", yukseklik: 32mm, baslik_yukseklik: 24mm),
  alt_madde_karti("b)", [Mert, ray hattının toplam uzunluğunu 0,00269 km olarak not etmiştir. Mert’in yazdığı ölçünün doğru olup olmadığını birim dönüşümü yaparak gösteriniz. Kilometrenin bu uzunluğu ifade etmek için uygun bir birim olup olmadığını gerekçesiyle açıklayınız ve daha uygun bir birim öneriniz.], "7 p", yukseklik: 32mm, baslik_yukseklik: 24mm),
)
]

#v(5.5mm)
