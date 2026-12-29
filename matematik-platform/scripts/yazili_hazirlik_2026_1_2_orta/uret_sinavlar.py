#!/usr/bin/env python3
"""5–8. Sınıf 1. Dönem 2. Yazılıya Hazırlık Sınavları (Orta Düzey, Blender 3B) — Şablon 19 Düzeni.

Özellikler:
- Öğrenci Nüshası: Her sorunun a) ve b) seçenekleri yan yana 2 sütunlu kartlarda; her seçeneğin altında
  geniş 5 mm kareli defter çözüm alanı ve sağ altta 'Cevap:' kutusu (Şablon 19).
- Ferah sayfa dağılımı: 5. Sınıf 3 sayfa (2+2+2), 6. Sınıf 3 sayfa (2+2+2),
  7. Sınıf 4 sayfa (2+2+2+1), 8. Sınıf 6 sayfa (2+2+2+2+2+1).
- Çözümlü Öğretmen Nüshası: Yeşil çözüm adımları + analitik puanlama baremi + kazanım özet tablosu.
- Kesirler ($frac(#a, #b)$), karekökler ($sqrt(#x)$) ve ayrık üst çizgili devirli sayılar tam vektörel.
- Yalnızca ders öğretmeni künyesi: Uğur YAŞAYAN • Matematik Öğretmeni.
"""

from __future__ import annotations

import html
import json
import math
import re
import subprocess
from pathlib import Path

from svg_grafik import render_line_chart_svg

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
TYP_DIR = ROOT / "typ"
DIST_DIR = ROOT / "dist"
LOCAL_TEACHER_DIR = ROOT / "ogretmen_yerel"

for d in (TYP_DIR, DIST_DIR, LOCAL_TEACHER_DIR, ASSETS_DIR):
    d.mkdir(parents=True, exist_ok=True)

PALETTES = {
    5: {"tema": "#0F766E", "tema_koyu": "#115E59", "tema_acik": "#F0FDFA", "tema_kenar": "#5EEAD4", "kutu_baslik": "#ECFEFF", "kutu_kenar": "#99F6E4"},
    6: {"tema": "#C2410C", "tema_koyu": "#9A3412", "tema_acik": "#FFF7ED", "tema_kenar": "#FDBA74", "kutu_baslik": "#FFEDD5", "kutu_kenar": "#FED7AA"},
    7: {"tema": "#4338CA", "tema_koyu": "#3730A3", "tema_acik": "#EEF2FF", "tema_kenar": "#A5B4FC", "kutu_baslik": "#E0E7FF", "kutu_kenar": "#C7D2FE"},
    8: {"tema": "#047857", "tema_koyu": "#065F46", "tema_acik": "#ECFDF5", "tema_kenar": "#6EE7B7", "kutu_baslik": "#D1FAE5", "kutu_kenar": "#A7F3D0"},
}

BLENDER_ASSETS = {
    5: {
        1: ("g5_s1_cokgenler_3d.png", "38%"),
        2: ("g5_s2_cemberler_3d.png", "42%"),
        3: ("g5_s3_baraj_3d.png", "32%"),
        6: ("g5_s6_pogaca_tepsi_3d.png", "40%"),
    },
    6: {
        1: ("g6_s1_onluk_blok_3d.png", "46%"),
        3: ("g6_s3_borek_tepsi_3d.png", "28%"),
        4: ("g6_s4_kamp_3d.png", "32%"),
        6: ("g6_s6_tren_ray_3d.png", "56%"),
    },
    7: {
        1: ("g7_s1_teleferik_3d.png", "38%"),
        3: ("g7_s3_birim_kup_3d.png", "34%"),
        4: ("g7_s4_mumlar_3d.png", "38%"),
        5: ("g7_s5_yagmur_depo_3d.png", "38%"),
        6: ("g7_s6_teraryum_3d.png", "40%"),
        7: ("g7_s7_kaide_3d.png", "40%"),
    },
    8: {
        1: ("g8_s1_tabela_3d.png", "36%"),
        2: ("g8_s2_citalar_3d.png", "38%"),
        3: ("g8_s3_masa_ortu_3d.png", "30%"),
        6: ("g8_s6_sera_saksilar_3d.png", "30%"),
        7: ("g8_s7_ahsap_kupler_3d.png", "50%"),
        8: ("g8_s8_kureler_3d.png", "36%"),
        9: ("g8_s9_dolaplar_3d.png", "38%"),
        11: ("g8_s11_cebir_karo_3d.png", "44%"),
    },
}

SVG_ASSETS = {
    8: {
        4: "g8_s4_cizgi_grafigi.svg",
        5: "g8_s5_daire_ve_bos_sutun.svg",
    }
}

ZORLUK_LABEL = {1: "Kolay", 2: "Orta", 3: "Zor"}

TOKEN_RE = re.compile(
    r"(−)?\[\[tam_kesir:([^:\]]+):([^:\]]+):([^:\]]+)\]\]"
    r"|(−)?\[\[kesir:([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[devirli:([^\]]+)\]\]"
    r"|√([a-zA-Z0-9,]+)"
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
        elif ch == "³":
            out.append("#super[3]")
        elif ch == "'":
            out.append("’")
        else:
            out.append(ch)
    res = "".join(out)
    res = re.sub(r"^(\d+)\.\s+", r"\1\\. ", res)
    res = re.sub(r"^(\+)\s+", r"\\+ ", res)
    res = res.replace("212,50 TL", "212,50\u00a0TL").replace("187,50 TL", "187,50\u00a0TL")
    return res


def fmt_text(text: str) -> str:
    parts: list[str] = []
    pos = 0
    for m in TOKEN_RE.finditer(text):
        if m.start() > pos:
            chunk = text[pos : m.start()]
            lines = chunk.split("\n")
            parts.append(" \\\n".join(typ_escape_plain(ln) for ln in lines))
        if m.group(2) is not None:
            sgn = m.group(1) or ""
            t, a, b = m.group(2), m.group(3), m.group(4)
            sgn_typ = f"#text(weight: 600)[{sgn}]#h(0.25pt)" if sgn else ""
            parts.append(f"#box[{sgn_typ}#tam_kesir[{typ_escape_plain(t)}][{typ_escape_plain(a)}][{typ_escape_plain(b)}]]")
        elif m.group(6) is not None:
            sgn = m.group(5) or ""
            a, b = m.group(6), m.group(7)
            sgn_typ = f"#text(weight: 600)[{sgn}]#h(0.25pt)" if sgn else ""
            parts.append(f"#box[{sgn_typ}#kesir[{typ_escape_plain(a)}][{typ_escape_plain(b)}]]")
        elif m.group(8) is not None:
            d = m.group(8)
            parts.append(f"#devirli[{typ_escape_plain(d)}]")
        elif m.group(9) is not None:
            rad = m.group(9)
            parts.append(f"#kok[{typ_escape_plain(rad)}]")
        pos = m.end()
    if pos < len(text):
        chunk = text[pos:]
        lines = chunk.split("\n")
        parts.append(" \\\n".join(typ_escape_plain(ln) for ln in lines))
    return "".join(parts)


def make_g8_s5_composite_svg(spec: dict, out_path: Path) -> None:
    def esc(s: str) -> str:
        return html.escape(str(s), quote=True)

    slices = spec["dilimler"]
    colors = ["#047857", "#0EA5E9", "#F59E0B", "#8B5CF6"]
    w, h = 760, 250
    cx, cy, r = 128, 138, 82

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Baloo 2, Outfit, Arial, sans-serif">',
        f'<rect x="0" y="0" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>',
        f'<text x="190" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F172A">{esc(spec["baslik"])}</text>',
    ]
    ang = -90.0
    for i, sl in enumerate(slices):
        deg = sl["aci"]
        col = colors[i % len(colors)]
        a0, a1 = math.radians(ang), math.radians(ang + deg)
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        large = 1 if deg > 180 else 0
        lines.append(f'<path d="M {cx} {cy} L {x0:.2f} {y0:.2f} A {r} {r} 0 {large} 1 {x1:.2f} {y1:.2f} Z" fill="{col}" stroke="#FFFFFF" stroke-width="2"/>')
        mid = math.radians(ang + deg / 2.0)
        tx, ty = cx + r * 0.62 * math.cos(mid), cy + r * 0.62 * math.sin(mid)
        lines.append(f'<text x="{tx:.1f}" y="{ty+4:.1f}" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">{deg}°</text>')
        ang += deg

    ly = 88
    for i, sl in enumerate(slices):
        col = colors[i % len(colors)]
        lines.append(f'<rect x="236" y="{ly-10}" width="14" height="14" rx="3" fill="{col}"/>')
        lines.append(f'<text x="256" y="{ly+2}" font-size="12" font-weight="600" fill="#0F172A">{esc(sl["ad"])}</text>')
        ly += 27

    lines.append(f'<line x1="354" y1="20" x2="354" y2="{h-16}" stroke="#E2E8F0" stroke-width="1.4"/>')

    bx_spec = spec["bos_eksen"]
    cats = bx_spec["x_ekseni"]["kategoriler"]
    y_min, y_max, y_step = bx_spec["y_ekseni"]["min"], bx_spec["y_ekseni"]["max"], bx_spec["y_ekseni"]["adim"]
    pl, pt, cw, ch = 414, 42, 310, 158
    lines.append(f'<text x="{pl+cw/2:.1f}" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F172A">Sütun Grafiği (Doldurunuz)</text>')
    v = y_min
    while v <= y_max:
        yy = pt + ch - ((v - y_min) / (y_max - y_min)) * ch
        sw = "1.5" if v == y_min else "0.9"
        sc = "#475569" if v == y_min else "#CBD5E1"
        lines.append(f'<line x1="{pl}" y1="{yy:.1f}" x2="{pl+cw}" y2="{yy:.1f}" stroke="{sc}" stroke-width="{sw}"/>')
        lines.append(f'<text x="{pl-8}" y="{yy+3.5:.1f}" text-anchor="end" font-size="11" font-weight="600" fill="#1E293B">{v}</text>')
        v += y_step

    lines.append(f'<line x1="{pl}" y1="{pt}" x2="{pl}" y2="{pt+ch}" stroke="#475569" stroke-width="1.5"/>')
    slot_w = cw / len(cats)
    for i, cat in enumerate(cats):
        xx = pl + (i + 0.5) * slot_w
        lines.append(f'<line x1="{xx:.1f}" y1="{pt}" x2="{xx:.1f}" y2="{pt+ch}" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,3"/>')
        lines.append(f'<text x="{xx:.1f}" y="{pt+ch+16}" text-anchor="middle" font-size="11" font-weight="600" fill="#1E293B">{esc(cat)}</text>')
    lines.append(f'<text x="378" y="{pt+ch/2:.1f}" transform="rotate(-90 378 {pt+ch/2:.1f})" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">{esc(bx_spec["y_ekseni"]["baslik"])}</text>')
    lines.append(f'<text x="{pl+cw/2:.1f}" y="{h-11}" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">{esc(bx_spec["x_ekseni"]["baslik"])}</text>')
    lines.append("</svg>")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def generate_svgs(g8_data: dict) -> None:
    s4 = next(s for s in g8_data["sorular"] if s["no"] == 4)["gorsel_spec"]
    render_line_chart_svg(
        {
            "baslik": s4["baslik"],
            "x_etiket": s4["x_ekseni"]["baslik"],
            "y_etiket": s4["y_ekseni"]["baslik"],
            "kategoriler": s4["x_ekseni"]["kategoriler"],
            "y_min": s4["y_ekseni"]["min"],
            "y_max": s4["y_ekseni"]["max"],
            "y_step": s4["y_ekseni"]["adim"],
            "seriler": [
                {"ad": s4["seriler"][0]["ad"], "renk": "#047857", "degerler": s4["seriler"][0]["veri"]},
                {"ad": s4["seriler"][1]["ad"], "renk": "#2563EB", "degerler": s4["seriler"][1]["veri"]},
            ],
        },
        ASSETS_DIR / "g8_s4_cizgi_grafigi.svg",
    )
    s5 = next(s for s in g8_data["sorular"] if s["no"] == 5)["gorsel_spec"]
    make_g8_s5_composite_svg(s5, ASSETS_DIR / "g8_s5_daire_ve_bos_sutun.svg")


def build_table_typ(headers: list[str], rows: list[list[str]], pal: dict, blank_row_mm: float = 0.0) -> str:
    cols = ", ".join(["auto"] * len(headers))
    head_cells = ", ".join(f'table.cell(fill: rgb("{pal["kutu_baslik"]}"))[#text(weight: 800, size: 7.8pt, fill: rgb("{pal["tema_koyu"]}"))[{typ_escape_plain(h)}]]' for h in headers)
    body_cells = []
    row_heights = ["auto"]
    for r in rows:
        has_blank = any(str(c).strip() == "" for c in r)
        row_heights.append(f"{blank_row_mm}mm" if (blank_row_mm > 0 and has_blank) else "auto")
        for cell in r:
            body_cells.append(f'[#text(size: 7.8pt, weight: 600)[{fmt_text(str(cell)) if str(cell) else " "}]]')
    body = ", ".join(body_cells)
    rows_arg = ", ".join(row_heights)
    return f"""#align(center)[
  #table(
    columns: ({cols}),
    rows: ({rows_arg}),
    inset: (x: 8pt, y: 4pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    {head_cells},
    {body}
  )
]"""


def build_empty_circle_typ() -> str:
    return """#align(center)[
  #stack(
    dir: ttb,
    spacing: 3pt,
    box(width: 4.3cm, height: 4.3cm)[
      #place(center + horizon, circle(radius: 2.0cm, fill: white, stroke: 1.15pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2.0pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 6.9pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]"""


def get_grid_height_mm(g: int, q: dict, has_visual: bool, has_extra: bool) -> int:
    """Her sayfa tam 2 soru (sayfa başlığı olan 1. sayfada biraz daha kompakt) ferah sığacak şekilde kareli alan yüksekliği."""
    no = q["no"]
    is_page1 = no in (1, 2)
    is_single_last = (g == 7 and no == 7) or (g == 8 and no == 11)
    if is_single_last:
        return 82
    if g == 6 and no == 1:
        return 30
    if g == 6 and no == 2:
        return 42
    if g == 6 and no == 3:
        return 19
    if g == 6 and no == 4:
        return 26
    if g == 6 and no == 5:
        return 48
    if g == 6 and no == 6:
        return 32
    if g == 7 and no == 1:
        return 38
    if g == 7 and no == 2:
        return 42
    if g == 7 and no == 3:
        return 38
    if g == 7 and no == 4:
        return 38
    if g == 7 and no == 5:
        return 42
    if g == 7 and no == 6:
        return 40
    if g == 8 and no in (4, 5):
        return 32
    if g == 8 and no == 6:
        return 24
    if is_page1:
        if has_visual:
            return 42
        return 50
    if has_extra:
        return 42
    if has_visual:
        return 48
    return 60


def build_typst_doc(data: dict, mode: str) -> str:
    g = data["sinif"]
    pal = PALETTES[g]
    tema = pal["tema"]
    tema_koyu = pal["tema_koyu"]
    tema_acik = pal["tema_acik"]
    tema_kenar = pal["tema_kenar"]
    kutu_baslik = pal["kutu_baslik"]
    kutu_kenar = pal["kutu_kenar"]
    is_teacher = mode == "cozumlu"
    doc_label = "Çözümlü Öğretmen Nüshası" if is_teacher else "Yazılıya Hazırlık Sınavı"

    preamble = f"""#let font_baslik = "Baloo 2"
#let font_metin = "Quicksand"
#let tema = rgb("{tema}")
#let tema_koyu = rgb("{tema_koyu}")
#let tema_acik = rgb("{tema_acik}")
#let tema_kenar = rgb("{tema_kenar}")
#let kutu_baslik = rgb("{kutu_baslik}")
#let kutu_kenar = rgb("{kutu_kenar}")
#let yesil = rgb("#15803D")
#let yesil_acik = rgb("#F0FDF4")
#let yesil_kenar = rgb("#86EFAC")

#set page(
  paper: "a4",
  margin: (top: 8.5mm, bottom: 10.5mm, left: 10mm, right: 10mm),
  footer: context [
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(1mm)
    #grid(
      columns: (1fr, 2.2fr, 0.8fr),
      align: (left + horizon, center + horizon, right + horizon),
      [#text(font: font_metin, weight: 700, size: 7.3pt, fill: rgb("#475569"))[Uğur YAŞAYAN • ugurhoca.com]],
      [#text(font: font_metin, weight: 600, size: 7.1pt, fill: rgb("#64748B"))[{g}\\. Sınıf Matematik • 1\\. Dönem 2\\. Yazılı • {typ_escape_plain(data["senaryo"])} • {doc_label}]],
      [#text(font: font_metin, weight: 700, size: 7.3pt, fill: rgb("#334155"))[Sayfa #counter(page).display("1 / 1", both: true)]]
    )
  ]
)

#set text(font: font_metin, size: 8.5pt, weight: 600, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.50em, spacing: 0.45em)

// Şablon 19 — Yatay çizgili, Quicksand fontlu, sıfır-kayma kesir makroları
#let kesir(a, b, renk: rgb("#0F172A"), boyut: 0.85em) = box(baseline: 36%, inset: (x: 0.9pt))[
  #table(
    columns: (auto,),
    rows: auto,
    inset: (x: 1.5pt, y: 0.9pt),
    align: center + horizon,
    stroke: (col, row) => if row == 0 {{ (bottom: 0.72pt + renk) }} else {{ none }},
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#a],
    text(font: font_metin, weight: 700, size: boyut, fill: renk)[#b]
  )
]
#let tam_kesir(t, a, b, renk: rgb("#0F172A"), boyut: 0.85em) = box(baseline: 0%, inset: (x: 0.6pt))[
  #text(font: font_metin, weight: 600, fill: renk)[#t]#h(0.8pt)#kesir(a, b, renk: renk, boyut: boyut)
]
#let devirli(d, renk: rgb("#0F172A")) = box(inset: (x: 0.2pt))[
  #stack(dir: ttb, spacing: 1.0pt,
    line(length: 4.8pt, stroke: 0.82pt + renk),
    text(font: font_metin, weight: 700, fill: renk)[#d]
  )
]
#let kok(x) = box(baseline: 0.02em, $sqrt(#x)$)

// Şablon 19 — 5 mm kareli defter çözüm alanı + sağ altta Cevap: kutusu
#let kareli_alan(yukseklik: 46mm, genislik_cevap: 34mm) = box(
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
  #place(bottom + right, dx: -2mm, dy: -1.8mm)[
    #box(
      width: genislik_cevap,
      height: 6.2mm,
      fill: white,
      stroke: 0.85pt + tema,
      radius: 3pt,
      inset: (x: 2.2mm, y: 0pt),
    )[
      #align(left + horizon)[
        #text(font: font_metin, size: 6.8pt, weight: 800, fill: tema_koyu)[Cevap:]
      ]
    ]
  ]
]

#let alt_madde_karti(harf, metin_icerik, puan_lbl, yukseklik: 46mm, baslik_yukseklik: auto) = block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + kutu_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    height: baslik_yukseklik,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.7mm),
  )[
    #set text(font: font_metin, size: 7.75pt, weight: 700, fill: rgb("#0F172A"))
    #set par(leading: 0.36em)
    #align(left + top)[#text(weight: 800, fill: tema_koyu)[#harf] #h(0.8mm) #metin_icerik #h(1.0mm) #box[#text(size: 6.9pt, weight: 700, fill: rgb("#64748B"))[(#puan_lbl)]]]
  ]
  #kareli_alan(yukseklik: yukseklik)
]

#let zorluk_rozet(z, lbl) = {{
  let dots = range(3).map(i =>
    if i < z {{ text(fill: tema, size: 7.5pt)[●] }}
    else {{ text(fill: rgb("#CBD5E1"), size: 7.5pt)[○] }}
  ).join()
  [#dots #h(2pt) #text(font: font_metin, size: 7.0pt, weight: 700, fill: rgb("#475569"))[#lbl]]
}}

#let baslik_karti() = block(
  width: 100%,
  radius: 7pt,
  stroke: 1.1pt + tema,
  fill: white,
  clip: true,
)[
  #grid(
    columns: (auto, 1fr, auto),
    align: (center + horizon, left + horizon, right + horizon),
    block(fill: tema, inset: (x: 5.5mm, y: 3.4mm))[
      #text(font: font_baslik, size: 17pt, weight: 800, fill: white)[{g}]#text(font: font_baslik, size: 9pt, weight: 700, fill: white)[.Sınıf]
    ],
    block(inset: (x: 4.5mm, y: 2.2mm))[
      #text(font: font_baslik, size: 12.8pt, weight: 800, fill: rgb("#0F172A"))[Matematik {doc_label}] \\
      #text(font: font_metin, size: 7.5pt, weight: 700, fill: rgb("#475569"))[1\\. Dönem 2\\. Yazılı • {typ_escape_plain(data["senaryo"])} • {len(data["sorular"])} soru • 100 puan • Orta Düzey • 40 dk]
    ],
    block(inset: (x: 4mm, y: 2.2mm))[
      #grid(
        columns: (auto, auto),
        gutter: 4pt,
        align: horizon,
        image("../assets/ugurhoca-amblem.svg", width: 6.5mm),
        text(font: font_baslik, size: 8.6pt, weight: 800, fill: tema_koyu)[ugurhoca.com],
      )
      #v(0.5pt)
      #text(font: font_metin, size: 6.6pt, weight: 600, fill: rgb("#64748B"))[2026–2027 • Uğur YAŞAYAN]
    ]
  )
  #if not {str(is_teacher).lower()} [
    #line(length: 100%, stroke: 0.7pt + tema_kenar)
    #block(fill: tema_acik, width: 100%, inset: (x: 4.5mm, y: 2.2mm))[
      #grid(
        columns: (2.2fr, 1.1fr, 0.85fr, 0.95fr),
        gutter: 8pt,
        [#text(size: 7.6pt, weight: 800)[Adı Soyadı:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800)[Sınıf/Şube:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800)[No:] #box(width: 1fr, stroke: (bottom: 0.6pt + rgb("#64748B")))[]],
        [#text(size: 7.6pt, weight: 800, fill: tema_koyu)[Puanım:] #h(8pt) / 100],
      )
    ]
  ]
]

#baslik_karti()
#v(4mm)
"""

    blocks = [preamble]
    q_count = len(data["sorular"])
    # Öğrenci nüshası: her sayfada en fazla 2 ferah soru! (2, 4, 6, 8, 10...)
    page_breaks_after = {i for i in range(2, q_count, 2)}

    for q in data["sorular"]:
        no = q["no"]
        puan = q["puan"]
        zorluk = q.get("zorluk", 2)
        z_lbl = ZORLUK_LABEL.get(zorluk, "Orta")
        kaz = q["kazanim_kodu"]
        baslik = typ_escape_plain(q["baslik"])
        metin = fmt_text(q["metin"])
        alt_puanlar = q.get("alt_puanlar", [])

        b_info = BLENDER_ASSETS.get(g, {}).get(no)
        s_info = SVG_ASSETS.get(g, {}).get(no)
        has_visual = bool((b_info and (ASSETS_DIR / b_info[0]).exists()) or (s_info and (ASSETS_DIR / s_info).exists()))

        visual_typ = ""
        if b_info and (ASSETS_DIR / b_info[0]).exists():
            visual_typ = f'#align(center)[#image("../assets/{b_info[0]}", width: {b_info[1]})]'
        elif s_info and (ASSETS_DIR / s_info).exists():
            visual_typ = f'#align(center)[#image("../assets/{s_info}", width: 82%)]'

        extra_typ = ""
        gspec = q.get("gorsel_spec", {}) or {}
        if q.get("gorsel_turu") == "tablo" and (gspec.get("basliklar") or gspec.get("sutunlar")):
            hdrs = gspec.get("basliklar") or gspec.get("sutunlar")
            extra_typ = build_table_typ(hdrs, gspec["satirlar"], pal)
        elif gspec.get("tablo"):
            tb = gspec["tablo"]
            hdrs = tb.get("basliklar") or tb.get("sutunlar")
            b_mm = 10.5 if (g == 6 and no == 3) else 0.0
            extra_typ = build_table_typ(hdrs, tb["satirlar"], pal, blank_row_mm=b_mm)
            if gspec.get("cizim_alani", {}).get("tur") == "bos_daire":
                extra_typ = f"""#grid(
  columns: (1.15fr, 1fr),
  gutter: 8pt,
  align: horizon,
  [{extra_typ}],
  [{build_empty_circle_typ()}],
)"""
        has_extra = bool(extra_typ)

        # Soru üst başlık şeridi (Şablon 19)
        q_header = f"""  #grid(
    columns: (auto, 1fr, auto, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 4pt, fill: tema, inset: (x: 5.5pt, y: 2pt))[#text(font: font_baslik, size: 9.2pt, weight: 800, fill: white)[{no}]],
    [#text(font: font_baslik, size: 10.2pt, weight: 700, fill: rgb("#0F172A"))[{baslik}] #h(5pt) #text(size: 7pt, weight: 600, fill: rgb("#64748B"))[{kaz}]],
    zorluk_rozet({zorluk}, "{z_lbl}"),
    box(radius: 99pt, stroke: 0.85pt + tema, fill: white, inset: (x: 7pt, y: 1.6pt))[#text(size: 7.2pt, weight: 800, fill: tema_koyu)[{puan} puan]],
  )
  #v(1.8pt)
  #line(length: 100%, stroke: 0.75pt + kutu_kenar)"""

        if not is_teacher:
            # Görsel + soru metni yerleşimi
            if b_info and (ASSETS_DIR / b_info[0]).exists():
                stem_typ = f"""#grid(
  columns: (1.28fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [{metin}],
  [#align(center)[#image("../assets/{b_info[0]}", width: 96%)]],
)"""
                if float(b_info[1].rstrip("%")) >= 45:
                    img_pct = "54%" if g == 6 else "60%"
                    stem_typ = f"""{metin}
#v(2pt)
#align(center)[#image("../assets/{b_info[0]}", width: {img_pct})]"""
            elif s_info and (ASSETS_DIR / s_info).exists():
                stem_typ = f"""{metin}
#v(2.5pt)
{visual_typ}"""
            else:
                stem_typ = metin

            grid_h = get_grid_height_mm(g, q, has_visual, has_extra)

            # Şablon 19: Her alt madde (a, b) kendi kartında + aynı hizalı başlık + geniş kareli çözüm alanı + Cevap: kutusu!
            max_chars = max(len(s) for s in q["alt_maddeler"])
            if max_chars > 260:
                hdr_h = "24mm"
            elif max_chars > 200:
                hdr_h = "20mm"
            elif max_chars > 140:
                hdr_h = "15mm"
            elif max_chars > 85:
                hdr_h = "11.5mm"
            else:
                hdr_h = "9mm"

            sub_cards = []
            for idx, sub in enumerate(q["alt_maddeler"]):
                harf = sub[:2].strip()
                txt = fmt_text(sub[2:].lstrip())
                p_lbl = f"{alt_puanlar[idx]} p" if idx < len(alt_puanlar) else ""
                sub_cards.append(f'alt_madde_karti("{harf}", [{txt}], "{p_lbl}", yukseklik: {grid_h}mm, baslik_yukseklik: {hdr_h})')

            if len(sub_cards) == 2:
                subs_grid = f"""#grid(
  columns: (1fr, 1fr),
  gutter: 4mm,
  {sub_cards[0]},
  {sub_cards[1]},
)"""
            else:
                subs_grid = "\n#v(3mm)\n".join(sub_cards)

            card = f"""#block(breakable: false, width: 100%)[
{q_header}
  #v(3mm)
  {stem_typ}
  {f"#v(2.5mm)\n  {extra_typ}" if extra_typ else ""}
  #v(3mm)
  {subs_grid}
]
"""
            blocks.append(card)
            if no in page_breaks_after and no < q_count:
                blocks.append("#pagebreak()\n")
            else:
                blocks.append("#v(5.5mm)\n")
        else:
            # Çözümlü Öğretmen Nüshası: Şablon 19 yeşil a)/b) kartları + çözüm adımları + barem tablosu
            sub_cards_t = []
            for idx, sub in enumerate(q["alt_maddeler"]):
                harf = sub[:2].strip()
                txt = fmt_text(sub[2:].lstrip())
                p_lbl = f"{alt_puanlar[idx]} p" if idx < len(alt_puanlar) else ""
                match_barem = [b for b in q["puanlama_baremi"] if b["kriter"].strip().lower().startswith(harf.lower())]
                if match_barem:
                    b_lines = " \\\n    ".join(f'• {fmt_text(b["kriter"].split(")", 1)[-1].strip())} (*{b["puan"]} p*)' for b in match_barem)
                else:
                    b_lines = "Çözüm adımlarına bakınız."
                sub_cards_t.append(f"""block(
  width: 100%,
  radius: 4.5pt,
  stroke: 0.8pt + yesil_kenar,
  clip: true,
  breakable: false,
)[
  #block(
    width: 100%,
    fill: kutu_baslik,
    stroke: (bottom: 0.65pt + kutu_kenar),
    inset: (x: 2.5mm, y: 1.5mm),
  )[
    #set text(font: font_metin, size: 7.4pt, weight: 700, fill: rgb("#0F172A"))
    #text(weight: 800, fill: tema_koyu)[{harf}] #h(0.8mm) {txt} #h(1mm) #box[#text(size: 6.7pt, fill: rgb("#64748B"))[({p_lbl})]]
  ]
  #block(width: 100%, fill: yesil_acik, inset: (x: 2.5mm, y: 1.8mm))[
    #set text(size: 7.1pt, fill: rgb("#14532D"))
    {b_lines}
  ]
]""")
            sol_items = "\n".join(f"  + {fmt_text(st)}" for st in q["cozum_adimlari"])
            barem_rows = ", ".join(
                f'[{fmt_text(b["kriter"])}], [*{b["puan"]} p*]' for b in q["puanlama_baremi"]
            )
            card = f"""#block(breakable: false, width: 100%, above: 4pt, below: 7pt)[
{q_header}
  #v(3pt)
  {metin}
  {f"#v(3pt)\n  {visual_typ}" if visual_typ else ""}
  {f"#v(3pt)\n  {extra_typ}" if extra_typ else ""}
  #v(3pt)
  #grid(
    columns: (1fr, 1fr),
    gutter: 3.5mm,
    {sub_cards_t[0]},
    {sub_cards_t[1] if len(sub_cards_t) > 1 else "[]"},
  )
  #v(3.5pt)
  #block(
    width: 100%,
    radius: 5pt,
    fill: yesil_acik,
    stroke: 0.8pt + yesil_kenar,
    inset: (x: 8pt, y: 5.5pt),
  )[
    #text(size: 8pt, weight: 800, fill: yesil)[Çözüm Adımları] \\
    #set text(size: 7.9pt, fill: rgb("#14532D"))
    {sol_items}
    #v(2pt)
    #text(size: 8pt, weight: 800, fill: yesil)[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[{fmt_text(q["cevap"])}]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 2.8pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 {{ rgb("#F1F5F9") }} else {{ white }},
    table.header([*Puanlama Ölçütü ({kaz})*], [*Puan*]),
    {barem_rows}
  )
]
"""
            blocks.append(card)

    if is_teacher:
        summary_rows = ", ".join(
            f'[{q["no"]}], [{typ_escape_plain(q["kazanim_kodu"])}], [{typ_escape_plain(q["konu"])}], [*{q["puan"]}*]'
            for q in data["sorular"]
        )
        blocks.append(f"""#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: font_baslik, size: 10pt, weight: 800, fill: tema_koyu)[Sınav Kazanım ve Puan Dağılım Özeti ({typ_escape_plain(data["senaryo"])})]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 {{ kutu_baslik }} else {{ white }},
    table.header([*Soru*], [*Kazanım*], [*Konu*], [*Puan*]),
    {summary_rows},
    [], [], [*Toplam*], [*100*]
  )
]
""")
    return "\n".join(blocks)


def compile_grade(g: int) -> None:
    data = json.loads((DATA_DIR / f"g{g}_sinav.json").read_text(encoding="utf-8"))
    if g == 8:
        generate_svgs(data)

    sen_slug = data["senaryo"].replace(" ", "_")
    base = f"{g}_Sinif_1_Donem_2_Yaziliya_Hazirlik_Orta_{sen_slug}"

    for mode, suffix, target_dir in (
        ("ogrenci", "Ogrenci_Sablon19", DIST_DIR),
        ("cozumlu", "Cozumlu_Ogretmen_Sablon19", LOCAL_TEACHER_DIR),
    ):
        typ_src = build_typst_doc(data, mode)
        typ_path = TYP_DIR / f"{base}_{suffix}.typ"
        typ_path.write_text(typ_src, encoding="utf-8")
        pdf_path = target_dir / f"{base}_{suffix}.pdf"
        subprocess.check_call(["typst", "compile", "--root", str(ROOT), str(typ_path), str(pdf_path)])
        print(f"[PDF] {pdf_path.name} ({pdf_path.stat().st_size} bayt)")


def main() -> None:
    for g in (5, 6, 7, 8):
        compile_grade(g)


if __name__ == "__main__":
    main()
