#!/usr/bin/env python3
"""Blender ham PNG renderlarının üzerine sıfır-kayma, keskin etiket rozetleri (A,B,C / K,L) bindirir ve kırpar."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ASSETS_DIR = Path(__file__).resolve().parent / "assets"


def find_bold_font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        "/Users/ugurmac/Library/Fonts/Baloo2-ExtraBold.ttf",
        "/Users/ugurmac/Library/Fonts/Baloo2-Bold.ttf",
        "/Users/ugurmac/Library/Fonts/Quicksand-Bold.ttf",
        "/Library/Fonts/Arial Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def trim_white(img: Image.Image, pad: int = 24) -> tuple[Image.Image, int, int]:
    bg = Image.new(img.mode, img.size, (255, 255, 255))
    diff = ImageChops.difference(img, bg).point(lambda p: 255 if p > 8 else 0)
    bbox = diff.getbbox()
    if not bbox:
        return img, 0, 0
    x0 = max(0, bbox[0] - pad)
    y0 = max(0, bbox[1] - pad)
    x1 = min(img.width, bbox[2] + pad)
    y1 = min(img.height, bbox[3] + pad)
    return img.crop((x0, y0, x1, y1)), x0, y0


def annotate(raw_name: str, lbl_name: str, out_name: str, radius: int, font_size: int) -> None:
    raw_path = ASSETS_DIR / raw_name
    lbl_path = ASSETS_DIR / lbl_name
    out_path = ASSETS_DIR / out_name

    rgba = Image.open(raw_path).convert("RGBA")
    white_bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
    img = Image.alpha_composite(white_bg, rgba).convert("RGB")
    meta = json.loads(lbl_path.read_text(encoding="utf-8"))
    draw = ImageDraw.Draw(img)
    font = find_bold_font(font_size)

    for item in meta["items"]:
        x, y = item["px"]
        color = item["color"]
        text = item["text"]
        # Beyaz dolgulu, renkli çerçeveli net dairesel/kare rozet
        draw.ellipse(
            [x - radius, y - radius, x + radius, y + radius],
            fill=(255, 255, 255),
            outline=color,
            width=4,
        )
        bb = draw.textbbox((0, 0), text, font=font)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        draw.text((x - tw / 2 - bb[0], y - th / 2 - bb[1]), text, fill=color, font=font)

    cropped, _, _ = trim_white(img, pad=18)
    cropped.save(out_path, optimize=True)
    print(f"[PNG] {out_path.name}: {cropped.width}x{cropped.height} px ({out_path.stat().st_size} bayt)")


def main() -> None:
    annotate("g5_s5_cemberler_3d_raw.png", "g5_s5_labels.json", "g5_s5_cemberler_3d.png", radius=28, font_size=34)
    annotate("g5_s8_gunes_paneli_3d_raw.png", "g5_s8_labels.json", "g5_s8_gunes_paneli_3d.png", radius=30, font_size=36)


if __name__ == "__main__":
    main()
