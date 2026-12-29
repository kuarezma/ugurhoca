#!/usr/bin/env python3
"""Bloklayıcı mekanik kapı: veri, senaryo, barem, eğik kesir, AGENTS mizanpaj, gizlilik, DPI ve PNG kontrolü."""

from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
TYP_DIR = ROOT / "typ"
DIST_DIR = ROOT / "dist"
LOCAL_TEACHER_DIR = ROOT / "ogretmen_yerel"
PNG_DIR = ROOT / "qa_png"

EXPECTED_SCENARIO = {
    5: ("MEB Senaryo 4", {"MAT.5.3.6": 1, "MAT.5.3.7": 1, "MAT.5.1.1": 2, "MAT.5.1.2": 2}),
    6: ("MEB Senaryo 5", {"MAT.6.1.5": 2, "MAT.6.1.6": 1, "MAT.6.1.7": 2, "MAT.6.1.8": 1}),
    7: ("MEB Senaryo 5", {"MAT.7.1.4": 2, "MAT.7.4.3": 1, "MAT.7.4.4": 1, "MAT.7.4.5": 1, "MAT.7.4.6": 2}),
    8: (
        "MEB Senaryo 1",
        {
            "M.8.1.3.4": 1,
            "M.8.1.3.5": 1,
            "M.8.1.3.7": 1,
            "M.8.4.1.1": 1,
            "M.8.4.1.2": 2,
            "M.8.5.1.1": 1,
            "M.8.5.1.2": 1,
            "M.8.5.1.5": 2,
            "M.8.2.1.1": 1,
        },
    ),
}

FORBIDDEN_PRIVACY = [
    "okul müdürü",
    "mustafa özkan",
    "ali rıza",
    "hacıoğlu",
    "özel ders",
    "ozel ders",
    "whatsapp",
    "iban",
]

errors: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        errors.append(msg)


def check_data() -> None:
    for g, (sen, exp_cnt) in EXPECTED_SCENARIO.items():
        data = json.loads((DATA_DIR / f"g{g}_sinav.json").read_text(encoding="utf-8"))
        check(data["sinif"] == g, f"G{g}: sinif alanı hatalı")
        check(data["senaryo"] == sen, f"G{g}: senaryo {data['senaryo']} != {sen}")
        sorular = data["sorular"]
        check(sum(s["puan"] for s in sorular) == 100, f"G{g}: toplam puan != 100")
        cnt = dict(Counter(s["kazanim_kodu"] for s in sorular))
        check(cnt == exp_cnt, f"G{g}: kazanım dağılımı {cnt} != {exp_cnt}")
        for s in sorular:
            check(sum(s["alt_puanlar"]) == s["puan"], f"G{g} S{s['no']}: alt puanlar uyuşmuyor")
            check(sum(b["puan"] for b in s["puanlama_baremi"]) == s["puan"], f"G{g} S{s['no']}: barem toplamı uyuşmuyor")
            for field in ("metin", "cevap"):
                bad = re.findall(r"\b\d+\s*/\s*\d+\b", s[field])
                check(not bad, f"G{g} S{s['no']} {field}: eğik kesir bulundu: {bad}")
            for item in s["alt_maddeler"] + s["cozum_adimlari"]:
                bad = re.findall(r"\b\d+\s*/\s*\d+\b", item)
                check(not bad, f"G{g} S{s['no']}: eğik kesir bulundu: {bad}")


def check_blender_pngs() -> None:
    expected_pngs = [
        "g5_s1_cokgenler_3d.png",
        "g5_s2_cemberler_3d.png",
        "g5_s3_baraj_3d.png",
        "g5_s6_pogaca_tepsi_3d.png",
        "g6_s1_onluk_blok_3d.png",
        "g6_s3_borek_tepsi_3d.png",
        "g6_s4_kamp_3d.png",
        "g6_s6_tren_ray_3d.png",
        "g7_s1_teleferik_3d.png",
        "g7_s3_birim_kup_3d.png",
        "g7_s4_mumlar_3d.png",
        "g7_s5_yagmur_depo_3d.png",
        "g7_s6_teraryum_3d.png",
        "g7_s7_kaide_3d.png",
        "g8_s1_tabela_3d.png",
        "g8_s2_citalar_3d.png",
        "g8_s3_masa_ortu_3d.png",
        "g8_s6_sera_saksilar_3d.png",
        "g8_s7_ahsap_kupler_3d.png",
        "g8_s8_kureler_3d.png",
        "g8_s9_dolaplar_3d.png",
        "g8_s11_cebir_karo_3d.png",
    ]
    for name in expected_pngs:
        p = ASSETS_DIR / name
        check(p.exists(), f"Blender PNG eksik: {name}")
        if p.exists():
            im = Image.open(p)
            check(im.width >= 400 and im.height >= 200, f"{name}: beklenmedik boyut {im.size}")
            check(p.stat().st_size > 12_000, f"{name}: şüpheli küçük dosya {p.stat().st_size} B")


def check_pdfs_and_render() -> None:
    PNG_DIR.mkdir(parents=True, exist_ok=True)
    for g, (sen, _) in EXPECTED_SCENARIO.items():
        slug = sen.replace(" ", "_")
        base = f"{g}_Sinif_1_Donem_2_Yaziliya_Hazirlik_Orta_{slug}"

        # Şablon 19: her alt maddede kareli çözüm alanı ve Cevap: kutusu zorunlu
        # (AGENTS.md gereği kesikli veya #FAFCFF dolgulu kutu YASAK!)
        stu_typ = TYP_DIR / f"{base}_Ogrenci_Sablon19.typ"
        check(stu_typ.exists(), f"Typst eksik: {stu_typ.name}")
        if stu_typ.exists():
            src = stu_typ.read_text(encoding="utf-8")
            check("#FAFCFF" not in src.upper(), f"{stu_typ.name}: yasak #FAFCFF dolgulu işlem kutusu bulundu")
            check('dash: "dashed"' not in src, f"{stu_typ.name}: yasak kesikli işlem kutusu bulundu")
            check("kareli_alan(" in src, f"{stu_typ.name}: Şablon 19 kareli çözüm alanı eksik")
            check("Cevap:" in src, f"{stu_typ.name}: Şablon 19 Cevap: kutusu eksik")

        for suffix, folder in (("Ogrenci_Sablon19", DIST_DIR), ("Cozumlu_Ogretmen_Sablon19", LOCAL_TEACHER_DIR)):
            pdf = folder / f"{base}_{suffix}.pdf"
            check(pdf.exists(), f"PDF eksik: {pdf.name}")
            if not pdf.exists():
                continue

            info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
            m = re.search(r"Pages:\s+(\d+)", info)
            pages = int(m.group(1)) if m else 0
            check(pages >= 2, f"{pdf.name}: beklenmedik sayfa sayısı {pages}")
            print(f"[PDF] {pdf.name}: {pages} sayfa, {pdf.stat().st_size} B")

            txt = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True).lower()
            for term in FORBIDDEN_PRIVACY:
                check(term not in txt, f"{pdf.name}: gizlilik ihlali '{term}'")
            check("uğur yaşayan" in txt, f"{pdf.name}: öğretmen künyesi eksik")

            if suffix.startswith("Ogrenci"):
                out_prefix = PNG_DIR / f"{base}_{suffix}"
                for old in PNG_DIR.glob(f"{base}_{suffix}-*.png"):
                    old.unlink()
                subprocess.check_call(["pdftoppm", "-png", "-r", "150", str(pdf), str(out_prefix)])
                pngs = sorted(PNG_DIR.glob(f"{base}_{suffix}-*.png"))
                check(len(pngs) == pages, f"{pdf.name}: PNG sayısı {len(pngs)} != {pages}")
                for pp in pngs:
                    check(pp.stat().st_size > 20_000, f"{pp.name}: boş/küçük PNG ({pp.stat().st_size} B)")


def main() -> None:
    check_data()
    check_blender_pngs()
    check_pdfs_and_render()
    if errors:
        print("ICERIK_KAPISI: FAIL")
        for e in errors:
            print("  ✗", e)
        sys.exit(1)
    print("ICERIK_KAPISI: PASS (veri, senaryo, barem, Blender PNG, gizlilik, mizanpaj ve PDF kontrolleri yeşil)")


if __name__ == "__main__":
    main()
