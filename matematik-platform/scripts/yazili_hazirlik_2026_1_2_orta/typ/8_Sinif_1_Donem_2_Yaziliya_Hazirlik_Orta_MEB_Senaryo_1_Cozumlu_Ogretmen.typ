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
      align(center)[ugurhoca.com • 8. Sınıf MEB Senaryo 1],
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
    if i < z { text(fill: rgb("#047857"), size: 8pt)[●] }
    else { text(fill: rgb("#CBD5E1"), size: 8pt)[○] }
  )
  items.join()
}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("#6EE7B7"),
  fill: rgb("#ECFDF5"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[2026–2027 EĞİTİM ÖĞRETİM YILI • 1\. DÖNEM 2. YAZILIYA HAZIRLIK] \
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("#065F46"))[8. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("#047857"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[MEB Senaryo 1]] \
      #text(size: 7.8pt, fill: rgb("#334155"))[11 açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \
        #text(size: 6.9pt, weight: 700, fill: rgb("#047857"))[ugurhoca.com]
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
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#065F46"))[*Puanım:* #h(8pt) / 100]],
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
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[1]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Fırın Tabelası] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.4] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir fırının dikdörtgen biçimindeki ahşap tabelasının uzun kenarı 5#kok[6] dm, kısa kenarı 2#kok[3] dm’dir. Fırıncı, vitrin için bu tabelayla aynı alana sahip, yine dikdörtgen biçiminde ikinci bir tabela yaptıracaktır.
  #v(3pt)
#align(center)[#image("../assets/g8_s1_tabela_3d.png", width: 48%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Ahşap tabelanın alanının kaç desimetrekare olduğunu a√b biçiminde bulunuz. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* İkinci tabelanın bir kenarı #kok[50] dm olduğuna göre diğer kenarının uzunluğu kaç desimetredir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Alan = 5#kok[6] · 2#kok[3] = (5 · 2) · √(6 · 3) = 10#kok[18]
  + #kok[18] = 3#kok[2] olduğundan alan = 10 · 3#kok[2] = 30#kok[2] dm#super[2]
  + İkinci tabelanın verilen kenarı #kok[50] = 5#kok[2] dm
  + Diğer kenar = 30#kok[2] ÷ 5#kok[2] = 6 dm
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 30#kok[2] dm#super[2]; b) 6 dm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.4)*], [*Puan*]),
    [a) Alan için 5#kok[6] · 2#kok[3] çarpımını kurup 10#kok[18] sonucunu bulma], [*3 p*], [a) 10#kok[18] ifadesini 30#kok[2] biçiminde yazma], [*2 p*], [b) #kok[50] = 5#kok[2] dönüşümünü yapma], [*2 p*], [b) Bölme işlemini yaparak 6 dm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[2]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Marangozun Çıtaları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir marangoz; uzunlukları #kok[108] dm, #kok[75] dm ve #kok[27] dm olan üç ahşap çıtayı aralarında boşluk kalmadan ve üst üste gelmeden uç uca yapıştırarak tek bir uzun çıta elde ediyor. (Kesim payı dikkate alınmayacaktır.) (Görsel temsilîdir, ölçekli değildir.)
  #v(3pt)
#align(center)[#image("../assets/g8_s2_citalar_3d.png", width: 52%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Elde edilen uzun çıtanın boyu kaç desimetredir? Sonucu a√b biçiminde yazınız. (a pozitif tam sayı, b \> 1 doğal sayı ve b’nin 1 dışında tam kare böleni yoktur.) #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Marangoz bu uzun çıtadan #kok[48] dm ve #kok[12] dm uzunluğunda iki parça kesip ayırıyor. Geriye kalan çıtanın boyu kaç desimetredir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + #kok[108] = 6#kok[3], #kok[75] = 5#kok[3], #kok[27] = 3#kok[3]
  + Toplam boy = 6#kok[3] + 5#kok[3] + 3#kok[3] = 14#kok[3] dm
  + #kok[48] = 4#kok[3] ve #kok[12] = 2#kok[3]; kesilen toplam = 6#kok[3] dm
  + Kalan boy = 14#kok[3] − 6#kok[3] = 8#kok[3] dm
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 14#kok[3] dm; b) 8#kok[3] dm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.5)*], [*Puan*]),
    [a) Üç kareköklü ifadeyi 6#kok[3], 5#kok[3] ve 3#kok[3] biçiminde yazma (her biri 1 puan)], [*3 p*], [a) Toplamı 14#kok[3] dm bulma], [*2 p*], [b) #kok[48] = 4#kok[3] ve #kok[12] = 2#kok[3] dönüşümlerini yapma], [*2 p*], [b) Çıkarma işlemiyle 8#kok[3] dm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[3]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Kare Masa Örtüsü] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.1.3.7] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Üst yüzeyi kare biçiminde ve alanı 0,81 m#super[2] olan bir masanın üzerine, alanı 1,44 m#super[2] olan kare biçiminde bir örtü seriliyor. Örtünün kenarları masanın kenarlarına paraleldir ve örtü masanın dört kenarından eşit miktarda sarkmaktadır.
  #v(3pt)
#align(center)[#image("../assets/g8_s3_masa_ortu_3d.png", width: 38%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Örtünün ve masanın üst yüzeyinin birer kenar uzunluğunu metre cinsinden bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Örtü düz kabul edildiğinde, masanın her bir kenarından dik doğrultuda kaç santimetre taşmaktadır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Örtünün kenarı = #kok[1,44] = 1,2 m (1,2 · 1,2 = 1,44)
  + Masanın kenarı = #kok[0,81] = 0,9 m (0,9 · 0,9 = 0,81)
  + Kenar uzunlukları farkı = 1,2 − 0,9 = 0,3 m = 30 cm
  + Fark karşılıklı iki kenara eşit paylaşılır: 30 ÷ 2 = 15 cm
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Örtünün kenarı 1,2 m, masanın kenarı 0,9 m; b) 15 cm]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.1.3.7)*], [*Puan*]),
    [a) #kok[1,44] = 1,2 m sonucunu bulma], [*3 p*], [a) #kok[0,81] = 0,9 m sonucunu bulma], [*2 p*], [b) Kenar uzunlukları farkını 0,3 m (30 cm) bulma], [*2 p*], [b) Farkı iki kenara paylaştırıp 15 cm sonucunu bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[4]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Bisiklet Kiralama İstasyonları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir belediyenin Sahil ve Park istasyonlarından beş gün boyunca kiralanan bisiklet sayıları aşağıdaki çizgi grafiğinde gösterilmiştir.
  #v(3pt)
#align(center)[#image("../assets/g8_s4_cizgi_grafigi.svg", width: 92%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sahil istasyonundan kiralanan bisiklet sayısının Park istasyonundan kiralanan bisiklet sayısından fazla olduğu günleri ve bu günlerin her birindeki farkı yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Beş günün sonunda hangi istasyondan toplam kaç bisiklet daha fazla kiralanmıştır? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Salı: 50 − 40 = 10
  + Perşembe: 60 − 50 = 10
  + Cuma: 80 − 30 = 50
  + Pazartesi ve çarşamba günleri Park istasyonunun değeri daha büyüktür.
  + Sahil toplamı = 30 + 50 + 40 + 60 + 80 = 260
  + Park toplamı = 50 + 40 + 60 + 50 + 30 = 230
  + 260 − 230 = 30; Sahil istasyonundan 30 bisiklet daha fazla kiralanmıştır.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Salı 10, perşembe 10, cuma 50 bisiklet; b) Sahil istasyonundan 30 bisiklet daha fazla]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.1)*], [*Puan*]),
    [a) Salı, perşembe ve cuma günlerini belirleme (her biri 1 puan)], [*3 p*], [a) Farkları 10, 10 ve 50 olarak bulma (bir hata varsa 1 puan)], [*2 p*], [b) Toplamları 260 ve 230 bulur (veya günlük işaretli farkları −20 + 10 − 20 + 10 + 50 = 30 biçiminde toplar).], [*2 p*], [b) Sahil istasyonunun 30 fazla olduğunu belirtme], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[5]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Kütüphanede Ödünç Alınan Kitaplar] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.2] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir ilçe kütüphanesinden bir hafta içinde ödünç alınan 120 kitabın türlerine göre dağılımı aşağıdaki daire grafiğinde verilmiştir. Grafikte her türe ait merkez açının ölçüsü yazılıdır.
  #v(3pt)
#align(center)[#image("../assets/g8_s5_daire_ve_bos_sutun.svg", width: 92%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Her bir türden kaç kitap ödünç alındığını bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Bulduğunuz verileri, verilen boş eksenler üzerinde sütun grafiği ile gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + 360° merkez açı 120 kitabı gösterdiğinden 360 ÷ 120 = 3; her 3° bir kitaba karşılık gelir.
  + Roman: 135 ÷ 3 = 45 ve Öykü: 90 ÷ 3 = 30
  + Bilim: 75 ÷ 3 = 25 ve Şiir: 60 ÷ 3 = 20
  + Kontrol: 45 + 30 + 25 + 20 = 120
  + Eksenlerde Roman 45, Öykü 30, Bilim 25, Şiir 20 yüksekliğinde eşit genişlikte sütunlar çizilir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Roman 45, Öykü 30, Bilim 25, Şiir 20; b) Sütun yükseklikleri Roman 45, Öykü 30, Bilim 25, Şiir 20 olan sütun grafiği]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.2)*], [*Puan*]),
    [a) Merkez açı ile kitap sayısı arasındaki ilişkiyi (3° = 1 kitap) kurma], [*2 p*], [a) Dört türün kitap sayısını doğru bulma (her biri 1 puan)], [*4 p*], [b) Dört sütunu doğru yükseklikte çizme (her biri 1 puan)], [*4 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[6]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Seradaki Saksılar] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.4.1.2] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir serada lavanta, menekşe, sardunya ve kaktüs olmak üzere toplam 180 saksı bitki vardır. Bitki türlerine göre saksı sayıları tabloda verilmiş, sardunya saksılarının sayısı yazılmamıştır. Bu veriler daire grafiği ile gösterilecektir.
  #v(3pt)
#align(center)[#image("../assets/g8_s6_sera_saksilar_3d.png", width: 36%)]
  #v(3pt)
#grid(
  columns: (1.15fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [#align(center)[
  #table(
    columns: (auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#ECFDF5") } else { white },
    table.header([*Bitki türü*], [*Saksı sayısı*]),
    [Lavanta], [60], [Menekşe], [45], [Sardunya], [?], [Kaktüs], [35], [Toplam], [180]
  )
]],
  [#align(center)[
  #stack(
    dir: ttb,
    spacing: 4pt,
    box(width: 3.8cm, height: 3.8cm)[
      #place(center + horizon, circle(radius: 1.72cm, fill: white, stroke: 1.2pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 7.2pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]],
)
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sardunya saksılarının sayısını ve dört bitki türünün daire grafiğindeki merkez açılarının ölçülerini bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(6 puan)]]
  - *b)* Bu verilere ait daire grafiğini çiziniz; her dilime bitki türünü ve merkez açısının ölçüsünü yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Sardunya = 180 − (60 + 45 + 35) = 180 − 140 = 40 saksı
  + 360 ÷ 180 = 2; her saksı 2° ile gösterilir.
  + Lavanta: 60 · 2 = 120° ve Menekşe: 45 · 2 = 90°
  + Sardunya: 40 · 2 = 80° ve Kaktüs: 35 · 2 = 70°
  + Kontrol: 120 + 90 + 80 + 70 = 360
  + Daire, açıölçerle bu ölçülerde dört dilime ayrılır ve dilimler adlandırılır.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Sardunya 40 saksı; Lavanta 120°, Menekşe 90°, Sardunya 80°, Kaktüs 70°; b) Merkez açıları 120°, 90°, 80° ve 70° olan, dilimleri adlandırılmış daire grafiği]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.4.1.2)*], [*Puan*]),
    [a) Sardunya saksılarının sayısını 40 bulma], [*2 p*], [a) Dört merkez açıyı doğru hesaplama (her biri 1 puan)], [*4 p*], [b) Dilimleri açı ölçülerine uygun çizme], [*3 p*], [b) Dilimlere bitki türünü ve açı ölçüsünü yazma], [*1 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[7]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Numaralı Ahşap Küpler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[8 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Görseldeki eş büyüklükteki ahşap küplerin ön yüzlerinde birbirinden farklı sayılar yazılıdır. Küplerin tamamı bir torbaya konuluyor ve torbadan rastgele bir küp çekiliyor.
  #v(3pt)
#align(center)[#image("../assets/g8_s7_ahsap_kupler_3d.png", width: 58%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Çekilen küpün üzerinde yazan sayı için tüm olası durumları yazınız ve olası durum sayısını belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  - *b)* “Çekilen küpün üzerindeki sayının karekökünün bir doğal sayı olması” olayına ait olası durumları yazınız ve sayısını belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Her küp farklı bir sayı taşıdığından olası durumlar 4, 7, 12, 15, 16, 21, 25 ve 36’dır; sayısı 8’dir.
  + #kok[4] = 2, #kok[16] = 4, #kok[25] = 5 ve #kok[36] = 6 doğal sayıdır.
  + 7, 12, 15 ve 21 tam kare değildir.
  + Olaya ait olası durumlar 4, 16, 25 ve 36’dır; sayısı 4’tür.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 4, 7, 12, 15, 16, 21, 25, 36; 8 olası durum; b) 4, 16, 25, 36; 4 olası durum]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.1)*], [*Puan*]),
    [a) Tüm olası durumları eksiksiz yazma], [*3 p*], [a) Olası durum sayısını 8 olarak belirtme], [*1 p*], [b) 4, 16, 25 ve 36 sayılarını belirleme], [*3 p*], [b) Olası durum sayısını 4 olarak belirtme], [*1 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[8]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Tepsideki Renkli Küreler] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.2] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[8 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir tepside renkleri dışında özdeş 5 kırmızı, 5 mavi, 3 sarı ve 2 yeşil küre vardır. Kürelerin tamamı boş bir torbaya konuluyor ve torbadan rastgele bir küre çekiliyor.
  #v(3pt)
#align(center)[#image("../assets/g8_s8_kureler_3d.png", width: 52%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Çekilme olasılıkları eşit olan iki rengi ve çekilme olasılığı en az olan rengi nedenleriyle yazınız. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
  - *b)* İlk durumdaki torbaya yalnızca, mevcut kürelerle renkleri dışında özdeş yeşil küreler eklenecektir. Yeşil küre çekilme olasılığının kırmızı küre çekilme olasılığından daha fazla olması için torbaya en az kaç yeşil küre eklenmelidir? #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Kırmızı ve mavi kürelerin sayıları eşittir (5 ve 5), bu yüzden çekilme olasılıkları eşittir.
  + Sayısı en az olan renk yeşildir (2), bu yüzden çekilme olasılığı en az olan renk yeşildir.
  + Yeşil kürenin daha olasılıklı olması için yeşil küre sayısı 5’ten fazla, yani en az 6 olmalıdır.
  + 6 − 2 = 4; en az 4 yeşil küre eklenmelidir.
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) Kırmızı ve mavi eşit olasılıklıdır; yeşil en az olasılıklıdır; b) En az 4 yeşil küre]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.2)*], [*Puan*]),
    [a) Kırmızı ve mavinin eşit olasılıklı olduğunu nedeniyle yazma], [*2 p*], [a) Yeşilin en az olasılıklı olduğunu nedeniyle yazma], [*2 p*], [b) Yeşil küre sayısının en az 6 olması gerektiğini belirleme], [*2 p*], [b) Eklenecek küre sayısını 4 bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[9]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Spor Salonu Dolapları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.5] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir spor salonunda 1’den 24’e kadar numaralandırılmış 24 eş dolap vardır. Her dolabın numarası farklıdır. Salona gelen bir sporcuya bu dolaplardan biri eşit olasılıkla rastgele veriliyor.
  #v(3pt)
#align(center)[#image("../assets/g8_s9_dolaplar_3d.png", width: 56%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Sporcuya verilen dolabın numarasının asal sayı olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Sporcuya verilen dolabın numarasının 24’ün bir çarpanı olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Tüm olası durumların sayısı 24’tür.
  + 1’den 24’e kadar asal sayılar: 2, 3, 5, 7, 11, 13, 17, 19, 23; toplam 9 tane
  + Asal sayı olma olasılığı = #box[#kesir[9][24]] = #box[#kesir[3][8]]
  + 24’ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24; toplam 8 tane
  + 24’ün çarpanı olma olasılığı = #box[#kesir[8][24]] = #box[#kesir[1][3]]
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[#kesir[3][8]]; b) #box[#kesir[1][3]]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.5)*], [*Puan*]),
    [a) 9 asal sayıyı eksiksiz belirleme], [*3 p*], [a) Olasılığı #box[#kesir[9][24]] = #box[#kesir[3][8]] olarak bulma], [*2 p*], [b) 24’ün 8 çarpanını belirleme], [*2 p*], [b) Olasılığı #box[#kesir[8][24]] = #box[#kesir[1][3]] olarak bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[10]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Atölye Çalışmaları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.5.1.5] #h(4pt) #zorluk_nokta(3)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[10 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Bir okulda hafta sonu atölyelerine katılan 7. ve 8. sınıf öğrencilerinin sayıları tabloda verilmiştir. Her öğrenci yalnızca bir atölyeye katılmıştır. Atölyelere katılan tüm öğrenciler arasından eşit olasılıkla rastgele bir öğrenci seçiliyor.
  
  #v(3pt)
#align(center)[
  #table(
    columns: (auto, auto, auto, auto),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#ECFDF5") } else { white },
    table.header([*Sınıf*], [*Robotik*], [*Seramik*], [*Satranç*]),
    [7\. sınıf], [9], [14], [7], [8\. sınıf], [12], [6], [12]
  )
]
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Seçilen öğrencinin Robotik atölyesine katılmış olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Seçilen öğrencinin 8. sınıfta okuyan ve Seramik atölyesine katılmamış bir öğrenci olma olasılığını en sade biçimde bulunuz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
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
      + 7\. sınıf toplamı = 9 + 14 + 7 = 30 ve 8. sınıf toplamı = 12 + 6 + 12 = 30
  + Tüm öğrencilerin sayısı = 30 + 30 = 60
  + Robotik atölyesine katılanlar = 9 + 12 = 21
  + Olasılık = #box[#kesir[21][60]] = #box[#kesir[7][20]]
  + 8\. sınıfta olup Seramik atölyesine katılmayanlar = 12 + 12 = 24
  + Olasılık = #box[#kesir[24][60]] = #box[#kesir[2][5]]
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) #box[#kesir[7][20]]; b) #box[#kesir[2][5]]]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.5.1.5)*], [*Puan*]),
    [a) Toplam öğrenci sayısını 60 bulma], [*2 p*], [a) Robotik atölyesine katılanların sayısını 21 bulma], [*1 p*], [a) Olasılığı #box[#kesir[21][60]] = #box[#kesir[7][20]] olarak bulma], [*2 p*], [b) İstenen koşula uyan öğrenci sayısını 24 bulma], [*3 p*], [b) Olasılığı #box[#kesir[24][60]] = #box[#kesir[2][5]] olarak bulma], [*2 p*]
  )
]

#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("#047857"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[11]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Cebir Karoları] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[M.8.2.1.1] #h(4pt) #zorluk_nokta(2)],
    box(radius: 99pt, stroke: 0.7pt + rgb("#6EE7B7"), fill: rgb("#ECFDF5"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("#065F46"))[9 puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("#6EE7B7"))
  #v(3pt)
  Görseldeki cebir karolarında büyük kare karonun alanı x#super[2], dikdörtgen karonun alanı x ve küçük kare karonun alanı 1 birimkaredir. Masada 2 tane x#super[2] karosu, 4 tane x karosu ve 6 tane 1 karosu bulunmaktadır.
  #v(3pt)
#align(center)[#image("../assets/g8_s11_cebir_karo_3d.png", width: 58%)]
  
  #v(3pt)
  #set list(marker: none, indent: 0pt, body-indent: 0pt)
  - *a)* Karoların toplam alanını gösteren cebirsel ifadeyi en sade biçimde yazınız. Bu ifadenin terim sayısını, değişkenli terimlerin katsayılarını ve sabit terimini belirtiniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(5 puan)]]
  - *b)* Karoların tamamı, her karo türü iki grup arasında eşit paylaştırılarak iki eş gruba ayrılıyor. Bir gruptaki karoların toplam alanını gösteren cebirsel ifadeyi yazınız. Ardından tüm karoların toplam alanını, bu ifadeyi kullanarak bir doğal sayı ile parantezli bir ifadenin çarpımı biçiminde gösteriniz. #box[#text(size: 7.4pt, fill: rgb("#64748B"))[(4 puan)]]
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
      + Toplam alan = 2 · x#super[2] + 4 · x + 6 · 1 = 2x#super[2] + 4x + 6
  + Terimler 2x#super[2], 4x ve 6 olduğundan terim sayısı 3’tür.
  + Değişkenli terimlerin katsayıları 2 ve 4; sabit terim 6’dır.
  + İki eş grubun her birinde 1 tane x#super[2], 2 tane x ve 3 tane 1 karosu bulunur: x#super[2] + 2x + 3
  + Tüm karolar bu gruptan iki tane olduğundan 2x#super[2] + 4x + 6 = 2 · (x#super[2] + 2x + 3)
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[a) 2x#super[2] + 4x + 6; 3 terim; değişkenli terimlerin katsayıları 2 ve 4; sabit terim 6; b) Bir grup x#super[2] + 2x + 3; tamamı 2 · (x#super[2] + 2x + 3)]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 { rgb("#F1F5F9") } else { white },
    table.header([*Puanlama Ölçütü (M.8.2.1.1)*], [*Puan*]),
    [a) 2x#super[2] + 4x + 6 ifadesini yazma], [*2 p*], [a) Terim sayısını (3), değişkenli terimlerin katsayılarını (2 ve 4) ve sabit terimi (6) belirtme (her biri 1 puan).], [*3 p*], [b) Bir grubu x#super[2] + 2x + 3 olarak yazma], [*2 p*], [b) Tüm ifadeyi 2 · (x#super[2] + 2x + 3) biçiminde yazma], [*2 p*]
  )
]

#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("#065F46"))[Sınav Kazanım ve Puan Dağılım Özeti (MEB Senaryo 1)]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 { rgb("#ECFDF5") } else { white },
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    [1], [M.8.1.3.4], [Kareköklü İfadelerde Çarpma ve Bölme], [*9*], [2], [M.8.1.3.5], [Kareköklü İfadelerde Toplama ve Çıkarma], [*9*], [3], [M.8.1.3.7], [Ondalık İfadelerin Karekökleri], [*9*], [4], [M.8.4.1.1], [Çizgi Grafiği Yorumlama], [*9*], [5], [M.8.4.1.2], [Daire Grafiğinden Sütun Grafiğine Dönüşüm], [*10*], [6], [M.8.4.1.2], [Tablodan Daire Grafiğine Dönüşüm], [*10*], [7], [M.8.5.1.1], [Olası Durumlar], [*8*], [8], [M.8.5.1.2], [Olasılıkları Karşılaştırma], [*8*], [9], [M.8.5.1.5], [Basit Olayların Olasılığı], [*9*], [10], [M.8.5.1.5], [Tablodan Olasılık Hesaplama], [*10*], [11], [M.8.2.1.1], [Cebirsel İfadeler], [*9*],
    [], [], [*Toplam*], [*100*]
  )
]
