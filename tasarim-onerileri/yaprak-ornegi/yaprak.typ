// Derleme: typst compile yaprak.typ ornek-yaprak.pdf   (önce sekiller.py çalıştırılır)
#let c = json("cevap.json")

#set page(paper: "a4", margin: (x: 18mm, top: 16mm, bottom: 16mm), footer: align(center, text(9pt)[Uğur YAŞAYAN • Matematik Öğretmeni]))
#set text(font: "Arial", size: 11.5pt, lang: "tr")
#set par(leading: 0.7em)

#let sayi(x) = if x == calc.floor(x) { str(int(x)) } else { str(x).replace(".", ",") }

#let secenekler(liste, birim: "") = grid(
  columns: (1fr, 1fr),
  row-gutter: 9pt,
  ..liste.enumerate().map(((i, v)) => [*#("ABCD".at(i)))* #sayi(v)#birim]),
)

#let soru(no, metin, sekil, liste, birim: "") = block(breakable: false, width: 100%, inset: (y: 9pt), grid(
  columns: (1fr, 74mm),
  column-gutter: 8mm,
  align: (left + top, center + horizon),
  [*#no.* #metin #v(8pt) #secenekler(liste, birim: birim)],
  image(sekil, width: 100%, height: 58mm, fit: "contain"),
))

#grid(
  columns: (1fr, auto),
  align: (left + bottom, right + bottom),
  text(15pt, weight: "bold")[Dikdörtgenler Prizması],
  text(10pt)[7. Sınıf • Örnek Yaprak],
)
#line(length: 100%, stroke: 1pt)

#let p = c.soru1.prizma
#soru(1,
  [Şekildeki yapı birim küplerle kurulmuştur ve içinde boşluk yoktur. Yapıyı ayrıtları #p.at(0), #p.at(1) ve #p.at(2) birim olan bir dikdörtgenler prizmasına tamamlamak için *en az* kaç birim küp daha gerekir?],
  "soru1.png", c.soru1.secenek)
#line(length: 100%, stroke: 0.4pt + gray)

#soru(2,
  [Şekilde bir kutunun açınımı verilmiştir. Kutu katlanıp kapatıldığında yüzey alanı kaç santimetrekare olur?],
  "soru2.png", c.soru2.secenek, birim: " cm²")
#line(length: 100%, stroke: 0.4pt + gray)

#soru(3,
  [Dikdörtgenler prizması biçimindeki kapta 3 cm yüksekliğinde su vardır. Kaba #c.soru3.ek cm³ daha su eklenirse suyun yüksekliği kaç santimetre olur?],
  "soru3.png", c.soru3.secenek, birim: " cm")

#v(1fr)
#align(right, text(9.5pt)[Cevap anahtarı: 1-#c.soru1.harf, 2-#c.soru2.harf, 3-#c.soru3.harf])
