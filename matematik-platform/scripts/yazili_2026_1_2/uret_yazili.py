#!/usr/bin/env python3
"""5. ve 6. Sınıf 2026-2027 1. Dönem 2. Yazılı Sınavı (Öğrenci + Çözümlü Barem) Typst & PDF üreticisi."""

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
AMBLEM_SRC = ROOT.parent / "yaprak_sablonu" / "ugurhoca-amblem.svg"

TYP_DIR.mkdir(parents=True, exist_ok=True)
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

if AMBLEM_SRC.exists():
    shutil.copy2(AMBLEM_SRC, ASSETS_DIR / "ugurhoca-amblem.svg")


TOKEN_RE = re.compile(
    r"\[\[tam_kesir:([^:\]]+):([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[kesir:([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[devirli:([^\]]+)\]\]"
)


def typ_escape_plain(text: str) -> str:
    """Typst özel karakterlerini metin modunda güvenle kaçışla."""
    # Yalnızca özel biçim bozan karakterleri kaçışla; Türkçe karakterler, ×, ÷, −, ≤, ≥, ≠ aynen kalır.
    out = []
    for ch in text:
        if ch in "\\#$@*_`<>~":
            out.append("\\" + ch)
        elif ch == "[":
            out.append("\\[")
        elif ch == "]":
            out.append("\\]")
        elif ch == "²":
            out.append('#super[2]')
        elif ch == "'":
            out.append("’")
        else:
            out.append(ch)
    res = "".join(out)
    # Typst metin başında "5. " / "6. " gibi ifadeleri sıralı liste sanmasın
    res = re.sub(r"^(\d+)\.\s+", r"\1\\. ", res)
    return res


def fmt_text(text: str, renk: str = "#0F172A") -> str:
    """[[kesir:a:b]], [[tam_kesir:t:a:b]] ve [[devirli:x]] belirteçlerini Typst makrosuna çevir."""
    parts: list[str] = []
    pos = 0
    for m in TOKEN_RE.finditer(text):
        if m.start() > pos:
            chunk = text[pos : m.start()]
            # Satır sonlarını Typst \ ile koru
            lines = chunk.split("\n")
            escaped_lines = [typ_escape_plain(ln) for ln in lines]
            parts.append(" \\\n".join(escaped_lines))
        if m.group(1) is not None:
            t, a, b = m.group(1), m.group(2), m.group(3)
            parts.append(f'#tam_kesir([{typ_escape_plain(t)}], [{typ_escape_plain(a)}], [{typ_escape_plain(b)}], renk: rgb("{renk}"))')
        elif m.group(4) is not None:
            a, b = m.group(4), m.group(5)
            parts.append(f'#kesir([{typ_escape_plain(a)}], [{typ_escape_plain(b)}], renk: rgb("{renk}"))')
        elif m.group(6) is not None:
            x = m.group(6)
            parts.append(f'#devirli("{x}")')
        pos = m.end()
    if pos < len(text):
        chunk = text[pos:]
        lines = chunk.split("\n")
        parts.append(" \\\n".join(typ_escape_plain(ln) for ln in lines))
    return "".join(parts)


def fmt_alt_madde(item: str) -> str:
    """'a) ...' biçimindeki alt maddelerde harfi kalınlaştır."""
    m = re.match(r"^([a-zçğıöşü]\))\s*(.*)$", item)
    if m:
        return f"*{m.group(1)}* {fmt_text(m.group(2))}"
    return fmt_text(item)


def render_tablo(spec: dict, theme: str, light: str, border: str, compact: bool = False) -> str:
    cols = spec["sutunlar"]
    rows = spec["satirlar"]
    n_cols = len(cols)
    if n_cols == 2:
        col_def = "140pt, 140pt"
    elif n_cols >= 5:
        col_def = ", ".join(["auto"] * n_cols)
    else:
        col_def = ", ".join(["1fr"] * n_cols)
    inset_x = "9pt" if n_cols >= 5 else "7pt"
    inset_y = "3.4pt" if compact else "5.4pt"
    size = "7.3pt" if compact else "7.9pt"
    min_row_h = "29pt" if (not compact and n_cols >= 5) else ("14pt" if not compact else "auto")
    header_cells = ", ".join(
        f'table.cell(fill: rgb("{light}"))[#text(weight: 800, size: {size}, fill: rgb("{theme}"))[{fmt_text(c, theme)}]]'
        for c in cols
    )
    body_cells = []
    for r_idx, r in enumerate(rows):
        is_total = str(r[0]).strip().lower() == "toplam"
        for c_idx, cell in enumerate(r):
            cell_txt = fmt_text(str(cell)) if str(cell) != "" else "#h(16pt)"
            if is_total:
                body_cells.append(
                    f'table.cell(fill: rgb("{light}"))[#text(weight: 800, size: {size})[{cell_txt}]]'
                )
            else:
                body_cells.append(f"[#text(size: {size})[{cell_txt}]]")
    title = fmt_text(spec["baslik"], theme)
    return f'''#v(1.2mm)
#align(center)[
  #text(font: font_baslik, weight: 800, size: 8.1pt, fill: rgb("{theme}"))[{title}]
  #v(1.2mm)
  #table(
    columns: ({col_def}),
    rows: (auto, {", ".join([min_row_h] * len(rows))}),
    align: center + horizon,
    inset: (x: {inset_x}, y: {inset_y}),
    stroke: 0.6pt + rgb("#94A3B8"),
    {header_cells},
    {", ".join(body_cells)}
  )
]'''


def typst_preamble(data: dict, is_solution: bool) -> str:
    theme = data["renk_tema"]
    light = data["renk_acik"]
    border = data["renk_kenar"]
    sinif = data["sinif"]
    donem = data["donem"]
    egitim_yili = data["egitim_yili"]
    senaryo = data["senaryo"]
    doc_label = "Çözümlü Cevap Anahtarı ve Puanlama Baremi" if is_solution else "Öğrenci Sınav Kâğıdı"
    footer_left = f"Uğur YAŞAYAN • Matematik Öğretmeni | ugurhoca.com"
    footer_mid = f"{sinif}\\. Sınıf • {donem} ({senaryo})"
    margin_top = "7.5mm" if not is_solution else "7.5mm"
    margin_bottom = "9.5mm" if not is_solution else "9.5mm"
    return f'''#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("{theme}")
#let tema_acik = rgb("{light}")
#let tema_kenar = rgb("{border}")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

#set page(
  paper: "a4",
  margin: (top: {margin_top}, bottom: {margin_bottom}, left: 10.5mm, right: 10.5mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(0.9mm)
    #grid(
      columns: (1.2fr, 1.3fr, 0.7fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.2pt, fill: rgb("#475569"))[{footer_left}]],
      [#text(font: font_metin, weight: 600, size: 6.9pt, fill: rgb("#64748B"))[{footer_mid}]],
      [#text(font: font_baslik, weight: 800, size: 7.6pt, fill: tema)[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: {"7.55pt" if is_solution else "8.15pt"}, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: {"0.36em" if is_solution else "0.41em"}, spacing: {"0.35em" if is_solution else "0.42em"})

// Yatay çizgili sıfır-kayma kesir makroları (eğik kesir yasağı!)
#let kesir(pay, payda, renk: rgb("#0F172A"), boyut: 0.88em) = box(baseline: 30%, inset: (x: 1.1pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.8pt, y: 1.3pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 {{ (bottom: 0.78pt + renk) }} else {{ none }},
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
#rect(width: 100%, stroke: 1.1pt + {"yesil" if is_solution else "tema"}, radius: 5pt, fill: {"yesil_acik" if is_solution else "tema_acik"}, inset: (x: 3.5mm, y: 2.3mm))[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 3mm,
    align: (left + horizon, left + horizon, right + horizon),
    [
      #box(width: 30pt, height: 30pt, radius: 5pt, fill: white, stroke: 0.7pt + {"yesil_kenar" if is_solution else "tema_kenar"}, inset: 3pt)[
        #align(center + horizon)[#image("../assets/ugurhoca-amblem.svg", width: 22pt)]
      ]
    ],
    [
      #text(font: font_metin, size: 6.9pt, weight: 700, fill: rgb("#475569"), tracking: 0.35pt)[{egitim_yili} EĞİTİM-ÖĞRETİM YILI • AÇIK UÇLU] \\
      #v(0.9mm)
      #text(font: font_baslik, size: 11.8pt, weight: 800, fill: {"yesil" if is_solution else "tema"})[{sinif}\\. SINIF MATEMATİK — {donem.upper()}] \\
      #v(0.5mm)
      #text(font: font_metin, size: 7.55pt, weight: 700, fill: rgb("#334155"))[{doc_label} • {senaryo}]
    ],
    [
      #box(fill: {"yesil" if is_solution else "tema"}, radius: 4pt, inset: (x: 3.1mm, y: 2.2mm))[
        #align(center)[
          #text(font: font_baslik, size: 7.6pt, weight: 800, fill: white)[{senaryo.upper()}] \\
          #v(0.75mm)
          #text(font: font_metin, size: 6.8pt, weight: 700, fill: white)[{len(data["sorular"])} SORU • 100 PUAN]
        ]
      ]
    ]
  )
  {"" if is_solution else '''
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
  ]'''}
]
'''


def page2_header(data: dict, is_solution: bool) -> str:
    label = "Çözümlü Cevap Anahtarı" if is_solution else "Öğrenci Sınav Kâğıdı"
    color = "yesil" if is_solution else "tema"
    bg = "yesil_acik" if is_solution else "tema_acik"
    return f'''#pagebreak()
#rect(width: 100%, stroke: 0.6pt + {color}, radius: 3.5pt, fill: {bg}, inset: (x: 3mm, y: 1.2mm))[
  #grid(columns: (1fr, auto), align: horizon,
    [#text(font: font_baslik, size: 8pt, weight: 800, fill: {color})[{data["sinif"]}\\. Sınıf Matematik • {data["donem"]} — {label} ({data["senaryo"]})]],
    [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#475569"))[Devamı]]
  )
]
#v(2mm)
'''


def render_question_block(data: dict, s: dict, is_solution: bool, blank_mm: float | None = None) -> str:
    theme = data["renk_tema"]
    light = data["renk_acik"]
    border = data["renk_kenar"]

    svg_spec = s.get("svg_spec")
    dekor_3d = s.get("dekor_3d")
    tablo_spec = s.get("tablo_spec")
    no = s["no"]
    puan = s["puan"]
    kaz = s["kazanim_kodu"]
    konu = s["konu"]

    # Öğrenci nüshasında kazanım kodunu küçük sade not olarak göster (cevap ipucu değil, sınav şeffaflığı)
    badge = f'''#grid(columns: (auto, 1fr, auto), gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
  [#box(fill: tema, radius: 3pt, inset: (x: 2.4mm, y: 0.85mm))[#text(font: font_baslik, size: 8.3pt, weight: 800, fill: white)[SORU {no}]]],
  [#text(font: font_metin, size: 7.1pt, weight: 700, fill: rgb("#64748B"))[{typ_escape_plain(kaz)} • {typ_escape_plain(konu)}]],
  [#box(fill: tema_acik, stroke: 0.6pt + tema_kenar, radius: 3pt, inset: (x: 2.2mm, y: 0.7mm))[#text(font: font_baslik, size: 7.8pt, weight: 800, fill: tema)[{puan} Puan]]]
)'''

    alt_lines = "\n".join(
        f"  #block(inset: (left: 1.5mm, top: 0.65mm, bottom: 0.15mm))[{fmt_alt_madde(a)}]"
        for a in s["alt_maddeler"]
    )

    body_text = fmt_text(s["metin"])
    # Madde işaretli alt satırları görsel olarak hafif girintile
    body_text = body_text.replace(" \\\n• ", " \\\n#h(2.5mm)• ")
    visual_block = ""
    if svg_spec:
        fname = svg_spec["dosya"]
        width_pct = "50%" if svg_spec["tur"] == "kesisen_iki_cember_ucgen" else (
            "56%" if svg_spec["tur"] == "kareli_zemin" else "58%"
        )
        if is_solution:
            width_pct = "40%" if svg_spec["tur"] == "kesisen_iki_cember_ucgen" else (
                "46%" if svg_spec["tur"] == "kareli_zemin" else "60%"
            )
        caption = ""
        if svg_spec.get("not"):
            caption = f'\n  #v(-1.2mm)\n  #text(size: 6.7pt, style: "italic", fill: rgb("#64748B"))[({typ_escape_plain(svg_spec["not"])})]'
        visual_block = f'''#v(1.2mm)
#align(center)[
  #image("../assets/{fname}", width: {width_pct}){caption}
]'''

    if tablo_spec:
        visual_block += render_tablo(tablo_spec, theme, light, border, compact=is_solution)

    if not is_solution:
        # AGENTS.md KURALI: Öğrenci nüshasında soruların altında kesikli kenarlıklı veya dolgulu
        # işlem alanı kutusu (#FAFCFF / dash: "dashed") KESİNLİKLE çizilmez; yalnızca çerçevesiz,
        # çizgisiz, tamamen boş beyaz alan bırakılır!
        space_mm = blank_mm if blank_mm is not None else s["islem_alani_mm"]
        # Üst-yan şema/metin yerleşimi (5. Sınıf S5 ve S8 için görsel alanı ferah ve dengeli tut)
        if svg_spec and svg_spec["tur"] in ("kesisen_iki_cember_ucgen", "kareli_zemin", "sutun_grafigi"):
            w_side = "40%" if svg_spec["tur"] == "kesisen_iki_cember_ucgen" else (
                "46%" if svg_spec["tur"] == "kareli_zemin" else "50%"
            )
            cap_line = f'\n#v(-1mm)\n#text(size: 6.5pt, style: "italic", fill: rgb("#64748B"))[({typ_escape_plain(svg_spec["not"])})]' if svg_spec.get("not") else ""
            return f'''#block(breakable: false, width: 100%)[
  {badge}
  #v(1mm)
  #grid(columns: (1fr, {w_side}), gutter: 3mm, align: (left + top, center + horizon),
    [
      {body_text}
      #v(0.5mm)
      {alt_lines}
    ],
    [
      #image("../assets/{svg_spec["dosya"]}", width: 100%){cap_line}
    ]
  )
  #v({space_mm}mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)
'''
        # İlgi çekici 3B dekoratif vinyet (veri taşımaz, çocukların dikkatini çeker; tablo varsa üstte metinle yan yana!)
        if dekor_3d and not svg_spec:
            w_dekor = "19%" if tablo_spec else "17%"
            if tablo_spec:
                return f'''#block(breakable: false, width: 100%)[
  {badge}
  #v(0.8mm)
  #grid(columns: (1fr, {w_dekor}), gutter: 2.5mm, align: (left + top, center + horizon),
    [{body_text}],
    [#image("../assets/{dekor_3d}", width: 100%)]
  )
  {visual_block}
  #v(0.3mm)
  {alt_lines}
  #v({space_mm}mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)
'''
            return f'''#block(breakable: false, width: 100%)[
  {badge}
  #v(0.8mm)
  #grid(columns: (1fr, {w_dekor}), gutter: 3mm, align: (left + top, center + horizon),
    [
      {body_text}
      #v(0.45mm)
      {alt_lines}
    ],
    [#image("../assets/{dekor_3d}", width: 100%)]
  )
  #v({space_mm}mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)
'''
        return f'''#block(breakable: false, width: 100%)[
  {badge}
  #v(0.8mm)
  {body_text}
  {visual_block}
  #v(0.3mm)
  {alt_lines}
  #v({space_mm}mm)
]
#line(length: 100%, stroke: 0.4pt + rgb("#E2E8F0"))
#v(1.6mm)
'''

    # Çözümlü Öğretmen Nüshası (yeşil çözüm kutusu + puanlama baremi tablosu)
    adim_items = "\n".join(
        f'      #block(inset: (top: 0.35mm, bottom: 0.25mm))[• {fmt_text(step, "#14532D")}]'
        for step in s["cozum_adimlari"]
    )
    rubric_rows = []
    for r in s["puanlama_baremi"]:
        rubric_rows.append(
            f'[#text(size: 7.3pt)[{fmt_text(r["kriter"])}]], '
            f'[#text(font: font_baslik, weight: 800, size: 7.5pt, fill: yesil)[{r["puan"]} p]]'
        )
    rubric_body = ",\n      ".join(rubric_rows)

    return f'''#block(breakable: false, width: 100%, stroke: 0.55pt + rgb("#CBD5E1"), radius: 3.5pt, fill: white, inset: (x: 2.5mm, y: 1.55mm))[
  {badge}
  #v(0.55mm)
  #text(size: 7.4pt)[{body_text}]
  {visual_block}
  #v(0.2mm)
  #text(size: 7.25pt)[{alt_lines}]
  #v(0.8mm)
  #rect(width: 100%, fill: yesil_acik, stroke: (left: 2pt + yesil, rest: 0.45pt + yesil_kenar), radius: (right: 2.5pt), inset: (x: 2.2mm, y: 1.2mm))[
    #text(font: font_baslik, weight: 800, size: 7.35pt, fill: yesil)[ÇÖZÜM VE CEVAP:] #h(1.2mm) #text(size: 7.2pt, weight: 700, fill: rgb("#14532D"))[{fmt_text(s["cevap"], "#14532D")}]
    #v(0.25mm)
    #text(size: 6.95pt, fill: rgb("#14532D"))[
{adim_items}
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
    {rubric_body},
    table.cell(fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 6.9pt, fill: yesil)[Soru Toplamı]]],
    table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.1pt, fill: yesil)[{puan} p]]
  )
]
#v(1.3mm)
'''


def render_summary_table(data: dict) -> str:
    rows = []
    for s in data["sorular"]:
        rows.append(
            f'[#text(font: font_baslik, weight: 800, size: 7.3pt, fill: tema)[S{s["no"]}]], '
            f'[#text(size: 7.2pt, weight: 700)[{typ_escape_plain(s["kazanim_kodu"])}]], '
            f'[#text(size: 7.2pt)[{typ_escape_plain(s["konu"])}]], '
            f'[#text(font: font_baslik, weight: 800, size: 7.3pt, fill: yesil)[{s["puan"]}]]'
        )
    return f'''#v(1.8mm)
#table(
  columns: (30pt, 56pt, 1fr, 38pt),
  align: (center + horizon, center + horizon, left + horizon, center + horizon),
  inset: (x: 4pt, y: 2.5pt),
  stroke: 0.45pt + rgb("#CBD5E1"),
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[No]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Kazanım]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Konu ({data["senaryo"]})]],
  table.cell(fill: tema_acik)[#text(font: font_baslik, weight: 800, size: 7.2pt, fill: tema)[Puan]],
  {", ".join(rows)},
  table.cell(colspan: 3, fill: yesil_acik)[#align(right)[#text(font: font_baslik, weight: 800, size: 7.4pt, fill: yesil)[TOPLAM PUAN]]],
  table.cell(fill: yesil_acik)[#text(font: font_baslik, weight: 800, size: 7.6pt, fill: yesil)[100]]
)
'''


def build_student_typ(data: dict, page_split_after: int, blank_overrides: dict[int, float]) -> str:
    parts = [typst_preamble(data, is_solution=False)]
    parts.append('#v(1.4mm)\n#text(size: 6.9pt, weight: 700, fill: rgb("#475569"))[*Yönerge:* Tüm sorular açık uçludur. İşlem adımlarınızı her sorunun altındaki boş alana düzenli ve okunaklı biçimde yazınız. Yalnızca sonuç yazılan çözümlerde tam puan verilmez.]\n#v(1.8mm)\n')
    for s in data["sorular"]:
        parts.append(render_question_block(data, s, is_solution=False, blank_mm=blank_overrides.get(s["no"])))
        if s["no"] == page_split_after:
            parts.append(page2_header(data, is_solution=False))
    # Sayfa 2 altına kısa başarı notu
    parts.append('#v(1fr)\n#align(center)[#text(size: 7.1pt, weight: 700, fill: rgb("#64748B"))[Cevaplarınızı kontrol etmeyi unutmayınız. Başarılar dilerim!]]\n')
    return "\n".join(parts)


def build_solution_typ(data: dict, splits: list[int]) -> str:
    parts = [typst_preamble(data, is_solution=True)]
    parts.append(render_summary_table(data))
    parts.append("#v(2mm)\n")
    for s in data["sorular"]:
        parts.append(render_question_block(data, s, is_solution=True))
        if s["no"] in splits:
            parts.append(page2_header(data, is_solution=True))
    return "\n".join(parts)


def compile_typ(typ_path: Path, pdf_path: Path) -> None:
    cmd = ["typst", "compile", "--root", str(ROOT), str(typ_path), str(pdf_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Typst hata ({typ_path.name}):\n{res.stderr}")
    print(f"[PDF] {pdf_path.name} ({pdf_path.stat().st_size} bayt)")


def main() -> None:
    # 1. Önce parametrik SVG'leri üret
    import svg_uret
    svg_uret.generate_all()

    configs = [
        {
            "json": DATA_DIR / "g5_sinav.json",
            "prefix": "5_Sinif_1_Donem_2_Yazili",
            "student_split": 4,
            "student_blanks": {1: 26, 2: 30, 3: 36, 4: 36, 5: 18, 6: 22, 7: 30, 8: 18},
            "sol_splits": [3, 5],
        },
        {
            "json": DATA_DIR / "g6_sinav.json",
            "prefix": "6_Sinif_1_Donem_2_Yazili",
            "student_split": 3,
            "student_blanks": {1: 23, 2: 18, 3: 30, 4: 16, 5: 14, 6: 13, 7: 14},
            "sol_splits": [2, 5],
        },
    ]

    for cfg in configs:
        data = json.loads(cfg["json"].read_text(encoding="utf-8"))
        prefix = cfg["prefix"]

        stu_typ = TYP_DIR / f"{prefix}_Ogrenci.typ"
        stu_pdf = OUT_DIR / f"{prefix}_Ogrenci.pdf"
        stu_typ.write_text(
            build_student_typ(data, cfg["student_split"], cfg["student_blanks"]),
            encoding="utf-8",
        )
        compile_typ(stu_typ, stu_pdf)

        sol_typ = TYP_DIR / f"{prefix}_Cozumlu.typ"
        sol_pdf = OUT_DIR / f"{prefix}_Cozumlu.pdf"
        sol_typ.write_text(build_solution_typ(data, cfg["sol_splits"]), encoding="utf-8")
        compile_typ(sol_typ, sol_pdf)


if __name__ == "__main__":
    main()
