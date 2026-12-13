// =========================================================================
// UĞUR HOCA İMZA YAPRAK TEST ŞABLONU (WEB & GOOGLE DRIVE GİZLİLİK UYUMLU)
// Renk: Asil İndigo (#3730A3)
// Tipografi: Başlık & Rozetler Baloo 2 (800 ExtraBold), Gövde & Şıklar Quicksand (700 Bold)
// Kesir Kuralı: Eğik kesir (a/b) kesinlikle yasak -> #kesir(a, b) / #tam_kesir(t, a, b) yatay çizgili
// Dikey Ayırıcı Çizgi: 1. Sayfa 259mm (rozet üstü), 2. Sayfa 218mm (optik bant üstü)
// Künye: Yalnızca "Uğur YAŞAYAN • Matematik Öğretmeni" (Okul/Müdür/Özel ders/PII YOK)
// Mizanpaj: Tam 2 sayfa A4, 12 soru (Sayfa 1: 1-6, Sayfa 2: 7-12; 2 sütun x 3 satır kilitli)
// =========================================================================

#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let weight_baslik = 800
#let weight_metin = 700
#let weight_kok = 700

#let ugur_indigo = rgb("#3730A3")
#let grey_theme = rgb("#64748B")

// Yatay kesir çizgili sıfır-kayma kesir makroları
#let kesir(pay, payda, renk: rgb("#0F172A"), boyut: 0.86em) = box(baseline: 30%, inset: (x: 1pt))[
  #table(
    columns: (auto,),
    inset: (x: 1.8pt, y: 1.4pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 { (bottom: 0.85pt + renk) } else { none },
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#pay],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#payda]
  )
]

#let tam_kesir(tam, pay, payda, renk: rgb("#0F172A"), boyut: 0.86em) = box(inset: (x: 1pt))[
  #text(font: font_metin, weight: 700, fill: renk)[#tam]#h(1.2pt)#kesir(pay, payda, renk: renk, boyut: boyut)
]

// Sayfa altı rozeti
#let page_badge(page_num, theme_color: ugur_indigo) = {
  let w = 24pt
  let h = 17pt
  box(width: w, height: h + 3.5pt)[
    #place(top + left)[
      #rect(width: w, height: h, fill: theme_color, radius: 2.5pt)[
        #align(center + horizon)[#text(fill: white, font: font_baslik, weight: weight_baslik, size: 9.8pt)[#str(page_num)]]
      ]
    ]
    #place(top + center, dy: h - 0.6pt)[
      #polygon(fill: theme_color, (0pt, 0pt), (7pt, 0pt), (3.5pt, 3.6pt))
    ]
  ]
}

// 1. Sayfa Başlığı (Web Gizlilik Uyumlu: Yalnızca Uğur YAŞAYAN • Matematik Öğretmeni)
#let test_header_p1(
  sinif: "5",
  tema: "1",
  test: "1",
  konu: "SAYILAR VE NİCELİKLER",
  alt_konu: "Kazanım Yaprak Testi",
  is_ogretmen: false,
  theme_color: ugur_indigo
) = {
  let h = 38pt
  let tab_w = 36pt
  let card_w = 148pt
  let r = 3.5pt

  box(width: 100%, height: h + 6pt)[
    // 1. Sınıf Balonu
    #place(top + left, dx: 0pt, dy: 0pt)[
      #box(width: 38pt, height: h + 5pt)[
        #rect(width: 38pt, height: h, fill: theme_color, radius: r)[
          #align(center + horizon)[
            #grid(
              columns: (auto, auto),
              gutter: 2pt,
              align: horizon,
              [#text(fill: white, font: font_baslik, weight: weight_baslik, size: 20.5pt)[#sinif]],
              [#rotate(-90deg)[#text(fill: white, font: font_baslik, weight: weight_baslik, size: 5.4pt, tracking: 0.7pt)[• SINIF]]]
            )
          ]
        ]
        #place(top + center, dy: h - 0.5pt)[
          #polygon(fill: theme_color, (0pt, 0pt), (8pt, 0pt), (4pt, 4.5pt))
        ]
      ]
    ]

    // 2. Tema Rozeti
    #place(top + left, dx: 43pt, dy: 0pt)[
      #rect(width: 35pt, height: h, fill: grey_theme, radius: r, inset: 0pt)[
        #align(center + horizon)[
          #grid(
            columns: 1fr,
            gutter: 1.5pt,
            align: center,
            text(fill: white, font: font_baslik, weight: weight_baslik, size: 7.2pt, tracking: 0.5pt)[TEMA],
            text(fill: white, font: font_baslik, weight: weight_baslik, size: 16pt)[#tema]
          )
        ]
      ]
    ]

    // 3. Ana Çerçeve
    #place(top + left, dx: 83pt, dy: 0pt)[
      #box(width: 100% - 83pt, height: h)[
        #place(top + left, dy: h)[
          #line(start: (0pt, 0pt), end: (100%, 0pt), stroke: 1pt + theme_color)
        ]

        // Sol Sekme: TEST No
        #place(top + left)[
          #rect(
            width: tab_w,
            height: h,
            stroke: (left: 1pt + theme_color, top: 1pt + theme_color, right: 0.9pt + theme_color, bottom: none),
            radius: (top-left: r, top-right: 0pt, bottom-left: 0pt, bottom-right: 0pt),
            inset: 0pt
          )[
            #align(center + horizon)[
              #grid(
                columns: 1fr,
                gutter: 1.5pt,
                align: center,
                text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 7.2pt, tracking: 0.5pt)[TEST],
                text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 16pt)[#test]
              )
            ]
          ]
        ]

        // Orta Başlık Alanı
        #let mid_w = 100% - tab_w - card_w - 14pt
        #place(top + left, dx: tab_w + 8pt, dy: 1.5pt)[
          #box(width: mid_w)[
            #text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 10.6pt, tracking: 0.2pt)[#konu] \
            #v(1.2pt)
            #par(leading: 0.34em)[#text(fill: rgb("#334155"), font: font_metin, weight: 700, size: 7.0pt)[#alt_konu]]
          ]
        ]

        // Sağ Künye Kartı: Yalnızca Uğur YAŞAYAN • Matematik Öğretmeni
        #place(top + right)[
          #rect(
            width: card_w,
            height: h,
            stroke: (top: 1pt + theme_color, right: 1pt + theme_color, left: 1pt + theme_color, bottom: none),
            radius: (top-right: r, top-left: 0pt, bottom-left: 0pt, bottom-right: 0pt),
            fill: if is_ogretmen { rgb("#F0FDF4") } else { rgb("#EEF2FF") },
            inset: 0pt
          )[
            #place(top + center, dy: 4.5pt)[
              #text(
                fill: if is_ogretmen { rgb("#15803D") } else { theme_color },
                font: font_baslik,
                weight: weight_baslik,
                size: 6.4pt,
                tracking: 0.5pt
              )[#if is_ogretmen [ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI] else [YAPRAK TEST • 12 SORU]]
            ]
            #place(top + center, dy: 15pt)[
              #text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 9.6pt)[Uğur YAŞAYAN]
            ]
            #place(top + center, dy: 26.5pt)[
              #text(fill: rgb("#334155"), font: font_metin, weight: 700, size: 6.8pt)[Matematik Öğretmeni]
            ]
          ]
        ]
      ]
    ]
  ]
}

// 2. Sayfa Başlığı
#let test_header_p2(
  test: "1",
  konu: "SAYILAR VE NİCELİKLER",
  alt_konu: "Beceri Temelli Yeni Nesil Sorular",
  is_ogretmen: false,
  theme_color: ugur_indigo
) = {
  let h = 32pt
  let tab_w = 34pt
  let card_w = 148pt
  let r = 3.5pt

  box(width: 100%, height: h + 3pt)[
    #place(top + left, dy: h)[
      #line(start: (0pt, 0pt), end: (100%, 0pt), stroke: 1pt + theme_color)
    ]

    #place(top + left)[
      #rect(
        width: tab_w,
        height: h,
        stroke: (left: 1pt + theme_color, top: 1pt + theme_color, right: 0.9pt + theme_color, bottom: none),
        radius: (top-left: r, top-right: 0pt, bottom-left: 0pt, bottom-right: 0pt),
        inset: 0pt
      )[
        #align(center + horizon)[
          #grid(
            columns: 1fr,
            gutter: 1pt,
            align: center,
            text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 6.8pt, tracking: 0.5pt)[TEST],
            text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 14.5pt)[#test]
          )
        ]
      ]
    ]

    #let mid_w = 100% - tab_w - card_w - 14pt
    #place(top + left, dx: tab_w + 8pt, dy: 1.5pt)[
      #box(width: mid_w)[
        #text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 9.8pt, tracking: 0.2pt)[#konu] \
        #v(1pt)
        #par(leading: 0.32em)[#text(fill: rgb("#334155"), font: font_metin, weight: 700, size: 6.8pt)[#alt_konu • Beceri Temelli Yeni Nesil Sorular]]
      ]
    ]

    #place(top + right)[
      #rect(
        width: card_w,
        height: h,
        stroke: (top: 1pt + theme_color, right: 1pt + theme_color, left: 1pt + theme_color, bottom: none),
        radius: (top-right: r, top-left: 0pt, bottom-left: 0pt, bottom-right: 0pt),
        fill: if is_ogretmen { rgb("#F0FDF4") } else { rgb("#EEF2FF") },
        inset: 0pt
      )[
        #place(top + center, dy: 4.5pt)[
          #text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 9.2pt)[Uğur YAŞAYAN]
        ]
        #place(top + center, dy: 18pt)[
          #text(fill: rgb("#334155"), font: font_metin, weight: 700, size: 6.6pt)[Matematik Öğretmeni]
        ]
      ]
    ]
  ]
}

// Soru Kartı Makrosu
#let test_soru(
  no,
  seviye: "Kavrama",
  kazanim_etiketi: none,
  metin: none,
  gorsel: none,
  kok: none,
  secenekler: (),
  layout_secenek: "2x2",
  dogru: "A",
  cozum: none,
  islem_alani: 28pt,
  metin_punto: 8.6pt,
  is_ogretmen: false,
  theme_color: ugur_indigo
) = {
  let num_el = text(fill: theme_color, font: font_baslik, weight: weight_baslik, size: 10.8pt)[#str(no).]
  let actual_punto = if is_ogretmen { calc.min(8.1pt, metin_punto) } else { metin_punto }

  let s_text = str(seviye)
  let badge_bg = (
    if s_text.contains("Kavrama") { rgb("#DCFCE7") }
    else if s_text.contains("Uygulama") { rgb("#FEF3C7") }
    else if s_text.contains("Problem") { rgb("#E0E7FF") }
    else if s_text.contains("Muhakeme") { rgb("#F3E8FF") }
    else if s_text.contains("Analiz") { rgb("#FFE4E6") }
    else { rgb("#EEF2FF") }
  )
  let badge_fg = (
    if s_text.contains("Kavrama") { rgb("#15803D") }
    else if s_text.contains("Uygulama") { rgb("#B45309") }
    else if s_text.contains("Problem") { rgb("#3730A3") }
    else if s_text.contains("Muhakeme") { rgb("#7E22CE") }
    else if s_text.contains("Analiz") { rgb("#BE123C") }
    else { theme_color }
  )

  block(width: 100%, breakable: false)[
    #set par(spacing: 0pt, leading: if is_ogretmen { 0.44em } else { 0.48em })
    // Rozet satırı
    #pad(left: 18pt)[
      #stack(
        dir: ltr,
        spacing: 4pt,
        box(fill: badge_bg, radius: 3pt, inset: (x: 4.5pt, y: 1.6pt))[
          #text(font: font_baslik, weight: 800, size: 6.5pt, fill: badge_fg)[#s_text]
        ],
        if kazanim_etiketi != none {
          box(fill: rgb("#F1F5F9"), stroke: 0.45pt + rgb("#CBD5E1"), radius: 3pt, inset: (x: 4pt, y: 1.5pt))[
            #text(font: font_metin, weight: 700, size: 6.1pt, fill: rgb("#475569"))[#kazanim_etiketi]
          ]
        }
      )
    ]
    #v(2.5pt)

    // Soru metni
    #grid(
      columns: (18pt, 1fr),
      align: top + left,
      num_el,
      text(font: font_metin, weight: weight_metin, size: actual_punto, fill: rgb("#0F172A"))[#metin]
    )

    // Görsel
    #if gorsel != none [
      #v(3.5pt)
      #pad(left: 18pt)[#align(center)[#gorsel]]
      #v(3pt)
    ]

    // Soru kökü
    #if kok != none [
      #v(if is_ogretmen { 3.5pt } else { 4.5pt })
      #pad(left: 18pt)[
        #text(font: font_metin, weight: weight_kok, size: actual_punto, fill: rgb("#1E1B4B"))[#kok]
      ]
    ]

    // Şıklar
    #if secenekler.len() == 4 [
      #v(if is_ogretmen { 4pt } else { 5.5pt })
      #pad(left: 18pt)[
        #let rendered_options = secenekler.map(s => {
          let harf = str(s.at(0))
          let opt_content = s.at(1)
          let is_correct = is_ogretmen and (harf == dogru)

          let badge = if is_correct [
            #box(
              fill: rgb("#DCFCE7"),
              stroke: 1pt + rgb("#16A34A"),
              radius: 3.5pt,
              inset: (x: 4.2pt, y: 1.8pt),
              baseline: 0%
            )[#text(font: font_baslik, size: calc.min(8.6pt, actual_punto), weight: 800, fill: rgb("#15803D"))[#harf)]]
          ] else [
            #box(inset: (x: 1.5pt, y: 1.5pt), baseline: 0%)[
              #text(font: font_baslik, size: calc.min(8.6pt, actual_punto), weight: 800, fill: theme_color)[#harf)]
            ]
          ]

          let body = text(
            font: font_metin,
            size: calc.min(8.5pt, actual_punto),
            weight: 700,
            fill: if is_correct { rgb("#14532D") } else { rgb("#0F172A") }
          )[#opt_content]

          grid(
            columns: (auto, 1fr),
            gutter: 5pt,
            align: (left + horizon, left + horizon),
            badge,
            body
          )
        })

        #if layout_secenek == "1x4" [
          #grid(columns: (1fr, 1fr, 1fr, 1fr), column-gutter: 8pt, ..rendered_options)
        ] else if layout_secenek == "4x1" [
          #grid(columns: (1fr), row-gutter: if is_ogretmen { 3.5pt } else { 5pt }, ..rendered_options)
        ] else [
          #grid(
            columns: (1fr, 1fr),
            row-gutter: if is_ogretmen { 4.5pt } else { 6.5pt },
            column-gutter: 12pt,
            ..rendered_options
          )
        ]
      ]
    ]

    // Öğrenci İşlem Alanı
    #if not is_ogretmen and islem_alani != none and islem_alani > 0pt [
      #v(4.5pt)
      #pad(left: 18pt)[
        #box(
          width: 100%,
          height: islem_alani,
          stroke: (paint: rgb("#CBD5E1"), thickness: 0.6pt, dash: "dashed"),
          radius: 3.5pt,
          fill: rgb("#FAFCFF"),
          inset: (x: 5pt, y: 3pt)
        )[
          #place(bottom + right)[
            #text(font: font_metin, weight: 700, size: 5.8pt, fill: rgb("#94A3B8"))[İşlem Alanı]
          ]
        ]
      ]
    ]

    // Öğretmen Yeşil Çözüm Kutusu
    #if is_ogretmen and cozum != none [
      #v(3pt)
      #pad(left: 14pt)[
        #rect(
          width: 100%,
          stroke: 0.7pt + rgb("#22C55E"),
          radius: 3.5pt,
          fill: rgb("#F0FDF4"),
          inset: (x: 5pt, y: 3.4pt)
        )[
          #set par(leading: 0.44em, spacing: 3pt)
          #block(below: 3pt)[#text(font: font_baslik, weight: 800, size: 7.0pt, fill: rgb("#15803D"))[Çözüm (Doğru Cevap: #dogru)]]
          #block[#text(font: font_metin, weight: 700, size: 6.85pt, fill: rgb("#14532D"))[#cozum]]
        ]
      ]
    ]
  ]
}

// 12 Soruluk e-Okul QR + Mini Optik Cevap Kodlama Bandı
#let optik_kodlama_bandi(
  keys: (),
  qr_path: none,
  is_ogretmen: false,
  theme_color: ugur_indigo
) = {
  let count = 12
  let R = 6
  let W = 124mm
  let H = 34.8mm
  let corner_s = 3.5mm
  let b_size = 4.2mm
  let b_rad = 2.1mm

  let title_left = text(font: font_baslik, weight: weight_baslik, size: 7.3pt, fill: theme_color)[OPTİK KODLAMA (1 - 6)]
  let title_right = text(font: font_baslik, weight: weight_baslik, size: 7.3pt, fill: theme_color)[OPTİK KODLAMA (7 - 12)]

  let coding_box = box(
    width: W,
    height: H,
    fill: white,
    stroke: 0.95pt + theme_color,
    radius: 2pt
  )[
    #place(top + left, dx: 0mm, dy: 0mm)[#rect(width: corner_s, height: corner_s, fill: black, stroke: none)]
    #place(top + left, dx: W - corner_s, dy: 0mm)[#rect(width: corner_s, height: corner_s, fill: black, stroke: none)]
    #place(top + left, dx: 0mm, dy: H - corner_s)[#rect(width: corner_s, height: corner_s, fill: black, stroke: none)]
    #place(top + left, dx: W - corner_s, dy: H - corner_s)[#rect(width: corner_s, height: corner_s, fill: black, stroke: none)]

    #let opts = ("A", "B", "C", "D")
    #for q in range(1, count + 1) {
      let c = if q <= R { 0 } else { 1 }
      let r = if q <= R { q - 1 } else { q - R - 1 }
      let y = (4.8 + r * 4.8) * 1mm
      let ans = if q - 1 < keys.len() { keys.at(q - 1) } else { "" }

      place(top + left, dx: (18 + c * 57) * 1mm - 12mm, dy: y - 2.4mm)[
        #box(width: 11mm, height: 4.8mm)[
          #align(right + horizon)[#text(font: font_baslik, weight: weight_baslik, size: 7.5pt, fill: theme_color)[#q.]]
        ]
      ]

      for k in range(4) {
        let harf = opts.at(k)
        let cx = (23.5 + c * 57 + k * 8.8) * 1mm
        let is_marked = is_ogretmen and (ans == harf)
        let fill_col = if is_marked { theme_color } else { white }
        let text_col = if is_marked { white } else { rgb("#0F172A") }
        let border_col = if is_marked { theme_color } else { rgb("#334155") }

        place(top + left, dx: cx - b_rad, dy: y - b_rad)[
          #box(
            width: b_size,
            height: b_size,
            radius: b_rad,
            stroke: 0.85pt + border_col,
            fill: fill_col
          )[
            #align(center + horizon)[#text(font: font_baslik, size: 6.1pt, weight: weight_baslik, fill: text_col)[#harf]]
          ]
        ]
      }
    }
  ]

  let qr_block = box(
    width: 100%,
    height: H,
    stroke: 0.9pt + theme_color,
    radius: 4pt,
    fill: rgb("#F8FAFC"),
    inset: (x: 2mm, y: 1.5mm)
  )[
    #align(center + horizon)[
      #if qr_path != none [
        #box(stroke: 0.6pt + rgb("#CBD5E1"), radius: 3pt, inset: 1.0mm, fill: white)[
          #image(qr_path, width: 19.5mm, height: 19.5mm)
        ]
      ]
      #v(1.5pt)
      #text(font: font_baslik, size: 6.2pt, weight: weight_baslik, fill: theme_color)[e-Okul Optik QR] \
      #v(0.8pt)
      #text(font: font_metin, size: 5.4pt, weight: 700, fill: rgb("#334155"))[Uğur YAŞAYAN • Matematik Öğretmeni]
    ]
  ]

  block(width: 100%, spacing: 0pt, breakable: false)[
    #grid(
      columns: (57mm, 67mm, 1fr),
      align: (left, left, center),
      pad(left: 10mm)[#title_left],
      pad(left: 10mm)[#title_right],
      text(font: font_baslik, weight: weight_baslik, size: 7.0pt, fill: theme_color)[AKILLI OPTİK & KÜNYE]
    )
    #v(2pt)
    #grid(
      columns: (W, 1fr),
      column-gutter: 4.5mm,
      align: (top + left, top + center),
      coding_box,
      qr_block
    )
  ]
}

// 2 Sayfa Kilitli 6+6 (2 sütun x 3 satır) Mizanpaj Motoru
#let yaprak_test_sayfalari(
  sinif: "5",
  tema: "1",
  test: "1",
  konu: "",
  alt_konu: "",
  keys: (),
  qr_path: none,
  is_ogretmen: false,
  sorular: ()
) = {
  assert(sorular.len() == 12, message: "Yaprak test tam 12 sorudan oluşmalıdır!")
  assert(keys.len() == 12, message: "Cevap anahtarı tam 12 şık içermelidir!")

  set page(
    paper: "a4",
    margin: (top: 6mm, bottom: 5.5mm, left: 13mm, right: 13mm),
    header: none,
    footer: none,
    background: context {
      let p = here().page()
      place(bottom + center, dy: -1.8mm)[#page_badge(p, theme_color: ugur_indigo)]

      if p == 1 {
        // 1. Sayfa Dikey Ayırıcı Çizgi: Tam 259mm (başlığın altından başlayıp sayfa rozetinin üstünde biter)
        place(top + left, dx: 50%, dy: 21.5mm)[
          #line(start: (0pt, 0pt), end: (0pt, 259mm), stroke: 0.85pt + ugur_indigo)
        ]
      } else {
        // 2. Sayfa Dikey Ayırıcı Çizgi: Tam 218mm (başlığın altından başlayıp optik bandın üstünde biter)
        place(top + left, dx: 50%, dy: 18.0mm)[
          #line(start: (0pt, 0pt), end: (0pt, 218mm), stroke: 0.85pt + ugur_indigo)
        ]
      }
    }
  )

  set text(font: font_metin, weight: weight_metin, size: 8.6pt, lang: "tr", fill: rgb("#0F172A"))
  show math.equation: set text(font: (font_metin, "New Computer Modern Math"), weight: 700)
  show math.frac: it => kesir(it.num, it.denom)

  context {
    let sayfa_genislik = 210mm - 26mm
    let sutun_genislik = (sayfa_genislik - 22pt) / 2
    let olculer = sorular.map(s => measure(s, width: sutun_genislik).height)

    let butce1 = 256mm
    let butce2 = 217mm
    let min_gap = if is_ogretmen { 3pt } else { 5pt }

    let cuts = (0, 3, 6, 9, 12)
    let butceler = (butce1, butce1, butce2, butce2)

    for i in range(4) {
      let hs = olculer.slice(cuts.at(i), cuts.at(i + 1))
      let toplam = hs.fold(0pt, (a, b) => a + b) + 2 * min_gap
      assert(
        toplam <= butceler.at(i),
        message: "Sütun " + str(i + 1) + " yüksekliği (" + repr(toplam) + ") bütçeyi (" + repr(butceler.at(i)) + ") aşıyor! Punto/işlem alanı küçültülmeli."
      )
    }

    let sutun_ciz(i) = {
      let hs = olculer.slice(cuts.at(i), cuts.at(i + 1))
      let kalan = butceler.at(i) - hs.fold(0pt, (a, b) => a + b)
      let gap = kalan / 2
      block(height: butceler.at(i), width: 100%, spacing: 0pt, breakable: false)[
        #grid(
          columns: 1fr,
          rows: hs,
          row-gutter: gap,
          ..sorular.slice(cuts.at(i), cuts.at(i + 1))
        )
      ]
    }

    // SAYFA 1: Soru 1 - 6 (Temel / Orta Kazanım)
    test_header_p1(
      sinif: sinif,
      tema: tema,
      test: test,
      konu: konu,
      alt_konu: alt_konu,
      is_ogretmen: is_ogretmen
    )
    v(3.5mm)
    block(height: butce1, width: 100%, spacing: 0pt, breakable: false)[
      #grid(columns: (1fr, 1fr), column-gutter: 22pt, sutun_ciz(0), sutun_ciz(1))
    ]

    pagebreak()

    // SAYFA 2: Soru 7 - 12 (Yeni Nesil Beceri Temelli) + Optik Kodlama Bandı
    test_header_p2(
      test: test,
      konu: konu,
      alt_konu: alt_konu,
      is_ogretmen: is_ogretmen
    )
    v(2.5mm)
    block(height: butce2, width: 100%, spacing: 0pt, breakable: false)[
      #grid(columns: (1fr, 1fr), column-gutter: 22pt, sutun_ciz(2), sutun_ciz(3))
    ]
    v(1fr)
    block(inset: (bottom: 4.5mm), spacing: 0pt, breakable: false)[
      #optik_kodlama_bandi(
        keys: keys,
        qr_path: qr_path,
        is_ogretmen: is_ogretmen
      )
    ]
  }
}
