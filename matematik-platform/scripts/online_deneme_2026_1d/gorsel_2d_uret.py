#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""5-8. sınıf 1. Dönem Genel Online Deneme 1 — 21 adet kesin veri-kilitli 2B SVG → PNG üretici.

Çalıştırma:
  python3 gorsel_2d_uret.py
"""

from __future__ import annotations

import json
import math
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / "data" / "denemeler.json").read_text(encoding="utf-8"))
ASSETS = ROOT / "assets"
SVG_DIR = ROOT / "assets" / "svg"
ASSETS.mkdir(parents=True, exist_ok=True)
SVG_DIR.mkdir(parents=True, exist_ok=True)


def save_svg_png(qid: str, svg: str, w_px: int, h_px: int) -> None:
    svg_path = SVG_DIR / f"{qid}.svg"
    svg_path.write_text(svg.strip() + "\n", encoding="utf-8")
    # Typst ile vektör SVG'yi doğrudan keskin PNG'ye dönüştür
    typ_path = SVG_DIR / f"{qid}.typ"
    w_pt = round(w_px * 0.5, 2)
    h_pt = round(h_px * 0.5, 2)
    typ_code = (
        f'#set page(width: {w_pt}pt, height: {h_pt}pt, margin: 0pt, fill: white)\n'
        f'#image("{qid}.svg", width: 100%, height: 100%)\n'
    )
    typ_path.write_text(typ_code, encoding="utf-8")
    out_png = ASSETS / f"{qid}.png"
    res = subprocess.run(
        ["typst", "compile", "--format", "png", "--ppi", "288", str(typ_path), str(out_png)],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"Typst hatası ({qid}): {res.stderr}")
    print(f"[2D PNG] {out_png.name} ({out_png.stat().st_size // 1024} KB)")


def svg_wrap(w: int, h: int, body: str, bg: str = "#FFFFFF") -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Arial, Helvetica, sans-serif">
  <rect x="0" y="0" width="{w}" height="{h}" fill="{bg}"/>
  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="16" fill="{bg}" stroke="#CBD5E1" stroke-width="2"/>
  {body}
</svg>"""


# ─────────────────────── 5. SINIF (5 ADET) ───────────────────────
def build_g5_q01():
    # Dikme çizimi başlangıç (d doğrusu, K noktası, KH = 5 cm, dik açı, gönye; m ve P YOK!)
    body = """
  <rect x="16" y="16" width="608" height="308" rx="12" fill="#FFFBEB"/>
  <!-- d doğrusu -->
  <line x1="60" y1="242" x2="580" y2="242" stroke="#1E3A8A" stroke-width="4"/>
  <polygon points="50,242 66,234 66,250" fill="#1E3A8A"/>
  <polygon points="590,242 574,234 574,250" fill="#1E3A8A"/>
  <text x="580" y="274" font-size="22" font-weight="700" font-style="italic" fill="#1E3A8A" text-anchor="end">d</text>
  <!-- KH dikmesi -->
  <line x1="300" y1="78" x2="300" y2="242" stroke="#EA580C" stroke-width="3.6" stroke-dasharray="9 6"/>
  <!-- Dik açı işareti -->
  <rect x="300" y="218" width="24" height="24" fill="none" stroke="#EA580C" stroke-width="2.8"/>
  <circle cx="312" cy="230" r="2.6" fill="#EA580C"/>
  <!-- Gönye (sağda hafif şeffaf) -->
  <polygon points="326,240 326,132 456,240" fill="#93C5FD" fill-opacity="0.32" stroke="#2563EB" stroke-width="2.2"/>
  <polygon points="346,222 346,168 410,222" fill="#FFFBEB" stroke="#60A5FA" stroke-width="1.5"/>
  <!-- K ve H noktaları -->
  <circle cx="300" cy="78" r="7" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/>
  <text x="300" y="58" font-size="22" font-weight="700" fill="#991B1B" text-anchor="middle">K</text>
  <circle cx="300" cy="242" r="6" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="2"/>
  <text x="300" y="276" font-size="22" font-weight="700" fill="#1E3A8A" text-anchor="middle">H</text>
  <!-- 5 cm etiketi -->
  <rect x="206" y="142" width="80" height="34" rx="8" fill="#FFFFFF" stroke="#FDBA74" stroke-width="2"/>
  <text x="246" y="166" font-size="20" font-weight="700" fill="#C2410C" text-anchor="middle">5 cm</text>
"""
    save_svg_png("g5_q01", svg_wrap(640, 340, body), 640, 340)


def build_g5_q03():
    # Kesişen tramvay hatları — Mavi açı temsili 56° (yeşil 124°, 112 ve 136'nın TAM ORTASI!)
    cx, cy, r = 320.0, 175.0, 155.0
    ang = math.radians(56.0)
    dx, dy = math.cos(ang), math.sin(ang)
    # 1. Hat yatay, 2. Hat 56° eğik (sağ yukarı -> sol aşağı)
    p1x, p1y = cx + dx * r, cy - dy * r
    p2x, p2y = cx - dx * r, cy + dy * r
    sr = 58.0
    ax1, ay1 = cx + sr, cy
    ax2, ay2 = cx + dx * sr, cy - dy * sr
    bx1, by1 = cx - sr, cy
    bx2, by2 = cx - dx * sr, cy + dy * sr
    body = f"""
  <rect x="16" y="16" width="608" height="318" rx="12" fill="#F1F5F9"/>
  <!-- Mavi ters açı bölgeleri (dar: 56°) -->
  <path d="M {cx},{cy} L {ax1:.1f},{ay1:.1f} A {sr},{sr} 0 0 0 {ax2:.1f},{ay2:.1f} Z" fill="#3B82F6" fill-opacity="0.58" stroke="#1D4ED8" stroke-width="2"/>
  <path d="M {cx},{cy} L {bx1:.1f},{by1:.1f} A {sr},{sr} 0 0 0 {bx2:.1f},{by2:.1f} Z" fill="#3B82F6" fill-opacity="0.58" stroke="#1D4ED8" stroke-width="2"/>
  <!-- Yeşil ters açı bölgeleri (geniş: 124°) -->
  <path d="M {cx},{cy} L {ax2:.1f},{ay2:.1f} A {sr},{sr} 0 0 0 {bx1:.1f},{by1:.1f} Z" fill="#22C55E" fill-opacity="0.48" stroke="#15803D" stroke-width="2"/>
  <path d="M {cx},{cy} L {bx2:.1f},{by2:.1f} A {sr},{sr} 0 0 0 {ax1:.1f},{ay1:.1f} Z" fill="#22C55E" fill-opacity="0.48" stroke="#15803D" stroke-width="2"/>
  <!-- Tramvay rayları -->
  <line x1="90" y1="{cy}" x2="550" y2="{cy}" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
  <line x1="90" y1="{cy}" x2="550" y2="{cy}" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="14 10"/>
  <line x1="{p2x:.1f}" y1="{p2y:.1f}" x2="{p1x:.1f}" y2="{p1y:.1f}" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
  <line x1="{p2x:.1f}" y1="{p2y:.1f}" x2="{p1x:.1f}" y2="{p1y:.1f}" stroke="#E2E8F0" stroke-width="2" stroke-dasharray="14 10"/>
  <circle cx="{cx}" cy="{cy}" r="6" fill="#0F172A"/>
  <!-- Etiketler -->
  <rect x="492" y="135" width="90" height="30" rx="7" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>
  <text x="537" y="156" font-size="16" font-weight="700" fill="#1E293B" text-anchor="middle">1. Hat</text>
  <rect x="408" y="34" width="90" height="30" rx="7" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>
  <text x="453" y="55" font-size="16" font-weight="700" fill="#1E293B" text-anchor="middle">2. Hat</text>
  <!-- Renk açıklaması -->
  <rect x="28" y="28" width="166" height="66" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <rect x="42" y="40" width="18" height="18" rx="4" fill="#3B82F6" fill-opacity="0.7" stroke="#1D4ED8" stroke-width="1.5"/>
  <text x="68" y="55" font-size="15" font-weight="700" fill="#1E293B">Mavi açılar</text>
  <rect x="42" y="66" width="18" height="18" rx="4" fill="#22C55E" fill-opacity="0.6" stroke="#15803D" stroke-width="1.5"/>
  <text x="68" y="81" font-size="15" font-weight="700" fill="#1E293B">Yeşil açılar</text>
  <text x="606" y="320" font-size="13.5" font-weight="600" fill="#64748B" text-anchor="end">Görsel ölçekli değildir.</text>
"""
    save_svg_png("g5_q03", svg_wrap(640, 350, body), 640, 350)


def build_g5_q05():
    # Kesişen iki çember: rA = 8 cm, rB = 5 cm, AB = 8 cm (B, A çemberi üzerinde!)
    sc = 15.0
    rA, rB = 8 * sc, 5 * sc
    ax, ay = 235.0, 200.0
    bx, by = ax + rA, ay
    # C noktası: (x-ax)^2 + (y-ay)^2 = rA^2, (x-bx)^2 + (y-ay)^2 = rB^2
    dx = (rA**2 - rB**2 + rA**2) / (2 * rA)
    dy = math.sqrt(rA**2 - dx**2)
    cx, cy = ax + dx, ay - dy
    body = f"""
  <circle cx="{ax}" cy="{ay}" r="{rA}" fill="#DBEAFE" fill-opacity="0.28" stroke="#2563EB" stroke-width="3.2"/>
  <circle cx="{bx}" cy="{by}" r="{rB}" fill="#FFEDD5" fill-opacity="0.34" stroke="#EA580C" stroke-width="3.2"/>
  <!-- Kesikli ABC üçgeni (uzunluk/eşlik işareti YOK) -->
  <polygon points="{ax:.1f},{ay:.1f} {bx:.1f},{by:.1f} {cx:.1f},{cy:.1f}" fill="none" stroke="#475569" stroke-width="2.4" stroke-dasharray="7 6"/>
  <!-- Noktalar -->
  <circle cx="{ax}" cy="{ay}" r="6.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2"/>
  <text x="{ax-16}" y="{ay+6}" font-size="22" font-weight="700" fill="#1E3A8A" text-anchor="end">A</text>
  <circle cx="{bx}" cy="{by}" r="6.5" fill="#EA580C" stroke="#FFFFFF" stroke-width="2"/>
  <text x="{bx+14}" y="{by+6}" font-size="22" font-weight="700" fill="#9A3412">B</text>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="7" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/>
  <text x="{cx:.1f}" y="{cy-14:.1f}" font-size="22" font-weight="700" fill="#991B1B" text-anchor="middle">C</text>
  <!-- Sade legend -->
  <rect x="418" y="28" width="206" height="68" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="432" y1="50" x2="458" y2="50" stroke="#2563EB" stroke-width="3.5"/>
  <text x="468" y="56" font-size="14.5" font-weight="700" fill="#1E3A8A">A merkezli çember</text>
  <line x1="432" y1="78" x2="458" y2="78" stroke="#EA580C" stroke-width="3.5"/>
  <text x="468" y="84" font-size="14.5" font-weight="700" fill="#9A3412">B merkezli çember</text>
"""
    save_svg_png("g5_q05", svg_wrap(640, 380, body), 640, 380)


def build_g5_q06():
    # Uzay sondası ve boş bölük çerçeveleri (rakam/sıfır/basamak ipucu YOK)
    stars = [(50,45),(95,110),(155,35),(215,90),(280,50),(340,120),(410,40),(470,95),(540,42),(590,118),(120,165),(310,150),(505,155),(65,140),(375,70)]
    star_svg = "".join(f'<circle cx="{x}" cy="{y}" r="{1.6 if i%3 else 2.6}" fill="#E2E8F0" opacity="0.85"/>' for i,(x,y) in enumerate(stars))
    body = f"""
  <rect x="16" y="16" width="608" height="190" rx="12" fill="#0F172A"/>
  {star_svg}
  <!-- Dünya -->
  <circle cx="118" cy="112" r="46" fill="#2563EB" stroke="#60A5FA" stroke-width="2.5"/>
  <path d="M 94,86 C 110,82 122,96 116,112 C 110,126 126,132 114,146 C 98,142 84,126 88,108 Z" fill="#22C55E" opacity="0.85"/>
  <path d="M 134,76 C 148,88 156,104 150,122 C 138,118 134,102 128,90 Z" fill="#16A34A" opacity="0.8"/>
  <text x="118" y="182" font-size="16" font-weight="700" fill="#E2E8F0" text-anchor="middle">Dünya</text>
  <!-- Kesikli mesafe çizgisi -->
  <line x1="176" y1="112" x2="452" y2="112" stroke="#FDE047" stroke-width="3" stroke-dasharray="10 8"/>
  <polygon points="462,112 446,104 446,120" fill="#FDE047"/>
  <!-- Uzay sondası -->
  <g transform="translate(515, 112)">
    <rect x="-54" y="-11" width="32" height="22" rx="2" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
    <rect x="22" y="-11" width="32" height="22" rx="2" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
    <rect x="-18" y="-16" width="36" height="32" rx="6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
    <line x1="0" y1="-16" x2="0" y2="-32" stroke="#F8FAFC" stroke-width="2.5"/>
    <circle cx="0" cy="-35" r="4.5" fill="#F97316"/>
    <path d="M -22,22 Q 0,4 22,22" fill="none" stroke="#CBD5E1" stroke-width="2.5"/>
  </g>
  <text x="515" y="182" font-size="16" font-weight="700" fill="#E2E8F0" text-anchor="middle">Uzay Sondası</text>
  <!-- Üç boş bölük çerçevesi -->
  <rect x="44" y="224" width="166" height="66" rx="12" fill="#F5F3FF" stroke="#7C3AED" stroke-width="3"/>
  <text x="127" y="314" font-size="16" font-weight="700" fill="#5B21B6" text-anchor="middle">Milyonlar bölüğü</text>
  <rect x="237" y="224" width="166" height="66" rx="12" fill="#ECFEFF" stroke="#0891B2" stroke-width="3"/>
  <text x="320" y="314" font-size="16" font-weight="700" fill="#155E75" text-anchor="middle">Binler bölüğü</text>
  <rect x="430" y="224" width="166" height="66" rx="12" fill="#FEFCE8" stroke="#CA8A04" stroke-width="3"/>
  <text x="513" y="314" font-size="16" font-weight="700" fill="#854D0E" text-anchor="middle">Birler bölüğü</text>
"""
    save_svg_png("g5_q06", svg_wrap(640, 340, body), 640, 340)


def build_g5_q10():
    # Birim kareli parkur: 13x8 grid, 9x5 dikdörtgen turuncu, başlangıç bayrağı, 1 birim = 15 m
    cols, rows = 13, 8
    cs = 42
    ox, oy = 47, 26
    rx, ry, rw, rh = ox + 2 * cs, oy + 1 * cs, 9 * cs, 5 * cs
    grid_lines = []
    for i in range(cols + 1):
        x = ox + i * cs
        grid_lines.append(f'<line x1="{x}" y1="{oy}" x2="{x}" y2="{oy+rows*cs}" stroke="#FFFFFF" stroke-width="1.8"/>')
    for j in range(rows + 1):
        y = oy + j * cs
        grid_lines.append(f'<line x1="{ox}" y1="{y}" x2="{ox+cols*cs}" y2="{y}" stroke="#FFFFFF" stroke-width="1.8"/>')
    body = f"""
  <rect x="{ox}" y="{oy}" width="{cols*cs}" height="{rows*cs}" rx="6" fill="#BBF7D0" stroke="#16A34A" stroke-width="2.5"/>
  {''.join(grid_lines)}
  <!-- 9 x 5 koşu parkuru -->
  <rect x="{rx}" y="{ry}" width="{rw}" height="{rh}" fill="#FED7AA" fill-opacity="0.35" stroke="#EA580C" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Başlangıç bayrağı (sol alt köşe) -->
  <circle cx="{rx}" cy="{ry+rh}" r="6.5" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/>
  <line x1="{rx}" y1="{ry+rh}" x2="{rx}" y2="{ry+rh-36}" stroke="#0F172A" stroke-width="3"/>
  <polygon points="{rx},{ry+rh-36} {rx+28},{ry+rh-26} {rx},{ry+rh-16}" fill="#DC2626"/>
  <rect x="{rx-34}" y="{ry+rh+10}" width="92" height="24" rx="5" fill="#FFFFFF" stroke="#FCA5A5" stroke-width="1.4"/>
  <text x="{rx+12}" y="{ry+rh+27}" font-size="13.5" font-weight="700" fill="#991B1B" text-anchor="middle">Başlangıç</text>
  <!-- Ölçek çubuğu (1 birim = 15 m) -->
  <rect x="408" y="318" width="180" height="36" rx="8" fill="#FFFFFF" stroke="#16A34A" stroke-width="2"/>
  <line x1="426" y1="336" x2="{426+cs}" y2="336" stroke="#0F172A" stroke-width="4"/>
  <line x1="426" y1="329" x2="426" y2="343" stroke="#0F172A" stroke-width="2.5"/>
  <line x1="{426+cs}" y1="329" x2="{426+cs}" y2="343" stroke="#0F172A" stroke-width="2.5"/>
  <text x="478" y="341" font-size="15" font-weight="700" fill="#0F172A">1 birim = 15 m</text>
"""
    save_svg_png("g5_q10", svg_wrap(640, 388, body), 640, 388)


# ─────────────────────── 6. SINIF (5 ADET) ───────────────────────
def build_g6_q02():
    # Emanet dolabı dijital ekran: 5, 1, ■, 4
    digits = ["5", "1", "■", "4"]
    boxes = []
    for i, d in enumerate(digits):
        x = 128 + i * 102
        if d == "■":
            boxes.append(f'<rect x="{x}" y="96" width="80" height="106" rx="12" fill="#1E293B" stroke="#F4A261" stroke-width="3.5"/>')
            boxes.append(f'<rect x="{x+20}" y="129" width="40" height="40" rx="5" fill="#F4A261"/>')
        else:
            boxes.append(f'<rect x="{x}" y="96" width="80" height="106" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2.5"/>')
            boxes.append(f'<text x="{x+40}" y="170" font-size="60" font-weight="700" fill="#8CE99A" text-anchor="middle" font-family="Courier New, monospace">{d}</text>')
    body = f"""
  <rect x="24" y="20" width="592" height="280" rx="18" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/>
  <!-- Dijital ekran çerçevesi -->
  <rect x="92" y="64" width="456" height="168" rx="18" fill="#14213D" stroke="#475569" stroke-width="4"/>
  {''.join(boxes)}
  <!-- Kilit simgesi (rakamsız) -->
  <g transform="translate(320, 266)">
    <path d="M -11,-4 L -11,-14 A 11,11 0 0 1 11,-14 L 11,-4" fill="none" stroke="#475569" stroke-width="4.5"/>
    <rect x="-17" y="-5" width="34" height="24" rx="5" fill="#475569"/>
    <circle cx="0" cy="6" r="4" fill="#E2E8F0"/>
  </g>
"""
    save_svg_png("g6_q02", svg_wrap(640, 320, body), 640, 320)


def build_g6_q03():
    # Çarpan ağacı: K -> (12, M), M -> (5, R)
    body = """
  <!-- Dallar -->
  <line x1="320" y1="68" x2="180" y2="180" stroke="#475569" stroke-width="4"/>
  <line x1="320" y1="68" x2="460" y2="180" stroke="#475569" stroke-width="4"/>
  <line x1="460" y1="180" x2="380" y2="292" stroke="#475569" stroke-width="4"/>
  <line x1="460" y1="180" x2="540" y2="292" stroke="#475569" stroke-width="4"/>
  <!-- Daireler -->
  <circle cx="320" cy="68" r="34" fill="#EDE9FE" stroke="#7C3AED" stroke-width="4"/>
  <text x="320" y="78" font-size="30" font-weight="700" fill="#5B21B6" text-anchor="middle">K</text>
  <circle cx="180" cy="180" r="34" fill="#DBEAFE" stroke="#2563EB" stroke-width="4"/>
  <text x="180" y="190" font-size="28" font-weight="700" fill="#1E3A8A" text-anchor="middle">12</text>
  <circle cx="460" cy="180" r="34" fill="#DBEAFE" stroke="#2563EB" stroke-width="4"/>
  <text x="460" y="190" font-size="30" font-weight="700" fill="#1E3A8A" text-anchor="middle">M</text>
  <circle cx="380" cy="292" r="32" fill="#DCFCE7" stroke="#16A34A" stroke-width="4"/>
  <text x="380" y="302" font-size="28" font-weight="700" fill="#166534" text-anchor="middle">5</text>
  <circle cx="540" cy="292" r="32" fill="#FFEDD5" stroke="#EA580C" stroke-width="4"/>
  <text x="540" y="302" font-size="30" font-weight="700" fill="#9A3412" text-anchor="middle">R</text>
"""
    save_svg_png("g6_q03", svg_wrap(640, 360, body), 640, 360)


def frac_svg(cx: float, cy: float, num: str, den: str, color: str = "#0F172A", size: int = 20, whole: str = "") -> str:
    off = 14 if whole else 0
    w_svg = f'<text x="{cx - off - 12}" y="{cy + 7}" font-size="{size + 4}" font-weight="700" fill="{color}" text-anchor="end">{whole}</text>' if whole else ""
    fx = cx + (6 if whole else 0)
    return (
        f'{w_svg}'
        f'<text x="{fx}" y="{cy - 6}" font-size="{size}" font-weight="700" fill="{color}" text-anchor="middle">{num}</text>'
        f'<line x1="{fx-14}" y1="{cy}" x2="{fx+14}" y2="{cy}" stroke="{color}" stroke-width="2.6"/>'
        f'<text x="{fx}" y="{cy + size}" font-size="{size}" font-weight="700" fill="{color}" text-anchor="middle">{den}</text>'
    )


def build_g6_q07():
    # Sürahi (2 1/4 L), termos (3/4 L), TEK bardak (3/8 L)
    body = f"""
  <!-- Sürahi -->
  <path d="M 78,86 L 194,86 L 182,250 Q 180,262 168,262 L 104,262 Q 92,262 90,250 Z" fill="#F8FAFC" stroke="#334155" stroke-width="3.5"/>
  <path d="M 84,138 L 188,138 L 181,249 Q 180,258 168,258 L 104,258 Q 92,258 91,249 Z" fill="#FDE047" opacity="0.88"/>
  <path d="M 192,108 C 232,108 232,208 186,214" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
  <path d="M 78,86 L 62,74 L 92,86" fill="#F8FAFC" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
  <text x="136" y="64" font-size="18" font-weight="700" fill="#1E293B" text-anchor="middle">Sürahi</text>
  {frac_svg(142, 304, "1", "4", "#0F172A", 19, whole="2")}
  <text x="172" y="311" font-size="22" font-weight="700" fill="#0F172A">L</text>

  <!-- Ok 1: Sürahi -> Termos -->
  <line x1="230" y1="170" x2="292" y2="170" stroke="#64748B" stroke-width="4"/>
  <polygon points="304,170 288,160 288,180" fill="#64748B"/>

  <!-- Termos -->
  <rect x="318" y="106" width="84" height="156" rx="14" fill="#14B8A6" stroke="#0F766E" stroke-width="3.5"/>
  <rect x="330" y="90" width="60" height="22" rx="6" fill="#0F766E"/>
  <rect x="328" y="138" width="64" height="12" rx="4" fill="#CCFBF1" opacity="0.65"/>
  <text x="360" y="64" font-size="18" font-weight="700" fill="#115E59" text-anchor="middle">Termos</text>
  {frac_svg(350, 304, "3", "4", "#0F766E", 19)}
  <text x="374" y="311" font-size="22" font-weight="700" fill="#0F766E">L</text>

  <!-- Ok 2: Termos -> Bardak -->
  <line x1="422" y1="170" x2="484" y2="170" stroke="#64748B" stroke-width="4"/>
  <polygon points="496,170 480,160 480,180" fill="#64748B"/>

  <!-- Tek boş cam bardak -->
  <path d="M 526,162 L 606,162 L 596,260 Q 595,264 588,264 L 544,264 Q 537,264 536,260 Z" fill="#F0F9FF" stroke="#334155" stroke-width="3.5"/>
  <line x1="538" y1="176" x2="546" y2="250" stroke="#FFFFFF" stroke-width="4" opacity="0.9"/>
  <text x="566" y="138" font-size="18" font-weight="700" fill="#1E293B" text-anchor="middle">1 Bardak</text>
  {frac_svg(556, 304, "3", "8", "#1D4ED8", 19)}
  <text x="580" y="311" font-size="22" font-weight="700" fill="#1D4ED8">L</text>
"""
    save_svg_png("g6_q07", svg_wrap(680, 355, body), 680, 355)


def build_g6_q08():
    # 200 eş karo duvar panosu — kısmen örtülü, sağda eşit boyutlu legend
    colors = ["#14B8A6", "#FFFFFF", "#1E3A8A", "#FACC15"]
    tiles = []
    for r in range(6):
        for c in range(7):
            fill = colors[(r * 3 + c * 5) % 4]
            tiles.append(f'<rect x="{54+c*38}" y="{76+r*38}" width="36" height="36" rx="2" fill="{fill}" stroke="#CBD5E1" stroke-width="1.2"/>')
    body = f"""
  <text x="188" y="54" font-size="20" font-weight="700" fill="#1E293B" text-anchor="middle">Toplam 200 karo</text>
  <rect x="46" y="68" width="282" height="244" rx="8" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/>
  {''.join(tiles)}
  <!-- Krem örtü (büyük kısmını örter, sayılamaz) -->
  <path d="M 48,130 Q 150,92 276,120 Q 312,188 326,280 L 326,310 L 48,310 Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>
  <path d="M 102,160 Q 186,184 268,156" fill="none" stroke="#F59E0B" stroke-width="2" opacity="0.5"/>
  <path d="M 88,225 Q 190,250 288,218" fill="none" stroke="#F59E0B" stroke-width="2" opacity="0.5"/>
  <text x="188" y="218" font-size="18" font-weight="700" fill="#92400E" text-anchor="middle">Örtülü bölüm</text>

  <!-- Sağda eşit boyutlu açıklama kutuları -->
  <rect x="380" y="68" width="284" height="244" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
  <rect x="408" y="92" width="38" height="38" rx="6" fill="#14B8A6" stroke="#0F766E" stroke-width="2"/>
  <text x="464" y="119" font-size="22" font-weight="700" fill="#0F172A">Turkuaz:  %35</text>

  <rect x="408" y="146" width="38" height="38" rx="6" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
  <text x="464" y="173" font-size="22" font-weight="700" fill="#0F172A">Beyaz:  0,3</text>

  <rect x="408" y="200" width="38" height="38" rx="6" fill="#1E3A8A" stroke="#0F172A" stroke-width="2"/>
  <text x="464" y="227" font-size="22" font-weight="700" fill="#0F172A">Lacivert:</text>
  {frac_svg(592, 220, "1", "5", "#1E3A8A", 18)}

  <rect x="408" y="254" width="38" height="38" rx="6" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
  <text x="464" y="281" font-size="22" font-weight="700" fill="#0F172A">Sarı:  ?</text>
"""
    save_svg_png("g6_q08", svg_wrap(700, 360, body), 700, 360)


def build_g6_q10():
    # Nokta grafiği: 2..11 ekseni, frekanslar JSON'dan kilitli
    q = next(x for x in DATA["6"]["questions"] if x["id"] == "g6_q10")
    freqs = q["visual_spec"]["params"]["frequencies"]
    x0, y_base, step = 80, 266, 62
    elements = [
        '<text x="360" y="46" font-size="22" font-weight="700" fill="#0F172A" text-anchor="middle">Günlük Görülen Kuş Türü Sayısı</text>',
        f'<line x1="{x0-30}" y1="{y_base}" x2="{x0+9*step+34}" y2="{y_base}" stroke="#1E293B" stroke-width="3.2"/>',
        f'<polygon points="{x0+9*step+42},{y_base} {x0+9*step+28},{y_base-7} {x0+9*step+28},{y_base+7}" fill="#1E293B"/>',
    ]
    for i, val in enumerate(range(2, 12)):
        cx = x0 + i * step
        elements.append(f'<line x1="{cx}" y1="{y_base}" x2="{cx}" y2="{y_base+10}" stroke="#1E293B" stroke-width="2.5"/>')
        elements.append(f'<text x="{cx}" y="{y_base+32}" font-size="19" font-weight="700" fill="#1E293B" text-anchor="middle">{val}</text>')
        cnt = freqs.get(str(val), 0)
        for k in range(cnt):
            cy = y_base - 24 - k * 34
            elements.append(f'<circle cx="{cx}" cy="{cy}" r="13" fill="#1B7F8C" stroke="#FFFFFF" stroke-width="2.2"/>')
    elements.append('<text x="360" y="328" font-size="17" font-weight="700" fill="#334155" text-anchor="middle">Kuş türü sayısı</text>')
    elements.append('<rect x="444" y="72" width="248" height="36" rx="8" fill="#F0FDFA" stroke="#1B7F8C" stroke-width="1.8"/>')
    elements.append('<circle cx="464" cy="90" r="8" fill="#1B7F8C"/>')
    elements.append('<text x="480" y="96" font-size="15.5" font-weight="700" fill="#134E4A">Her nokta 1 günü gösterir</text>')
    save_svg_png("g6_q10", svg_wrap(720, 360, "\n  ".join(elements)), 720, 360)


# ─────────────────────── 7. SINIF (5 ADET) ───────────────────────
def build_g7_q02():
    # Seramik sır oran çizelgesi
    q = next(x for x in DATA["7"]["questions"] if x["id"] == "g7_q02")
    rows = q["visual_spec"]["params"]["rows"]
    parts = [
        '<text x="320" y="44" font-size="22" font-weight="700" fill="#0F172A" text-anchor="middle">Sır Karışımları ve Renk Tozu Oranları</text>',
        '<rect x="64" y="64" width="512" height="278" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>',
        '<rect x="64" y="64" width="512" height="48" rx="12" fill="#1E3A8A"/>',
        '<rect x="64" y="94" width="512" height="18" fill="#1E3A8A"/>',
        '<text x="197" y="96" font-size="19" font-weight="700" fill="#FFFFFF" text-anchor="middle">Karışım</text>',
        '<text x="453" y="96" font-size="19" font-weight="700" fill="#FFFFFF" text-anchor="middle">Renk Tozu Oranı</text>',
    ]
    for i, r in enumerate(rows):
        y = 112 + i * 57
        if i % 2 == 1:
            parts.append(f'<rect x="66" y="{y}" width="508" height="57" fill="#F8FAFC"/>')
        if i > 0:
            parts.append(f'<line x1="64" y1="{y}" x2="576" y2="{y}" stroke="#CBD5E1" stroke-width="1.6"/>')
        # Aynı boyutta sır damlası
        parts.append(f'<path d="M 128,{y+16} Q 142,{y+35} 128,{y+44} Q 114,{y+35} 128,{y+16} Z" fill="{r["color"]}" stroke="#334155" stroke-width="1.2"/>')
        parts.append(f'<text x="156" y="{y+36}" font-size="21" font-weight="700" fill="#1E293B">{r["name"]}</text>')
        parts.append(frac_svg(453, y + 29, str(r["numerator"]), str(r["denominator"]), "#0F172A", 20))
    parts.append('<line x1="330" y1="64" x2="330" y2="342" stroke="#94A3B8" stroke-width="2"/>')
    parts.append('<rect x="64" y="64" width="512" height="278" rx="12" fill="none" stroke="#94A3B8" stroke-width="2.5"/>')
    save_svg_png("g7_q02", svg_wrap(640, 376, "\n  ".join(parts)), 640, 376)


def build_g7_q03():
    # Sayı doğrusu: -2 .. 1, her birim 4 eş parça, K(-1.75), L(-1.25), M(-0.5), N(0.75) — R YOK
    q = next(x for x in DATA["7"]["questions"] if x["id"] == "g7_q03")
    pts = q["visual_spec"]["params"]["points"]
    x_min, x_max, y_line = 80, 620, 165
    def x_of(v: float) -> float:
        return x_min + (v - (-2.0)) / 3.0 * (x_max - x_min)
    colors = {"K": "#DC2626", "L": "#2563EB", "M": "#16A34A", "N": "#7C3AED"}
    el = [
        f'<line x1="{x_min-34}" y1="{y_line}" x2="{x_max+34}" y2="{y_line}" stroke="#0F172A" stroke-width="4"/>',
        f'<polygon points="{x_min-46},{y_line} {x_min-28},{y_line-9} {x_min-28},{y_line+9}" fill="#0F172A"/>',
        f'<polygon points="{x_max+46},{y_line} {x_max+28},{y_line-9} {x_max+28},{y_line+9}" fill="#0F172A"/>',
    ]
    for s in range(13):
        v = -2 + s * 0.25
        xp = x_of(v)
        is_int = (s % 4 == 0)
        h = 20 if is_int else 11
        sw = 3.2 if is_int else 2.2
        el.append(f'<line x1="{xp:.1f}" y1="{y_line-h}" x2="{xp:.1f}" y2="{y_line+h}" stroke="#0F172A" stroke-width="{sw}"/>')
        if is_int:
            label = f"{int(round(v))}"
            el.append(f'<text x="{xp:.1f}" y="{y_line+52}" font-size="24" font-weight="700" fill="#0F172A" text-anchor="middle">{label}</text>')
    for p in pts:
        xp = x_of(p["value"])
        c = colors[p["name"]]
        el.append(f'<circle cx="{xp:.1f}" cy="{y_line}" r="11" fill="{c}" stroke="#FFFFFF" stroke-width="3"/>')
        el.append(f'<rect x="{xp-19:.1f}" y="{y_line-64}" width="38" height="36" rx="8" fill="{c}"/>')
        el.append(f'<text x="{xp:.1f}" y="{y_line-38}" font-size="22" font-weight="700" fill="#FFFFFF" text-anchor="middle">{p["name"]}</text>')
        el.append(f'<line x1="{xp:.1f}" y1="{y_line-28}" x2="{xp:.1f}" y2="{y_line-12}" stroke="{c}" stroke-width="2.5"/>')
    el.append('<text x="350" y="256" font-size="16" font-weight="600" fill="#475569" text-anchor="middle">Her birim aralık 4 eş parçaya ayrılmıştır.</text>')
    save_svg_png("g7_q03", svg_wrap(700, 290, "\n  ".join(el)), 700, 290)


def build_g7_q05():
    # 9 eş parçalı şerit model (2 turuncu şenlik, 7 sarı kavanozlara) + 1 kavanoz
    pw = 62
    x0, y0 = 61, 108
    parts = [
        '<text x="340" y="48" font-size="22" font-weight="700" fill="#0F172A" text-anchor="middle">Toplam Bal Miktarı</text>',
        '<path d="M 61,96 L 61,80 L 340,80 L 340,68 L 340,80 L 619,80 L 619,96" fill="none" stroke="#334155" stroke-width="2.5"/>',
        '<rect x="276" y="60" width="128" height="34" rx="8" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.8"/>',
        '<text x="340" y="84" font-size="19" font-weight="700" fill="#0F172A" text-anchor="middle">13 ½ kg</text>',
    ]
    for i in range(9):
        fill = "#F08A24" if i < 2 else "#F6C945"
        stroke = "#C2410C" if i < 2 else "#CA8A04"
        parts.append(f'<rect x="{x0+i*pw}" y="{y0}" width="{pw}" height="58" fill="{fill}" stroke="{stroke}" stroke-width="2.4"/>')
    # Alt süslü gruplar
    parts.append('<path d="M 61,176 L 61,192 L 185,192 L 185,176" fill="none" stroke="#C2410C" stroke-width="2.4"/>')
    parts.append('<text x="123" y="216" font-size="17" font-weight="700" fill="#9A3412" text-anchor="middle">Şenlik</text>')
    parts.append('<path d="M 189,176 L 189,192 L 619,192 L 619,176" fill="none" stroke="#A16207" stroke-width="2.4"/>')
    parts.append('<text x="404" y="216" font-size="17" font-weight="700" fill="#854D0E" text-anchor="middle">Kavanozlara</text>')
    # Tek kavanoz
    parts.append('<rect x="284" y="250" width="112" height="16" rx="4" fill="#92400E"/>')
    parts.append('<rect x="292" y="266" width="96" height="86" rx="18" fill="#FEF08A" stroke="#CA8A04" stroke-width="3"/>')
    parts.append('<rect x="306" y="294" width="68" height="32" rx="6" fill="#FFFFFF" stroke="#EAB308" stroke-width="1.5"/>')
    parts.append('<text x="340" y="317" font-size="18" font-weight="700" fill="#854D0E" text-anchor="middle">¾ kg</text>')
    parts.append('<text x="340" y="376" font-size="16" font-weight="700" fill="#334155" text-anchor="middle">1 kavanoz kapasitesi</text>')
    save_svg_png("g7_q05", svg_wrap(680, 404, "\n  ".join(parts)), 680, 404)


def build_g7_q09():
    # Sürekli nicel veri aralık sıklık tablosu (Sol XHigh önerisi: histogram yerine tablo!)
    q = next(x for x in DATA["7"]["questions"] if x["id"] == "g7_q09")
    edges = q["visual_spec"]["params"]["bin_edges"]
    freqs = q["visual_spec"]["params"]["frequencies"]
    parts = [
        '<text x="320" y="46" font-size="22" font-weight="700" fill="#0F172A" text-anchor="middle">Kâğıt Uçak Havada Kalma Süreleri</text>',
        '<text x="320" y="72" font-size="15.5" font-weight="600" fill="#475569" text-anchor="middle">Alt sınır dâhil, üst sınır dâhil değildir (Toplam: 40 uçak)</text>',
        '<rect x="92" y="92" width="456" height="270" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>',
        '<rect x="92" y="92" width="456" height="45" rx="12" fill="#0284C7"/>',
        '<rect x="92" y="120" width="456" height="17" fill="#0284C7"/>',
        '<text x="216" y="122" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">Süre Aralığı (sn)</text>',
        '<text x="444" y="122" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">Uçak Sayısı</text>',
    ]
    for i, f in enumerate(freqs):
        y = 137 + i * 45
        if i % 2 == 1:
            parts.append(f'<rect x="94" y="{y}" width="452" height="45" fill="#F0F9FF"/>')
        if i > 0:
            parts.append(f'<line x1="92" y1="{y}" x2="548" y2="{y}" stroke="#CBD5E1" stroke-width="1.6"/>')
        parts.append(f'<text x="216" y="{y+30}" font-size="20" font-weight="700" fill="#1E293B" text-anchor="middle">{edges[i]} – {edges[i+1]}</text>')
        parts.append(f'<text x="444" y="{y+30}" font-size="20" font-weight="700" fill="#0369A1" text-anchor="middle">{f}</text>')
    parts.append('<line x1="340" y1="92" x2="340" y2="362" stroke="#94A3B8" stroke-width="2"/>')
    parts.append('<rect x="92" y="92" width="456" height="270" rx="12" fill="none" stroke="#94A3B8" stroke-width="2.5"/>')
    save_svg_png("g7_q09", svg_wrap(640, 396, "\n  ".join(parts)), 640, 396)


def build_g7_q10():
    # Kesilmiş eksenli yanıltıcı sütun grafiği (490..530, değerler 500 ve 520)
    q = next(x for x in DATA["7"]["questions"] if x["id"] == "g7_q10")
    pr = q["visual_spec"]["params"]
    y_top, y_bot = 104, 316
    def y_of(v: float) -> float:
        return y_bot - (v - 490.0) / 40.0 * (y_bot - y_top)
    el = [
        f'<text x="340" y="48" font-size="21" font-weight="700" fill="#B91C1C" text-anchor="middle">“{pr["headline"]}”</text>',
        '<text x="340" y="76" font-size="15.5" font-weight="600" fill="#475569" text-anchor="middle">Halk Kütüphanesi Aylık Bülteni</text>',
        f'<line x1="126" y1="{y_top}" x2="126" y2="{y_bot}" stroke="#1E293B" stroke-width="3"/>',
        f'<line x1="126" y1="{y_bot}" x2="574" y2="{y_bot}" stroke="#1E293B" stroke-width="3"/>',
    ]
    for v in [490, 500, 510, 520, 530]:
        yp = y_of(v)
        el.append(f'<line x1="126" y1="{yp:.1f}" x2="574" y2="{yp:.1f}" stroke="#E2E8F0" stroke-width="1.5"/>')
        el.append(f'<line x1="118" y1="{yp:.1f}" x2="126" y2="{yp:.1f}" stroke="#1E293B" stroke-width="2.5"/>')
        el.append(f'<text x="108" y="{yp+6:.1f}" font-size="17" font-weight="700" fill="#1E293B" text-anchor="end">{v}</text>')
    # Ekim = 500, Kasım = 520
    for idx, (cat, val, col) in enumerate([("Ekim", 500, "#14B8A6"), ("Kasım", 520, "#F97316")]):
        bx = 212 + idx * 184
        by = y_of(val)
        el.append(f'<rect x="{bx}" y="{by:.1f}" width="92" height="{y_bot-by:.1f}" rx="6" fill="{col}"/>')
        el.append(f'<text x="{bx+46}" y="{by-10:.1f}" font-size="20" font-weight="700" fill="#0F172A" text-anchor="middle">{val}</text>')
        el.append(f'<text x="{bx+46}" y="{y_bot+28}" font-size="19" font-weight="700" fill="#1E293B" text-anchor="middle">{cat}</text>')
    el.append('<text x="48" y="210" font-size="16" font-weight="700" fill="#334155" transform="rotate(-90 48 210)" text-anchor="middle">Kitap sayısı</text>')
    save_svg_png("g7_q10", svg_wrap(640, 380, "\n  ".join(el)), 640, 380)


# ─────────────────────── 8. SINIF (6 ADET) ───────────────────────
def build_g8_q01():
    # Sağa inen 5 katlı çarpan ağacı: A->(2,B), B->(2,C), C->(3,D), D->(3,7)
    nodes = [
        ("A", 200, 52, "letter"),
        ("2", 118, 126, "prime"), ("B", 282, 126, "letter"),
        ("2", 200, 200, "prime"), ("C", 364, 200, "letter"),
        ("3", 282, 274, "prime"), ("D", 446, 274, "letter"),
        ("3", 364, 348, "prime"), ("7", 528, 348, "prime"),
    ]
    edges = [
        (200,52,118,126),(200,52,282,126),
        (282,126,200,200),(282,126,364,200),
        (364,200,282,274),(364,200,446,274),
        (446,274,364,348),(446,274,528,348),
    ]
    parts = [f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#64748B" stroke-width="3.6"/>' for x1,y1,x2,y2 in edges]
    for label, x, y, kind in nodes:
        if kind == "letter":
            parts.append(f'<circle cx="{x}" cy="{y}" r="26" fill="#DBEAFE" stroke="#1E3A8A" stroke-width="3.5"/>')
            parts.append(f'<text x="{x}" y="{y+9}" font-size="26" font-weight="700" fill="#1E3A8A" text-anchor="middle">{label}</text>')
        else:
            parts.append(f'<rect x="{x-24}" y="{y-24}" width="48" height="48" rx="11" fill="#FFEDD5" stroke="#F97316" stroke-width="3.5"/>')
            parts.append(f'<text x="{x}" y="{y+9}" font-size="26" font-weight="700" fill="#9A3412" text-anchor="middle">{label}</text>')
    save_svg_png("g8_q01", svg_wrap(640, 404, "\n  ".join(parts)), 640, 404)


def build_g8_q03():
    # Koyu yeşil pano üzerinde 4 üslü ifade kartı
    cards = [
        ("(-3)", "2", "#2563EB"),
        ("-2", "4", "#DC2626"),
        ("(-2)", "-3", "#7C3AED"),
        ("4", "-1", "#F97316"),
    ]
    parts = ['<rect x="20" y="20" width="660" height="236" rx="18" fill="#14532D" stroke="#052E16" stroke-width="4"/>']
    for i, (base, exp, col) in enumerate(cards):
        x = 46 + i * 158
        parts.append(f'<rect x="{x}" y="68" width="136" height="140" rx="14" fill="#FFFFFF" stroke="{col}" stroke-width="5"/>')
        parts.append(f'<circle cx="{x+68}" cy="84" r="5.5" fill="{col}"/>')
        bx = x + (54 if len(base) > 2 else 62)
        parts.append(f'<text x="{bx}" y="158" font-size="38" font-weight="700" fill="#0F172A" text-anchor="middle">{base}</text>')
        ex_off = 32 if len(base) > 3 else (22 if len(base) > 1 else 16)
        parts.append(f'<text x="{bx+ex_off}" y="132" font-size="24" font-weight="700" fill="{col}" text-anchor="start">{exp}</text>')
    save_svg_png("g8_q03", svg_wrap(700, 276, "\n  ".join(parts)), 700, 276)


def build_g8_q04():
    # Laboratuvar mikroskop + 3 eşit polen kartı (K, L, M)
    parts = [
        # Basit şık mikroskop
        '<rect x="52" y="282" width="128" height="22" rx="8" fill="#334155"/>',
        '<rect x="104" y="134" width="20" height="150" rx="8" fill="#64748B"/>',
        '<rect x="64" y="218" width="96" height="12" rx="4" fill="#475569"/>',
        '<g transform="translate(114, 130) rotate(-25)">',
        '  <rect x="-15" y="-56" width="30" height="86" rx="8" fill="#94A3B8" stroke="#334155" stroke-width="2.5"/>',
        '  <rect x="-10" y="-76" width="20" height="22" rx="4" fill="#1E293B"/>',
        '</g>',
        '<circle cx="114" cy="134" r="14" fill="#38BDF8" stroke="#1E3A8A" stroke-width="2.5"/>',
        '<text x="116" y="330" font-size="16" font-weight="700" fill="#334155" text-anchor="middle">Mikroskop Ölçümleri</text>',
        # 3 kart (eşit boyutlu polen simgeleri)
    ]
    items = [
        ("K", "#FACC15", "#A16207", "4 · 10", "-5", " + 2 · 10", "-6", " m"),
        ("L", "#22C55E", "#166534", "0,38 · 10", "-4", "", "", " m"),
        ("M", "#EC4899", "#9D174D", "45 · 10", "-7", "", "", " m"),
    ]
    for i, (name, fc, sc, a, e1, b, e2, unit) in enumerate(items):
        y = 46 + i * 96
        parts.append(f'<rect x="220" y="{y}" width="444" height="78" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2.2"/>')
        parts.append(f'<circle cx="268" cy="{y+39}" r="22" fill="{fc}" fill-opacity="0.75" stroke="{sc}" stroke-width="2.5" stroke-dasharray="4 3"/>')
        parts.append(f'<text x="316" y="{y+48}" font-size="24" font-weight="700" fill="#0F172A">{name}:</text>')
        if b:
            parts.append(f'<text x="356" y="{y+48}" font-size="24" font-weight="700" fill="#1E293B">{a}<tspan font-size="16" dy="-11">{e1}</tspan><tspan font-size="24" dy="11">{b}</tspan><tspan font-size="16" dy="-11">{e2}</tspan><tspan font-size="24" dy="11">{unit}</tspan></text>')
        else:
            parts.append(f'<text x="356" y="{y+48}" font-size="24" font-weight="700" fill="#1E293B">{a}<tspan font-size="16" dy="-11">{e1}</tspan><tspan font-size="24" dy="11">{unit}</tspan></text>')
    save_svg_png("g8_q04", svg_wrap(700, 360, "\n  ".join(parts)), 700, 360)


def build_g8_q06():
    # Levha kesimi: √54 x √48 dm, dikey kesikli orta çizgi; sağda sarı tabela kısa kenar √6 dm, uzun ?
    body = """
  <!-- Sol mavi levha -->
  <rect x="64" y="64" width="232" height="196" rx="6" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3.5"/>
  <line x1="180" y1="54" x2="180" y2="270" stroke="#DC2626" stroke-width="3.2" stroke-dasharray="8 6"/>
  <!-- Eş orta nokta işaretleri -->
  <line x1="122" y1="58" x2="122" y2="70" stroke="#1D4ED8" stroke-width="2.5"/>
  <line x1="238" y1="58" x2="238" y2="70" stroke="#1D4ED8" stroke-width="2.5"/>
  <text x="180" y="42" font-size="22" font-weight="700" fill="#1E3A8A" text-anchor="middle">√54 dm</text>
  <text x="34" y="168" font-size="22" font-weight="700" fill="#1E3A8A" transform="rotate(-90 34 168)" text-anchor="middle">√48 dm</text>
  <text x="180" y="294" font-size="16" font-weight="700" fill="#991B1B" text-anchor="middle">İki eş parça</text>
  <!-- Ok -->
  <line x1="322" y1="162" x2="366" y2="162" stroke="#64748B" stroke-width="3.5"/>
  <polygon points="378,162 362,153 362,171" fill="#64748B"/>
  <!-- Sağ sarı tabela (kasıtlı ölçeksiz) -->
  <rect x="406" y="102" width="210" height="118" rx="6" fill="#FEF08A" stroke="#CA8A04" stroke-width="3.5"/>
  <text x="511" y="168" font-size="18" font-weight="700" fill="#854D0E" text-anchor="middle">Tabela</text>
  <text x="511" y="88" font-size="26" font-weight="700" fill="#9A3412" text-anchor="middle">?</text>
  <text x="640" y="164" font-size="21" font-weight="700" fill="#854D0E" transform="rotate(90 640 164)" text-anchor="middle">√6 dm</text>
  <text x="652" y="314" font-size="14" font-weight="600" fill="#64748B" text-anchor="end">Şekiller ölçekli değildir.</text>
"""
    save_svg_png("g8_q06", svg_wrap(680, 336, body), 680, 336)


def build_g8_q08():
    # 3 serili çizgi grafiği — JSON verisine kilitli
    q = next(x for x in DATA["8"]["questions"] if x["id"] == "g8_q08")
    pr = q["visual_spec"]["params"]
    months = pr["x"]
    series = pr["series"]
    x0, x1, y_top, y_bot = 98, 636, 98, 326
    def x_of(i: int) -> float:
        return x0 + (i + 0.35) / 3.7 * (x1 - x0)
    def y_of(v: float) -> float:
        return y_bot - v / 80.0 * (y_bot - y_top)
    el = [
        '<text x="360" y="42" font-size="21" font-weight="700" fill="#0F172A" text-anchor="middle">Aylara Göre Toplanan Atık Miktarı (kg)</text>',
        # Legend üstte
        '<rect x="130" y="54" width="460" height="32" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>',
        '<line x1="150" y1="70" x2="180" y2="70" stroke="#2563EB" stroke-width="3.5"/><circle cx="165" cy="70" r="5" fill="#2563EB"/>',
        '<text x="188" y="76" font-size="15.5" font-weight="700" fill="#1E3A8A">Kâğıt</text>',
        '<line x1="292" y1="70" x2="322" y2="70" stroke="#F97316" stroke-width="3.5" stroke-dasharray="7 4"/><rect x="302" y="65" width="10" height="10" fill="#F97316"/>',
        '<text x="330" y="76" font-size="15.5" font-weight="700" fill="#9A3412">Plastik</text>',
        '<line x1="448" y1="70" x2="478" y2="70" stroke="#16A34A" stroke-width="3.5" stroke-dasharray="3 4"/><polygon points="463,63 469,75 457,75" fill="#16A34A"/>',
        '<text x="486" y="76" font-size="15.5" font-weight="700" fill="#166534">Cam</text>',
    ]
    for v in range(0, 81, 5):
        yp = y_of(v)
        if v % 10 == 0:
            el.append(f'<line x1="{x0}" y1="{yp:.1f}" x2="{x1}" y2="{yp:.1f}" stroke="#CBD5E1" stroke-width="1.6"/>')
            el.append(f'<text x="{x0-12}" y="{yp+5:.1f}" font-size="15" font-weight="700" fill="#1E293B" text-anchor="end">{v}</text>')
        else:
            el.append(f'<line x1="{x0}" y1="{yp:.1f}" x2="{x1}" y2="{yp:.1f}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4"/>')
    el.append(f'<line x1="{x0}" y1="{y_top}" x2="{x0}" y2="{y_bot}" stroke="#1E293B" stroke-width="2.8"/>')
    el.append(f'<line x1="{x0}" y1="{y_bot}" x2="{x1}" y2="{y_bot}" stroke="#1E293B" stroke-width="2.8"/>')
    for i, m in enumerate(months):
        xp = x_of(i)
        el.append(f'<line x1="{xp:.1f}" y1="{y_bot}" x2="{xp:.1f}" y2="{y_bot+8}" stroke="#1E293B" stroke-width="2"/>')
        el.append(f'<text x="{xp:.1f}" y="{y_bot+28}" font-size="17" font-weight="700" fill="#1E293B" text-anchor="middle">{m}</text>')
    dash_map = {"Kâğıt": "", "Plastik": 'stroke-dasharray="9 5"', "Cam": 'stroke-dasharray="3 5"'}
    for s in series:
        pts_str = " ".join(f"{x_of(i):.1f},{y_of(v):.1f}" for i, v in enumerate(s["values"]))
        el.append(f'<polyline points="{pts_str}" fill="none" stroke="{s["color"]}" stroke-width="3.6" {dash_map[s["name"]]}/>')
        for i, v in enumerate(s["values"]):
            xp, yp = x_of(i), y_of(v)
            if s["name"] == "Kâğıt":
                el.append(f'<circle cx="{xp:.1f}" cy="{yp:.1f}" r="6.5" fill="{s["color"]}" stroke="#FFFFFF" stroke-width="2"/>')
            elif s["name"] == "Plastik":
                el.append(f'<rect x="{xp-6:.1f}" y="{yp-6:.1f}" width="12" height="12" fill="{s["color"]}" stroke="#FFFFFF" stroke-width="1.8"/>')
            else:
                el.append(f'<polygon points="{xp:.1f},{yp-8:.1f} {xp+7:.1f},{yp+6:.1f} {xp-7:.1f},{yp+6:.1f}" fill="{s["color"]}" stroke="#FFFFFF" stroke-width="1.5"/>')
    save_svg_png("g8_q08", svg_wrap(700, 384, "\n  ".join(el)), 700, 384)


def build_g8_q09():
    # Sütun grafiği (Müzik silinmiş) + kısmi daire grafiği (Satranç 90°)
    el = [
        '<text x="210" y="42" font-size="18.5" font-weight="700" fill="#0F172A" text-anchor="middle">Kulüplere Katılan Öğrenci Sayısı</text>',
        '<line x1="72" y1="70" x2="72" y2="296" stroke="#1E293B" stroke-width="2.6"/>',
        '<line x1="72" y1="296" x2="392" y2="296" stroke="#1E293B" stroke-width="2.6"/>',
    ]
    y_top, y_bot = 76, 296
    def y_of(v: float) -> float:
        return y_bot - v / 50.0 * (y_bot - y_top)
    for v in range(0, 51, 10):
        yp = y_of(v)
        el.append(f'<line x1="72" y1="{yp:.1f}" x2="392" y2="{yp:.1f}" stroke="#E2E8F0" stroke-width="1.4"/>')
        el.append(f'<text x="62" y="{yp+5:.1f}" font-size="14" font-weight="700" fill="#1E293B" text-anchor="end">{v}</text>')
    bars = [("Satranç", 30, "#2563EB"), ("Robotik", 45, "#F97316"), ("Resim", 25, "#16A34A"), ("Müzik", None, "#94A3B8")]
    for i, (name, val, col) in enumerate(bars):
        bx = 96 + i * 72
        if val is not None:
            by = y_of(val)
            el.append(f'<rect x="{bx}" y="{by:.1f}" width="46" height="{y_bot-by:.1f}" rx="4" fill="{col}"/>')
            el.append(f'<text x="{bx+23}" y="{by-8:.1f}" font-size="16" font-weight="700" fill="#0F172A" text-anchor="middle">{val}</text>')
        else:
            el.append(f'<rect x="{bx}" y="228" width="46" height="68" rx="4" fill="#F1F5F9" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="6 5"/>')
            el.append(f'<text x="{bx+23}" y="272" font-size="28" font-weight="700" fill="#64748B" text-anchor="middle">?</text>')
        el.append(f'<text x="{bx+23}" y="320" font-size="14" font-weight="700" fill="#1E293B" text-anchor="middle">{name}</text>')

    # Sağda daire grafiği: sadece Satranç 90° mavi, diğerleri 270° bölünmemiş gri
    cx, cy, r = 556, 188, 102
    el.append('<text x="556" y="42" font-size="18.5" font-weight="700" fill="#0F172A" text-anchor="middle">Kulüp Dağılımı</text>')
    el.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#E5E7EB" stroke="#64748B" stroke-width="2.5"/>')
    # 90° sağ üst çeyrek
    el.append(f'<path d="M {cx},{cy} L {cx},{cy-r} A {r},{r} 0 0 1 {cx+r},{cy} Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.5"/>')
    # Dik açı göstergesi
    el.append(f'<rect x="{cx}" y="{cy-18}" width="18" height="18" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>')
    el.append(f'<text x="{cx+46}" y="{cy-38}" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">90°</text>')
    el.append(f'<text x="{cx+46}" y="{cy-18}" font-size="13.5" font-weight="700" fill="#DBEAFE" text-anchor="middle">Satranç</text>')
    el.append(f'<text x="{cx-26}" y="{cy+44}" font-size="16" font-weight="700" fill="#334155" text-anchor="middle">Diğer</text>')
    el.append(f'<text x="{cx-26}" y="{cy+64}" font-size="16" font-weight="700" fill="#334155" text-anchor="middle">kulüpler</text>')
    save_svg_png("g8_q09", svg_wrap(700, 356, "\n  ".join(el)), 700, 356)


def main() -> None:
    builders = [
        build_g5_q01, build_g5_q03, build_g5_q05, build_g5_q06, build_g5_q10,
        build_g6_q02, build_g6_q03, build_g6_q07, build_g6_q08, build_g6_q10,
        build_g7_q02, build_g7_q03, build_g7_q05, build_g7_q09, build_g7_q10,
        build_g8_q01, build_g8_q03, build_g8_q04, build_g8_q06, build_g8_q08, build_g8_q09,
    ]
    for fn in builders:
        fn()
    print(f"TAMAM: {len(builders)} adet 2B PNG üretildi.")


if __name__ == "__main__":
    main()
