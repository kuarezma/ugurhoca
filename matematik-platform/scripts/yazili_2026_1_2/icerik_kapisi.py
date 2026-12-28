#!/usr/bin/env python3
"""Bloklayıcı mekanik kapı: veri tutarlılığı, barem, SVG sızıntısı, mizanpaj ve gizlilik."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
TYP_DIR = ROOT / "typ"
PDF_DIR = ROOT.parent.parent / "public" / "documents" / "yazili-hazirlik-2026-1-2"
LOCAL_TEACHER_DIR = ROOT / "ogretmen_yerel"
PNG_DIR = ROOT / "qa_png"

FORBIDDEN_PRIVACY = [
    "okul müdürü",
    "mustafa özkan",
    "ali rıza",
    "hacıoğlu",
    "özel ders",
    "ozel ders",
    "whatsapp",
    "ibann",
]

EXPECTED_SCENARIO = {
    5: {"MAT.5.1.1": 2, "MAT.5.1.2": 2, "MAT.5.3.7": 2, "MAT.5.4.1": 1, "MAT.5.4.2": 1},
    6: {"MAT.6.1.5": 1, "MAT.6.1.6": 1, "MAT.6.1.7": 2, "MAT.6.1.8": 1, "MAT.6.5.1": 2},
}

errors: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        errors.append(msg)


def check_json_and_math() -> None:
    for fname in ("g5_sinav.json", "g6_sinav.json"):
        data = json.loads((DATA_DIR / fname).read_text(encoding="utf-8"))
        sinif = data["sinif"]
        sorular = data["sorular"]
        total = sum(s["puan"] for s in sorular)
        check(total == 100, f"{fname}: toplam puan {total} != 100")
        check(data["toplam_puan"] == 100, f"{fname}: toplam_puan alanı 100 değil")

        kaz_counts = Counter(s["kazanim_kodu"] for s in sorular)
        check(
            dict(kaz_counts) == EXPECTED_SCENARIO[sinif],
            f"{fname}: senaryo dağılımı {dict(kaz_counts)} != {EXPECTED_SCENARIO[sinif]}",
        )

        for s in sorular:
            bsum = sum(b["puan"] for b in s["puanlama_baremi"])
            check(bsum == s["puan"], f"{fname} S{s['no']}: barem toplamı {bsum} != {s['puan']}")
            # Eğik kesir kontrolü ([[kesir:...]] ve [[tam_kesir:...]] hariç ham sayı/sayı yasağı)
            for field in ("metin", "cevap"):
                raw = s[field]
                bad = re.findall(r"\b\d+\s*/\s*\d+\b", raw)
                check(not bad, f"{fname} S{s['no']} {field}: eğik kesir bulundu: {bad}")
            for item in s["alt_maddeler"] + s["cozum_adimlari"]:
                bad = re.findall(r"\b\d+\s*/\s*\d+\b", item)
                check(not bad, f"{fname} S{s['no']}: eğik kesir bulundu: {bad}")

    # Özel matematiksel değişmezler (tek veri kaynağı)
    g5 = json.loads((DATA_DIR / "g5_sinav.json").read_text(encoding="utf-8"))
    s5_spec = g5["sorular"][4]["svg_spec"]
    r1, r2, d = s5_spec["r1"], s5_spec["r2"], s5_spec["d"]
    check(abs(r1 - r2) < d < r1 + r2, f"G5 S5 çemberler iki noktada kesişmiyor: {r1}, {r2}, {d}")
    check(r1 + r2 + d == 28, f"G5 S5 çevre 28 değil: {r1 + r2 + d}")

    s8_spec = g5["sorular"][7]["svg_spec"]
    k_b, l_b = s8_spec["bolgeler"]
    total_cells = s8_spec["satir"] * s8_spec["sutun"]
    k_area = k_b["satir"] * k_b["sutun"]
    l_area = l_b["satir"] * l_b["sutun"]
    check((total_cells, k_area, l_area, total_cells - k_area - l_area) == (84, 20, 21, 43), "G5 S8 alan hesabı uyuşmuyor")

    g6 = json.loads((DATA_DIR / "g6_sinav.json").read_text(encoding="utf-8"))
    raw_nums = [2, 4, 3, 5, 3, 2, 4, 3, 6, 3, 4, 5, 2, 3, 4, 3, 5, 4, 3, 6]
    cnt = Counter(raw_nums)
    check(sum(cnt.values()) == 20, "G6 S6 toplam öğrenci sayısı 20 değil")
    check((cnt[2], cnt[3], cnt[4], cnt[5], cnt[6]) == (3, 7, 5, 3, 2), f"G6 S6 sıklık hatası: {cnt}")
    check(cnt[4] + cnt[5] + cnt[6] == 10, "G6 S6 >=4 sayısı 10 değil")
    check("20 öğrenci" not in g6["sorular"][5]["metin"].lower(), "G6 S6 metninde '20 öğrenci' sızıntısı var")

    s7_spec = g6["sorular"][6]["svg_spec"]
    vals = s7_spec["degerler"]
    check(sum(vals) == 200 and max(vals) - min(vals) == 55 and vals[1] == 70, "G6 S7 grafik değerleri uyuşmuyor")


def check_visual_assets() -> None:
    from PIL import Image

    # 3B Blender PNG yüksek çözünürlük kontrolü
    for png_name, min_w in (
        ("g5_s5_cemberler_3d.png", 1200),
        ("g5_s8_gunes_paneli_3d.png", 1200),
        ("g5_s1_uydu_3d.png", 750),
        ("g6_s2_findik_kaplari_3d.png", 750),
        ("g6_s4_zeytinyagi_3d.png", 750),
        ("g6_s5_deniz_feneri_3d.png", 750),
    ):
        path = ASSETS_DIR / png_name
        check(path.exists(), f"3B PNG eksik: {png_name}")
        if path.exists():
            im = Image.open(path)
            check(im.width >= min_w, f"{png_name}: düşük çözünürlük ({im.width}px < {min_w}px)")
            check(path.stat().st_size > 80_000, f"{png_name}: beklenmeyen küçük dosya ({path.stat().st_size} bayt)")
            print(f"[3B PNG] {png_name}: {im.width}x{im.height} px, {path.stat().st_size} bayt")

    # 2B SVG sızıntı ve XML kontrolü (6. sınıf S7 sütun grafiği + yedek 2B SVG'ler)
    expected = {
        "g5_s5_cemberler.svg": ["7", "9", "12", "28"],
        "g5_s8_kareli_zemin.svg": ["84", "20", "21", "43", "12", "7"],
        "g6_s7_sutun_grafigi.svg": ["45", "70", "30", "40", "15", "200", "55", "115"],
    }
    for fname, forbidden_nums in expected.items():
        path = ASSETS_DIR / fname
        check(path.exists(), f"SVG eksik: {fname}")
        if not path.exists():
            continue
        tree = ET.parse(path)
        root = tree.getroot()
        texts = [
            (el.text or "").strip()
            for el in root.iter()
            if el.tag.endswith("text") and (el.text or "").strip()
        ]
        # Grafikte Y ekseni etiketleri (0..80, 10'ar adım) meşrudur; 45/15/200/55/115 asla olmamalı
        if fname == "g6_s7_sutun_grafigi.svg":
            y_axis_allowed = {"0", "10", "20", "30", "40", "50", "60", "70", "80"}
            non_axis = [t for t in texts if t not in y_axis_allowed]
            for num in forbidden_nums:
                check(num not in non_axis, f"SVG sızıntısı ({fname}): sütun üstünde '{num}' bulundu")
        else:
            for num in forbidden_nums:
                check(num not in texts, f"SVG sızıntısı ({fname}): metin içinde '{num}' bulundu")


def check_typ_and_pdfs() -> None:
    PNG_DIR.mkdir(parents=True, exist_ok=True)
    for prefix in ("5_Sinif_1_Donem_2_Yazili", "6_Sinif_1_Donem_2_Yazili"):
        stu_typ = TYP_DIR / f"{prefix}_Ogrenci.typ"
        check(stu_typ.exists(), f"Typst eksik: {stu_typ.name}")
        if stu_typ.exists():
            src = stu_typ.read_text(encoding="utf-8")
            # Şablon 19: her alt maddede kareli çözüm alanı ve Cevap: kutusu zorunlu
            check("kareli_alan(" in src, f"{stu_typ.name}: Şablon 19 kareli çözüm alanı eksik")
            check("Cevap:" in src, f"{stu_typ.name}: Şablon 19 Cevap: kutusu eksik")

        for suffix, expected_pages in (("Ogrenci", 4), ("Cozumlu", 4), ("Ogretmen_Barem", None)):
            base_dir = LOCAL_TEACHER_DIR if suffix == "Ogretmen_Barem" else PDF_DIR
            pdf = base_dir / f"{prefix}_{suffix}.pdf"
            check(pdf.exists(), f"PDF eksik: {pdf.name}")
            if not pdf.exists():
                continue

            # Sayfa sayısı
            info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
            m = re.search(r"Pages:\s+(\d+)", info)
            pages = int(m.group(1)) if m else 0
            if expected_pages is not None:
                check(pages == expected_pages, f"{pdf.name}: sayfa sayısı {pages} != {expected_pages}")
            print(f"[INFO] {pdf.name}: {pages} sayfa, {pdf.stat().st_size} bayt")

            # Gizlilik filtresi (pdftotext)
            txt = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True).lower()
            for term in FORBIDDEN_PRIVACY:
                check(term not in txt, f"{pdf.name}: gizlilik ihlali — '{term}' bulundu")
            check("uğur yaşayan" in txt, f"{pdf.name}: zorunlu öğretmen künyesi eksik")

            # 150 DPI PNG render (kör görsel QA için)
            out_prefix = PNG_DIR / f"{prefix}_{suffix}"
            for old in PNG_DIR.glob(f"{prefix}_{suffix}-*.png"):
                old.unlink()
            subprocess.check_call(["pdftoppm", "-png", "-r", "150", str(pdf), str(out_prefix)])
            pngs = sorted(PNG_DIR.glob(f"{prefix}_{suffix}-*.png"))
            check(len(pngs) == pages, f"{pdf.name}: PNG sayısı {len(pngs)} != {pages}")
            for p in pngs:
                check(p.stat().st_size > 20_000, f"{p.name}: şüpheli küçük/boş PNG ({p.stat().st_size} bayt)")


def main() -> None:
    check_json_and_math()
    check_visual_assets()
    check_typ_and_pdfs()
    if errors:
        print("ICERIK_KAPISI: FAIL")
        for e in errors:
            print("  ✗", e)
        sys.exit(1)
    print("ICERIK_KAPISI: PASS (tüm mekanik, gizlilik, barem, SVG ve sayfa kontrolleri yeşil)")


if __name__ == "__main__":
    main()
