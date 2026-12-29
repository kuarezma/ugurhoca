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
      #text(size: 7.8pt, fill: rgb("#334155"))[6 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#C2410C"))[ugurhoca.com]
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
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#9A3412"))[*Puanım:* #h(8pt) / 100]],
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
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Seramik Atölyesinde Kil Modeli] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Bir seramik atölyesinde Elif, vazo yapımında kullanacağı kilin kütlesini görseldeki bloklarla modellemiştir. Modelde bir büyük plaka 1 kilogramı göstermektedir. Bir büyük plaka 10 eş çubuktan, bir çubuk ise 10 eş küçük küpten oluşmaktadır. Görseldeki blokların tamamı, Elif’in kullanacağı kilin kütlesini göstermektedir.
  #v(3pt)
#align(center)[#image("../assets/g6_s1_onluk_blok_3d.png", width: 60%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Modeldeki çubukların toplamının ve küçük küplerin toplamının gösterdiği kütleleri kilogram cinsinden ayrı ayrı kesirle ifade ediniz. Kilin toplam kütlesini ondalık gösterimle yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Elif modele 5 küçük küp daha eklerse kilin kütlesi kaç kilogram olur? Onda birler ve yüzde birler basamaklarındaki rakamların nasıl değiştiğini, bloklar arasındaki ilişkiden yararlanarak açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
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
      + Bir plaka 10 çubuktan oluştuğu için bir çubuk #box[#kesir[1][10]] kg gösterir. 4 çubuk #box[#kesir[4][10]] kg eder.
  + Bir plaka 100 küçük küpten oluştuğu için bir küp #box[#kesir[1][100]] kg gösterir. 7 küp #box[#kesir[7][100]] kg eder.
  + Toplam kütle 2 + #box[#kesir[4][10]] + #box[#kesir[7][100]] = 2,47 kg olur.
  + 5 küp eklenince 7 + 5 = 12 küçük küp olur. 10 küp 1 çubuğa eşit olduğundan 12 küp, 1 çubuk ve 2 küp eder.
  + Yeni model 2 plaka, 5 çubuk ve 2 küpe karşılık gelir: 2,52 kg. Onda birler basamağı 4’ten 5’e, yüzde birler basamağı 7’den 2’ye değişir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Çubuklar #box[#kesir[4][10]] kg, küçük küpler #box[#kesir[7][100]] kg, toplam kütle 2,47 kg; b) 2,52 kg. 12 küçük küpün 10 tanesi 1 çubuk eder; onda birler basamağındaki 4 rakamı 5, yüzde birler basamağındaki 7 rakamı 2 olur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.5)*], [*Puan*]),
    [a) Çubukların gösterdiği kütleyi #box[#kesir[4][10]] kg olarak yazar.], [*3 p*], [a) Küçük küplerin gösterdiği kütleyi #box[#kesir[7][100]] kg olarak yazar.], [*3 p*], [a) Toplam kütleyi 2,47 kg olarak yazar.], [*2 p*], [b) 12 küçük küpün 1 çubuk ve 2 küçük küpe eşit olduğunu belirtir.], [*3 p*], [b) Yeni kütleyi 2,52 kg olarak bulur.], [*2 p*], [b) Onda birler ve yüzde birler basamaklarındaki değişimi açıklar.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Kızak Yarışında Kronometre] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Bir kızak yarışında sporcuların parkuru tamamlama süreleri, saniyenin binde birini ölçebilen bir kronometreyle belirlenmektedir. Ece parkuru 52,386 saniyede tamamlamıştır. Kerem’in parkuru tamamlama süresi ise 52 + #box[#kesir[3][10]] + #box[#kesir[9][1000]] saniyedir.
  
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Ece’nin süresini gösteren sayıdaki 3, 8 ve 6 rakamlarının basamak değerlerini kesirle yazınız. Bu kesirlerden yararlanarak 52,386 sayısını çözümleyiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Kerem’in süresini ondalık gösterimle yazınız. Parkuru hangi sporcunun daha kısa sürede tamamladığını basamak değerlerini karşılaştırarak açıklayınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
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
      + 3 rakamı onda birler basamağındadır, basamak değeri #box[#kesir[3][10]] olur.
  + 8 rakamı yüzde birler basamağındadır, basamak değeri #box[#kesir[8][100]] olur.
  + 6 rakamı binde birler basamağındadır, basamak değeri #box[#kesir[6][1000]] olur.
  + Çözümleme: 52,386 = 50 + 2 + #box[#kesir[3][10]] + #box[#kesir[8][100]] + #box[#kesir[6][1000]].
  + Kerem’in süresinde 3 onda bir ve 9 binde bir vardır, yüzde birlik yoktur. Bu nedenle yüzde birler basamağına 0 yazılır: 52,309.
  + Sürelerin tam kısımları ve onda birler basamakları eşittir. Yüzde birler basamağında 0 \< 8 olduğundan 52,309 \< 52,386 olur. Kerem daha kısa sürede tamamlamıştır.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 3 rakamı #box[#kesir[3][10]], 8 rakamı #box[#kesir[8][100]], 6 rakamı #box[#kesir[6][1000]] değerindedir; 52,386 = 50 + 2 + #box[#kesir[3][10]] + #box[#kesir[8][100]] + #box[#kesir[6][1000]]; b) Kerem’in süresi 52,309 saniyedir. Kerem parkuru daha kısa sürede tamamlamıştır.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.5)*], [*Puan*]),
    [a) 3 rakamının basamak değerini #box[#kesir[3][10]] olarak yazar.], [*2 p*], [a) 8 rakamının basamak değerini #box[#kesir[8][100]] (veya eşdeğeri #box[#kesir[2][25]]) olarak yazar.], [*2 p*], [a) 6 rakamının basamak değerini #box[#kesir[6][1000]] (veya eşdeğeri #box[#kesir[3][500]]) olarak yazar.], [*2 p*], [a) 52,386 sayısını doğru çözümler.], [*2 p*], [b) Kerem’in süresini 52,309 saniye olarak yazar.], [*3 p*], [b) Yüzde birler basamaklarını karşılaştırarak gerekçe sunar.], [*2 p*], [b) Kerem’in daha kısa sürede tamamladığını belirtir.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Mahalle Şenliğinde Börek Paylaşımı] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.6] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Bir mahalle şenliğinde özdeş tepsilerdeki börekler 9 masaya eşit olarak paylaştırılacaktır. Tepsi sayısına göre bir masaya düşen börek miktarı aşağıdaki tabloda incelenmektedir. Tablonun ilk satırı örnek olarak doldurulmuştur.
  #v(3pt)
#align(center)[#image("../assets/g6_s3_borek_tepsi_3d.png", width: 34%)]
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
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Tabloda boş bırakılan yerleri uygun bölme işlemi, kesir ve ondalık gösterimlerle doldurunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(9 puan)]]
  - *b)* Tablodaki örüntüden yararlanarak, 1 ile 8 arasında (1 ve 8 dâhil) tam tepsi sayısı olduğunda bir masaya düşen miktarın ondalık gösterimi için bir genelleme yazınız ve bu genellemeyle 7 tepsi için sonucu bulunuz. 3 tepsi börek 5 masaya eşit paylaştırılsaydı bir masaya düşen miktarın ondalık gösterimi sonlu mu, devirli mi olurdu? Bölme işlemi yaparak gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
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
      + Tepsi sayısı masa sayısına bölünür. Bölünen kesrin payı, bölen kesrin paydası olur.
  + 2 ÷ 9 = #box[#kesir[2][9]] = 0,#devirli[2]
  + 4 ÷ 9 = #box[#kesir[4][9]] = 0,#devirli[4]
  + 5 ÷ 9 = #box[#kesir[5][9]] = 0,#devirli[5]
  + Genelleme: 1–8 arası tam sayıda tepsi 9 masaya paylaştırıldığında tam kısım 0 olur ve virgülden sonra tepsi sayısını gösteren rakam devreder (0 tepsi için sonuç 0’dır).
  + 7 tepsi için #box[#kesir[7][9]] = 0,#devirli[7] bulunur. 7 ÷ 9 işleminde kalan her adımda 7 olduğundan sonuç doğrulanır.
  + 3 ÷ 5 işleminde 30 onda bir 5’e bölünür, 6 onda bir bulunur ve kalan 0 olur. 3 ÷ 5 = 0,6 sonlu bir ondalık gösterimdir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 2 tepsi: 2 ÷ 9, #box[#kesir[2][9]], 0,#devirli[2]. 4 tepsi: 4 ÷ 9, #box[#kesir[4][9]], 0,#devirli[4]. 5 tepsi: 5 ÷ 9, #box[#kesir[5][9]], 0,#devirli[5]; b) 1–8 tam tepsi için ondalık gösterimin tam kısmı 0’dır ve tepsi sayısını gösteren rakam devreder. 7 tepsi için 0,#devirli[7] olur. 3 ÷ 5 = 0,6 olduğundan bu gösterim sonludur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.6)*], [*Puan*]),
    [a) 2 tepsi satırındaki üç boşluğu doğru doldurur (her boşluk 1 puan).], [*3 p*], [a) 4 tepsi satırındaki üç boşluğu doğru doldurur (her boşluk 1 puan).], [*3 p*], [a) 5 tepsi satırındaki üç boşluğu doğru doldurur (her boşluk 1 puan).], [*3 p*], [b) 1–8 tam tepsi için tepsi sayısını gösteren rakamın devrettiğini belirten genelleme yazar.], [*2 p*], [b) 7 tepsi için 0,#devirli[7] sonucunu bulur.], [*2 p*], [b) 3 ÷ 5 = 0,6 işlemini yapar ve gösterimin sonlu olduğunu belirtir.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Kamp Malzemesi Alışverişi] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Bir kamp malzemeleri mağazasında indirimden önce bir çadırın fiyatı 3200 TL, bir uyku tulumunun fiyatı 1250 TL’dir. Mağaza, çadırın fiyatında %25 indirim yapmıştır. Uyku tulumunun fiyatında ise indirimden önceki fiyatının #box[#kesir[1][5]]’i kadar indirim yapmıştır. Bir kamp feneri indirimsiz olarak 149,75 TL’ye satılmaktadır.
  #v(3pt)
#align(center)[#image("../assets/g6_s4_kamp_3d.png", width: 38%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Bir çadırın ve bir uyku tulumunun indirimli fiyatlarını ayrı ayrı bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  - *b)* Bu mağazadan indirimli fiyatlarla 1 çadır ve 2 uyku tulumu ile birlikte 2 kamp feneri alan bir aile kasaya 5000 TL verirse kaç TL para üstü alır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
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
      + Çadırdaki indirim: 3200 TL’nin %25’i 3200 × #box[#kesir[25][100]] = 800 TL.
  + Çadırın indirimli fiyatı: 3200 − 800 = 2400 TL.
  + Uyku tulumundaki indirim: 1250 × #box[#kesir[1][5]] = 250 TL.
  + Uyku tulumunun indirimli fiyatı: 1250 − 250 = 1000 TL.
  + 2 uyku tulumu: 2 × 1000 = 2000 TL. 2 kamp feneri: 2 × 149,75 = 299,50 TL.
  + Toplam tutar: 2400 + 2000 + 299,50 = 4699,50 TL.
  + Para üstü: 5000 − 4699,50 = 300,50 TL.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Çadır 2400 TL, uyku tulumu 1000 TL; b) 300,50 TL]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.7)*], [*Puan*]),
    [a) Çadırdaki indirim tutarını 800 TL bulur (veya 3200 × 0,75 yolunu kurar).], [*3 p*], [a) Çadırın indirimli fiyatını 2400 TL olarak bulur (doğrudan 3200 × 0,75 = 2400 tam puan alır).], [*2 p*], [a) Uyku tulumundaki indirim tutarını 250 TL bulur (veya 1250 × 0,8 yolunu kurar).], [*3 p*], [a) Uyku tulumunun indirimli fiyatını 1000 TL olarak bulur (doğrudan 1250 × 0,8 = 1000 tam puan alır).], [*2 p*], [b) 2 uyku tulumunun tutarını 2000 TL olarak bulur.], [*2 p*], [b) 2 kamp fenerinin tutarını 299,50 TL olarak bulur.], [*3 p*], [b) Toplam tutarı 4699,50 TL bulur (tek işlemle para üstünü doğru hesaplayan çözümler de tam puan alır).], [*3 p*], [b) Para üstünü 300,50 TL olarak bulur.], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Okul Kermesinde Meyveli İçecek] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[20 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Bir okulun kermesi için elma suyu, su ve nar suyu karıştırılarak 18 litre meyveli içecek hazırlanmıştır. İçeceğin #box[#kesir[1][3]]’i elma suyu, %45’i su, geri kalanı nar suyudur. Hazırlanan içeceğin 1,5 litresi görevli öğrencilere ikram edilmiş, kalanı ise her birine 0,25 litre konularak bardaklara doldurulmuştur.
  
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Hazırlanan içecekte kaç litre elma suyu, kaç litre su ve kaç litre nar suyu vardır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
  - *b)* İkramdan sonra kalan içecekle kaç bardak doldurulmuştur? Bir bardak içecek 12,50 TL’ye satılmış ve bardakların tamamı satılmışsa kaç TL gelir elde edilmiştir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(10 puan)]]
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
      + Elma suyu: 18 × #box[#kesir[1][3]] = 6 L.
  + Su: 18 × 0,45 = 8,1 L.
  + Nar suyu: 18 − (6 + 8,1) = 18 − 14,1 = 3,9 L.
  + İkramdan sonra kalan içecek: 18 − 1,5 = 16,5 L.
  + Bardak sayısı: 16,5 ÷ 0,25 = 1650 ÷ 25 = 66.
  + Gelir: 66 × 12,50 = 825 TL.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 6 L elma suyu, 8,1 L su, 3,9 L nar suyu; b) 66 bardak, 825 TL]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.7)*], [*Puan*]),
    [a) Elma suyu miktarını 6 L olarak bulur.], [*3 p*], [a) Su miktarını 8,1 L olarak bulur.], [*4 p*], [a) Nar suyu miktarını 3,9 L olarak bulur.], [*3 p*], [b) Kalan içecek miktarını 16,5 L olarak bulur.], [*2 p*], [b) Bardak sayısını 66 olarak bulur.], [*4 p*], [b) Elde edilen geliri 825 TL olarak bulur.], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#C2410C"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Oyuncak Tren Rayı] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[MAT.6.1.8] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#FDBA74"), fill: rgb("#FFF7ED"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#9A3412"))[15 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#FDBA74"))
  #v(3pt)
  Mert, oyuncak treni için görseldeki kırmızı, mavi ve sarı ray parçalarını uç uca ekleyerek düz bir ray hattı kurmuştur. Kırmızı parçanın uzunluğu 1,2 m, mavi parçanın uzunluğu 85 cm, sarı parçanın uzunluğu 640 mm’dir. Parçalar birleştirilirken aralarında boşluk kalmamış ve parçalar üst üste gelmemiştir. (Görsel temsilîdir, ölçekli değildir.)
  #v(3pt)
#align(center)[#image("../assets/g6_s6_tren_ray_3d.png", width: 72%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Her bir ray parçasının uzunluğunu santimetre cinsinden yazınız ve ray hattının toplam uzunluğunun kaç santimetre olduğunu bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(8 puan)]]
  - *b)* Mert, ray hattının toplam uzunluğunu 0,00269 km olarak not etmiştir. Mert’in yazdığı ölçünün doğru olup olmadığını birim dönüşümü yaparak gösteriniz. Kilometrenin bu uzunluğu ifade etmek için uygun bir birim olup olmadığını gerekçesiyle açıklayınız ve daha uygun bir birim öneriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(7 puan)]]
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
      + Kırmızı parça: 1,2 m = 1,2 × 100 = 120 cm.
  + Mavi parça 85 cm’dir.
  + Sarı parça: 640 mm = 640 ÷ 10 = 64 cm.
  + Toplam uzunluk: 120 + 85 + 64 = 269 cm.
  + 269 cm = 269 ÷ 100 = 2,69 m ve 2,69 m = 2,69 ÷ 1000 = 0,00269 km olur. Mert’in yazdığı ölçü doğrudur.
  + Kilometre, şehirler arası yol gibi uzun mesafeleri ifade etmek için uygundur. Ray hattı kısa olduğundan ölçü çok küçük bir ondalık sayı olur ve yorumlanması zorlaşır. Metre (2,69 m) veya santimetre (269 cm) daha uygundur.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Kırmızı 120 cm, mavi 85 cm, sarı 64 cm, toplam 269 cm; b) Ölçü doğrudur, çünkü 269 cm = 2,69 m = 0,00269 km. Kilometre uzun mesafeler için kullanıldığından bu uzunluk için uygun değildir; metre veya santimetre daha uygundur.]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (MAT.6.1.8)*], [*Puan*]),
    [a) Kırmızı parçanın uzunluğunu 120 cm olarak yazar.], [*3 p*], [a) Mavi parçanın uzunluğunu 85 cm olarak belirtir veya toplama işleminde doğru kullanır.], [*1 p*], [a) Sarı parçanın uzunluğunu 64 cm olarak yazar.], [*2 p*], [a) Toplam uzunluğu 269 cm olarak bulur.], [*2 p*], [b) Birim dönüşümünü yaparak 0,00269 km ölçüsünün doğru olduğunu gösterir.], [*4 p*], [b) Kilometrenin uygun olmadığını gerekçesiyle açıklar.], [*2 p*], [b) Metre veya santimetreyi daha uygun birim olarak önerir.], [*1 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#9A3412"))[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 5)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#FFF7ED") } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [MAT.6.1.5], [Ondalık gösterimlerde basamak değeri], [*15*], [2], [MAT.6.1.5], [Ondalık gösterimleri çözümleme ve karşılaştırma], [*15*], [3], [MAT.6.1.6], [Kesir ve bölme ilişkisi, sonlu ve devirli ondalık gösterimler], [*15*], [4], [MAT.6.1.7], [Kesir, ondalık ve yüzde problemleri], [*20*], [5], [MAT.6.1.7], [Kesir, ondalık ve yüzde problemleri], [*20*], [6], [MAT.6.1.8], [Uzunluk ölçme birimleri], [*15*],
    [], [], [*Toplam*], [*100*]
  )
]
