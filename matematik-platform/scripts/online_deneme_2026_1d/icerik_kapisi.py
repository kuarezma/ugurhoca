#!/usr/bin/env python3
"""5-8. sınıf 1. Dönem Genel Online Deneme 1 — Mekanik içerik ve görsel kapısı + contact sheet üretici."""

from __future__ import annotations

import json
import math
import re
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / "data" / "denemeler.json").read_text(encoding="utf-8"))
ASSETS = ROOT / "assets"
QA_DIR = ROOT / "qa_png"
QA_DIR.mkdir(parents=True, exist_ok=True)

FORBIDDEN = [
    r"okul\s+müdürü",
    r"okul\s+muduru",
    r"mustafa\s+özkan",
    r"mustafa\s+ozkan",
    r"ali\s+rıza\s+hacıoğlu",
    r"ali\s+riza\s+hacioglu",
    r"özel\s+ders",
    r"ozel\s+ders",
]


def sentence_count(text: str) -> int:
    return len([p for p in re.split(r"[.!?]+(?:\s+|$)", text.strip()) if p.strip()])


def check_all() -> list[str]:
    errors: list[str] = []
    seen_q: set[str] = set()
    for g_str in ["5", "6", "7", "8"]:
        exam = DATA[g_str]
        meta = exam["meta"]
        qs = exam["questions"]
        if len(qs) != 10:
            errors.append(f"g{g_str}: soru sayısı {len(qs)} != 10")
        dist = Counter(q["correct_index"] for q in qs)
        if max(dist.values()) > 4:
            errors.append(f"g{g_str}: cevap harf dağılımı dengesiz {dict(dist)}")
        for txt in [meta["title"], meta["description"]]:
            for pat in FORBIDDEN:
                if re.search(pat, txt, re.I):
                    errors.append(f"g{g_str}: gizlilik ihlali ({pat})")

        for idx, q in enumerate(qs):
            qid = q["id"]
            if len(q["options"]) != 4 or len(set(q["options"])) != 4:
                errors.append(f"{qid}: 4 farklı şık olmalı")
            if q["correct_index"] not in (0, 1, 2, 3):
                errors.append(f"{qid}: geçersiz correct_index")
            exp = q["explanation"].strip()
            if not exp or sentence_count(exp) > 3:
                errors.append(f"{qid}: açıklama boş veya >3 cümle ({sentence_count(exp)})")
            norm_q = re.sub(r"\s+", " ", q["question"].strip().lower())
            if norm_q in seen_q:
                errors.append(f"{qid}: tekrarlı soru metni")
            seen_q.add(norm_q)
            for txt in [q["question"], exp, *q["options"]]:
                for pat in FORBIDDEN:
                    if re.search(pat, txt, re.I):
                        errors.append(f"{qid}: gizlilik ihlali ({pat})")

            png = ASSETS / f"{qid}.png"
            if not png.exists():
                errors.append(f"{qid}: eksik görsel {png.name}")
                continue
            if png.stat().st_size < 5000:
                errors.append(f"{qid}: görsel çok küçük ({png.stat().st_size} B)")
            im = Image.open(png).convert("RGB")
            if im.width < 600 or im.height < 300:
                errors.append(f"{qid}: düşük çözünürlük {im.width}x{im.height}")
            stat = ImageStat.Stat(im)
            # Tek renk / tamamen siyah / tamamen beyaz kontrolü
            mean_std = sum(stat.stddev) / 3.0
            mean_lum = sum(stat.mean) / 3.0
            if mean_std < 8.0:
                errors.append(f"{qid}: görsel neredeyse düz renk (std={mean_std:.1f})")
            if mean_lum < 18.0:
                errors.append(f"{qid}: görsel aşırı karanlık (lum={mean_lum:.1f})")
    return errors


def build_contact_sheets() -> None:
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22)
    except Exception:
        font = ImageFont.load_default()

    for g_str in ["5", "6", "7", "8"]:
        qs = DATA[g_str]["questions"]
        cols, rows = 2, math.ceil(len(qs) / 2)
        tw, th, pad, hdr = 660, 410, 18, 36
        sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + hdr) + (rows + 1) * pad), (241, 245, 249))
        draw = ImageDraw.Draw(sheet)
        for i, q in enumerate(qs):
            png = ASSETS / f"{q['id']}.png"
            if not png.exists():
                continue
            r, c = divmod(i, cols)
            x = pad + c * (tw + pad)
            y = pad + r * (th + hdr + pad)
            draw.rounded_rectangle([x - 2, y - 2, x + tw + 2, y + th + hdr + 2], radius=10, fill=(255, 255, 255), outline=(148, 163, 184), width=2)
            label = f"{q['id']}  ({q['visual_kind']})  —  {q['outcome_code']}"
            draw.text((x + 12, y + 6), label, fill=(15, 23, 42), font=font)
            im = Image.open(png).convert("RGB")
            im.thumbnail((tw - 12, th - 10), Image.Resampling.LANCZOS)
            ox = x + (tw - im.width) // 2
            oy = y + hdr + (th - im.height) // 2
            sheet.paste(im, (ox, oy))
        out = QA_DIR / f"g{g_str}_sheet.png"
        sheet.save(out, optimize=True)
        print(f"[SHEET] {out.name}: {sheet.width}x{sheet.height} ({out.stat().st_size // 1024} KB)")


def main() -> None:
    errors = check_all()
    build_contact_sheets()
    if errors:
        print(f"KAPI HATALARI ({len(errors)}):")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)
    print("İÇERİK KAPISI: 40/40 SORU VE 40/40 GÖRSEL GEÇTİ.")


if __name__ == "__main__":
    main()
