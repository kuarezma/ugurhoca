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

#set text(font: font_metin, size: 7.55pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.36em, spacing: 0.35em)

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
#rect(width: 100%, stroke: 1.1pt + yesil, radius: 5pt, fill: yesil_acik, inset: (x: 3.5mm, y: 2.3mm))[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 3mm,
    align: (left + horizon, left + horizon, right + horizon),
    [
      #box(width: 30pt, height: 30pt, radius: 5pt, fill: white, stroke: 0.7pt + yesil_kenar, inset: 3pt)[
        #align(center + horizon)[#image("../assets/ugurhoca-amblem.svg", width: 22pt)]
      ]
    ],
    [
      #text(font: font_metin, size: 6.9pt, weight: 700, fill: rgb("#475569"), tracking: 0.35pt)[2026–2027 EĞİTİM-ÖĞRETİM YILI • AÇIK UÇLU] \
      #v(0.9mm)
      #text(font: font_baslik, size: 11.8pt, weight: 800, fill: yesil)[6\. SINIF MATEMATİK — 1. DÖNEM 2. YAZILI] \
      #v(0.5mm)
      #text(font: font_metin, size: 7.55pt, weight: 700, fill: rgb("#334155"))[Çözümlü Cevap Anahtarı ve Puanlama Baremi • MEB Senaryo 1]
    ],
    [
      #box(fill: yesil, radius: 4pt, inset: (x: 3.1mm, y: 2.2mm))[
        #align(center)[
          #text(font: font_baslik, size: 7.6pt, weight: 800, fill: white)[MEB SENARYO 1] \
          #v(0.75mm)
          #text(font: font_metin, size: 6.8pt, weight: 700, fill: white)[7 SORU • 100 PUAN]
        ]
      ]
    ]
  )
  
]

#v(1.8mm)
#table(
  columns: (30pt, 56pt, 1fr, 38pt),
  align: (center + horizon, center + horizon, left + horizon, center + horizon),
  inset: (x: 4pt, y: 2.5pt),
  stroke: 0.45pt + rgb("#CBD5E1"),
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[No]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Kazanım]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Konu (MEB Senaryo 1)]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Puan]],
  [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S1]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.5]], [#text(size: 7.2pt)[Ondalık gösterimlerde basamak değeri ve çözümleme]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[10]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S2]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.6]], [#text(size: 7.2pt)[Kesir–bölme ilişkisi, sonlu ve devirli ondalık gösterimler]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S3]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.7]], [#text(size: 7.2pt)[İndirim, artış ve bütçe problemi]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S4]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.7]], [#text(size: 7.2pt)[Kalanın kesri ile ilgili çok adımlı problem]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S5]], [#text(size: 7.2pt, weight: 700)[MAT.6.1.8]], [#text(size: 7.2pt)[Uzunluk ölçme birimleri ve dönüşümler]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S6]], [#text(size: 7.2pt, weight: 700)[MAT.6.5.1]], [#text(size: 7.2pt)[Veri türleri ve sıklık tablosu]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S7]], [#text(size: 7.2pt, weight: 700)[MAT.6.5.1]], [#text(size: 7.2pt)[Sütun grafiğini yorumlama ve veriye dayalı karar verme]], [#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[15]],
  table.cell(colspan: 3, fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[TOPLAM PUAN]]],
  table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.6pt, fill: yesil)[100]]
)

#v(2mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 1]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.5 • Ondalık gösterimlerde basamak değeri ve çözümleme]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[10 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir botanik laboratuvarında hassas terazide tartılan tohum örneğinin kütlesi 5,308 gramdır. Laboratuvar görevlisi bu değeri deftere yanlışlıkla 5,38 gram olarak yazmıştır.]
  
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* 5,308 sayısını kesirlerden yararlanarak basamak değerlerine göre çözümleyiniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 5,308 sayısındaki 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Deftere yazılan sayıda 8 rakamının basamak değeri nasıl değişmiştir? Bu hata, kütlenin gerçek değerinden büyük mü küçük mü yazılmasına neden olmuştur? Açıklayınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) (5 × 1) + (3 × #kesir([1], [10], renk: rgb("#14532D"))) + (0 × #kesir([1], [100], renk: rgb("#14532D"))) + (8 × #kesir([1], [1000], renk: rgb("#14532D"))) (veya 5 + #kesir([3], [10], renk: rgb("#14532D")) + #kesir([8], [1000], renk: rgb("#14532D"))); b) #kesir([3], [10], renk: rgb("#14532D")) ve #kesir([8], [1000], renk: rgb("#14532D")); c) #kesir([8], [1000], renk: rgb("#14532D")) iken #kesir([8], [100], renk: rgb("#14532D")) olmuştur; gerçek değerinden büyük yazılmıştır.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 5,308 sayısında 5 birler, 3 onda birler, 0 yüzde birler, 8 binde birler basamağındadır.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Çözümleme: (5 × 1) + (3 × #kesir([1], [10], renk: rgb("#14532D"))) + (0 × #kesir([1], [100], renk: rgb("#14532D"))) + (8 × #kesir([1], [1000], renk: rgb("#14532D"))) veya kısaca 5 + #kesir([3], [10], renk: rgb("#14532D")) + #kesir([8], [1000], renk: rgb("#14532D")).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 3 rakamının basamak değeri #kesir([3], [10], renk: rgb("#14532D")), 8 rakamının basamak değeri #kesir([8], [1000], renk: rgb("#14532D"))’dir.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 5,38 sayısında 8 rakamı yüzde birler basamağına geçtiği için değeri #kesir([8], [100], renk: rgb("#14532D")) olur. 5,380 \> 5,308 olduğundan kütle gerçek değerinden büyük yazılmıştır.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Sayıyı kesirlerle doğru çözümler (0’lı terimi atlayan 5 + #kesir([3], [10], renk: rgb("#0F172A")) + #kesir([8], [1000], renk: rgb("#0F172A")) gösterimi de tam puan alır).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[4 p]],
      [#text(size: 7.3pt)[b) 3 ve 8 rakamlarının basamak değerlerini kesir olarak yazar (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) 8 rakamının basamak değerinin #kesir([8], [1000], renk: rgb("#0F172A"))’den #kesir([8], [100], renk: rgb("#0F172A"))’e çıktığını belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Kütlenin gerçek değerinden büyük yazıldığını gerekçesiyle açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[10 p]]
  )
]
#v(1.3mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 2]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.6 • Kesir–bölme ilişkisi, sonlu ve devirli ondalık gösterimler]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir atölyede üretilen fındık ezmesi farklı denemelerde özdeş kaplara eşit olarak ve hiç artmayacak biçimde paylaştırılıyor. İlk denemenin sonucu aşağıdaki tabloda verilmiştir.]
  #v(1.2mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.1pt, fill: rgb("#3730A3"))[Fındık Ezmesi Paylaştırma ve Ondalık Gösterim Tablosu]
  #v(1.2mm)
  #table(
    columns: (auto, auto, auto, auto, auto, auto),
    rows: (auto, auto, auto, auto, auto),
    align: center + horizon,
    inset: (x: 9pt, y: 3.4pt),
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Ezme (kg)]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Kap sayısı]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Bölme]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Kesir]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Ondalık]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Gösterim türü]],
    [#text(size: 7.3pt)[3]], [#text(size: 7.3pt)[8]], [#text(size: 7.3pt)[3 ÷ 8]], [#text(size: 7.3pt)[#kesir([3], [8], renk: rgb("#0F172A"))]], [#text(size: 7.3pt)[0,375]], [#text(size: 7.3pt)[Sonlu]], [#text(size: 7.3pt)[5]], [#text(size: 7.3pt)[4]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[2]], [#text(size: 7.3pt)[3]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[7]], [#text(size: 7.3pt)[6]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[#h(16pt)]]
  )
]
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Tablodaki boş yerleri doldurunuz (kesirleri sadeleştirmeyiniz; devirli gösterimlerde devreden rakamın üzerine çizgi koyunuz).]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Tablodaki örüntüden yararlanarak a ÷ b işlemini kesir olarak ifade eden genel kuralı yazınız (b sayısı hangi değeri alamaz?). Ayrıca bölme işleminde ondalık gösterimin ne zaman sonlu, ne zaman devirli olduğunu gözlemlerinize dayanarak açıklayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* 17 kg fındık ezmesi 5 özdeş kaba eşit paylaştırılırsa bir kaba düşen miktarı bileşik kesir, tam sayılı kesir ve ondalık gösterim olarak yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Satır 2: 5÷4, #kesir([5], [4], renk: rgb("#14532D")), 1,25, Sonlu; Satır 3: 2÷3, #kesir([2], [3], renk: rgb("#14532D")), 0,#devirli("6"), Devirli; Satır 4: 7÷6, #kesir([7], [6], renk: rgb("#14532D")), 1,1#devirli("6"), Devirli; b) a ÷ b = #kesir([a], [b], renk: rgb("#14532D")) (b ≠ 0); kalan 0 olursa sonlu, kalan sürekli tekrar ederse devirli; c) #kesir([17], [5], renk: rgb("#14532D")) = #tam_kesir([3], [2], [5], renk: rgb("#14532D")) = 3,4 kg]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 5 ÷ 4 = #kesir([5], [4], renk: rgb("#14532D")) = 1,25 (kalan 0 olur, sonlu ondalık gösterim).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 2 ÷ 3 = #kesir([2], [3], renk: rgb("#14532D")) = 0,#devirli("6") (kalan 2 sürekli tekrar eder, devirli ondalık gösterim).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 7 ÷ 6 = #kesir([7], [6], renk: rgb("#14532D")) = 1,1#devirli("6") (kalan 4 sürekli tekrar eder, devirli ondalık gösterim).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Genel kural: Bölünen paya, bölen paydaya yazılır: a ÷ b = #kesir([a], [b], renk: rgb("#14532D")). Sıfıra bölme tanımsız olduğundan b ≠ 0 olmalıdır. Bölmede kalan 0’a ulaşıyorsa sonlu, aynı kalan tekrar ediyorsa devirli gösterim elde edilir (paydanın asal çarpanları yalnızca 2 ve/veya 5 ise sonlu olduğuna dayanan doğru açıklamalar da kabul edilir).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 17 ÷ 5 = #kesir([17], [5], renk: rgb("#14532D")) = #tam_kesir([3], [2], [5], renk: rgb("#14532D")) = 3,4 kg.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Tablodaki üç boş satırı tüm sütunlarıyla doğru doldurur (her satır 2 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[6 p]],
      [#text(size: 7.3pt)[b) a ÷ b = #kesir([a], [b], renk: rgb("#0F172A")) genel kuralını yazar ve b ≠ 0 şartını belirtir.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[b) Sonlu ve devirli gösterimin oluşma koşulunu tablo gözlemiyle doğru açıklar.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) #kesir([17], [5], renk: rgb("#0F172A")), #tam_kesir([3], [2], [5], renk: rgb("#0F172A")) ve 3,4 kg gösterimlerinin tamamını doğru yazar (kesirler 1+1, ondalık 2 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[4 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)

#pagebreak()
#rect(width: 100%, stroke: 0.6pt + yesil, radius: 3.5pt, fill: yesil_acik, inset: (x: 3mm, y: 1.2mm))[
  #grid(columns: (1fr, auto), align: horizon,
    [#text(font: font_baslik, size: 8pt, weight: 800, fill: yesil)[6\. Sınıf Matematik • 1. Dönem 2. Yazılı — Çözümlü Cevap Anahtarı (MEB Senaryo 1)]],
    [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#475569"))[Devamı]]
  )
]
#v(2mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 3]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7 • İndirim, artış ve bütçe problemi]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir yüzme kulübü, malzeme alımı için 1 500 TL bütçe ayırmıştır. Etiket fiyatı 80 TL olan bonelere %15 indirim yapılmıştır. Fiyatı 122,50 TL olan yüzücü gözlüklerine ise fiyatının #kesir([1], [10], renk: rgb("#0F172A")) kadarı zam gelmiştir. Kulüp önce 12 bone almış, kalan parayla da alabileceği en fazla sayıda gözlük almıştır.]
  
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Bir bonenin indirimli fiyatını ve bir gözlüğün zamlı fiyatını bulunuz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 12 bone alındıktan sonra kulübün kaç TL parası kalmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Kulüp kalan parayla en fazla kaç gözlük alabilir? Alışveriş sonunda kaç TL artar?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Bone 68 TL, gözlük 134,75 TL; b) 684 TL; c) En fazla 5 gözlük, 10,25 TL artar.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Bone indirimi: 80 × #kesir([15], [100], renk: rgb("#14532D")) = 12 TL; indirimli fiyat: 80 − 12 = 68 TL.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Gözlük zammı: 122,50 ÷ 10 = 12,25 TL; zamlı fiyat: 122,50 + 12,25 = 134,75 TL.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 12 bone tutarı: 12 × 68 = 816 TL. Kalan para: 1 500 − 816 = 684 TL.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 5 × 134,75 = 673,75 TL (≤ 684) ve 6 × 134,75 = 808,50 TL (\> 684) olduğundan en fazla 5 gözlük alınabilir.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Artan para: 684 − 673,75 = 10,25 TL.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Bonenin indirimli fiyatını 68 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[a) Gözlüğün zamlı fiyatını 134,75 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[b) 12 bonenin toplam tutarını 816 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[b) Kalan parayı 684 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Alınabilecek en fazla gözlük sayısını 5 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[c) Artan parayı 10,25 TL olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 4]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.7 • Kalanın kesri ile ilgili çok adımlı problem]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir zeytinyağı işliğinde bir günde 150 L zeytinyağı üretilmiştir. Üretilen yağın %30 kadarı bir lokantaya satılmıştır. Kalan yağın #kesir([2], [7], renk: rgb("#0F172A")) kadarı dinlendirme tankına aktarılmıştır. Geriye kalan yağın tamamı, her biri 1,25 L yağ alan şişelere tam dolu olarak konulmuştur.]
  
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Lokantaya satıştan sonra işlikte kaç litre zeytinyağı kalmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Dinlendirme tankına kaç litre zeytinyağı aktarılmıştır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Şişeleme işlemi için kaç şişe kullanılmıştır?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 105 L; b) 30 L; c) 60 şişe]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Lokantaya satılan yağ: 150 × #kesir([30], [100], renk: rgb("#14532D")) = 45 L; kalan yağ: 150 − 45 = 105 L. (Doğrudan 150 × #kesir([70], [100], renk: rgb("#14532D")) = 105 L yolu da geçerlidir.)]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Dinlendirme tankına aktarılan yağ: 105 ÷ 7 = 15 ve 15 × 2 = 30 L.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Şişelenecek yağ: 105 − 30 = 75 L.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Şişe sayısı: 75 ÷ 1,25 = 7 500 ÷ 125 = 60 şişe. (Kesir veya orantı ile 75 ÷ #kesir([5], [4], renk: rgb("#14532D")) = 75 × #kesir([4], [5], renk: rgb("#14532D")) = 60 yolu da geçerlidir.)]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Satılan yağı (45 L) hesaplayıp kalan 105 L’yi bulur (veya doğrudan 150 × %70 = 105 L).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[5 p]],
      [#text(size: 7.3pt)[b) Kalan 105 L’nin #kesir([2], [7], renk: rgb("#0F172A")) kadarını hesaplayarak 30 L bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[4 p]],
      [#text(size: 7.3pt)[c) Şişelenecek yağ miktarını 75 L olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Ondalık bölme, kesirle bölme veya orantı kullanarak 60 şişe sonucuna ulaşır.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[4 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 5]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.1.8 • Uzunluk ölçme birimleri ve dönüşümler]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Kıyıdaki eski bir deniz fenerinin bakımını yapan ekip; fenerin birkaç kilometre ötedeki limana uzaklığını, fener kulesinin yüksekliğini ve fener camının hassas kalınlığını ölçecektir. Ekibin elinde ayrıca bağlama işlerinde kullanılacak 12 m 6 dm uzunluğunda bir halat vardır.]
  
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Ekibin yapacağı üç ölçümün her biri için km, m, dm, cm ve mm birimlerinden en uygun olanı seçiniz ve seçiminizin gerekçesini yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Aşağıdaki dönüşümleri yapınız:  2,45 km = ……………………… m   •   186 cm = ……………………… m   •   7 mm = ……………………… cm]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Halatın tamamı 84 cm uzunluğunda eş parçalara ayrılırsa kaç parça elde edilir?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) Liman uzaklığı: km, kule yüksekliği: m, cam kalınlığı: mm; b) 2 450 m; 1,86 m; 0,7 cm; c) 15 parça]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Limana uzaklık kilometre ölçeğinde olduğu için km, kule yüksekliği için m, camın hassas kalınlığı çok küçük olduğu için mm en uygundur. (Tutarlı gerekçeyle cam kalınlığında cm veya uzaklıkta m tercihi de barem dahilinde değerlendirilir.)]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 2,45 × 1 000 = 2 450 m;  186 ÷ 100 = 1,86 m;  7 ÷ 10 = 0,7 cm.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Halat uzunluğu: 12 m = 1 200 cm, 6 dm = 60 cm → toplam 1 260 cm.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Parça sayısı: 1 260 ÷ 84 = 15 parça.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Üç ölçüm için uygun birimi seçer (km, m, mm; tutarlı gerekçeli makul alternatifler kabul edilir — her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[a) Üç seçiminin her birini ölçek büyüklüğüne göre gerekçelendirir (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[b) Üç birim dönüşümünü doğru yapar (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[c) Halatın toplam uzunluğunu 1 260 cm’ye (veya 12,6 m / 126 dm) doğru çevirir.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[c) Bölme işlemiyle 15 parça sonucunu bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)

#pagebreak()
#rect(width: 100%, stroke: 0.6pt + yesil, radius: 3.5pt, fill: yesil_acik, inset: (x: 3mm, y: 1.2mm))[
  #grid(columns: (1fr, auto), align: horizon,
    [#text(font: font_baslik, size: 8pt, weight: 800, fill: yesil)[6\. Sınıf Matematik • 1. Dönem 2. Yazılı — Çözümlü Cevap Anahtarı (MEB Senaryo 1)]],
    [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#475569"))[Devamı]]
  )
]
#v(2mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 6]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1 • Veri türleri ve sıklık tablosu]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir gözlemevindeki gökyüzü şenliğine katılan öğrencilere iki soru sorulmuştur: \
#h(2.5mm)• 1. soru: Bu gece kaç meteor gördünüz? \
#h(2.5mm)• 2. soru: Teleskopla en çok hangi gezegeni gözlemlemek istersiniz? \
Öğrencilerin 1. soruya verdiği yanıtlar sırasıyla şöyledir: \
2, 4, 3, 5, 3, 2, 4, 3, 6, 3, 4, 5, 2, 3, 4, 3, 5, 4, 3, 6]
  #v(1.2mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.1pt, fill: rgb("#3730A3"))[Görülen Meteor Sayısına Göre Öğrenci Sayıları]
  #v(1.2mm)
  #table(
    columns: (140pt, 140pt),
    rows: (auto, auto, auto, auto, auto, auto, auto),
    align: center + horizon,
    inset: (x: 7pt, y: 3.4pt),
    stroke: 0.6pt + rgb("#94A3B8"),
    table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Görülen meteor sayısı]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt, fill: rgb("#3730A3"))[Öğrenci sayısı (sıklık)]],
    [#text(size: 7.3pt)[2]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[3]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[4]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[5]], [#text(size: 7.3pt)[#h(16pt)]], [#text(size: 7.3pt)[6]], [#text(size: 7.3pt)[#h(16pt)]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt)[Toplam]], table.cell(fill: rgb("#EEF2FF"))[#text(weight: 800, size: 7.3pt)[#h(16pt)]]
  )
]
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Her iki sorudan elde edilecek verinin türünü (kategorik veya nicel kesikli) gerekçesiyle yazınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* 1\. soruya verilen yanıtlara göre yukarıdaki sıklık tablosunu tamamlayınız.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* En çok tekrar eden meteor sayısı kaçtır? 4 veya daha fazla meteor gören öğrenciler, tüm öğrencilerin yüzde kaçıdır?]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 1. soru: nicel (kesikli), 2. soru: kategorik; b) Sıklıklar: 3, 7, 5, 3, 2; toplam 20; c) En çok tekrar eden 3 meteor; %50]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 1\. sorunun yanıtları sayılarak elde edilen doğal sayılardır; bu nedenle nicel (kesikli) veridir.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 2\. sorunun yanıtları gezegen adları (kategori/grup) olduğundan kategorik veridir.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Sayım: 2 → 3 kez, 3 → 7 kez, 4 → 5 kez, 5 → 3 kez, 6 → 2 kez. Toplam: 3 + 7 + 5 + 3 + 2 = 20 öğrenci.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• En büyük sıklık 7 olduğundan en çok tekrar eden değer 3 meteordur.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• 4 veya daha fazla meteor görenler: 5 + 3 + 2 = 10 öğrenci. #kesir([10], [20], renk: rgb("#14532D")) = #kesir([50], [100], renk: rgb("#14532D")) = %50.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) İki veri türünü doğru belirler (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[a) İki veri türünü gerekçelendirir (her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[b) Beş sıklık değerini doğru sayıp yazar (3, 7, 5, 3, 2 — her biri 1 puan).]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[5 p]],
      [#text(size: 7.3pt)[b) Toplam sıklığı 20 olarak doğru hesaplar.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[1 p]],
      [#text(size: 7.3pt)[c) En çok tekrar eden değeri 3 olarak belirler.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) 4 veya daha fazla meteor görenleri (10) bulup %50 olarak ifade eder.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)

#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU 7]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[MAT.6.5.1 • Sütun grafiğini yorumlama ve veriye dayalı karar verme]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[15 Puan]]]
)
  #v(0.55mm)
  #text(size: 7.4pt)[Bir doğa ve bilim parkını gezen ziyaretçilere en beğendikleri bölüm sorulmuş ve her ziyaretçi yalnızca bir bölüm seçmiştir. Sonuçlar yandaki sütun grafiğinde gösterilmiştir.]
  #v(1.2mm)
#align(center)[
  #image("../assets/g6_s7_sutun_grafigi.svg", width: 60%)
]
  #v(0.2mm)
  #text(size: 7.25pt)[  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*a)* Ankete toplam kaç ziyaretçi katılmıştır? En çok ve en az seçilen bölümleri seçen ziyaretçi sayıları arasındaki fark kaçtır?]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*b)* Orkide bölümünü seçenlerin sayısının tüm ziyaretçilere oranını kesir ve yüzde olarak ifade ediniz.]
  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[*c)* Yönetim yalnızca iki bölümde rehberli tur düzenleyecek ve bu bölümleri seçen ziyaretçi sayısının en fazla olmasını istemektedir. Hangi iki bölüm seçilmelidir? Bu sayı tüm katılımcıların yarısından fazla mıdır? Ayrıca en az seçilen bölüm için grafik verisine dayalı bir öneri yazınız.]]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[a) 200 ziyaretçi; fark 55; b) #kesir([70], [200], renk: rgb("#14532D")) = #kesir([7], [20], renk: rgb("#14532D")) = %35; c) Orkide ve Kaktüs (115 \> 100, yarıdan fazladır); Bonsai (15 kişi) için veriye dayalı makul öneri.]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Grafikten okunan değerler: Kaktüs = 45, Orkide = 70, Su Bitkileri = 30, Tıbbi Bitkiler = 40, Bonsai = 15.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Toplam: 45 + 70 + 30 + 40 + 15 = 200 ziyaretçi. En çok (Orkide 70) ve en az (Bonsai 15) farkı: 70 − 15 = 55.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Orkide oranı: #kesir([70], [200], renk: rgb("#14532D")) = #kesir([35], [100], renk: rgb("#14532D")) = %35 (sade hâli #kesir([7], [20], renk: rgb("#14532D")) de doğrudur).]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• En çok seçilen iki bölüm Orkide (70) ve Kaktüs (45); toplam 70 + 45 = 115 kişidir. Katılımcıların yarısı 200 ÷ 2 = 100 olduğundan 115 \> 100, yani yarıdan fazladır.]
      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• Örnek öneri: Bonsai bölümü yalnızca 15 kişi tarafından seçildiği için bu bölümde hafta sonu uygulamalı budama/tanıtım etkinliği düzenlenerek ilgi artırılabilir.]
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 1.9pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    [#text(size: 7.3pt)[a) Grafikteki değerleri doğru okuyup toplamı 200 bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[3 p]],
      [#text(size: 7.3pt)[a) En çok ve en az seçilen bölümlerin farkını 55 olarak bulur.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[b) Orkide oranını kesir olarak (#kesir([70], [200], renk: rgb("#0F172A")), #kesir([35], [100], renk: rgb("#0F172A")) veya #kesir([7], [20], renk: rgb("#0F172A"))) yazar.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[b) Oranı %35 olarak ifade eder.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Orkide ve Kaktüs bölümlerini belirler.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Toplam 115 sayısını yarı (100) ile karşılaştırarak yarıdan fazla olduğunu gösterir.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
      [#text(size: 7.3pt)[c) Bonsai bölümünün 15 kişiyle en az seçildiğine dayanan makul bir öneri yazar.]], [#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[2 p]],
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[15 p]]
  )
]
#v(1.3mm)
