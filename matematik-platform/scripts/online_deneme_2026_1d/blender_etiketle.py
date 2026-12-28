#!/usr/bin/env python3
"""Blender ham PNG renderlarının üzerine sıfır-kayma, keskin etiket rozetleri ve not bandı ekler."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"


def find_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/Library/Fonts/Arial Bold.ttf" if bold else "/Library/Fonts/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def annotate_one(raw_path: Path) -> None:
    qid = raw_path.name.replace("_raw.png", "")
    lbl_path = ASSETS / f"{qid}_labels.json"
    out_path = ASSETS / f"{qid}.png"

    img = Image.open(raw_path).convert("RGB")
    draw = ImageDraw.Draw(img)
    meta = json.loads(lbl_path.read_text(encoding="utf-8")) if lbl_path.exists() else {"items": [], "note": ""}

    font_pill = find_font(26, bold=True)
    font_badge = find_font(28, bold=True)
    font_mini = find_font(22, bold=True)
    font_note = find_font(20, bold=False)

    for item in meta.get("items", []):
        if "line_to" in item:
            lx, ly = item["line_to"]
            x, y = item["px"]
            col = hex_rgb(item.get("border", "#334155"))
            draw.line([x, y, lx, ly], fill=col, width=4)
            draw.ellipse([lx - 5, ly - 5, lx + 5, ly + 5], fill=col)

    for arrow in meta.get("arrows", []):
        x1, y1 = arrow["from"]
        x2, y2 = arrow["to"]
        col = hex_rgb(arrow.get("color", "#DC2626"))
        draw.line([x1, y1, x2, y2], fill=col, width=4)
        draw.polygon([(x1, y1), (x1 + 12, y1 - 7), (x1 + 12, y1 + 7)], fill=col)
        draw.polygon([(x2, y2), (x2 - 12, y2 - 7), (x2 - 12, y2 + 7)], fill=col)

    for item in meta.get("items", []):
        text = item["text"]
        x, y = item["px"]
        bg = hex_rgb(item.get("bg", "#FFFFFF"))
        fg = hex_rgb(item.get("fg", "#0F172A"))
        border = hex_rgb(item.get("border", "#334155"))
        kind = item.get("kind", "pill")

        if kind == "badge":
            r = 25
            x = max(r + 8, min(img.width - r - 8, x))
            y = max(r + 8, min(img.height - r - 8, y))
            draw.ellipse([x - r, y - r, x + r, y + r], fill=bg, outline=border, width=4)
            bb = draw.textbbox((0, 0), text, font=font_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            draw.text((x - tw / 2 - bb[0], y - th / 2 - bb[1]), text, fill=fg, font=font_badge)
        else:
            f = font_mini if kind == "mini" else font_pill
            pad_x = 12 if kind == "mini" else 16
            pad_y = 6 if kind == "mini" else 9
            bb = draw.textbbox((0, 0), text, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bw, bh = tw + pad_x * 2, th + pad_y * 2
            x0 = max(10, min(img.width - bw - 10, x - bw / 2))
            y0 = max(10, min(img.height - bh - 10, y - bh / 2))
            draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=12, fill=bg, outline=border, width=3)
            draw.text((x0 + pad_x - bb[0], y0 + pad_y - bb[1]), text, fill=fg, font=f)

    note = (meta.get("note") or "").strip()
    if note:
        bb = draw.textbbox((0, 0), note, font=font_note)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        pad_x, pad_y = 14, 7
        bw, bh = tw + pad_x * 2, th + pad_y * 2
        x0 = img.width - bw - 18
        y0 = img.height - bh - 16
        draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=10, fill=(255, 255, 255), outline=(148, 163, 184), width=2)
        draw.text((x0 + pad_x - bb[0], y0 + pad_y - bb[1]), note, fill=(51, 65, 85), font=font_note)

    # İnce dış çerçeve
    draw.rectangle([1, 1, img.width - 2, img.height - 2], outline=(203, 213, 225), width=3)
    img.save(out_path, optimize=True)
    print(f"[3D PNG] {out_path.name}: {img.width}x{img.height} ({out_path.stat().st_size // 1024} KB)")


def main() -> None:
    raws = sorted(ASSETS.glob("*_raw.png"))
    for p in raws:
        annotate_one(p)
    print(f"TAMAM: {len(raws)} Blender PNG etiketlendi.")


if __name__ == "__main__":
    main()
