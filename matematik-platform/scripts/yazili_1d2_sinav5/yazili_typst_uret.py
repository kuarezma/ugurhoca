#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""5-8. sınıf 1. Dönem 2. Yazılıya Hazırlık Sınavı 5 PDF üretici (Typst)."""

import json
import re
import subprocess
import sys
from pathlib import Path

SCRATCH = Path("/Users/ugurmac/.gemini/antigravity/brain/c19742b9-0f0c-4287-9a1d-fbe82dd388ad/scratch")
AMBLEM = Path("/Users/ugurmac/Desktop/ugurhoca/tasarim-onerileri/amblem/ugurhoca-amblem.svg")
OKUL = Path("/Users/ugurmac/Desktop/OKUL")

PALET = {
    5: ("#1D4ED8", "#EFF6FF", "#BFDBFE"),
    6: ("#C2410C", "#FFF7ED", "#FED7AA"),
    7: ("#6D28D9", "#F5F3FF", "#DDD6FE"),
    8: ("#047857", "#ECFDF5", "#A7F3D0"),
}

SENARYO_META = {
    5: ("Senaryo 4", 6),
    6: ("Senaryo 5", 6),
    7: ("Senaryo 5", 7),
    8: ("Senaryo 1", 11),
}

def typ_esc(s: str) -> str:
    """Typst düz metin için temel kaçış; $...$ ve *...* korunmaz, temiz metne çevrilir."""
    if s is None:
        return ""
    s = str(s)
    # Bilinen markdown kalınlarını Typst kalın yapmadan önce özel yer tutuculara al
    parts = re.split(r"(\\\$|\\frac\{[^}]+\}\{[^}]+\}|\$[^$]+\$)", s)
    out = []
    for p in parts:
        if not p:
            continue
        if p.startswith("$") and p.endswith("$") and len(p) >= 2:
            # Matematik ifadesini koru
            out.append(p)
        else:
            # Typst özel karakterlerini güvenli kaçır
            t = p.replace("\\", "\\\\")
            t = t.replace("#", "\\#")
            t = t.replace("@", "\\@")
            t = t.replace("<", "\\<")
            t = t.replace(">", "\\>")
            t = t.replace("*", "\\*")
            t = t.replace("_", "\\_")
            t = t.replace("~", "\\~")
            # Unicode kesir/kök güvenli; \n -> linebreak
            t = t.replace("\n", " \\\n")
            out.append(t)
    return "".join(out)

def format_math_text(s: str) -> str:
    """Basit kesirleri (a/b biçimindeki belirgin matematiksel kesirler korunur), üsleri ve metni Typst'e hazırlar."""
    if s is None:
        return ""
    s = str(s)
    # Eğer kullanıcı zaten Typst math ($...$) koyduysa ona dokunma, yoksa sadece kaçış yap
    return typ_esc(s)

def seviye_gostergesi(seviye: str) -> str:
    if seviye == "Kolay":
        return '#text(fill: rgb("#16A34A"))[●]#text(fill: rgb("#CBD5E1"))[○○] #text(fill: rgb("#15803D"), weight: "medium")[Kolay]'
    if seviye == "Orta":
        return '#text(fill: rgb("#D97706"))[●●]#text(fill: rgb("#CBD5E1"))[○] #text(fill: rgb("#B45309"), weight: "medium")[Orta]'
    return '#text(fill: rgb("#DC2626"))[●●●] #text(fill: rgb("#B91C1C"), weight: "medium")[Zor]'

def build_typ(data: dict, assets_dir: Path, teacher: bool, amblem_rel: str) -> str:
    sinif = int(data["sinif"])
    senaryo, beklenen_n = SENARYO_META[sinif]
    sorular = data["sorular"]
    assert len(sorular) == beklenen_n, f"{sinif}. sınıf soru sayısı {len(sorular)} != {beklenen_n}"
    toplam_puan = sum(int(q["puan"]) for q in sorular)
    assert toplam_puan == 100, f"{sinif}. sınıf toplam puan {toplam_puan} != 100"

    renk, acik, kenar = PALET[sinif]
    c_main = f'rgb("{renk}")'
    c_soft = f'rgb("{acik}")'
    c_edge = f'rgb("{kenar}")'

    alt_bilgi_orta = f"{sinif}\\. Sınıf Matematik • 1. Dönem 2. Yazılı • Yazılıya Hazırlık Sınavı 5 • {senaryo}"
    if teacher:
        alt_bilgi_orta += " • Öğretmen Çözümlü"

    # Sayfalama: Öğrenci 2 soru/sayfa (çok geniş yazma alanı); Öğretmen 2-3 soru akışa bırak
    header = f"""
#set page(
  paper: "a4",
  margin: (top: 8.5mm, bottom: 9.5mm, left: 10.5mm, right: 10.5mm),
  footer: context grid(
    columns: (1fr, 3fr, 1fr),
    align: (left, center, right),
    text(size: 7.5pt, fill: rgb("#64748B"))[ugurhoca.com],
    text(size: 7.5pt, fill: rgb("#64748B"))[{alt_bilgi_orta}],
    text(size: 7.5pt, fill: rgb("#64748B"))[Sayfa #counter(page).display() / #counter(page).final().first()],
  ),
  footer-descent: 25%,
)
#set text(font: ("Outfit", "Arial"), size: {"8.8pt" if teacher else "9.4pt"}, fill: rgb("#0F172A"), lang: "tr")
#set par(leading: 0.6em, spacing: 0.5em)
#show math.frac: math.display

#let main-c = {c_main}
#let soft-c = {c_soft}
#let edge-c = {c_edge}

#block(width: 100%, stroke: 1.2pt + main-c, radius: 7pt, clip: true)[
  #grid(
    columns: (92pt, 1fr, 118pt),
    align: (center + horizon, left + horizon, right + horizon),
    block(width: 100%, height: 50pt, fill: main-c, inset: (x: 8pt))[
      #align(center + horizon)[
        #text(font: "Baloo 2", size: 22pt, weight: "bold", fill: white)[{sinif}.]#text(font: "Baloo 2", size: 12pt, weight: "bold", fill: white)[Sınıf]
      ]
    ],
    block(inset: (x: 12pt, y: 6pt))[
      #text(font: "Baloo 2", size: 14.5pt, weight: "bold", fill: rgb("#0F172A"))[Matematik Yazılıya Hazırlık Sınavı 5] \\
      #text(size: 7.4pt, fill: rgb("#475569"))[1. Dönem 2. Yazılı • {senaryo} • {len(sorular)} soru • 100 puan • 40 dk • İşlemlerinizi gösteriniz]
    ],
    block(inset: (right: 10pt, y: 6pt))[
      #align(right)[
        #box(baseline: 30%)[#image("{amblem_rel}", width: 17pt)] #h(2pt) #text(font: "Baloo 2", size: 10pt, weight: "bold", fill: rgb("#1E3A8A"))[ugurhoca.com] \\
        #text(size: 6.7pt, fill: rgb("#64748B"))[2026–2027 • Uğur YAŞAYAN]
      ]
    ],
  )
  #line(length: 100%, stroke: 0.9pt + main-c)
  {"#block(width: 100%, fill: rgb(\"#ECFDF5\"), inset: (x: 10pt, y: 5pt))[#align(center)[#text(size: 8.4pt, weight: \"bold\", fill: rgb(\"#166534\"))[ÇÖZÜMLÜ ÖĞRETMEN NÜSHASI • Adım Adım Çözüm ve Puanlama Anahtarı]]]" if teacher else "#block(width: 100%, inset: (x: 12pt, y: 7pt))[#text(size: 8.6pt, weight: \"semibold\")[Adı Soyadı:] #box(width: 185pt, stroke: (bottom: 0.7pt + rgb(\"#94A3B8\")))[] #h(1fr) #text(size: 8.6pt, weight: \"semibold\")[Sınıf/Şube:] #box(width: 68pt, stroke: (bottom: 0.7pt + rgb(\"#94A3B8\")))[] #h(1fr) #text(size: 8.6pt, weight: \"semibold\")[No:] #box(width: 50pt, stroke: (bottom: 0.7pt + rgb(\"#94A3B8\")))[] #h(1fr) #text(size: 8.6pt, weight: \"semibold\")[Puanım:] #box(width: 42pt, stroke: (bottom: 0.7pt + rgb(\"#94A3B8\")))[] #text(size: 8.6pt, weight: \"semibold\")[\\/ 100]]"}
]
#v(8pt)
"""

    blocks = []
    # Öğrencide her sayfada 2 soru (tek kalan son soruda rahat boş alan)
    # 8. sınıf gibi 11 soruluk sınavda 2 soru/sayfa -> 6 sayfa, tertemiz.
    for idx, q in enumerate(sorular):
        no = q["no"]
        baslik = format_math_text(q["baslik"])
        kazanim = typ_esc(q["kazanim"])
        seviye = q["seviye"]
        puan = int(q["puan"])
        metin = format_math_text(q["metin"])
        img_name = q.get("gorsel_dosya")
        img_ok = bool(img_name and (assets_dir / img_name).exists())
        gorsel_duzen = q.get("gorsel_duzen", "sag")  # "sag" veya "orta"

        if not teacher and idx > 0 and idx % 2 == 0:
            blocks.append("#pagebreak()")

        # Başlık satırı
        card_lines = [
            '#block(width: 100%, breakable: false)[',
            f'  #grid(columns: (auto, 1fr, auto), column-gutter: 7pt, align: horizon,',
            f'    box(fill: main-c, radius: 5pt, width: 20pt, height: 20pt)[#align(center + horizon)[#text(font: "Baloo 2", size: 10.5pt, weight: "bold", fill: white)[{no}]]],',
            f'    [#text(font: "Baloo 2", size: 11.2pt, weight: "bold", fill: rgb("#0F172A"))[{baslik}] #h(6pt) #text(size: 7.5pt, fill: rgb("#64748B"))[{kazanim}]],',
            f'    [#text(size: 8pt)[{seviye_gostergesi(seviye)}] #h(7pt) #box(stroke: 1pt + main-c, radius: 10pt, inset: (x: 7pt, y: 2.2pt))[#text(size: 7.8pt, weight: "bold", fill: main-c)[{puan} puan]]]',
            f'  )',
            '  #v(5pt)',
        ]

        # Soru kökü + görsel
        if img_ok:
            if gorsel_duzen == "orta" and not teacher:
                gen = q.get("gorsel_genislik", "74%")
                card_lines.append(f'  #text(size: 8.9pt)[{metin}]')
                card_lines.append('  #v(3pt)')
                card_lines.append(f'  #align(center)[#image("{img_name}", width: {gen}, height: 118pt, fit: "contain")]')
            else:
                sol_oran = "1fr"
                sag_oran = "40%" if not teacher else "32%"
                max_h = "108pt" if not teacher else "88pt"
                card_lines.append(
                    f'  #grid(columns: ({sol_oran}, {sag_oran}), column-gutter: 9pt, align: (left + horizon, center + horizon),'
                    f'    [#text(size: {"8.9pt" if not teacher else "8.4pt"})[{metin}]],'
                    f'    [#image("{img_name}", width: 100%, height: {max_h}, fit: "contain")]'
                    f'  )'
                )
        else:
            card_lines.append(f'  #text(size: {"8.9pt" if not teacher else "8.4pt"})[{metin}]')

        card_lines.append('  #v(4pt)')

        # Alt maddeler (a ve b)
        altlar = q["alt"]
        if teacher:
            # Öğretmen nüshası: yeşil çözüm kutuları + puanlama rubriği
            sub_cards = []
            for a in altlar:
                a_metin = format_math_text(a["metin"])
                a_cozum = format_math_text(a["cozum"])
                a_cevap = format_math_text(a["cevap"])
                a_barem = format_math_text(a["barem"])
                sub_cards.append(
                    f'''block(width: 100%, fill: rgb("#F0FDF4"), stroke: 0.8pt + rgb("#16A34A"), radius: 5pt, clip: true)[
      #block(width: 100%, fill: rgb("#DCFCE7"), inset: (x: 7pt, y: 4pt))[
        #text(size: 8.2pt, weight: "bold", fill: rgb("#166534"))[{a["harf"]})] #text(size: 8.1pt, fill: rgb("#0F172A"))[{a_metin}] #text(size: 7.3pt, fill: rgb("#475569"))[({a["puan"]} puan)]
      ]
      #block(width: 100%, inset: (x: 7pt, y: 5pt))[
        #text(size: 7.9pt, fill: rgb("#14532D"))[*Çözüm:* {a_cozum}] \\
        #v(2pt)
        #text(size: 7.9pt, weight: "bold", fill: rgb("#166534"))[Cevap: {a_cevap}] \\
        #v(1.5pt)
        #line(length: 100%, stroke: 0.4pt + rgb("#86EFAC"))
        #v(1.5pt)
        #text(size: 7.0pt, fill: rgb("#334155"))[*Puanlama:* {a_barem}]
      ]
    ]'''
                )
            card_lines.append('  #grid(columns: (1fr, 1fr), column-gutter: 8pt, ' + ', '.join(sub_cards) + ')')
        else:
            # Öğrenci nüshası: ÇİZİM/DESEN/DOLGU/KESİKLİ KENAR YOK — TAMAMEN TEMİZ BEYAZ YAZIM ALANI
            # Yükseklik 2 soru/sayfa tam oturacak biçimde ayarlanır
            on_ilk_sayfa = (idx < 2)
            if img_ok and gorsel_duzen == "orta":
                h_pt = 118 if on_ilk_sayfa else 142
            else:
                h_pt = 138 if on_ilk_sayfa else 160
            if sinif == 8 and idx == len(sorular) - 1:
                h_pt = 210
            elif sinif == 7 and idx == len(sorular) - 1:
                h_pt = 210
            sub_cards = []
            for a in altlar:
                a_metin = format_math_text(a["metin"])
                sub_cards.append(
                    f'''block(width: 100%, height: {h_pt + 28}pt, stroke: 0.85pt + edge-c, radius: 5pt, fill: white, clip: true)[
      #block(width: 100%, fill: soft-c, stroke: (bottom: 0.6pt + edge-c), inset: (x: 7pt, y: 4.5pt))[
        #text(size: 8.3pt, weight: "bold", fill: main-c)[{a["harf"]})] #text(size: 8.2pt, fill: rgb("#0F172A"))[{a_metin}] #text(size: 7.3pt, fill: rgb("#64748B"))[({a["puan"]}~puan)]
      ]
      #place(bottom + right, dx: -7pt, dy: -6pt)[
        #box(width: 104pt, height: 21pt, stroke: 0.85pt + main-c, radius: 4pt, fill: white, inset: (x: 6pt, y: 3pt))[
          #align(left + horizon)[#text(size: 7.6pt, weight: "semibold", fill: main-c)[Cevap:]]
        ]
      ]
    ]'''
                )
            card_lines.append('  #grid(columns: (1fr, 1fr), column-gutter: 8pt, ' + ', '.join(sub_cards) + ')')

        card_lines.append(']')
        if teacher:
            card_lines.append('#v(7pt)')
        elif idx % 2 == 0 and idx < len(sorular) - 1:
            card_lines.append('#v(10pt)')

        blocks.append("\n".join(card_lines))

    return header + "\n".join(blocks)


def compile_grade(grade: int, json_path: Path, assets_dir: Path, out_dir: Path):
    data = json.loads(json_path.read_text(encoding="utf-8"))
    senaryo_num = SENARYO_META[grade][0].split()[-1]
    amblem_copy = assets_dir / "ugurhoca-amblem.svg"
    if not amblem_copy.exists():
        amblem_copy.write_bytes(AMBLEM.read_bytes())

    for teacher in (False, True):
        ek = "Cozumlu_Ogretmen" if teacher else "Ogrenci"
        pdf_name = f"{grade}_Sinif_Matematik_1_Donem_2_Yaziliya_Hazirlik_Sinavi_5_Senaryo_{senaryo_num}_{ek}_Ugur_Yasayan.pdf"
        typ_path = assets_dir / f"sinif_{grade}_{ek}.typ"
        pdf_path = out_dir / pdf_name
        typ_src = build_typ(data, assets_dir, teacher, "ugurhoca-amblem.svg")
        typ_path.write_text(typ_src, encoding="utf-8")
        subprocess.run(
            ["typst", "compile", str(typ_path), str(pdf_path)],
            cwd=str(assets_dir),
            check=True,
        )
        info = subprocess.run(["pdfinfo", str(pdf_path)], capture_output=True, text=True, check=True).stdout
        pages = next(l.split()[1] for l in info.splitlines() if l.startswith("Pages:"))
        print(f"OK: {pdf_name} ({pages} sayfa, {pdf_path.stat().st_size} B)")


if __name__ == "__main__":
    data_file = Path(sys.argv[1])
    assets_dir = Path(sys.argv[2])
    out_dir = Path(sys.argv[3])
    out_dir.mkdir(parents=True, exist_ok=True)
    payload = json.loads(data_file.read_text(encoding="utf-8"))
    for key in sorted(payload.keys()):
        g = int(payload[key]["sinif"])
        g_file = assets_dir / f"data_sinif_{g}.json"
        g_file.write_text(json.dumps(payload[key], ensure_ascii=False, indent=2), encoding="utf-8")
        compile_grade(g, g_file, assets_dir, out_dir)
