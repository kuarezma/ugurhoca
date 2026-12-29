#!/usr/bin/env python3
"""5–8. Sınıf 1. Dönem 2. Yazılıya Hazırlık Sınavları (Orta Düzey, Blender 3B) Typst & PDF üreticisi.

Mizanpaj İlkeleri:
- Öğrenci Nüshası: Temiz, modern, fotokopi dostu A4. Soruların altında ÇERÇEVESİZ, ÇİZGİSİZ, DOLGUSUZ
  tamamen boş beyaz işlem alanı (#v(...)) — AGENTS.md kuralı gereği kesikli/dolgulu kutu YOK.
- Öğretmen Çözümlü Nüshası: Aynı sorular + yeşil çözüm kutuları + analitik puanlama baremi.
- Tüm kesirler [[kesir:a:b]] ve [[tam_kesir:t:a:b]] Typst dikey vektörel kesir olarak çizilir.
- Tüm devirli sayılar [[devirli:r]] üst çizgili matematiksel gösterimle çizilir.
- Yalnızca ders öğretmeni künyesi: Uğur YAŞAYAN • Matematik Öğretmeni.
"""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

from svg_grafik import render_bar_group_svg, render_line_chart_svg, render_pie_chart_svg

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
TYP_DIR = ROOT / "typ"
DIST_DIR = ROOT / "dist"
LOCAL_TEACHER_DIR = ROOT / "ogretmen_yerel"

for d in (TYP_DIR, DIST_DIR, LOCAL_TEACHER_DIR, ASSETS_DIR):
    d.mkdir(parents=True, exist_ok=True)

PALETTES = {
    5: {"tema": "#0F766E", "tema_koyu": "#115E59", "tema_acik": "#F0FDFA", "tema_kenar": "#5EEAD4"},
    6: {"tema": "#C2410C", "tema_koyu": "#9A3412", "tema_acik": "#FFF7ED", "tema_kenar": "#FDBA74"},
    7: {"tema": "#4338CA", "tema_koyu": "#3730A3", "tema_acik": "#EEF2FF", "tema_kenar": "#A5B4FC"},
    8: {"tema": "#047857", "tema_koyu": "#065F46", "tema_acik": "#ECFDF5", "tema_kenar": "#6EE7B7"},
}

# Blender görsel dosya eşlemesi (soru no -> asset dosya adı ve Typst genişlik yüzdesi/cm)
BLENDER_ASSETS = {
    5: {
        1: ("g5_s1_cokgenler_3d.png", "56%"),
        2: ("g5_s2_cemberler_3d.png", "54%"),
        3: ("g5_s3_baraj_3d.png", "36%"),
        6: ("g5_s6_pogaca_tepsi_3d.png", "52%"),
    },
    6: {
        1: ("g6_s1_onluk_blok_3d.png", "60%"),
        3: ("g6_s3_borek_tepsi_3d.png", "34%"),
        4: ("g6_s4_kamp_3d.png", "38%"),
        6: ("g6_s6_tren_ray_3d.png", "72%"),
    },
    7: {
        1: ("g7_s1_teleferik_3d.png", "48%"),
        3: ("g7_s3_birim_kup_3d.png", "54%"),
        4: ("g7_s4_mumlar_3d.png", "52%"),
        5: ("g7_s5_yagmur_depo_3d.png", "50%"),
        6: ("g7_s6_teraryum_3d.png", "54%"),
        7: ("g7_s7_kaide_3d.png", "52%"),
    },
    8: {
        1: ("g8_s1_tabela_3d.png", "48%"),
        2: ("g8_s2_citalar_3d.png", "52%"),
        3: ("g8_s3_masa_ortu_3d.png", "38%"),
        6: ("g8_s6_sera_saksilar_3d.png", "36%"),
        7: ("g8_s7_ahsap_kupler_3d.png", "58%"),
        8: ("g8_s8_kureler_3d.png", "52%"),
        9: ("g8_s9_dolaplar_3d.png", "56%"),
        11: ("g8_s11_cebir_karo_3d.png", "58%"),
    },
}

SVG_ASSETS = {
    8: {
        4: "g8_s4_cizgi_grafigi.svg",
        5: "g8_s5_daire_ve_bos_sutun.svg",
    }
}

TOKEN_RE = re.compile(
    r"(−)?\[\[tam_kesir:([^:\]]+):([^:\]]+):([^:\]]+)\]\]"
    r"|(−)?\[\[kesir:([^:\]]+):([^:\]]+)\]\]"
    r"|\[\[devirli:([^\]]+)\]\]"
    r"|√(\d+(?:,\d+)?)"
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
            parts.append(f"#box[{sgn}#tam_kesir[{typ_escape_plain(t)}][{typ_escape_plain(a)}][{typ_escape_plain(b)}]]")
        elif m.group(6) is not None:
            sgn = m.group(5) or ""
            a, b = m.group(6), m.group(7)
            parts.append(f"#box[{sgn}#kesir[{typ_escape_plain(a)}][{typ_escape_plain(b)}]]")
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
    """8. Sınıf S5: Solda merkez açılı daire grafiği, sağda boş ızgaralı sütun grafiği eksenleri."""
    import html
    import math

    def esc(s: str) -> str:
        return html.escape(str(s), quote=True)

    slices = spec["dilimler"]
    colors = ["#047857", "#0EA5E9", "#F59E0B", "#8B5CF6"]
    w, h = 760, 270
    cx, cy, r = 130, 148, 86

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Baloo 2, Outfit, Arial, sans-serif">',
        f'<rect x="0" y="0" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>',
        f'<text x="190" y="26" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F172A">{esc(spec["baslik"])}</text>',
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

    ly = 96
    for i, sl in enumerate(slices):
        col = colors[i % len(colors)]
        lines.append(f'<rect x="242" y="{ly-10}" width="14" height="14" rx="3" fill="{col}"/>')
        lines.append(f'<text x="262" y="{ly+2}" font-size="12" font-weight="600" fill="#0F172A">{esc(sl["ad"])}</text>')
        ly += 28

    # Ayırıcı çizgi
    lines.append(f'<line x1="358" y1="22" x2="358" y2="{h-18}" stroke="#E2E8F0" stroke-width="1.4"/>')

    # Sağda boş sütun grafiği eksenleri
    bx_spec = spec["bos_eksen"]
    cats = bx_spec["x_ekseni"]["kategoriler"]
    y_min = bx_spec["y_ekseni"]["min"]
    y_max = bx_spec["y_ekseni"]["max"]
    y_step = bx_spec["y_ekseni"]["adim"]

    pl, pt, cw, ch = 418, 46, 305, 174
    lines.append(f'<text x="{pl+cw/2:.1f}" y="26" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F172A">Kitap Türlerine Göre Sütun Grafiği (Doldurunuz)</text>')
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
    lines.append(f'<text x="382" y="{pt+ch/2:.1f}" transform="rotate(-90 382 {pt+ch/2:.1f})" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">{esc(bx_spec["y_ekseni"]["baslik"])}</text>')
    lines.append(f'<text x="{pl+cw/2:.1f}" y="{h-12}" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">{esc(bx_spec["x_ekseni"]["baslik"])}</text>')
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


def build_table_typ(headers: list[str], rows: list[list[str]], tema: str, tema_acik: str) -> str:
    cols = ", ".join(["auto"] * len(headers))
    head_cells = ", ".join(f"[*{typ_escape_plain(h)}*]" for h in headers)
    body_cells = []
    for r in rows:
        for cell in r:
            body_cells.append(f"[{fmt_text(str(cell)) if str(cell) else ' '}]")
    body = ", ".join(body_cells)
    return f"""#align(center)[
  #table(
    columns: ({cols}),
    inset: (x: 9pt, y: 5pt),
    align: center + horizon,
    stroke: 0.6pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 {{ rgb("{tema_acik}") }} else {{ white }},
    table.header({head_cells}),
    {body}
  )
]"""


def build_empty_circle_typ() -> str:
    return """#align(center)[
  #stack(
    dir: ttb,
    spacing: 4pt,
    box(width: 3.8cm, height: 3.8cm)[
      #place(center + horizon, circle(radius: 1.72cm, fill: white, stroke: 1.2pt + rgb("#334155")))
      #place(center + horizon, circle(radius: 2pt, fill: rgb("#0F172A")))
    ],
    align(center, text(size: 7.2pt, fill: rgb("#475569"))[Çizim alanı (merkez işaretlidir)]),
  )
]"""


def build_typst_doc(data: dict, mode: str) -> str:
    """mode: 'ogrenci' | 'cozumlu'"""
    g = data["sinif"]
    pal = PALETTES[g]
    tema = pal["tema"]
    tema_koyu = pal["tema_koyu"]
    tema_acik = pal["tema_acik"]
    tema_kenar = pal["tema_kenar"]
    is_teacher = mode == "cozumlu"
    badge_label = "ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI" if is_teacher else "ÖĞRENCİ NÜSHASI"

    header_block = f"""#set page(
  paper: "a4",
  margin: (top: 1.1cm, bottom: 1.15cm, left: 1.25cm, right: 1.25cm),
  footer: context [
    #set text(font: ("Outfit", "Quicksand", "Helvetica"), size: 7.5pt, fill: rgb("#64748B"))
    #line(length: 100%, stroke: 0.5pt + rgb("#CBD5E1"))
    #v(2pt)
    #grid(
      columns: (1fr, auto, 1fr),
      align(left)[Uğur YAŞAYAN • Matematik Öğretmeni],
      align(center)[ugurhoca.com • {g}. Sınıf {typ_escape_plain(data["senaryo"])}],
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

#let zorluk_nokta(z) = {{
  let items = range(3).map(i =>
    if i < z {{ text(fill: rgb("{tema}"), size: 8pt)[●] }}
    else {{ text(fill: rgb("#CBD5E1"), size: 8pt)[○] }}
  )
  items.join()
}}

#let baslik_karti() = block(
  width: 100%,
  radius: 9pt,
  stroke: 1.1pt + rgb("{tema_kenar}"),
  fill: rgb("{tema_acik}"),
  inset: (x: 11pt, y: 8pt),
)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 10pt,
    align: horizon,
    image("../assets/ugurhoca-amblem.svg", width: 1.15cm),
    [
      #text(size: 7.4pt, weight: 700, fill: rgb("{tema_koyu}"))[2026–2027 EĞİTİM ÖĞRETİM YILI • {typ_escape_plain(data["donem"].upper())}] \\
      #text(font: ("Baloo 2", "Outfit"), size: 15pt, weight: 800, fill: rgb("{tema_koyu}"))[{g}. Sınıf Matematik Sınavı] #h(4pt)
      #box(baseline: -0.1em, radius: 99pt, fill: rgb("{tema}"), inset: (x: 7pt, y: 2pt))[#text(size: 7.2pt, weight: 700, fill: white)[{typ_escape_plain(data["senaryo"])}]] \\
      #text(size: 7.8pt, fill: rgb("#334155"))[{len(data["sorular"])} açık uçlu soru • Toplam 100 puan • Süre: 40 dk • Düzey: Orta • {badge_label}]
    ],
    [
      #align(right)[
        #text(size: 7.2pt, fill: rgb("#475569"))[Uğur YAŞAYAN] \\
        #text(size: 6.9pt, fill: rgb("#64748B"))[Matematik Öğretmeni] \\
        #text(size: 6.9pt, weight: 700, fill: rgb("{tema}"))[ugurhoca.com]
      ]
    ]
  )
  #if not {str(is_teacher).lower()} {{
    v(6pt)
    grid(
      columns: (2.2fr, 1fr, 0.9fr, 0.9fr),
      gutter: 8pt,
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*Adı Soyadı:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*Sınıf / Şube:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("#334155"))[*No:*]],
      box(width: 100%, stroke: (bottom: 0.7pt + rgb("#94A3B8")), inset: (bottom: 2pt))[#text(size: 7.6pt, fill: rgb("{tema_koyu}"))[*Puanım:* #h(8pt) / 100]],
    )
  }}
]

#baslik_karti()
#v(6pt)
"""

    blocks: list[str] = [header_block]
    q_count = len(data["sorular"])

    # Sayfa kırılımları: ferah ve dengeli (5: 3 sayfa, 6: 3 sayfa, 7: 4 sayfa, 8: 4 sayfa!)
    if g in (5, 6):
        page_breaks_after = {2, 4}
    elif g == 7:
        page_breaks_after = {2, 4, 6}
    else:  # 8. sınıf 11 soru -> 4 sayfa (3 + 2 + 3 + 3)
        page_breaks_after = {3, 5, 8}

    for q in data["sorular"]:
        no = q["no"]
        puan = q["puan"]
        zorluk = q.get("zorluk", 2)
        kaz = q["kazanim_kodu"]
        baslik = typ_escape_plain(q["baslik"])
        metin = fmt_text(q["metin"])
        alt_puanlar = q.get("alt_puanlar", [])

        # Görsel bloğu
        visual_typ = ""
        b_info = BLENDER_ASSETS.get(g, {}).get(no)
        s_info = SVG_ASSETS.get(g, {}).get(no)
        if b_info:
            fname, width = b_info
            if (ASSETS_DIR / fname).exists():
                visual_typ = f'#align(center)[#image("../assets/{fname}", width: {width})]'
        elif s_info and (ASSETS_DIR / s_info).exists():
            visual_typ = f'#align(center)[#image("../assets/{s_info}", width: 92%)]'

        # Ek tablo veya boş daire çizim alanı
        extra_typ = ""
        gspec = q.get("gorsel_spec", {}) or {}
        if q.get("gorsel_turu") == "tablo" and gspec.get("basliklar"):
            extra_typ = build_table_typ(gspec["basliklar"], gspec["satirlar"], tema, tema_acik)
        elif q.get("gorsel_turu") == "tablo" and gspec.get("sutunlar"):
            extra_typ = build_table_typ(gspec["sutunlar"], gspec["satirlar"], tema, tema_acik)
        elif gspec.get("tablo"):
            tb = gspec["tablo"]
            hdrs = tb.get("basliklar") or tb.get("sutunlar")
            extra_typ = build_table_typ(hdrs, tb["satirlar"], tema, tema_acik)
            if gspec.get("cizim_alani", {}).get("tur") == "bos_daire":
                extra_typ = f"""#grid(
  columns: (1.15fr, 1fr),
  gutter: 10pt,
  align: horizon,
  [{extra_typ}],
  [{build_empty_circle_typ()}],
)"""

        # Alt maddeler (a, b)
        sub_lines = []
        for idx, sub in enumerate(q["alt_maddeler"]):
            sp = f' #box[#text(size: 7.4pt, fill: rgb("#64748B"))[({alt_puanlar[idx]} puan)]]' if idx < len(alt_puanlar) else ""
            sub_lines.append(f"  - *{fmt_text(sub[:2])}* {fmt_text(sub[2:].lstrip())}{sp}")
        subs_typ = "#set list(marker: none, indent: 0pt, body-indent: 0pt)\n" + "\n".join(sub_lines)

        # Öğrenci işlem alanı: AGENTS.md gereği TAMAMEN ÇERÇEVESİZ, ÇİZGİSİZ, DOLGUSUZ BEYAZ ALAN
        if not is_teacher:
            ws_mm = q.get("islem_alani_mm", 28)
            if g == 8:
                ws_mm = 10 if no in (4, 5, 6, 9, 10) else 13
            elif g == 7:
                ws_mm = min(ws_mm, 24)
            else:
                ws_mm = min(ws_mm, 24)
            work_typ = f"#v({ws_mm}mm)"
            # Görsel genişliğini öğrenci sayfasına tam sığacak dengede ayarla
            img_w = b_info[1] if b_info else ""
            if b_info and g == 5:
                img_w = f"{min(int(b_info[1].rstrip('%')), 46)}%"
            elif b_info and g == 7:
                img_w = f"{min(int(b_info[1].rstrip('%')), 42)}%"
            elif b_info and g == 8:
                img_w = f"{min(int(b_info[1].rstrip('%')), 36)}%"
            if b_info:
                visual_typ = f'#align(center)[#image("../assets/{b_info[0]}", width: {img_w})]'
            elif s_info and (ASSETS_DIR / s_info).exists():
                visual_typ = f'#align(center)[#image("../assets/{s_info}", width: 70%)]'
            # Soru içi görsel + metin yerleşimi (küçük vinyet ise sağda yan yana!)
            if b_info and float(img_w.rstrip("%")) <= 44:
                body_layout = f"""#grid(
  columns: (1fr, {img_w}),
  gutter: 10pt,
  align: top,
  [
    {metin}
    #v(3pt)
    {subs_typ}
  ],
  [{visual_typ.replace(img_w, "100%")}],
)
{f"#v(3pt)\n{extra_typ}" if extra_typ else ""}"""
            else:
                body_layout = f"""{metin}
{f"#v(3pt)\n{visual_typ}" if visual_typ else ""}
{f"#v(3pt)\n{extra_typ}" if extra_typ else ""}
#v(3pt)
{subs_typ}"""

            card = f"""#block(breakable: false, width: 100%, above: 5pt, below: 4pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("{tema}"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[{no}]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("{tema_koyu}"))[{baslik}] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[{kaz}] #h(4pt) #zorluk_nokta({zorluk})],
    box(radius: 99pt, stroke: 0.7pt + rgb("{tema_kenar}"), fill: rgb("{tema_acik}"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("{tema_koyu}"))[{puan} puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("{tema_kenar}"))
  #v(4pt)
  {body_layout}
  {work_typ}
]
"""
        else:
            # Öğretmen Çözümlü Nüshası: yeşil çözüm kutusu + analitik puanlama baremi
            sol_items = "\n".join(f"  + {fmt_text(st)}" for st in q["cozum_adimlari"])
            barem_rows = ", ".join(
                f'[{fmt_text(b["kriter"])}], [*{b["puan"]} p*]' for b in q["puanlama_baremi"]
            )
            card = f"""#block(breakable: false, width: 100%, above: 5pt, below: 7pt)[
  #grid(
    columns: (auto, 1fr, auto),
    gutter: 6pt,
    align: horizon,
    box(radius: 5pt, fill: rgb("{tema}"), inset: (x: 6.5pt, y: 2.5pt))[#text(size: 8.6pt, weight: 800, fill: white)[{no}]],
    [#text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("{tema_koyu}"))[{baslik}] #h(5pt) #text(size: 7pt, fill: rgb("#64748B"))[{kaz}] #h(4pt) #zorluk_nokta({zorluk})],
    box(radius: 99pt, stroke: 0.7pt + rgb("{tema_kenar}"), fill: rgb("{tema_acik}"), inset: (x: 7pt, y: 2pt))[#text(size: 7.4pt, weight: 700, fill: rgb("{tema_koyu}"))[{puan} puan]],
  )
  #line(length: 100%, stroke: 0.7pt + rgb("{tema_kenar}"))
  #v(3pt)
  {metin}
  {f"#v(3pt)\n{visual_typ}" if visual_typ else ""}
  {f"#v(3pt)\n{extra_typ}" if extra_typ else ""}
  #v(3pt)
  {subs_typ}
  #v(4pt)
  #block(
    width: 100%,
    radius: 6pt,
    fill: rgb("#F0FDF4"),
    stroke: 0.8pt + rgb("#86EFAC"),
    inset: (x: 8pt, y: 6pt),
  )[
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Çözüm Adımları] \\
    #set text(size: 8pt, fill: rgb("#14532D"))
    {sol_items}
    #v(2pt)
    #text(size: 8pt, weight: 700, fill: rgb("#166534"))[Cevap: ] #text(size: 8pt, fill: rgb("#0F172A"))[{fmt_text(q["cevap"])}]
  ]
  #v(2pt)
  #table(
    columns: (1fr, auto),
    inset: (x: 7pt, y: 3pt),
    stroke: 0.5pt + rgb("#CBD5E1"),
    fill: (x, y) => if y == 0 {{ rgb("#F1F5F9") }} else {{ white }},
    table.header([*Puanlama Ölçütü ({kaz})*], [*Puan*]),
    {barem_rows}
  )
]
"""
        blocks.append(card)
        if not is_teacher and no in page_breaks_after and no < q_count:
            blocks.append("#pagebreak()\n")

    # Öğretmen nüshası sonuna özet kazanım tablosu
    if is_teacher:
        summary_rows = ", ".join(
            f'[{q["no"]}], [{typ_escape_plain(q["kazanim_kodu"])}], [{typ_escape_plain(q["konu"])}], [*{q["puan"]}*]'
            for q in data["sorular"]
        )
        blocks.append(f"""#v(8pt)
#block(breakable: false, width: 100%)[
  #text(font: ("Baloo 2", "Outfit"), size: 10pt, weight: 700, fill: rgb("{tema_koyu}"))[Sınav Kazanım ve Puan Dağılım Özeti ({typ_escape_plain(data["senaryo"])})]
  #v(3pt)
  #table(
    columns: (auto, auto, 1fr, auto),
    inset: (x: 8pt, y: 4pt),
    stroke: 0.5pt + rgb("#94A3B8"),
    fill: (x, y) => if y == 0 {{ rgb("{tema_acik}") }} else {{ white }},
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
        ("ogrenci", "Ogrenci", DIST_DIR),
        ("cozumlu", "Cozumlu_Ogretmen", LOCAL_TEACHER_DIR),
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
