#!/usr/bin/env python3
"""Şablon 19 (Format I — Sahneli, Kareli Çözüm Alanlı Yazılıya Hazırlık Sınavı) Typst & PDF üreticisi.

Özellikler:
- Öğrenci Nüshası: Tam 4 sayfa A4, her sayfada 2 ferah soru (6. sınıf S4'te 1 büyük grafikli soru + öz değerlendirme)
- Her alt maddenin (a, b, c) altında büyük 5 mm kareli defter çözüm alanı ve sağ altta 'Cevap:' kutusu
- Başlıkta: sınıf rozeti, sınav adı/özet bilgisi, ugurhoca.com amblem/künye, Adı Soyadı/Sınıf/No/Puanım şeridi
- Soru başlıklarında: renkli numara rozeti, özgün soru başlığı, kazanım kodu, zorluk noktaları (●○○), puan hapı
- Çözümlü Öğretmen Nüshası: Şablon 19 kimliğiyle yeşil çözüm adımları + analitik puanlama baremi
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
TYP_DIR = ROOT / "typ"
OUT_DIR = ROOT.parent.parent / "public" / "documents" / "yazili-hazirlik-2026-1-2"
LOCAL_TEACHER_DIR = ROOT / "ogretmen_yerel"
AMBLEM_SRC = ROOT.parent / "yaprak_sablonu" / "ugurhoca-amblem.svg"

TYP_DIR.mkdir(parents=True, exist_ok=True)
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)
LOCAL_TEACHER_DIR.mkdir(parents=True, exist_ok=True)

if AMBLEM_SRC.exists():
    shutil.copy2(AMBLEM_SRC, ASSETS_DIR / "ugurhoca-amblem.svg")

from cozum_verisi import TEACHER_SOLUTIONS, TEACHER_TABLES

# Şablon 19 meta: kısa dikkat çekici başlık, zorluk (1=Kolay, 2=Orta, 3=Zor), alt madde puanları
Q_META = {
    5: {
        1: ("Uzay Gözlemevi ve Uydular", 1, [6, 4]),
        2: ("Müze Dijital Envanteri", 1, [6, 4]),
        3: ("Geri Dönüşüm Tesisi", 2, [7, 8]),
        4: ("Festival Servis Planı", 2, [10, 5]),
        5: ("Meteoroloji Radar İstasyonları", 2, [6, 9]),
        6: ("Sergi Afişi Çemberleri", 2, [6, 4]),
        7: ("Arkeolojik Kazı Alanı", 2, [7, 3]),
        8: ("Güneş Paneli Sahası", 3, [10, 5]),
    },
    6: {
        1: ("Tohum Terazisi ve Ondalıklar", 1, [6, 4]),
        2: ("Fındık Ezmesi Paylaştırma", 2, [11, 4]),
        3: ("Yüzme Kulübü Alışverişi", 2, [10, 5]),
        4: ("Zeytinyağı İşliği", 2, [9, 6]),
        5: ("Deniz Feneri Bakımı", 2, [6, 9]),
        6: ("Gökyüzü Şenliği Verileri", 1, [10, 5]),
        7: ("Doğa Parkı Anket Grafiği", 3, [9, 6]),
    },
}

# Şablon 19 renk paletleri (5. Sınıf: Asil Teal, 6. Sınıf: Şablon 19 Sıcak Kiremit/Amber!)
PALETTES = {
    5: {
        "tema": "#0F766E",
        "tema_koyu": "#115E59",
        "tema_acik": "#F0FDFA",
        "tema_kenar": "#5EEAD4",
        "kutu_baslik": "#ECFEFF",
        "kutu_kenar": "#99F6E4",
        "grid_renk": "#CBD5E1",
    },
    6: {
        "tema": "#C2410C",
        "tema_koyu": "#9A3412",
        "tema_acik": "#FFF7ED",
        "tema_kenar": "#FDBA74",
        "kutu_baslik": "#FFEDD5",
        "kutu_kenar": "#FED7AA",
        "grid_renk": "#CBD5E1",
    },
}

TOKEN_RE = re.compile(
    r"\[\[tam_kesir:([^:\]]+):([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[kesir:([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[devirli:([^\]]+)\]\]"
)


def typ_escape_plain(text: str) -> str:
    out = []
    for ch in text:
        if ch in "\\#$@*_`<>~":
            out.append("\\" + ch)
        elif ch == "[":
            out.append("\\[")
        elif ch == "]":
            out.append("\\]")
        elif ch == "²":
            out.append("#super[2]")
        elif ch == "'":
            out.append("’")
        else:
            out.append(ch)
    res = "".join(out)
    res = re.sub(r"^(\d+)\.\s+", r"\1\\. ", res)
    res = re.sub(r"^(\+)\s+", r"\\+ ", res)
    return res


def fmt_text(text: str, renk: str = "#0F172A") -> str:
    parts: list[str] = []
    pos = 0
    for m in TOKEN_RE.finditer(text):
        if m.start() > pos:
            chunk = text[pos : m.start()]
            lines = chunk.split("\n")
            parts.append(" \\\n".join(typ_escape_plain(ln) for ln in lines))
        if m.group(1) is not None:
            t, a, b = m.group(1), m.group(2), m.group(3)
            parts.append(
                f'#tam_kesir([{typ_escape_plain(t)}], [{typ_escape_plain(a)}], [{typ_escape_plain(b)}], renk: rgb("{renk}"))'
            )
        elif m.group(4) is not None:
            a, b = m.group(4), m.group(5)
            parts.append(
                f'#kesir([{typ_escape_plain(a)}], [{typ_escape_plain(b)}], renk: rgb("{renk}"))'
            )
        elif m.group(6) is not None:
            x = m.group(6)
            parts.append(f'#devirli([{x}], renk: rgb("{renk}"))')
        pos = m.end()
    if pos < len(text):
        chunk = text[pos:]
        lines = chunk.split("\n")
        parts.append(" \\\n".join(typ_escape_plain(ln) for ln in lines))
    return "".join(parts)


def zorluk_dots(level: int) -> str:
    if level == 1:
        color, label = "#16A34A", "Kolay"
    elif level == 2:
        color, label = "#D97706", "Orta"
    else:
        color, label = "#DC2626", "Zor"
    dots = []
    for i in range(1, 4):
        if i <= level:
            dots.append(f'box(width: 5.5pt, height: 5.5pt, radius: 50%, fill: rgb("{color}"))')
        else:
            dots.append('box(width: 5.5pt, height: 5.5pt, radius: 50%, stroke: 0.75pt + rgb("#94A3B8"))')
    return f'''#stack(dir: ltr, spacing: 2.2pt, {", ".join(dots)}, h(3pt), text(size: 7.4pt, weight: 700, fill: rgb("{color}"))[{label}])'''


def render_tablo(spec: dict, pal: dict, compact: bool = False, override_rows: list | None = None) -> str:
    cols = spec["sutunlar"]
    rows = override_rows if override_rows is not None else spec["satirlar"]
    n_cols = len(cols)
    if n_cols == 2:
        col_def = "135pt, 135pt"
    elif n_cols >= 5:
        col_def = "auto, auto, auto, auto, auto, auto"
    else:
        col_def = ", ".join(["1fr"] * n_cols)
    inset_x = "8pt" if n_cols >= 5 else "7pt"
    inset_y = "3.2pt" if compact else "4.8pt"
    size = "7.4pt" if compact else "8.1pt"
    min_row_h = "26pt" if (not compact and n_cols >= 5) else ("19pt" if not compact else "auto")

    header_cells = ", ".join(
        f'table.cell(fill: rgb("{pal["kutu_baslik"]}"))[#text(weight: 800, size: {size}, fill: rgb("{pal["tema_koyu"]}"))[{fmt_text(c, pal["tema_koyu"])}]]'
        for c in cols
    )
    body_cells = []
    for r_idx, r in enumerate(rows):
        is_total = str(r[0]).strip().lower() == "toplam"
        orig_row = spec["satirlar"][r_idx]
        for c_idx, cell in enumerate(r):
            was_blank = str(orig_row[c_idx]) == ""
            cell_color = "#15803D" if (override_rows is not None and was_blank) else "#0F172A"
            cell_txt = fmt_text(str(cell), cell_color) if str(cell) != "" else "#h(20pt)"
            w_txt = "800" if (is_total or (override_rows is not None and was_blank)) else "600"
            if is_total:
                body_cells.append(
                    f'table.cell(fill: rgb("{pal["kutu_baslik"]}"))[#text(weight: 800, size: {size}, fill: rgb("{cell_color}"))[{cell_txt}]]'
                )
            else:
                body_cells.append(f'[#text(weight: {w_txt}, size: {size}, fill: rgb("{cell_color}"))[{cell_txt}]]')
    title = fmt_text(spec["baslik"], pal["tema_koyu"])
    return f'''#v(0.8mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.2pt, fill: rgb("{pal["tema_koyu"]}"))[{title}]
  #v(1mm)
  #table(
    columns: ({col_def}),
    rows: (auto, {", ".join([min_row_h] * len(rows))}),
    align: center + horizon,
    inset: (x: {inset_x}, y: {inset_y}),
    stroke: 0.65pt + rgb("#94A3B8"),
    {header_cells},
    {", ".join(body_cells)}
  )
]'''


def typst_preamble(data: dict, pal: dict, is_solution: bool, doc_kind: str | None = None) -> str:
    sinif = data["sinif"]
    donem = data["donem"]
    egitim_yili = data["egitim_yili"]
    senaryo = data["senaryo"]
    if doc_kind == "barem":
        doc_label = "Öğretmen Cevap Anahtarı ve Barem"
    elif is_solution:
        doc_label = "Çözümlü Öğrenci Kitapçığı"
    else:
        doc_label = "Yazılıya Hazırlık Sınavı"
    footer_mid = f"{sinif}\\. Sınıf Matematik • {donem} • {doc_label} • {senaryo}"

    return f'''#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("{pal["tema"]}")
#let tema_koyu = rgb("{pal["tema_koyu"]}")
#let tema_acik = rgb("{pal["tema_acik"]}")
#let tema_kenar = rgb("{pal["tema_kenar"]}")
#let kutu_baslik = rgb("{pal["kutu_baslik"]}")
#let kutu_kenar = rgb("{pal["kutu_kenar"]}")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

// Kareli defter arka plan deseni (5 mm aralık — öğretmen nüshasında çözümler doğrudan buraya yazılır!)
#let kareli_alan(yukseklik: 48mm, cevap_etiket: true, genislik_cevap: 38mm, cozum_icerik: none, cevap_deger: none) = box(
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
    #for r in range(1, rows) {{
      place(top + left, dy: r * step)[#line(length: max_x, stroke: 0.42pt + rgb("#E2E8F0"))]
    }}
    #for c in range(1, cols) {{
      place(top + left, dx: c * step)[#line(angle: 90deg, length: yukseklik, stroke: 0.42pt + rgb("#E2E8F0"))]
    }}
  ]
  #if cozum_icerik != none [
    #place(top + left, dx: 2.6mm, dy: 2.4mm)[
      #box(
        width: 100% - 5.2mm,
        fill: rgb(255, 255, 255, 228),
        radius: 2.5pt,
        inset: (x: 1.8mm, y: 1.3mm),
      )[
        #text(font: font_metin, size: 7.75pt, weight: 700, fill: rgb("#14532D"))[#cozum_icerik]
      ]
    ]
  ]
  #if cevap_etiket [
    #place(bottom + right, dx: -2mm, dy: -1.8mm)[
      #box(
        width: if cevap_deger != none {{ auto }} else {{ genislik_cevap }},
        height: 6.4mm,
        fill: if cevap_deger != none {{ yesil_acik }} else {{ white }},
        stroke: 0.9pt + (if cevap_deger != none {{ yesil }} else {{ tema }}),
        radius: 3pt,
        inset: (x: 2.3mm, y: 0pt),
      )[
        #align(left + horizon)[
          #if cevap_deger != none [
            #text(font: font_metin, size: 6.9pt, weight: 800, fill: yesil)[Cevap:] #h(1.2mm) #text(font: font_metin, size: 7.2pt, weight: 800, fill: rgb("#14532D"))[#cevap_deger]
          ] else [
            #text(font: font_metin, size: 6.9pt, weight: 800, fill: tema_koyu)[Cevap:]
          ]
        ]
      ]
    ]
  ]
]

#set page(
  paper: "a4",
  margin: (top: 8.5mm, bottom: 11mm, left: 10mm, right: 10mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(1.1mm)
    #grid(
      columns: (0.8fr, 2.2fr, 0.7fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.4pt, fill: rgb("#475569"))[ugurhoca.com]],
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[{footer_mid}]],
      [#text(font: font_metin, weight: 700, size: 7.4pt, fill: rgb("#334155"))[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: 8.65pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.46em, spacing: 0.48em)

// Yatay çizgili sıfır-kayma kesir makroları (rows: auto iç içe tablo miras kilidi!)
#let kesir(pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(baseline: 30%, inset: (x: 1.1pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.8pt, y: 1.25pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 {{ (bottom: 0.78pt + renk) }} else {{ none }},
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#pay],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#payda]
  )
]

#let tam_kesir(tam, pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(inset: (x: 1.1pt))[
  #text(font: font_metin, weight: 700, fill: renk)[#tam]#h(1.1pt)#kesir(pay, payda, renk: renk, boyut: boyut)
]

#let devirli(rakam, renk: rgb("#0F172A")) = box(inset: (x: 0.2pt))[
  #stack(dir: ttb, spacing: 0.9pt,
    line(length: 4.6pt, stroke: 0.85pt + renk),
    text(fill: renk)[#rakam]
  )
]

// === ŞABLON 19 ANA ÜST BAŞLIK KARTI ===
#rect(
  width: 100%,
  stroke: 1.35pt + {"yesil" if is_solution else "tema"},
  radius: 6pt,
  fill: white,
  inset: 0pt,
)[
  #grid(
    columns: (28mm, 1fr, 40mm),
    align: (center + horizon, left + horizon, right + horizon),
    [
      #rect(width: 100%, height: 18mm, fill: {"yesil" if is_solution else "tema"}, radius: (top-left: 4.8pt, bottom-left: {"4.8pt" if is_solution else "0pt"}), inset: 0pt)[
        #align(center + horizon)[
          #text(font: font_baslik, size: 22pt, weight: 800, fill: white)[{sinif}]#text(font: font_baslik, size: 10pt, weight: 800, fill: white)[\\.Sınıf]
        ]
      ]
    ],
    [
      #block(inset: (left: 4.5mm, right: 2mm))[
        #text(font: font_baslik, size: 13.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik {doc_label}] \\
        #v(0.8mm)
        #text(font: font_metin, size: 7.9pt, weight: 700, fill: rgb("#475569"))[{donem} • {senaryo} • {len(data["sorular"])} soru • 100 puan • 40 dakika]
      ]
    ],
    [
      #block(inset: (right: 3.5mm))[
        #grid(columns: (auto, auto), gutter: 1.6mm, align: horizon,
          [#image("../assets/ugurhoca-amblem.svg", width: 17pt)],
          [#text(font: font_baslik, size: 9.2pt, weight: 800, fill: rgb("#3730A3"))[ugurhoca.com]]
        )
        #v(0.7mm)
        #text(font: font_metin, size: 6.7pt, weight: 700, fill: rgb("#64748B"))[{egitim_yili} • Uğur YAŞAYAN]
      ]
    ]
  )
  {"" if is_solution else '''
  #line(length: 100%, stroke: 0.75pt + tema_kenar)
  #block(width: 100%, inset: (x: 4mm, y: 2.4mm))[
    #grid(
      columns: (1.75fr, 0.9fr, 0.7fr, 0.85fr),
      gutter: 3mm,
      align: horizon,
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Adı Soyadı:] #text(size: 8pt, fill: rgb("#94A3B8"))[………………………………]],
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Sınıf/Şube:] #text(size: 8pt, fill: rgb("#94A3B8"))[……………]],
      [#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[No:] #text(size: 8pt, fill: rgb("#94A3B8"))[……………]],
      [#align(right)[#text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[Puanım:] #text(size: 8pt, fill: rgb("#94A3B8"))[………] #text(size: 8.2pt, weight: 800, fill: rgb("#1E293B"))[\\/ 100]]]
    )
  ]'''}
]
#v(2.6mm)
'''


def render_sub_card(
    label: str,
    body: str,
    pts: int,
    box_h_mm: float,
    pal: dict,
    is_three: bool = False,
    hdr_lines: int = 2,
    solution_lines: list[str] | None = None,
    answer_short: str | None = None,
) -> str:
    txt_size = "7.15pt" if is_three else "7.9pt"
    lbl_size = "8.1pt" if is_three else "8.6pt"
    cevap_w = "26mm" if is_three else "38mm"
    line_mm = 3.15 if is_three else 3.75
    hdr_h = round(max(hdr_lines * line_mm + 2.8, 10.5), 1)
    if solution_lines is not None:
        sol_body = " \\\n".join(
            f"#box(inset: (bottom: 2.2pt))[{fmt_text(ln, '#14532D')}]"
            for ln in solution_lines
        )
        ans_body = fmt_text(answer_short or "", "#14532D")
        kareli_call = f'#kareli_alan(yukseklik: {box_h_mm}mm, genislik_cevap: {cevap_w}, cozum_icerik: [{sol_body}], cevap_deger: [{ans_body}])'
    else:
        kareli_call = f'#kareli_alan(yukseklik: {box_h_mm}mm, genislik_cevap: {cevap_w})'
    return f'''#rect(
  width: 100%,
  stroke: 0.75pt + rgb("#CBD5E1"),
  radius: 3.5pt,
  inset: 0pt,
)[
  #block(width: 100%, height: {hdr_h}mm, fill: kutu_baslik, inset: (x: 2.2mm, y: 1.6mm))[
    #align(left + top)[
      #text(font: font_baslik, weight: 800, size: {lbl_size}, fill: tema_koyu)[{label}] #h(1mm) #text(size: {txt_size}, weight: 700, fill: rgb("#1E293B"))[{body}] #h(1mm) #text(size: 6.8pt, weight: 700, fill: rgb("#64748B"))[({pts} p)]
    ]
  ]
  #line(length: 100%, stroke: 0.6pt + kutu_kenar)
  {kareli_call}
]'''


def parse_alt_madde(item: str) -> tuple[str, str]:
    m = re.match(r"^([a-zçğıöşü]\))\s*(.*)$", item)
    if m:
        return m.group(1), fmt_text(m.group(2))
    return "", fmt_text(item)


def render_question_student(data: dict, s: dict, pal: dict, box_h_mm: float, is_solution: bool = False) -> str:
    sinif = data["sinif"]
    no = s["no"]
    puan = s["puan"]
    kaz = s["kazanim_kodu"]
    title, level, sub_pts = Q_META[sinif][no]
    svg_spec = s.get("svg_spec")
    dekor_3d = s.get("dekor_3d")
    tablo_spec = s.get("tablo_spec")

    header = f'''#grid(
  columns: (auto, 1fr, auto),
  gutter: 2.6mm,
  align: (left + horizon, left + horizon, right + horizon),
  [#box(width: 19pt, height: 19pt, radius: 4pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 10.5pt, weight: 800, fill: white)[{no}]]]],
  [#text(font: font_baslik, size: 10.8pt, weight: 800, fill: rgb("#0F172A"))[{typ_escape_plain(title)}] #h(2.2mm) #text(font: font_metin, size: 7.2pt, weight: 700, fill: rgb("#64748B"))[{typ_escape_plain(kaz)}]],
  [#stack(dir: ltr, spacing: 6pt, align(horizon)[{zorluk_dots(level)}], box(stroke: 1pt + tema, radius: 3.5pt, inset: (x: 2.4mm, y: 1.0mm), fill: white)[#text(font: font_baslik, size: 8pt, weight: 800, fill: tema_koyu)[{puan} puan]])]
)'''

    body_text = fmt_text(s["metin"])
    body_text = body_text.replace(" \\\n• ", " \\\n#h(2.5mm)• ")

    # Üst sahne bölümü: sol metin + tablo, sağ 3B Blender görseli veya 2B SVG grafik!
    override_rows = TEACHER_TABLES.get((sinif, no)) if is_solution else None
    if svg_spec:
        fname = svg_spec["dosya"]
        img_w = "58%" if svg_spec["tur"] == "sutun_grafigi" else ("43%" if svg_spec["tur"] == "kesisen_iki_cember_ucgen" else "50%")
        cap = f'\n#v(-1mm)\n#text(size: 6.5pt, style: "italic", fill: rgb("#64748B"))[({typ_escape_plain(svg_spec["not"])})]' if svg_spec.get("not") else ""
        scene_block = f'''#grid(columns: (1fr, {img_w}), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [{body_text}],
  [#align(center)[#image("../assets/{fname}", width: 100%){cap}]]
)'''
    elif dekor_3d and tablo_spec:
        scene_block = f'''#grid(columns: (1fr, 34%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [{body_text}],
  [#align(center)[#image("../assets/{dekor_3d}", width: 92%)]]
)
{render_tablo(tablo_spec, pal, compact=False, override_rows=override_rows)}'''
    elif dekor_3d:
        scene_block = f'''#grid(columns: (1fr, 35%), gutter: 3.5mm, align: (left + horizon, center + horizon),
  [{body_text}],
  [#align(center)[#image("../assets/{dekor_3d}", width: 94%)]]
)'''
    elif tablo_spec:
        scene_block = f'''{body_text}
{render_tablo(tablo_spec, pal, compact=False, override_rows=override_rows)}'''
    else:
        scene_block = body_text

    # Şık / kareli çözüm kartları (2 şıksa 1x2, 3 şıksa 1x3 yan yana; satır içi eşit yükseklik!)
    alts = s["alt_maddeler"]
    is_three = len(alts) == 3
    chars_per_line = 33 if is_three else 50
    max_lines = max(
        (len(item) + 12 + chars_per_line - 1) // chars_per_line
        for item in alts
    )
    sol_pairs = TEACHER_SOLUTIONS[sinif][no] if is_solution else None
    cards = []
    for i, item in enumerate(alts):
        lbl, txt = parse_alt_madde(item)
        pt = sub_pts[i]
        sol_lines, ans_short = sol_pairs[i] if sol_pairs else (None, None)
        cards.append(
            render_sub_card(
                lbl, txt, pt, box_h_mm, pal,
                is_three=is_three, hdr_lines=max_lines,
                solution_lines=sol_lines, answer_short=ans_short,
            )
        )

    if len(cards) == 2:
        cards_grid = f'''#grid(columns: (1fr, 1fr), gutter: 2.8mm, align: top,
  [{cards[0]}],
  [{cards[1]}]
)'''
    else:
        cards_grid = f'''#grid(columns: (1fr, 1fr, 1fr), gutter: 2.2mm, align: top,
  [{cards[0]}],
  [{cards[1]}],
  [{cards[2]}]
)'''

    return f'''#block(breakable: false, width: 100%)[
  {header}
  #v(2mm)
  {scene_block}
  #v(2.2mm)
  {cards_grid}
]
'''


def render_question_solution(data: dict, s: dict, pal: dict) -> str:
    sinif = data["sinif"]
    no = s["no"]
    puan = s["puan"]
    kaz = s["kazanim_kodu"]
    title, level, _ = Q_META[sinif][no]
    svg_spec = s.get("svg_spec")
    tablo_spec = s.get("tablo_spec")
    body_text = fmt_text(s["metin"]).replace(" \\\n• ", " \\\n#h(2.5mm)• ")

    visual_block = ""
    if svg_spec:
        w = "40%" if svg_spec["tur"] == "kesisen_iki_cember_ucgen" else ("46%" if svg_spec["tur"] == "kareli_zemin" else "58%")
        visual_block += f'\n#v(1mm)\n#align(center)[#image("../assets/{svg_spec["dosya"]}", width: {w})]'
    if tablo_spec:
        visual_block += render_tablo(tablo_spec, pal, compact=True)

    alt_lines = "\n".join(f"  #block(inset: (left: 1.5mm, top: 0.4mm))[#text(size: 7.2pt)[{fmt_text(a)}]]" for a in s["alt_maddeler"])
    adim_items = "\n".join(f'      #block(inset: (top: 0.3mm, bottom: 0.2mm))[• {fmt_text(step, "#14532D")}]' for step in s["cozum_adimlari"])
    rubric_body = ",\n      ".join(
        f'[#text(size: 7.2pt)[{fmt_text(r["kriter"])}]], [#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[{r["puan"]} p]]'
        for r in s["puanlama_baremi"]
    )

    return f'''#block(breakable: false, width: 100%, stroke: 0.6pt + rgb("#CBD5E1"), radius: 4pt, fill: white, inset: (x: 2.8mm, y: 1.7mm))[
  #grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: horizon,
    [#box(width: 15pt, height: 15pt, radius: 3pt, fill: tema)[#align(center + horizon)[#text(font: font_baslik, size: 8.5pt, weight: 800, fill: white)[{no}]]]],
    [#text(font: font_baslik, size: 8.8pt, weight: 800, fill: rgb("#0F172A"))[{typ_escape_plain(title)}] #h(1.5mm) #text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[{typ_escape_plain(kaz)}]],
    [#box(fill: tema_acik, stroke: 0.7pt + tema, radius: 3pt, inset: (x: 2mm, y: 0.6mm))[#text(font: font_baslik, size: 7.4pt, weight: 800, fill: tema_koyu)[{puan} p]]]
  )
  #v(0.6mm)
  #text(size: 7.35pt)[{body_text}]
  {visual_block}
  #v(0.2mm)
  {alt_lines}
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.3mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[{fmt_text(s["cevap"], "#14532D")}]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
{adim_items}
    ]
  ]
  #v(0.65mm)
  #table(
    columns: (1fr, 30pt),
    rows: auto,
    align: (left + horizon, center + horizon),
    inset: (x: 4pt, y: 2.0pt),
    stroke: 0.4pt + rgb("#CBD5E1"),
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puanlama Kriteri (Barem)]],
    table.cell(fill: rgb("#F1F5F9"))[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: rgb("#334155"))[Puan]],
    {rubric_body},
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[{puan} p]]
  )
]
#v(1.6mm)
'''


def render_summary_table(data: dict, pal: dict) -> str:
    rows = []
    for s in data["sorular"]:
        title, _, _ = Q_META[data["sinif"]][s["no"]]
        rows.append(
            f'[#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema_koyu)[S{s["no"]}]], '
            f'[#text(size: 7.2pt, weight: 700)[{typ_escape_plain(s["kazanim_kodu"])}]], '
            f'[#text(size: 7.2pt)[{typ_escape_plain(title)} — {typ_escape_plain(s["konu"])}]], '
            f'[#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[{s["puan"]}]]'
        )
    return f'''#table(
  columns: (28pt, 56pt, 1fr, 38pt),
  rows: auto,
  align: (center + horizon, center + horizon, left + horizon, center + horizon),
  inset: (x: 4pt, y: 2.5pt),
  stroke: 0.45pt + rgb("#CBD5E1"),
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[No]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Kazanım]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Soru Başlığı ve Konu ({data["senaryo"]})]],
  table.cell(fill: kutu_baslik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema_koyu)[Puan]],
  {", ".join(rows)},
  table.cell(colspan: 3, fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[TOPLAM PUAN]]],
  table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.6pt, fill: yesil)[100]]
)
#v(2mm)
'''


def build_booklet_typ(data: dict, pal: dict, box_heights: dict[int, float], splits_after: list[int], is_solution: bool = False) -> str:
    parts = [typst_preamble(data, pal, is_solution=is_solution)]
    for s in data["sorular"]:
        parts.append(render_question_student(data, s, pal, box_heights[s["no"]], is_solution=is_solution))
        if s["no"] in splits_after:
            parts.append("#pagebreak()\n")
        else:
            parts.append("#v(1fr)\n#line(length: 100%, stroke: 0.5pt + rgb(\"#E2E8F0\"))\n#v(1fr)\n")
    # 6. sınıf 4. sayfada tek soru (S7) olacağı için alta şık sınav sonu kontrol kutusu ekle
    if data["sinif"] == 6:
        parts.append('''#v(6mm)
#rect(width: 100%, stroke: 0.9pt + tema_kenar, radius: 5pt, fill: tema_acik, inset: (x: 5mm, y: 4mm))[
  #text(font: font_baslik, size: 9.8pt, weight: 800, fill: tema_koyu)[Sınav Sonu Kontrol Listem]
  #v(1.6mm)
  #grid(columns: (1fr, 1fr), gutter: 3mm,
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Tüm işlem adımlarımı kareli alanlara yazdım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Her şıkkın sonucunu “Cevap:” kutusuna aktardım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Birim yazmayı (TL, L, kg, cm, m, %) unutmadım.]],
    [#box(width: 7.5pt, height: 7.5pt, stroke: 0.95pt + tema, radius: 1.5pt, fill: white, baseline: 1pt) #h(1.8mm) #text(size: 8.1pt, weight: 700, fill: rgb("#334155"))[Sonuçlarımın mantıklı olduğunu kontrol ettim.]]
  )
  #v(2.5mm)
  #text(size: 7.7pt, weight: 700, fill: tema_koyu)[En çok zorlandığım soru no: ………   •   Kendime notum / değerlendirmem: ……………………………………………………………]
]
#v(1fr)
#align(center)[#text(size: 7.8pt, weight: 700, fill: rgb("#64748B"))[Başarılar dilerim! • Uğur YAŞAYAN]]
''')
    return "\n".join(parts)


def build_solution_typ(data: dict, pal: dict, splits_after: list[int]) -> str:
    parts = [typst_preamble(data, pal, is_solution=True, doc_kind="barem")]
    parts.append(render_summary_table(data, pal))
    for s in data["sorular"]:
        parts.append(render_question_solution(data, s, pal))
        if s["no"] in splits_after:
            parts.append("#pagebreak()\n")
    return "\n".join(parts)


def compile_typ(typ_path: Path, pdf_path: Path) -> None:
    cmd = ["typst", "compile", "--root", str(ROOT), str(typ_path), str(pdf_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Typst hata ({typ_path.name}):\n{res.stderr}")
    print(f"[PDF] {pdf_path.name} ({pdf_path.stat().st_size} bayt)")


def main() -> None:
    import svg_uret
    svg_uret.generate_all()

    configs = [
        {
            "json": DATA_DIR / "g5_sinav.json",
            "prefix": "5_Sinif_1_Donem_2_Yazili",
            "student_splits": [2, 4, 6],
            "box_heights": {1: 42, 2: 50, 3: 68, 4: 66, 5: 44, 6: 62, 7: 64, 8: 44},
            "sol_splits": [3, 5],
        },
        {
            "json": DATA_DIR / "g6_sinav.json",
            "prefix": "6_Sinif_1_Donem_2_Yazili",
            "student_splits": [2, 4, 6],
            "box_heights": {1: 42, 2: 34, 3: 64, 4: 54, 5: 42, 6: 38, 7: 84},
            "sol_splits": [2, 5],
        },
    ]

    for cfg in configs:
        data = json.loads(cfg["json"].read_text(encoding="utf-8"))
        pal = PALETTES[data["sinif"]]
        prefix = cfg["prefix"]

        stu_typ = TYP_DIR / f"{prefix}_Ogrenci.typ"
        stu_pdf = OUT_DIR / f"{prefix}_Ogrenci.pdf"
        stu_typ.write_text(
            build_booklet_typ(data, pal, cfg["box_heights"], cfg["student_splits"], is_solution=False),
            encoding="utf-8",
        )
        compile_typ(stu_typ, stu_pdf)

        sol_typ = TYP_DIR / f"{prefix}_Cozumlu.typ"
        sol_pdf = OUT_DIR / f"{prefix}_Cozumlu.pdf"
        sol_typ.write_text(
            build_booklet_typ(data, pal, cfg["box_heights"], cfg["student_splits"], is_solution=True),
            encoding="utf-8",
        )
        compile_typ(sol_typ, sol_pdf)

        barem_typ = TYP_DIR / f"{prefix}_Ogretmen_Barem.typ"
        barem_pdf = LOCAL_TEACHER_DIR / f"{prefix}_Ogretmen_Barem.pdf"
        barem_typ.write_text(
            build_solution_typ(data, pal, cfg["sol_splits"]),
            encoding="utf-8",
        )
        compile_typ(barem_typ, barem_pdf)


if __name__ == "__main__":
    main()
