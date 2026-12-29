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
      #text(size: 7.8pt, fill: rgb("#334155"))[7 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#4338CA"))[ugurhoca.com]
      ]
    ]
  )
  #if not true {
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

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Dağ Teleferiği] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.1.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir dağ teleferiğinin alt istasyonunda hava sıcaklığı #box[#tam_kesir[4][1][2]] °C ölçülüyor. Teleferik hattı boyunca her 100 m yükseldikçe hava sıcaklığı #box[#kesir[3][5]] °C azalıyor. Üst istasyon, alt istasyondan 1500 m daha yüksektedir.
  #v(3pt)
#align(center)[#image("../assets/g7_s1_teleferik_3d.png", width: 48%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Üst istasyondaki hava sıcaklığı kaç °C’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Hat üzerindeki seyir terasında hava sıcaklığı #box[−#kesir[3][10]] °C ölçülüyor. Seyir terası, alt istasyondan kaç metre daha yüksektedir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) 1500 m yükseklikte 1500 ÷ 100 = 15 tane 100 m vardır.
  + Sıcaklıktaki toplam azalma 15 · #box[#kesir[3][5]] = 9 °C’dir.
  + Üst istasyonun sıcaklığı #box[#tam_kesir[4][1][2]] − 9 = #box[−#tam_kesir[4][1][2]] °C olur.
  + b) Seyir terasına kadar sıcaklıktaki azalma #box[#tam_kesir[4][1][2]] − (#box[−#kesir[3][10]]) = #box[#kesir[45][10]] + #box[#kesir[3][10]] = #box[#kesir[48][10]] = #box[#kesir[24][5]] °C’dir.
  + #box[#kesir[24][5]] ÷ #box[#kesir[3][5]] = 8 olduğundan 8 tane 100 m yükselmiştir.
  + Seyir terası alt istasyondan 8 · 100 = 800 m daha yüksektedir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[−#tam_kesir[4][1][2]] °C; b) 800 m]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.1.4)*], [*Puan*]),
    [a) 1500 m içinde 15 tane 100 m olduğunu bulur.], [*2 p*], [a) Toplam azalmayı 9 °C olarak hesaplar.], [*3 p*], [a) Üst istasyonun sıcaklığını #box[−#tam_kesir[4][1][2]] °C bulur.], [*2 p*], [b) İki sıcaklık arasındaki farkı #box[#kesir[24][5]] °C bulur.], [*3 p*], [b) Farkı #box[#kesir[3][5]] ile bölerek 8 sonucuna ulaşır.], [*2 p*], [b) Yükseklik farkını 800 m olarak yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Arıcının Bal Kavanozları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.1.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir arıcı, kovanlarından 36 kg bal elde ediyor. Balın #box[#kesir[2][9]] kadarını ailesi için ayırıyor. Kalan balın tamamını, her birine #box[#kesir[7][8]] kg bal koyarak eş kavanozlara dolduruyor.
  
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Arıcı kaç kavanoz bal doldurmuştur? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Arıcı, doldurduğu kavanozların #box[#kesir[3][4]] kadarını tanesi 212,50 TL’den, geri kalanını tanesi 187,50 TL’den satıyor. Arıcının bu satıştan elde ettiği toplam para kaç TL’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) Aile için ayrılan bal 36 · #box[#kesir[2][9]] = 8 kg’dır.
  + Kalan bal 36 − 8 = 28 kg’dır.
  + Kavanoz sayısı 28 ÷ #box[#kesir[7][8]] = 28 · #box[#kesir[8][7]] = 32’dir.
  + b) 212,50 TL’den satılan kavanoz sayısı 32 · #box[#kesir[3][4]] = 24, geri kalan kavanoz sayısı 32 − 24 = 8’dir.
  + 24 · 212,50 = 5100 TL ve 8 · 187,50 = 1500 TL’dir.
  + Toplam para 5100 + 1500 = 6600 TL’dir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 32 kavanoz; b) 6600 TL]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.1.4)*], [*Puan*]),
    [a) Aile için ayrılan balı 8 kg bulur.], [*2 p*], [a) Kalan balı 28 kg bulur.], [*2 p*], [a) 28 ÷ #box[#kesir[7][8]] işlemini yaparak 32 kavanoz sonucuna ulaşır.], [*3 p*], [b) Kavanoz sayılarını 24 ve 8 olarak bulur.], [*2 p*], [b) İki satış tutarını 5100 TL ve 1500 TL olarak hesaplar.], [*3 p*], [b) Toplam parayı 6600 TL bulur.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Şeffaf Kutu ve Birim Küpler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.3] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Görselde dikdörtgenler prizması biçiminde şeffaf bir kutu ve içine yerleştirilmiş eş birim küpler verilmiştir. Küpler, kutunun tabanında arka ve sol kenar boyunca bir duvardan diğerine kadar aralıksız dizilmiştir. Sağ arka köşede ise küpler tabandan kutunun üst yüzüne kadar üst üste konmuştur.
  #v(3pt)
#align(center)[#image("../assets/g7_s3_birim_kup_3d.png", width: 54%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Kutu tamamen dolduğunda, görseldeki küpler de dâhil, içinde toplam kaç birim küp bulunur? Bir katmandaki küp sayısından yararlanarak bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Kutu boşaltılıyor ve 4 birim küpün 2 × 2 × 1 biçiminde birleştirilmesiyle oluşan eş bloklarla boşluk kalmadan dolduruluyor. Kaç blok kullanılır? Blok sayısının birim küp sayısından neden farklı olduğunu açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) Görselde arka kenar boyunca 6, sol kenar boyunca 4, yükseklik boyunca 5 küp sayılır.
  + Bir katmanda 6 · 4 = 24 birim küp vardır.
  + 5 katman olduğundan toplam 24 · 5 = 120 birim küp gerekir.
  + b) Bir bloğun hacmi 4 birim küptür; 120 ÷ 4 = 30 blok kullanılır.
  + Bloklar tabana 3 · 2 = 6 tane yerleşir ve 5 katman oluşur; 6 · 5 = 30 olduğundan kutu boşluksuz dolar.
  + Kutunun hacmi değişmez. Kullanılan parçanın hacmi 4 katına çıktığı için gereken parça sayısı dörtte birine iner.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 120 birim küp; b) 30 blok. Bir blok 4 birim küp hacminde olduğundan blok sayısı, birim küp sayısının dörtte biridir.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.3)*], [*Puan*]),
    [a) Ayrıtlar boyunca 6, 4 ve 5 küp olduğunu görselden okur.], [*3 p*], [a) Bir katmandaki küp sayısını 24 bulur.], [*2 p*], [a) Toplam küp sayısını 120 bulur.], [*2 p*], [b) Blok sayısını 30 bulur.], [*4 p*], [b) Kutunun hacmi aynı kalırken parça hacmi büyüdüğü için parça sayısının azaldığını açıklar.], [*3 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Mum Atölyesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir mum atölyesinde dikdörtgenler prizması biçiminde iki farklı mum üretiliyor. A mumunun taban ayrıtları 8 cm ve 6 cm, yüksekliği 15 cm’dir. B mumunun taban ayrıtları 10 cm ve 9 cm’dir. İki mumun hacimleri birbirine eşittir. (Çizim ölçekli değildir.)
  #v(3pt)
#align(center)[#image("../assets/g7_s4_mumlar_3d.png", width: 52%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* B mumunun yüksekliği kaç cm’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Atölye, A mumunun yüksekliğini değiştirmeden iki taban ayrıtını da 2 katına çıkararak yeni bir mum tasarlıyor. Yeni mumun hacmi, A mumunun hacminin kaç katıdır? Hacim bağıntısını kullanarak gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) A mumunun hacmi 8 · 6 · 15 = 720 cm#super[3]’tür.
  + B mumunun taban alanı 10 · 9 = 90 cm#super[2]’dir.
  + Hacimler eşit olduğundan B mumunun yüksekliği 720 ÷ 90 = 8 cm’dir.
  + b) Yeni mumun taban ayrıtları 16 cm ve 12 cm, yüksekliği 15 cm’dir.
  + Yeni mumun hacmi 16 · 12 · 15 = 2880 cm#super[3]’tür.
  + 2880 ÷ 720 = 4 olduğundan yeni hacim, A mumunun hacminin 4 katıdır. Bağıntıyla: (2 · 8) · (2 · 6) · 15 = 4 · (8 · 6 · 15).
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 8 cm; b) 4 katı]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.4)*], [*Puan*]),
    [a) A mumunun hacmini 720 cm#super[3] bulur.], [*3 p*], [a) B mumunun taban alanını 90 cm#super[2] bulur.], [*2 p*], [a) B mumunun yüksekliğini 8 cm bulur.], [*2 p*], [b) Yeni taban ayrıtlarını 16 cm ve 12 cm olarak belirler.], [*2 p*], [b) Yeni hacmi 2880 cm#super[3] bulur veya hacim bağıntısında 2 · 2 çarpanını gösterir.], [*3 p*], [b) Yeni hacmin 4 kat olduğunu yazar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Yağmur Suyu Deposu] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[14 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir okulun bahçesindeki depoda 1,2 m#super[3] yağmur suyu birikmiştir. Öğrenciler bu suyla, her biri 16 L su alan 45 sulama bidonunu tamamen dolduruyor. Depoda kalan suyu ise fideleri sulamak için kullanacaklardır.
  #v(3pt)
#align(center)[#image("../assets/g7_s5_yagmur_depo_3d.png", width: 50%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Bidonlar doldurulduktan sonra depoda kaç dm#super[3] su kalır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Depoda kalan suyun tamamı, 750 mL su alan ölçülü bir şişeyle fidelere veriliyor. Her fideye bir dolu şişe su verildiğine göre kaç fide sulanır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) 1 m#super[3] = 1000 dm#super[3] ve 1 dm#super[3] = 1 L olduğundan 1,2 m#super[3] = 1200 dm#super[3] = 1200 L’dir.
  + Bidonlara doldurulan su 45 · 16 = 720 L = 720 dm#super[3]’tür.
  + Depoda kalan su 1200 − 720 = 480 dm#super[3]’tür.
  + b) 480 dm#super[3] = 480 L = 480 000 mL’dir.
  + Sulanan fide sayısı 480 000 ÷ 750 = 640’tır.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 480 dm#super[3]; b) 640 fide]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.5)*], [*Puan*]),
    [a) 1,2 m#super[3] suyu 1200 dm#super[3] veya 1200 L olarak yazar.], [*3 p*], [a) Bidonlara doldurulan suyu 720 L bulur.], [*2 p*], [a) Kalan suyu 480 dm#super[3] bulur.], [*2 p*], [b) 480 dm#super[3] suyu 480 000 mL’ye (veya 750 mL’yi 0,75 L’ye) dönüştürür.], [*4 p*], [b) Fide sayısını 640 bulur (480 ÷ 0,75 = 640 yolu da tam puan alır).], [*3 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Üstü Açık Cam Teraryum] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.6] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir öğrenci, bitkileri için dikdörtgenler prizması biçiminde üstü açık bir cam teraryum yapıyor. Teraryumun taban ayrıtları 60 cm ve 30 cm, yüksekliği 40 cm’dir. Camın kalınlığı önemsenmeyecektir.
  #v(3pt)
#align(center)[#image("../assets/g7_s6_teraryum_3d.png", width: 54%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Teraryumun yapımında kullanılan camın alanı toplam kaç cm#super[2]’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
  - *b)* Boş teraryuma 27 L toprak dökülüp toprağın üst yüzeyi düz hâle getiriliyor. Toprağın üst yüzeyi, teraryumun üst kenarından kaç cm aşağıda kalır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) Taban camının alanı 60 · 30 = 1800 cm#super[2]’dir.
  + Ön ve arka yüzlerin alanı 2 · 60 · 40 = 4800 cm#super[2]’dir.
  + Sağ ve sol yüzlerin alanı 2 · 30 · 40 = 2400 cm#super[2]’dir.
  + Üst yüz açık olduğundan toplam cam alanı 1800 + 4800 + 2400 = 9000 cm#super[2]’dir.
  + b) 27 L = 27 dm#super[3] = 27 000 cm#super[3]’tür.
  + Toprağın yüksekliği 27 000 ÷ 1800 = 15 cm’dir.
  + Toprağın üst yüzeyi, üst kenardan 40 − 15 = 25 cm aşağıdadır.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 9000 cm#super[2]; b) 25 cm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.6)*], [*Puan*]),
    [a) Üst yüzü katmadan taban alanını 1800 cm#super[2] bulur.], [*2 p*], [a) Yan yüzlerin alanlarını 4800 cm#super[2] ve 2400 cm#super[2] bulur.], [*3 p*], [a) Toplam cam alanını 9000 cm#super[2] bulur.], [*2 p*], [b) 27 L’yi 27 000 cm#super[3]’e dönüştürür.], [*2 p*], [b) Toprağın yüksekliğini 15 cm bulur.], [*4 p*], [b) Üst kenara olan uzaklığı 25 cm bulur.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#4338CA"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[7]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Sergi Kaidesi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.7.4.6] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#A5B4FC"), fill: rgb("#EEF2FF"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#3730A3"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#A5B4FC"))
  #v(3pt)
  Bir sanat salonunda heykel sergilemek için içi dolu beton bir kaide yapılıyor. Kaide, üst üste konmuş iki dikdörtgenler prizmasından oluşuyor. Alttaki prizmanın taban ayrıtları 10 dm ve 6 dm, yüksekliği 3 dm’dir. Üstteki prizmanın taban ayrıtları 5 dm ve 4 dm, yüksekliği 6 dm’dir. Üstteki prizmanın tabanının tamamı, alttaki prizmanın üst yüzüne oturmaktadır.
  #v(3pt)
#align(center)[#image("../assets/g7_s7_kaide_3d.png", width: 52%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Kaidenin hacmi kaç dm#super[3]’tür? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Kaide zemine yerleştirildikten sonra dışarıdan görünen bütün yüzeyleri boyanıyor. Zemine değen yüz ile iki prizmanın birbirine değen bölümleri boyanmıyor. Boyanan yüzeyin alanı kaç dm#super[2]’dir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(9 puan)]]
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \
    #set text(size: 8pt, fill: rgb("#14532D"))
      + a) Alttaki prizmanın hacmi 10 · 6 · 3 = 180 dm#super[3]’tür.
  + Üstteki prizmanın hacmi 5 · 4 · 6 = 120 dm#super[3]’tür.
  + Kaidenin hacmi 180 + 120 = 300 dm#super[3]’tür.
  + b) Alttaki prizmanın yan yüzlerinin alanı 2 · (10 · 3 + 6 · 3) = 96 dm#super[2]’dir.
  + Üstteki prizmanın yan yüzlerinin alanı 2 · (5 · 6 + 4 · 6) = 108 dm#super[2]’dir.
  + Alttaki prizmanın üst yüzünde boyanan bölüm 10 · 6 − 5 · 4 = 40 dm#super[2]’dir.
  + Üstteki prizmanın üst yüzünün alanı 5 · 4 = 20 dm#super[2]’dir.
  + Boyanan yüzeyin alanı 96 + 108 + 40 + 20 = 264 dm#super[2]’dir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 300 dm#super[3]; b) 264 dm#super[2]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.7.4.6)*], [*Puan*]),
    [a) Alttaki prizmanın hacmini 180 dm#super[3] bulur.], [*2 p*], [a) Üstteki prizmanın hacmini 120 dm#super[3] bulur.], [*2 p*], [a) Kaidenin hacmini 300 dm#super[3] bulur.], [*2 p*], [b) Alttaki prizmanın yan yüzlerinin alanını 96 dm#super[2] bulur.], [*2 p*], [b) Üstteki prizmanın yan yüzlerinin alanını 108 dm#super[2] bulur.], [*2 p*], [b) Değme bölgesini çıkararak üstten görünen alanları 40 dm#super[2] ve 20 dm#super[2] (toplam 60 dm#super[2]; doğrudan üst yüz korunumuyla 10 × 6 = 60 dm#super[2] da tam puan alır) bulur.], [*3 p*], [b) Boyanan toplam alanı 264 dm#super[2] bulur.], [*2 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#3730A3"))[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 5)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#EEF2FF") } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [MAT.7.1.4], [Rasyonel Sayılarla Problemler], [*14*], [2], [MAT.7.1.4], [Rasyonel Sayılarla Problemler], [*14*], [3], [MAT.7.4.3], [Dikdörtgenler Prizmasının Hacmi], [*14*], [4], [MAT.7.4.4], [Dikdörtgenler Prizmasının Hacim Bağıntısı], [*14*], [5], [MAT.7.4.5], [Hacim Ölçme Birimleri], [*14*], [6], [MAT.7.4.6], [Yüzey Alanı ve Hacim Problemleri], [*15*], [7], [MAT.7.4.6], [Yüzey Alanı ve Hacim Problemleri], [*15*],
    [], [], [*Toplam*], [*100*]
  )
]
