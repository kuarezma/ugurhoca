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
      align(center)[ugurhoca.com • 6. Sınıf MEB Senaryo 5],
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
    if i < z { text(fill: rgb("#C2410C"), size: 8pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 8pt)[○] }
  )
  items.join()
}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("#FDBA74"),
  fill: rgb("#FFF7ED"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[2026–2027 EĞİTİM ÖĞRETİM YILI • 1\. DÖNEM 2. YAZILIYA HAZIRLIK] \
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("#9A3412"))[6. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("#C2410C"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[MEB Senaryo 5]] \
      #text(size: 7.8pt, fill: rgb("#334155"))[6 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÖĞRENCİ NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#C2410C"))[ugurhoca.com]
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
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#9A3412"))[*Puanım:* #h(8pt) / 100]],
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
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Seramik Atölyesinde Kil Modeli] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  Bir seramik atölyesinde Elif, vazo yapımında kullanacağı kilin kütlesini görseldeki bloklarla modellemiştir. Modelde bir büyük plaka 1 kilogramı göstermektedir. Bir büyük plaka 10 eş çubuktan, bir çubuk ise 10 eş küçük küpten oluşmaktadır. Görseldeki blokların tamamı, Elif’in kullanacağı kilin kütlesini göstermektedir.
#v(3pt)
#align(center)[#image("../assets/g6_s1_onluk_blok_3d.png", width: 60%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Modeldeki çubukların toplamının ve küçük küplerin toplamının gösterdiği kütleleri kilogram cinsinden ayrı ayrı kesirle ifade ediniz. Kilin toplam kütlesini ondalık gösterimle yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Elif modele 5 küçük küp daha eklerse kilin kütlesi kaç kilogram olur? Onda birler ve yüzde birler basamaklarındaki rakamların nasıl değiştiğini, bloklar arasındaki ilişkiden yararlanarak açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Kızak Yarışında Kronometre] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  Bir kızak yarışında sporcuların parkuru tamamlama süreleri, saniyenin binde birini ölçebilen bir kronometreyle belirlenmektedir. Ece parkuru 52,386 saniyede tamamlamıştır. Kerem’in parkuru tamamlama süresi ise 52 + #box[#kesir[3][10]] + #box[#kesir[9][1000]] saniyedir.


#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Ece’nin süresini gösteren sayıdaki 3, 8 ve 6 rakamlarının basamak değerlerini kesirle yazınız. Bu kesirlerden yararlanarak 52,386 sayısını çözümleyiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Kerem’in süresini ondalık gösterimle yazınız. Parkuru hangi sporcunun daha kısa sürede tamamladığını basamak değerlerini karşılaştırarak açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Mahalle Şenliğinde Börek Paylaşımı] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.6] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  #grid(
  columns: (1fr, 34%),
  gutter: 10pt,
  align: top,
  [
    Bir mahalle şenliğinde özdeş tepsilerdeki börekler 9 masaya eşit olarak paylaştırılacaktır. Tepsi sayısına göre bir masaya düşen börek miktarı aşağıdaki tabloda incelenmektedir. Tablonun ilk satırı örnek olarak doldurulmuştur.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Tabloda boş bırakılan yerleri uygun bölme işlemi, kesir ve ondalık gösterimlerle doldurunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(9 puan)]]
  - *b)* Tablodaki örüntüden yararlanarak, 1 ile 8 arasında (1 ve 8 dâhil) tam tepsi sayısı olduğunda bir masaya düşen miktarın ondalık gösterimi için bir genelleme yazınız ve bu genellemeyle 7 tepsi için sonucu bulunuz. 3 tepsi börek 5 masaya eşit paylaştırılsaydı bir masaya düşen miktarın ondalık gösterimi sonlu mu, devirli mi olurdu? Bölme işlemi yaparak gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  ],
  [#align(center)[#image("../assets/g6_s3_borek_tepsi_3d.png", width: 100%)]],
)
#v(3pt)
#align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#FFF7ED") } else { white },
    table.header([*Tepsi sayısı*], [*Bölme işlemi*], [*Bir masaya düşen miktar (kesir)*], [*Bir masaya düşen miktar (ondalık gösterim)*]),
    [1], [1 ÷ 9], [#box[#kesir[1][9]]], [0,#devirli[1]], [2], [ ], [ ], [ ], [4], [ ], [ ], [ ], [5], [ ], [ ], [ ]
  )
]
  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Kamp Malzemesi Alışverişi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  #grid(
  columns: (1fr, 38%),
  gutter: 10pt,
  align: top,
  [
    Bir kamp malzemeleri mağazasında indirimden önce bir çadırın fiyatı 3200 TL, bir uyku tulumunun fiyatı 1250 TL’dir. Mağaza, çadırın fiyatında %25 indirim yapmıştır. Uyku tulumunun fiyatında ise indirimden önceki fiyatının #box[#kesir[1][5]]’i kadar indirim yapmıştır. Bir kamp feneri indirimsiz olarak 149,75 TL’ye satılmaktadır.
    #v(3pt)
    #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Bir çadırın ve bir uyku tulumunun indirimli fiyatlarını ayrı ayrı bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  - *b)* Bu mağazadan indirimli fiyatlarla 1 çadır ve 2 uyku tulumu ile birlikte 2 kamp feneri alan bir aile kasaya 5000 TL verirse kaç TL para üstü alır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  ],
  [#align(center)[#image("../assets/g6_s4_kamp_3d.png", width: 100%)]],
)

  #v(24mm)
]

#pagebreak()

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Okul Kermesinde Meyveli İçecek] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  Bir okulun kermesi için elma suyu, su ve nar suyu karıştırılarak 18 litre meyveli içecek hazırlanmıştır. İçeceğin #box[#kesir[1][3]]’i elma suyu, %45’i su, geri kalanı nar suyudur. Hazırlanan içeceğin 1,5 litresi görevli öğrencilere ikram edilmiş, kalanı ise her birine 0,25 litre konularak bardaklara doldurulmuştur.


#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Hazırlanan içecekte kaç litre elma suyu, kaç litre su ve kaç litre nar suyu vardır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  - *b)* İkramdan sonra kalan içecekle kaç bardak doldurulmuştur? Bir bardak içecek 12,50 TL’ye satılmış ve bardakların tamamı satılmışsa kaç TL gelir elde edilmiştir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  #v(24mm)
]

#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Oyuncak Tren Rayı] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.8] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(4pt)
  Mert, oyuncak treni için görseldeki kırmızı, mavi ve sarı ray parçalarını uç uca ekleyerek düz bir ray hattı kurmuştur. Kırmızı parçanın uzunluğu 1,2 m, mavi parçanın uzunluğu 85 cm, sarı parçanın uzunluğu 640 mm’dir. Parçalar birleştirilirken aralarında boşluk kalmamış ve parçalar üst üste gelmemiştir. (Görsel temsilîdir, ölçekli değildir.)
#v(3pt)
#align(center)[#image("../assets/g6_s6_tren_ray_3d.png", width: 72%)]

#v(3pt)
#set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Her bir ray parçasının uzunluğunu santimetre cinsinden yazınız ve ray hattının toplam uzunluğunun kaç santimetre olduğunu bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Mert, ray hattının toplam uzunluğunu 0,00269 km olarak not etmiştir. Mert’in yazdığı ölçünün doğru olup olmadığını birim dönüşümü yaparak gösteriniz. Kilometrenin bu uzunluğu ifade etmek için uygun bir birim olup olmadığını gerekçesiyle açıklayınız ve daha uygun bir birim öneriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(24mm)
]
