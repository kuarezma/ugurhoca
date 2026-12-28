#!/usr/bin/env python3
"""Tek veri kaynağından (JSON) parametrik, baskı dostu ve ipucu sızdırmayan SVG üretici."""

from __future__ import annotations

import json
import math
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def render_kesisen_iki_cember(spec: dict) -> str:
    """Kesişen iki çember ve ABC üçgeni (temsilî çizim, uzunluk etiketsiz)."""
    # Temsilî oranlar: cetvelle ölçülerek cevabın doğrudan okunmaması için bilinçli olarak
    # gerçek orandan hafifçe farklı tutulur (A merkezli küçük, B merkezli biraz büyük, d orta).
    r1 = 44.0
    r2 = 58.0
    d = 66.0

    # C kesişim noktası hesabı (üstteki kesişim)
    x_c = (d * d + r1 * r1 - r2 * r2) / (2.0 * d)
    y_c_sq = max(r1 * r1 - x_c * x_c, 0.0)
    y_c = -math.sqrt(y_c_sq)  # SVG'de yukarı negatif y

    ax, ay = 0.0, 0.0
    bx, by = d, 0.0
    cx, cy = x_c, y_c

    min_x = min(ax - r1, bx - r2) - 18
    max_x = max(ax + r1, bx + r2) + 18
    min_y = min(ay - r1, by - r2, cy - 16) - 14
    max_y = max(ay + r1, by + r2) + 16
    vw = max_x - min_x
    vh = max_y - min_y

    m1 = escape(str(spec["merkez1"]))
    m2 = escape(str(spec["merkez2"]))
    kn = escape(str(spec["kesisim_noktasi"]))

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{min_x:.1f} {min_y:.1f} {vw:.1f} {vh:.1f}" width="{vw*1.25:.0f}" height="{vh*1.25:.0f}" font-family="Quicksand, sans-serif">
  <defs>
    <style>
      .lbl {{ font-family: "Baloo 2", "Quicksand", sans-serif; font-weight: 800; font-size: 13px; fill: #0F172A; }}
      .lbl-sub {{ font-family: "Quicksand", sans-serif; font-weight: 700; font-size: 8.5px; fill: #64748B; }}
    </style>
  </defs>
  <!-- Çemberler -->
  <circle cx="{ax:.1f}" cy="{ay:.1f}" r="{r1:.1f}" fill="#CCFBF1" fill-opacity="0.28" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5,3"/>
  <circle cx="{bx:.1f}" cy="{by:.1f}" r="{r2:.1f}" fill="#E0E7FF" fill-opacity="0.25" stroke="#3730A3" stroke-width="1.6" stroke-dasharray="5,3"/>
  <!-- Üçgen ABC -->
  <polygon points="{ax:.1f},{ay:.1f} {bx:.1f},{by:.1f} {cx:.1f},{cy:.1f}" fill="#FFFFFF" fill-opacity="0.55" stroke="#0F172A" stroke-width="1.9" stroke-linejoin="round"/>
  <!-- Merkez ve kesişim noktaları -->
  <circle cx="{ax:.1f}" cy="{ay:.1f}" r="3.4" fill="#0F766E" stroke="#FFFFFF" stroke-width="1.1"/>
  <circle cx="{bx:.1f}" cy="{by:.1f}" r="3.4" fill="#3730A3" stroke="#FFFFFF" stroke-width="1.1"/>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.4" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.1"/>
  <!-- Nokta etiketleri (uzunluk yok!) -->
  <text x="{ax - 12:.1f}" y="{ay + 15:.1f}" text-anchor="middle" class="lbl">{m1}</text>
  <text x="{bx + 12:.1f}" y="{by + 15:.1f}" text-anchor="middle" class="lbl">{m2}</text>
  <text x="{cx:.1f}" y="{cy - 9:.1f}" text-anchor="middle" class="lbl">{kn}</text>
  <!-- Alt kesişim noktası işareti (etiketsiz) -->
  <circle cx="{cx:.1f}" cy="{-cy:.1f}" r="2.2" fill="#64748B"/>
</svg>
'''


def render_kareli_zemin(spec: dict) -> str:
    """Birim kareli zemin; K ve L bölgeleri siyah-beyaz baskıda da ayrışır."""
    rows = int(spec["satir"])
    cols = int(spec["sutun"])
    cell = 22
    pad = 8
    w = cols * cell + 2 * pad
    h = rows * cell + 2 * pad

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Quicksand, sans-serif">',
        "  <defs>",
        '    <pattern id="pat_cizgi" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">',
        '      <rect width="7" height="7" fill="#CCFBF1"/>',
        '      <line x1="0" y1="0" x2="0" y2="7" stroke="#0F766E" stroke-width="1.2" stroke-opacity="0.45"/>',
        "    </pattern>",
        '    <pattern id="pat_nokta" width="7" height="7" patternUnits="userSpaceOnUse">',
        '      <rect width="7" height="7" fill="#E0E7FF"/>',
        '      <circle cx="3.5" cy="3.5" r="1.25" fill="#3730A3" fill-opacity="0.5"/>',
        "    </pattern>",
        "  </defs>",
        f'  <rect x="{pad}" y="{pad}" width="{cols*cell}" height="{rows*cell}" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>',
    ]

    # Boyalı bölgeler (desenli + renkli)
    for b in spec["bolgeler"]:
        x = pad + b["c0"] * cell
        y = pad + b["r0"] * cell
        bw = b["sutun"] * cell
        bh = b["satir"] * cell
        fill = f'url(#pat_{b["desen"]})'
        parts.append(
            f'  <rect x="{x}" y="{y}" width="{bw}" height="{bh}" fill="{fill}" stroke="{b["kenar"]}" stroke-width="1.6"/>'
        )

    # Birim kare ızgara çizgileri (bölgelerin üstünde de net görünmesi için)
    for r in range(1, rows):
        y = pad + r * cell
        parts.append(
            f'  <line x1="{pad}" y1="{y}" x2="{pad + cols*cell}" y2="{y}" stroke="#64748B" stroke-width="0.7" stroke-opacity="0.75"/>'
        )
    for c in range(1, cols):
        x = pad + c * cell
        parts.append(
            f'  <line x1="{x}" y1="{pad}" x2="{x}" y2="{pad + rows*cell}" stroke="#64748B" stroke-width="0.7" stroke-opacity="0.75"/>'
        )

    # Bölge dış çerçeveleri tekrar vurgulu + merkez etiket rozeti
    for b in spec["bolgeler"]:
        x = pad + b["c0"] * cell
        y = pad + b["r0"] * cell
        bw = b["sutun"] * cell
        bh = b["satir"] * cell
        cx = x + bw / 2
        cy = y + bh / 2
        lbl = escape(str(b["etiket"]))
        parts.append(
            f'  <rect x="{x}" y="{y}" width="{bw}" height="{bh}" fill="none" stroke="{b["kenar"]}" stroke-width="1.8"/>'
        )
        parts.append(
            f'  <rect x="{cx-10:.1f}" y="{cy-10:.1f}" width="20" height="20" rx="4" fill="#FFFFFF" stroke="{b["kenar"]}" stroke-width="1.4"/>'
        )
        parts.append(
            f'  <text x="{cx:.1f}" y="{cy+4.8:.1f}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="13" fill="{b["kenar"]}">{lbl}</text>'
        )

    parts.append("</svg>\n")
    return "\n".join(parts)


def render_sutun_grafigi(spec: dict) -> str:
    """Sütun üstünde sayı etiketi olmayan, 5 birim kılavuz çizgili net sütun grafiği."""
    w, h = 500, 232
    left, right, top, bottom = 56, 22, 34, 48
    pw = w - left - right
    ph = h - top - bottom

    y_min = int(spec["y_min"])
    y_max = int(spec["y_maks"])
    y_lbl_step = int(spec["y_etiket_adim"])
    y_grid_step = int(spec["y_kilavuz_adim"])

    cats = spec["kategoriler"]
    vals = spec["degerler"]
    n = len(cats)
    assert len(vals) == n

    def sy(v: float) -> float:
        return top + ph - ((v - y_min) / (y_max - y_min)) * ph

    title = escape(str(spec["baslik"]))
    x_lbl = escape(str(spec["x_etiket"]))
    y_lbl = escape(str(spec["y_etiket"]))

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Quicksand, sans-serif">',
        f'  <rect x="0" y="0" width="{w}" height="{h}" fill="#FFFFFF"/>',
        f'  <text x="{left + pw/2:.1f}" y="19" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="13.5" fill="#1E293B">{title}</text>',
    ]

    # Yatay kılavuz çizgileri (5'er birim ince kesikli, 10'ar birim daha belirgin)
    for v in range(y_min, y_max + 1, y_grid_step):
        y = sy(v)
        if v == y_min:
            continue
        if v % y_lbl_step == 0:
            parts.append(
                f'  <line x1="{left}" y1="{y:.1f}" x2="{left + pw}" y2="{y:.1f}" stroke="#CBD5E1" stroke-width="1.0"/>'
            )
            parts.append(
                f'  <line x1="{left - 4}" y1="{y:.1f}" x2="{left}" y2="{y:.1f}" stroke="#334155" stroke-width="1.2"/>'
            )
            parts.append(
                f'  <text x="{left - 8}" y="{y + 3.6:.1f}" text-anchor="end" font-weight="700" font-size="10.2" fill="#334155">{v}</text>'
            )
        else:
            parts.append(
                f'  <line x1="{left}" y1="{y:.1f}" x2="{left + pw}" y2="{y:.1f}" stroke="#64748B" stroke-width="0.95" stroke-opacity="0.68" stroke-dasharray="3.5,3"/>'
            )
            parts.append(
                f'  <line x1="{left - 3}" y1="{y:.1f}" x2="{left}" y2="{y:.1f}" stroke="#475569" stroke-width="1.0"/>'
            )

    # 0 etiketi
    parts.append(
        f'  <text x="{left - 8}" y="{sy(0) + 3.6:.1f}" text-anchor="end" font-weight="700" font-size="10.2" fill="#334155">0</text>'
    )

    # Sütunlar (değer etiketi YOK; siyah-beyaz baskıda da net ayırt edilen farklı tonlar/desenler)
    fills = ["#4338CA", "#3730A3", "#6366F1", "#4F46E5", "#818CF8"]
    slot = pw / n
    bar_w = slot * 0.56
    for i, (cat, val) in enumerate(zip(cats, vals)):
        cx = left + slot * (i + 0.5)
        bx = cx - bar_w / 2
        by = sy(val)
        bh = sy(0) - by
        color = fills[i % len(fills)]
        parts.append(
            f'  <path d="M {bx:.1f} {sy(0):.1f} L {bx:.1f} {by + 3:.1f} Q {bx:.1f} {by:.1f} {bx + 3:.1f} {by:.1f} L {bx + bar_w - 3:.1f} {by:.1f} Q {bx + bar_w:.1f} {by:.1f} {bx + bar_w:.1f} {by + 3:.1f} L {bx + bar_w:.1f} {sy(0):.1f} Z" fill="{color}" stroke="#1E1B4B" stroke-width="1.0"/>'
        )
        parts.append(
            f'  <text x="{cx:.1f}" y="{sy(0) + 16:.1f}" text-anchor="middle" font-weight="700" font-size="10.2" fill="#1E293B">{escape(str(cat))}</text>'
        )

    # Eksenler ve ok uçları
    parts.append(
        f'  <line x1="{left}" y1="{sy(0):.1f}" x2="{left + pw + 8}" y2="{sy(0):.1f}" stroke="#0F172A" stroke-width="1.5"/>'
    )
    parts.append(
        f'  <polygon points="{left + pw + 11},{sy(0):.1f} {left + pw + 5},{sy(0)-3.2:.1f} {left + pw + 5},{sy(0)+3.2:.1f}" fill="#0F172A"/>'
    )
    parts.append(
        f'  <line x1="{left}" y1="{sy(0):.1f}" x2="{left}" y2="{top - 8}" stroke="#0F172A" stroke-width="1.5"/>'
    )
    parts.append(
        f'  <polygon points="{left},{top - 11} {left - 3.2},{top - 5} {left + 3.2},{top - 5}" fill="#0F172A"/>'
    )

    # Eksen başlıkları
    parts.append(
        f'  <text x="{left + pw/2:.1f}" y="{h - 10}" text-anchor="middle" font-weight="700" font-size="10.8" fill="#334155">{x_lbl}</text>'
    )
    parts.append(
        f'  <text x="16" y="{top + ph/2:.1f}" text-anchor="middle" font-weight="700" font-size="10.8" fill="#334155" transform="rotate(-90 16 {top + ph/2:.1f})">{y_lbl}</text>'
    )

    parts.append("</svg>\n")
    return "\n".join(parts)


RENDERERS = {
    "kesisen_iki_cember_ucgen": render_kesisen_iki_cember,
    "kareli_zemin": render_kareli_zemin,
    "sutun_grafigi": render_sutun_grafigi,
}


def generate_all() -> list[Path]:
    generated: list[Path] = []
    for json_path in sorted(DATA_DIR.glob("g*_sinav.json")):
        data = json.loads(json_path.read_text(encoding="utf-8"))
        for soru in data["sorular"]:
            spec = soru.get("svg_spec")
            if not spec:
                continue
            if not str(spec["dosya"]).endswith(".svg"):
                print(f"[SKIP] Harici 3B PNG kullanılıyor: {spec['dosya']}")
                continue
            tur = spec["tur"]
            out_path = ASSETS_DIR / spec["dosya"]
            svg = RENDERERS[tur](spec)
            out_path.write_text(svg, encoding="utf-8")
            generated.append(out_path)
            print(f"[SVG] {out_path.name} ({len(svg)} bayt)")
    return generated


if __name__ == "__main__":
    generate_all()
