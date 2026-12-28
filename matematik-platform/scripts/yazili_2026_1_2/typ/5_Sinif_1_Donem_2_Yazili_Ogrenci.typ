#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("#0F766E")
#let tema_acik = rgb("#F0FDFA")
#let tema_kenar = rgb("#99F6E4")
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
      [#text(font: font_metin, weight: 600, size: 6.9pt, fill: rgb("#64748B"))[5\. Sınıf • 1. Dönem 2. Yazılı (MEB Senaryo 1)]],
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
      #text(font: font_baslik, size: 11.8pt, weight: 800, fill: tema)[5\. SINIF MATEMATİK — 1. DÖNEM 2. YAZILI] \
      #v(0.5mm)
      #text(font: font_metin, size: 7.55pt, weight: 700, fill: rgb("#334155"))[Öğrenci Sınav Kâğıdı • MEB Senaryo 1]
    ],
    [
      #box(fill: tema, radius: 4pt, inset: (x: 3.1mm, y: 2.2mm))[
        #align(center)[
          #text(font: font_baslik, size: 7.6pt, weight: 800, fill: white)[MEB SENARYO 1] \
          #v(0.75mm)
          #text(font: font_metin, size: 6.8pt, weight: 700, fill: white)[8 SORU • 100 PUAN]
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
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1 • Çok basamaklı sayıları okuma, yazma ve oluşturma]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.8mm)
  #grid(columns: (1fr, 17%), gutter: 3mm, align: (left + top, center + horizon),
    [
      Bir uzay gözlemevi, iki uydunun bugüne kadar aldığı yolu kaydetmiştir. Birinci uydu 307 046 590 kilometre, ikinci uydu altmış iki milyon dokuz bin dört yüz on sekiz kilometre yol almıştır. Aşağıdaki soruları cevaplayınız.
      #v(0.45mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Birinci uydunun aldığı yolu gösteren sayının okunuşunu yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* İkinci uydunun aldığı yolu rakamlarla yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Üçüncü uydunun kod numarası; 0, 2, 3, 5, 6, 8 ve 9 rakamlarının her biri birer kez kullanılarak yazılabilen yedi basamaklı en küçük çift sayıdır. Bu kod numarasını gerekçesiyle bulunuz.]
    ],
    [#image("../assets/g5_s1_uydu_3d.png", width: 100%)]
  )
  #v(26mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 2]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.1 • Basamak adı, basamak değeri, sayı değeri ve çözümleme]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.8mm)
  Bir arkeoloji müzesinin dijital envanteri, açıldığı günden bugüne 46 286 713 kez görüntülenmiştir. Aşağıdaki soruları bu sayıya göre cevaplayınız.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* 8 rakamının basamak adını, basamak değerini ve sayı değerini yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Sayıda iki tane 6 rakamı vardır. Bu rakamların basamak değerlerini yazarak büyüklüklerini karşılaştırınız (büyük olanın küçük olanın kaç katı olduğunu belirtiniz).]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Sayıyı çözümleyiniz.]
  #v(30mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 3]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2 • Dört işlem gerektiren çok adımlı problemler]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  Bir geri dönüşüm tesisine bir günde 1 248 kg kâğıt gelmiştir. Gelen plastiğin kütlesi, kâğıdın kütlesinin yarısından 136 kg fazladır. Gelen camın kütlesi ise plastiğin kütlesinin 3 katından 425 kg azdır. Tesisin günlük hedefi, bu üç atıktan toplam 4 000 kg toplamaktır.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Tesise gelen plastik ve cam atıkların kütlelerini ayrı ayrı bulunuz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Tesis o gün hedefine ulaşmış mıdır? Hedefin kaç kilogram altında veya üstünde kaldığını işlemlerle gösteriniz.]
  #v(36mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 4]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.1.2 • Kalanlı bölmeyi yorumlama, kapasite ve bütçe]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.8mm)
  Bir kültür-sanat festivaline katılacak 640 kişi, 46 yolcu koltuğu bulunan servis otobüsleriyle taşınacaktır. Her otobüs yalnızca bir sefer yapacak ve ayakta yolcu alınmayacaktır. Bir otobüsün kirası 975 TL, ulaşım için ayrılan bütçe ise 15 000 TL’dir.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Bütün katılımcıların taşınabilmesi için en az kaç otobüs gerekir? Bölme işleminin kalanını yorumlayarak açıklayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Bu sayıda otobüs kiralandığında toplam kaç yolcu koltuğu boş kalır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Ayrılan bütçe yeterli midir? Artan veya eksik kalan parayı bulunuz.]
  #v(36mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#pagebreak()
#rect(width: 100%, stroke: 0.6pt + tema, radius: 3.5pt, fill: tema_acik, inset: (x: 3mm, y: 1.2mm))[
  #grid(columns: (1fr, auto), align: horizon,
    [#text(font: font_baslik, size: 8pt, weight: 800, fill: tema)[5\. Sınıf Matematik • 1. Dönem 2. Yazılı — Öğrenci Sınav Kâğıdı (MEB Senaryo 1)]],
    [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#475569"))[Devamı]]
  )
]
#v(2mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 5]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7 • Kesişen iki çember ve üçgenin kenarları]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(1mm)
  #grid(columns: (1fr, 40%), gutter: 3mm, align: (left + top, center + horizon),
    [
      A ve B tepelerinde bulunan iki meteoroloji radarının tarama sınırları iki noktada kesişen iki çember ile modellenmiştir. A merkezli çemberin yarıçapı 7 km, B merkezli çemberin yarıçapı 9 km’dir. Çemberlerin kesişim noktalarından biri olan C noktası ile merkezler birleştirilerek çevre uzunluğu 28 km olan ABC üçgeni elde edilmiştir.
      #v(0.5mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* AC ve BC kenarlarının uzunluklarını bulunuz. Bu uzunlukları nasıl belirlediğinizi çemberin temel özelliğini kullanarak açıklayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* İki radar istasyonu arasındaki uzaklığı (AB) işleminizi göstererek bulunuz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* ABC üçgeni kenarlarına göre hangi tür üçgendir? Nedenini yazınız.]
    ],
    [
      #image("../assets/g5_s5_cemberler_3d.png", width: 100%)
#v(-1mm)
#text(size: 6.5pt, style: "italic", fill: rgb("#64748B"))[(Temsilî çizimdir; ölçekli değildir.)]
    ]
  )
  #v(18mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 6]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.3.7 • Yarıçap ve merkezler arası uzaklığa göre üçgen türleri]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.8mm)
  Bir sergi afişi tasarlanırken iki noktada kesişen çember çiftleriyle üç farklı çizim yapılmıştır. Her çizimde merkezler ile kesişim noktalarından biri birleştirilerek bir üçgen oluşturulmuştur. \
#h(2.5mm)• 1. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 8 cm \
#h(2.5mm)• 2. çizim: Yarıçaplar 8 cm ve 8 cm, merkezler arası uzaklık 13 cm \
#h(2.5mm)• 3. çizim: Yarıçaplar 5 cm ve 9 cm, merkezler arası uzaklık 11 cm
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Her çizimde oluşan üçgenin kenar uzunluklarını belirterek kenarlarına göre türünü yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 3\. çizimdeki yarıçaplar değiştirilmeden yalnızca merkezler arası uzaklık değiştirilerek ikizkenar üçgen oluşturulmak isteniyor. Merkezler arası uzaklık kaç santimetre olabilir? Olası değerleri eşit kenar koşulunu açıklayarak yazınız.]
  #v(22mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 7]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.1 • Çevre uzunluğu verilen dikdörtgenin kenarları]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.8mm)
  Bir arkeolojik kazıda dikdörtgen biçimindeki çalışma alanının çevresi, 26 m uzunluğundaki şeridin tamamı kullanılarak bir kez çevrilecektir. Alanın kenar uzunlukları metre cinsinden birer doğal sayıdır.
  
  #v(0.3mm)
    #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Alanın kısa ve uzun kenarı için olası bütün uzunlukları bir tablo yaparak gösteriniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Kazı ekibi, uzun kenarın kısa kenarın 2 katından 1 m fazla olmasını istiyor. Tablonuzdan yararlanarak uygun kenar uzunluklarını bulunuz ve gerekçesini yazınız.]
  #v(30mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#block(breakable: false, width: 100%)[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 8]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.5.4.2 • Birim karelerle dikdörtgenin alanı]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(1mm)
  #grid(columns: (1fr, 46%), gutter: 3mm, align: (left + top, center + horizon),
    [
      Şekildeki kareli zemin, bir güneş enerjisi santralinde panel döşenecek dikdörtgen biçimindeki alanı göstermektedir. Her birim karenin alanı 1 m#super[2]’dir ve her birim kareye bir panel yerleştirilecektir. K ve L ile gösterilen boyalı bölgelere paneller döşenmiştir, diğer birim kareler boştur.
      #v(0.5mm)
        #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Zeminin tamamının alanı kaç metrekaredir? Birim kareleri tek tek saymadan nasıl bulduğunuzu gösteriniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* K ve L bölgelerinin alanlarını bularak karşılaştırınız. Hangi bölgenin alanı kaç metrekare fazladır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Zeminin tamamının kaplanması için kaç panel daha gerekir?]
    ],
    [
      #image("../assets/g5_s8_gunes_paneli_3d.png", width: 100%)
    ]
  )
  #v(18mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)

#v(1fr)
#align(center)[#text(size: 7.1pt, weight: 700, fill: rgb("#64748B"))[Cevaplarınızı kontrol etmeyi unutmayınız. Başarılar dilerim!]]
