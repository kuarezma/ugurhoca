#!/usr/bin/env python3
"""10 adet 7. sınıf orta düzey yaprak testini üret, derle ve mekanik kapılardan geçir."""
from __future__ import annotations

import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
PNG_DIR = ROOT / "_qa_png"
sys.path.insert(0, str(ROOT))

import uret_paket_1
import uret_paket_2
import uret_paket_3

FORBIDDEN_PRIVACY = [
    re.compile(r"okul\s+m[uü]d[uü]r[uü]", re.I),
    re.compile(r"mustafa\s+[oö]zkan", re.I),
    re.compile(r"ali\s+r[iı]za\s+hac[iı]o[gğ]lu", re.I),
    re.compile(r"[oö]zel\s+ders", re.I),
]


def pdf_pages(path: Path) -> int:
    out = subprocess.check_output(["pdfinfo", str(path)], text=True)
    m = re.search(r"^Pages:\s+(\d+)", out, re.M)
    if not m:
        raise RuntimeError(f"Sayfa sayısı okunamadı: {path}")
    return int(m.group(1))


def pdf_text(path: Path) -> str:
    return subprocess.check_output(["pdftotext", str(path), "-"], text=True)


def check_privacy(label: str, text: str) -> None:
    for rx in FORBIDDEN_PRIVACY:
        if rx.search(text):
            raise RuntimeError(f"GİZLİLİK İHLALİ [{label}]: {rx.pattern}")


def main() -> None:
    DIST.mkdir(parents=True, exist_ok=True)
    PNG_DIR.mkdir(parents=True, exist_ok=True)

    all_items = uret_paket_1.build_all() + uret_paket_2.build_all() + uret_paket_3.build_all()
    assert len(all_items) == 10, f"10 test beklendi, {len(all_items)} geldi"

    manifest = []
    errors = []

    for item in all_items:
        code = item["code"]
        folder = ROOT / item["dir"]
        s_pdf = DIST / item["studentFile"]
        t_pdf = DIST / item["teacherFile"]

        for src, dst, kind in [(folder / "ogrenci.typ", s_pdf, "OGR"), (folder / "ogretmen.typ", t_pdf, "OGT")]:
            res = subprocess.run(
                ["typst", "compile", "--root", str(ROOT), str(src), str(dst)],
                capture_output=True, text=True,
            )
            if res.returncode != 0:
                errors.append(f"[{code} {kind}] TYPST ERROR:\n{res.stderr}")
                continue
            pg = pdf_pages(dst)
            if pg != 2:
                errors.append(f"[{code} {kind}] SAYFA SAYISI={pg} (2 OLMALI!) -> {dst.name}")
            txt = pdf_text(dst)
            check_privacy(f"{code} {kind}", txt)
            # Basit eğik kesir kontrolü (sayı/sayı, tarih/url hariç)
            slashes = re.findall(r"\b\d+/\d+\b", txt)
            if slashes:
                errors.append(f"[{code} {kind}] EĞİK KESİR UYARISI: {slashes}")

            # PNG render (sayfa 1 ve 2)
            prefix = PNG_DIR / f"{item['dir']}_{kind.lower()}"
            subprocess.run(
                ["pdftoppm", "-png", "-r", "125", str(dst), str(prefix)],
                check=True, capture_output=True,
            )

        status = "OK" if not any(e.startswith(f"[{code} ") for e in errors) else "FAIL"
        print(f"[{status}] {code:10s} | {item['dir']} | {item['qa_type']:10s} | {item['studentFile']}")
        manifest.append({
            "code": item["code"],
            "grade": item["grade"],
            "order": item["order"],
            "title": item["title"],
            "outcome": item["outcome"],
            "studentFile": item["studentFile"],
            "teacherFile": item["teacherFile"],
            "cleanDescription": item["cleanDescription"],
            "answerKeyText": item["answerKeyText"],
        })

    (DIST / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if errors:
        print("\n=== HATALAR ===")
        for e in errors:
            print(e)
        sys.exit(1)

    print(f"\nTÜMÜ BAŞARILI: 10 test, 20 PDF, tamamı tam 2 sayfa ve gizlilik temiz!")


if __name__ == "__main__":
    main()
