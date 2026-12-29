#!/usr/bin/env python3
"""M.8.4.1.1 / M.8.4.1.2 vb. için temiz, yüksek kontrastlı, Türkçe uyumlu SVG grafik üretici."""

from __future__ import annotations

import html
import math
from pathlib import Path

ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def esc(s: str) -> str:
    return html.escape(str(s), quote=True)


def render_bar_group_svg(spec: dict, out_path: Path) -> None:
    """1, 2 veya 3 veri gruplu net sütun grafiği (SVG)."""
    title = spec.get("baslik", "")
    y_label = spec.get("y_etiket", "")
    categories = spec["kategoriler"]
    series = spec["seriler"]  # [{"ad": "...", "renk": "#...", "degerler": [...]}]
    y_max = spec.get("y_max")
    y_step = spec.get("y_step")

    all_vals = [v for s in series for v in s["degerler"]]
    if y_max is None:
        mx = max(all_vals)
        if mx <= 20:
            y_step = y_step or 5
        elif mx <= 60:
            y_step = y_step or 10
        elif mx <= 120:
            y_step = y_step or 20
        elif mx <= 250:
            y_step = y_step or 50
        else:
            y_step = y_step or 100
        y_max = math.ceil(mx / y_step) * y_step
    elif y_step is None:
        y_step = max(1, y_max // 5)

    w, h = 680, 340
    pl, pr, pt, pb = 68, 28, 62, 62
    cw, ch = w - pl - pr, h - pt - pb

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Baloo 2, Outfit, Arial, sans-serif">',
        f'<rect x="0" y="0" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>',
        f'<text x="{w/2:.1f}" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#0F172A">{esc(title)}</text>',
    ]

    # Lejant
    if len(series) > 1:
        lx = w / 2 - (len(series) * 115) / 2
        for s in series:
            lines.append(f'<rect x="{lx:.1f}" y="38" width="14" height="12" rx="3" fill="{esc(s["renk"])}"/>')
            lines.append(f'<text x="{lx+20:.1f}" y="49" font-size="12" font-weight="600" fill="#334155">{esc(s["ad"])}</text>')
            lx += 120

    # Izgara ve Y ekseni
    v = 0
    while v <= y_max:
        yy = pt + ch - (v / y_max) * ch
        stroke = "#94A3B8" if v == 0 else "#E2E8F0"
        sw = "1.6" if v == 0 else "1"
        lines.append(f'<line x1="{pl}" y1="{yy:.1f}" x2="{pl+cw}" y2="{yy:.1f}" stroke="{stroke}" stroke-width="{sw}"/>')
        lines.append(f'<text x="{pl-10}" y="{yy+4:.1f}" text-anchor="end" font-size="12.5" font-weight="600" fill="#1E293B">{v}</text>')
        v += y_step

    # Y ekseni başlığı
    if y_label:
        lines.append(f'<text x="18" y="{pt+ch/2:.1f}" transform="rotate(-90 18 {pt+ch/2:.1f})" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">{esc(y_label)}</text>')

    # X ekseni çizgisi ve dikey çizgi
    lines.append(f'<line x1="{pl}" y1="{pt}" x2="{pl}" y2="{pt+ch}" stroke="#64748B" stroke-width="1.6"/>')

    n_cat = len(categories)
    n_ser = len(series)
    slot_w = cw / n_cat
    group_w = slot_w * 0.72
    bar_gap = 4 if n_ser > 1 else 0
    bar_w = (group_w - bar_gap * (n_ser - 1)) / n_ser

    for i, cat in enumerate(categories):
        cx = pl + i * slot_w + (slot_w - group_w) / 2
        for j, s in enumerate(series):
            val = s["degerler"][i]
            bh = (val / y_max) * ch
            bx = cx + j * (bar_w + bar_gap)
            by = pt + ch - bh
            lines.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bar_w:.1f}" height="{bh:.1f}" rx="3" fill="{esc(s["renk"])}"/>')
            if spec.get("deger_goster", True):
                lines.append(f'<text x="{bx+bar_w/2:.1f}" y="{by-5:.1f}" text-anchor="middle" font-size="11" font-weight="700" fill="#0F172A">{val}</text>')
        lines.append(f'<text x="{pl+(i+0.5)*slot_w:.1f}" y="{pt+ch+22}" text-anchor="middle" font-size="12" font-weight="600" fill="#1E293B">{esc(cat)}</text>')

    x_label = spec.get("x_etiket", "")
    if x_label:
        lines.append(f'<text x="{pl+cw/2:.1f}" y="{h-14}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">{esc(x_label)}</text>')

    lines.append("</svg>")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def render_line_chart_svg(spec: dict, out_path: Path) -> None:
    """1, 2 veya 3 veri gruplu net çizgi grafiği (SVG)."""
    title = spec.get("baslik", "")
    y_label = spec.get("y_etiket", "")
    x_label = spec.get("x_etiket", "")
    categories = spec["kategoriler"]
    series = spec["seriler"]
    y_min = spec.get("y_min", 0)
    y_max = spec["y_max"]
    y_step = spec["y_step"]

    w, h = 680, 340
    pl, pr, pt, pb = 68, 32, 62, 62
    cw, ch = w - pl - pr, h - pt - pb

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Baloo 2, Outfit, Arial, sans-serif">',
        f'<rect x="0" y="0" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>',
        f'<text x="{w/2:.1f}" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#0F172A">{esc(title)}</text>',
    ]

    dash_styles = ["", "7,4", "2,4"]
    if len(series) > 1:
        lx = w / 2 - (len(series) * 130) / 2
        for s_idx, s in enumerate(series):
            d_attr = f' stroke-dasharray="{dash_styles[s_idx % 3]}"' if dash_styles[s_idx % 3] else ""
            lines.append(f'<line x1="{lx:.1f}" y1="45" x2="{lx+24:.1f}" y2="45" stroke="{esc(s["renk"])}" stroke-width="3.2"{d_attr}/>')
            lines.append(f'<circle cx="{lx+12:.1f}" cy="45" r="4" fill="#FFFFFF" stroke="{esc(s["renk"])}" stroke-width="2.4"/>')
            lines.append(f'<text x="{lx+30:.1f}" y="49" font-size="12" font-weight="600" fill="#334155">{esc(s["ad"])}</text>')
            lx += 135

    v = y_min
    while v <= y_max:
        yy = pt + ch - ((v - y_min) / (y_max - y_min)) * ch
        stroke = "#64748B" if v == y_min else "#E2E8F0"
        sw = "1.6" if v == y_min else "1"
        lines.append(f'<line x1="{pl}" y1="{yy:.1f}" x2="{pl+cw}" y2="{yy:.1f}" stroke="{stroke}" stroke-width="{sw}"/>')
        lines.append(f'<text x="{pl-10}" y="{yy+4:.1f}" text-anchor="end" font-size="12.5" font-weight="600" fill="#1E293B">{v}</text>')
        v += y_step

    n = len(categories)
    xs = [pl + (i / max(1, n - 1)) * cw for i in range(n)] if n > 1 else [pl + cw / 2]
    for x in xs:
        lines.append(f'<line x1="{x:.1f}" y1="{pt}" x2="{x:.1f}" y2="{pt+ch}" stroke="#F1F5F9" stroke-width="1"/>')
    lines.append(f'<line x1="{pl}" y1="{pt}" x2="{pl}" y2="{pt+ch}" stroke="#64748B" stroke-width="1.6"/>')

    dash_styles = ["", "7,4", "2,4"]
    for s_idx, s in enumerate(series):
        pts = []
        for i, val in enumerate(s["degerler"]):
            yy = pt + ch - ((val - y_min) / (y_max - y_min)) * ch
            pts.append((xs[i], yy, val))
        d = " ".join(f"{'M' if i==0 else 'L'} {x:.1f} {y:.1f}" for i, (x, y, _) in enumerate(pts))
        dash = f' stroke-dasharray="{dash_styles[s_idx % 3]}"' if dash_styles[s_idx % 3] else ""
        lines.append(f'<path d="{d}" fill="none" stroke="{esc(s["renk"])}" stroke-width="3"{dash}/>')
        for x, y, val in pts:
            lines.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.8" fill="#FFFFFF" stroke="{esc(s["renk"])}" stroke-width="2.6"/>')

    for i, cat in enumerate(categories):
        lines.append(f'<text x="{xs[i]:.1f}" y="{pt+ch+22}" text-anchor="middle" font-size="12" font-weight="600" fill="#1E293B">{esc(cat)}</text>')

    if y_label:
        lines.append(f'<text x="18" y="{pt+ch/2:.1f}" transform="rotate(-90 18 {pt+ch/2:.1f})" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">{esc(y_label)}</text>')
    if x_label:
        lines.append(f'<text x="{pl+cw/2:.1f}" y="{h-14}" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">{esc(x_label)}</text>')

    lines.append("</svg>")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def render_pie_chart_svg(spec: dict, out_path: Path) -> None:
    """Merkez açılı / etiketli net daire grafiği (SVG)."""
    title = spec.get("baslik", "")
    slices = spec["dilimler"]  # [{"ad": "...", "aci": 120, "renk": "#...", "etiket": "120°"}]
    total = sum(sl["aci"] for sl in slices)
    assert abs(total - 360) < 1e-6, f"Daire grafiği açıları toplamı 360 değil: {total}"

    w, h = 580, 320
    cx, cy, r = 190, 175, 112
    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Baloo 2, Outfit, Arial, sans-serif">',
        f'<rect x="0" y="0" width="{w}" height="{h}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>',
        f'<text x="{w/2:.1f}" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#0F172A">{esc(title)}</text>',
    ]

    ang = -90.0
    for sl in slices:
        deg = sl["aci"]
        a0 = math.radians(ang)
        a1 = math.radians(ang + deg)
        x0 = cx + r * math.cos(a0)
        y0 = cy + r * math.sin(a0)
        x1 = cx + r * math.cos(a1)
        y1 = cy + r * math.sin(a1)
        large = 1 if deg > 180 else 0
        lines.append(
            f'<path d="M {cx} {cy} L {x0:.2f} {y0:.2f} A {r} {r} 0 {large} 1 {x1:.2f} {y1:.2f} Z" '
            f'fill="{esc(sl["renk"])}" stroke="#FFFFFF" stroke-width="2.5"/>'
        )
        mid = math.radians(ang + deg / 2.0)
        tx = cx + r * 0.62 * math.cos(mid)
        ty = cy + r * 0.62 * math.sin(mid)
        etiket = sl.get("etiket", f"{deg}°")
        if etiket:
            lines.append(f'<text x="{tx:.1f}" y="{ty+5:.1f}" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">{esc(etiket)}</text>')
        ang += deg

    # Sağda lejant
    ly = 105
    for sl in slices:
        lines.append(f'<rect x="348" y="{ly-12}" width="18" height="16" rx="4" fill="{esc(sl["renk"])}"/>')
        lines.append(f'<text x="376" y="{ly+1}" font-size="14" font-weight="600" fill="#0F172A">{esc(sl["ad"])}</text>')
        ly += 34

    lines.append("</svg>")
    out_path.write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    print("svg_grafik.py modül olarak hazır.")
