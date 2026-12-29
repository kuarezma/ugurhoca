#!/usr/bin/env python3
"""Blender ham PNG çıktılarının üzerine sıfır-kayma, keskin Türkçe etiket rozetleri bindirir ve kırpar."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"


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


def trim_white(img: Image.Image, pad: int = 18) -> Image.Image:
    bg = Image.new(img.mode, img.size, (255, 255, 255))
    diff = ImageChops.difference(img, bg).point(lambda p: 255 if p > 7 else 0)
    bbox = diff.getbbox()
    if not bbox:
        return img
    x0 = max(0, bbox[0] - pad)
    y0 = max(0, bbox[1] - pad)
    x1 = min(img.width, bbox[2] + pad)
    y1 = min(img.height, bbox[3] + pad)
    return img.crop((x0, y0, x1, y1))


def composite_on_white(raw_path: Path) -> Image.Image:
    rgba = Image.open(raw_path).convert("RGBA")
    bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, rgba).convert("RGB")


def draw_text_with_radicals(draw: ImageDraw.ImageDraw, pos: tuple[float, float], text: str, font: ImageFont.FreeTypeFont, color: str) -> None:
    """Metinde '√<sayı>' varsa kök işaretinin üstüne tam kapsayıcı üst çizgi (vinculum) çizer."""
    import re
    x, y = pos
    if "√" not in text:
        draw.text((x, y), text, fill=color, font=font)
        return
    parts = re.split(r"(√\d+(?:,\d+)?)", text)
    cx = x
    for part in parts:
        if not part:
            continue
        if part.startswith("√"):
            rad_txt = part[1:]
            # Kök sembolünü çiz
            sb = draw.textbbox((0, 0), "√", font=font)
            sw = draw.textlength("√", font=font)
            draw.text((cx, y), "√", fill=color, font=font)
            cx_r = cx + sw
            rb = draw.textbbox((0, 0), rad_txt, font=font)
            rw = draw.textlength(rad_txt, font=font)
            draw.text((cx_r, y), rad_txt, fill=color, font=font)
            # Kök sembolünün gerçek tepesinden (sb[1]) sayının sonuna kadar kesintisiz üst çizgi
            line_y = y + sb[1] + max(1, int(round(font.size * 0.04)))
            line_w = max(2, int(round(font.size * 0.08)))
            draw.line([(cx_r - 1, line_y), (cx_r + rw + 2, line_y)], fill=color, width=line_w)
            cx = cx_r + rw
        else:
            draw.text((cx, y), part, fill=color, font=font)
            cx += draw.textlength(part, font=font)


def process_one(raw_name: str, out_name: str, lbl_name: str | None = None) -> None:
    raw_path = ASSETS_DIR / raw_name
    if not raw_path.exists():
        print(f"[SKIP] {raw_name} yok")
        return
    img = composite_on_white(raw_path)

    if lbl_name and (ASSETS_DIR / lbl_name).exists():
        meta = json.loads((ASSETS_DIR / lbl_name).read_text(encoding="utf-8"))
        draw = ImageDraw.Draw(img)
        for item in meta.get("items", []):
            x, y = item["px"]
            text = str(item["text"])
            color = item.get("color", "#0F172A")
            shape = item.get("shape", "pill")  # circle | pill | plain
            fsize = int(item.get("font_size", 32))
            font = find_bold_font(fsize)
            bb = draw.textbbox((0, 0), text, font=font)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            if shape == "circle":
                r = int(item.get("radius", max(tw, th) * 0.72 + 8))
                draw.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255), outline=color, width=4)
                draw_text_with_radicals(draw, (x - tw / 2 - bb[0], y - th / 2 - bb[1]), text, font, color)
            elif shape == "plain":
                draw_text_with_radicals(draw, (x - tw / 2 - bb[0], y - th / 2 - bb[1]), text, font, color)
            else:
                px_pad = int(item.get("pad_x", 14))
                py_pad = int(item.get("pad_y", 7))
                x0, y0 = x - tw / 2 - px_pad, y - th / 2 - py_pad
                x1, y1 = x + tw / 2 + px_pad, y + th / 2 + py_pad
                draw.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=(255, 255, 255), outline=color, width=3)
                draw_text_with_radicals(draw, (x - tw / 2 - bb[0], y - th / 2 - bb[1]), text, font, color)

    cropped = trim_white(img, pad=18)
    out_path = ASSETS_DIR / out_name
    cropped.save(out_path, optimize=True)
    print(f"[PNG] {out_name}: {cropped.width}x{cropped.height} px ({out_path.stat().st_size} bayt)")


def main() -> None:
    jobs = [
        ("g5_s1_cokgenler_3d_raw.png", "g5_s1_cokgenler_3d.png", None),
        ("g5_s2_cemberler_3d_raw.png", "g5_s2_cemberler_3d.png", "g5_s2_labels.json"),
        ("g5_s3_baraj_3d_raw.png", "g5_s3_baraj_3d.png", None),
        ("g5_s6_pogaca_tepsi_3d_raw.png", "g5_s6_pogaca_tepsi_3d.png", None),
        ("g6_s1_onluk_blok_3d_raw.png", "g6_s1_onluk_blok_3d.png", None),
        ("g6_s3_borek_tepsi_3d_raw.png", "g6_s3_borek_tepsi_3d.png", None),
        ("g6_s4_kamp_3d_raw.png", "g6_s4_kamp_3d.png", None),
        ("g6_s6_tren_ray_3d_raw.png", "g6_s6_tren_ray_3d.png", None),
        ("g7_s1_teleferik_3d_raw.png", "g7_s1_teleferik_3d.png", "g7_s1_labels.json"),
        ("g7_s3_birim_kup_3d_raw.png", "g7_s3_birim_kup_3d.png", None),
        ("g7_s4_mumlar_3d_raw.png", "g7_s4_mumlar_3d.png", "g7_s4_labels.json"),
        ("g7_s5_yagmur_depo_3d_raw.png", "g7_s5_yagmur_depo_3d.png", "g7_s5_labels.json"),
        ("g7_s6_teraryum_3d_raw.png", "g7_s6_teraryum_3d.png", "g7_s6_labels.json"),
        ("g7_s7_kaide_3d_raw.png", "g7_s7_kaide_3d.png", "g7_s7_labels.json"),
        ("g8_s1_tabela_3d_raw.png", "g8_s1_tabela_3d.png", "g8_s1_labels.json"),
        ("g8_s2_citalar_3d_raw.png", "g8_s2_citalar_3d.png", "g8_s2_labels.json"),
        ("g8_s3_masa_ortu_3d_raw.png", "g8_s3_masa_ortu_3d.png", None),
        ("g8_s6_sera_saksilar_3d_raw.png", "g8_s6_sera_saksilar_3d.png", None),
        ("g8_s7_ahsap_kupler_3d_raw.png", "g8_s7_ahsap_kupler_3d.png", "g8_s7_labels.json"),
        ("g8_s8_kureler_3d_raw.png", "g8_s8_kureler_3d.png", None),
        ("g8_s9_dolaplar_3d_raw.png", "g8_s9_dolaplar_3d.png", "g8_s9_labels.json"),
        ("g8_s11_cebir_karo_3d_raw.png", "g8_s11_cebir_karo_3d.png", "g8_s11_labels.json"),
    ]
    for raw_n, out_n, lbl_n in jobs:
        process_one(raw_n, out_n, lbl_n)


if __name__ == "__main__":
    main()
