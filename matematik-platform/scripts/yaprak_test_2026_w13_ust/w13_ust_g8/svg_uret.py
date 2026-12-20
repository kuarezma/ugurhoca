#!/usr/bin/env python3
"""8. Sınıf 13. Hafta Orta-Üst Yaprak Test 03 — Açık/Pastel Fotokopi Dostu SVG Üretici.

Kurallar:
- Açık/pastel zemin ve dolgular; koyu blok zemin (#0F172A, #020617, #1E293B) kesinlikle yok.
- Eğik çizgi (/) metinlerde kesinlikle yok.
- Tüm viewBox değerlerinde >= 5px hava boşluğu.
- Metin-çizgi çarpışması sıfır.
"""
from __future__ import annotations

import math
from pathlib import Path

OUT = Path("/Users/ugurmac/Desktop/ugurhoca/matematik-platform/scripts/yaprak_test_2026_w13_ust/w13_ust_g8")

# Koyu yasaklı renkleri hiç kullanmıyoruz; koyu yazı/çizgi için #273248 / #334155 / #1E1B4B
INK = "#1E1B4B"
SLATE = "#334155"
MUTED = "#64748B"
GRID = "#CBD5E1"
BG_SOFT = "#F8FAFC"


def pie_slice_path(cx: float, cy: float, r: float, start_deg: float, end_deg: float) -> str:
    """Saat yönünde 12'den (-90 derece) başlayan daire dilimi yolu."""
    a1 = math.radians(start_deg - 90.0)
    a2 = math.radians(end_deg - 90.0)
    x1 = cx + r * math.cos(a1)
    y1 = cy + r * math.sin(a1)
    x2 = cx + r * math.cos(a2)
    y2 = cy + r * math.sin(a2)
    large = 1 if (end_deg - start_deg) > 180.0 else 0
    return f"M {cx:.2f} {cy:.2f} L {x1:.2f} {y1:.2f} A {r:.2f} {r:.2f} 0 {large} 1 {x2:.2f} {y2:.2f} Z"


def polar(cx: float, cy: float, r: float, deg: float) -> tuple[float, float]:
    a = math.radians(deg - 90.0)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def save_svg(name: str, content: str) -> None:
    forbidden = ("#0F172A", "#020617", "#1E293B", "#0f172a", "#020617", "#1e293b")
    for bad in forbidden:
        assert bad not in content, f"{name} içinde yasaklı koyu renk: {bad}"
    (OUT / name).write_text(content, encoding="utf-8")
    print(f"Yazıldı: {name}")


def build_s2() -> None:
    """S2: Kültür Merkezi Yıllık Program Sayıları (Sütun Grafiği)."""
    bars = [
        ("Tiyatro", 45, "#C7D2FE", "#4F46E5"),
        ("Konser", 30, "#BAE6FD", "#0284C7"),
        ("Söyleşi", 15, "#FDE68A", "#B45309"),
        ("Sergi", 30, "#BBF7D0", "#15803D"),
    ]
    w, h = 250, 118
    x0, y0 = 34, 92
    chart_h = 66
    max_v = 50
    y_lines = []
    for v in (0, 15, 30, 45):
        yy = y0 - (v / max_v) * chart_h
        y_lines.append(
            f'<line x1="{x0}" y1="{yy:.1f}" x2="236" y2="{yy:.1f}" stroke="{GRID}" stroke-width="0.7" '
            f'{"stroke-dasharray=\"3,2\"" if v > 0 else ""}/>'
            f'<text x="{x0 - 5}" y="{yy + 3:.1f}" text-anchor="end" font-size="8" font-weight="700" fill="{SLATE}">{v}</text>'
        )
    rects = []
    for idx, (label, val, fill, stroke) in enumerate(bars):
        bx = x0 + 16 + idx * 48
        bw = 26
        bh = (val / max_v) * chart_h
        by = y0 - bh
        rects.append(
            f'<rect x="{bx}" y="{by:.1f}" width="{bw}" height="{bh:.1f}" rx="2.5" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>'
            f'<text x="{bx + bw/2:.1f}" y="{by - 4:.1f}" text-anchor="middle" font-size="8.2" font-weight="800" fill="{INK}">{val}</text>'
            f'<text x="{bx + bw/2:.1f}" y="{y0 + 12}" text-anchor="middle" font-size="8.0" font-weight="700" fill="{SLATE}">{label}</text>'
        )
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="{w/2}" y="16" text-anchor="middle" font-size="8.8" font-weight="800" fill="{INK}">Etkinlik Türlerine Göre Yıllık Program Sayıları</text>
  {"".join(y_lines)}
  <line x1="{x0}" y1="24" x2="{x0}" y2="{y0}" stroke="{SLATE}" stroke-width="1.2"/>
  <line x1="{x0}" y1="{y0}" x2="238" y2="{y0}" stroke="{SLATE}" stroke-width="1.2"/>
  {"".join(rects)}
  <text x="12" y="60" text-anchor="middle" font-size="7.0" font-weight="700" fill="{MUTED}" transform="rotate(-90 12 60)">Program</text>
</svg>'''
    save_svg("w13_ust_g8_s2.svg", svg)


def build_s3() -> None:
    """S3: Güneş Enerjili Lamba Modelleri (Daire + Eksik Sütun Grafiği)."""
    w, h = 258, 122
    cx, cy, r = 68, 66, 40
    slices = [
        ("L-1", 108, "108°", "#C7D2FE", "#4F46E5"),
        ("L-2", 72, "?", "#FDE68A", "#B45309"),
        ("L-3", 120, "120°", "#BBF7D0", "#15803D"),
        ("L-4", 60, "60°", "#FBCFE8", "#BE185D"),
    ]
    cur = 0.0
    pie_parts = []
    for name, deg, lbl, fill, stroke in slices:
        pie_parts.append(f'<path d="{pie_slice_path(cx, cy, r, cur, cur + deg)}" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>')
        mid = cur + deg / 2.0
        tx, ty = polar(cx, cy, r * 0.58, mid)
        pie_parts.append(
            f'<text x="{tx:.1f}" y="{ty - 2:.1f}" text-anchor="middle" font-size="7.8" font-weight="800" fill="{INK}">{name}</text>'
            f'<text x="{tx:.1f}" y="{ty + 7.5:.1f}" text-anchor="middle" font-size="7.8" font-weight="700" fill="{SLATE}">{lbl}</text>'
        )
        cur += deg

    # Sağ: Eksik sütun grafiği (yalnız L-3 = 60 net)
    bx0, by0 = 152, 92
    bh_max = 58
    bar_data = [
        ("L-1", 54, "#C7D2FE", "#4F46E5", False),
        ("L-2", 36, "#FDE68A", "#B45309", False),
        ("L-3", 60, "#BBF7D0", "#15803D", True),
        ("L-4", 30, "#FBCFE8", "#BE185D", False),
    ]
    bars = []
    for idx, (name, val, fill, stroke, known) in enumerate(bar_data):
        x = bx0 + 8 + idx * 23
        bw = 16
        if known:
            bh = (val / 70.0) * bh_max
            y = by0 - bh
            bars.append(
                f'<rect x="{x}" y="{y:.1f}" width="{bw}" height="{bh:.1f}" rx="2" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>'
                f'<text x="{x + bw/2:.1f}" y="{y - 3.5:.1f}" text-anchor="middle" font-size="7.8" font-weight="800" fill="#15803D">60</text>'
            )
        else:
            bh = 22
            y = by0 - bh
            bars.append(
                f'<rect x="{x}" y="{y:.1f}" width="{bw}" height="{bh:.1f}" rx="2" fill="#F1F5F9" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="2.5,2"/>'
                f'<text x="{x + bw/2:.1f}" y="{y + 13:.1f}" text-anchor="middle" font-size="8.0" font-weight="800" fill="{MUTED}">?</text>'
            )
        bars.append(f'<text x="{x + bw/2:.1f}" y="{by0 + 11}" text-anchor="middle" font-size="7.5" font-weight="700" fill="{SLATE}">{name}</text>')

    y60 = by0 - (60 / 70.0) * bh_max
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="68" y="16" text-anchor="middle" font-size="8.2" font-weight="800" fill="{INK}">Üretim Dağılımı</text>
  <line x1="128" y1="12" x2="128" y2="110" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,2"/>
  <text x="196" y="16" text-anchor="middle" font-size="8.2" font-weight="800" fill="{INK}">Üretim Adedi</text>
  {"".join(pie_parts)}
  <line x1="{bx0}" y1="{y60:.1f}" x2="246" y2="{y60:.1f}" stroke="{GRID}" stroke-width="0.7" stroke-dasharray="2.5,2"/>
  <text x="{bx0 - 4}" y="{y60 + 2.8:.1f}" text-anchor="end" font-size="7.6" font-weight="700" fill="{SLATE}">60</text>
  <text x="{bx0 - 4}" y="{by0 + 2.5:.1f}" text-anchor="end" font-size="7.6" font-weight="700" fill="{SLATE}">0</text>
  <line x1="{bx0}" y1="28" x2="{bx0}" y2="{by0}" stroke="{SLATE}" stroke-width="1.1"/>
  <line x1="{bx0}" y1="{by0}" x2="248" y2="{by0}" stroke="{SLATE}" stroke-width="1.1"/>
  {"".join(bars)}
  <text x="196" y="114" text-anchor="middle" font-size="6.8" font-weight="700" fill="{MUTED}">Sütun boyları ölçekli değildir</text>
</svg>'''
    save_svg("w13_ust_g8_s3.svg", svg)


def build_s4() -> None:
    """S4: 2025 ve 2026 Kooperatif Gelirleri (İki Daire Grafiği)."""
    w, h = 258, 128
    r = 35
    colors = {
        "Zeytinyağı": ("#BBF7D0", "#15803D"),
        "Bal": ("#FDE68A", "#B45309"),
        "Peynir": ("#BAE6FD", "#0284C7"),
        "Reçel": ("#FBCFE8", "#BE185D"),
    }
    def draw_pie(cx: float, cy: float, data: list[tuple[str, int]]) -> str:
        cur = 0.0
        parts = []
        for name, deg in data:
            fill, stroke = colors[name]
            parts.append(f'<path d="{pie_slice_path(cx, cy, r, cur, cur + deg)}" fill="{fill}" stroke="{stroke}" stroke-width="1.05"/>')
            tx, ty = polar(cx, cy, r * 0.62, cur + deg / 2.0)
            parts.append(f'<text x="{tx:.1f}" y="{ty + 2.8:.1f}" text-anchor="middle" font-size="7.6" font-weight="800" fill="{INK}">{deg}°</text>')
            cur += deg
        return "".join(parts)

    p25 = draw_pie(66, 62, [("Zeytinyağı", 120), ("Bal", 90), ("Peynir", 100), ("Reçel", 50)])
    p26 = draw_pie(192, 62, [("Zeytinyağı", 100), ("Bal", 60), ("Peynir", 120), ("Reçel", 80)])

    legend_items = []
    lx = 18
    for name, (fill, stroke) in colors.items():
        legend_items.append(
            f'<rect x="{lx}" y="108" width="9" height="9" rx="2" fill="{fill}" stroke="{stroke}" stroke-width="0.9"/>'
            f'<text x="{lx + 12}" y="115.5" font-size="7.4" font-weight="700" fill="{SLATE}">{name}</text>'
        )
        lx += 63 if name == "Zeytinyağı" else (42 if name == "Bal" else 52)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="66" y="15" text-anchor="middle" font-size="8.1" font-weight="800" fill="{INK}">2025 Yılı</text>
  <text x="66" y="24" text-anchor="middle" font-size="7.0" font-weight="700" fill="{MUTED}">Toplam: 360 000 TL</text>
  <line x1="129" y1="12" x2="129" y2="99" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="3,2"/>
  <text x="192" y="15" text-anchor="middle" font-size="8.1" font-weight="800" fill="{INK}">2026 Yılı</text>
  <text x="192" y="24" text-anchor="middle" font-size="7.0" font-weight="700" fill="{MUTED}">Toplam: 540 000 TL</text>
  {p25}
  {p26}
  <line x1="14" y1="103" x2="244" y2="103" stroke="#E2E8F0" stroke-width="0.8"/>
  {"".join(legend_items)}
</svg>'''
    save_svg("w13_ust_g8_s4.svg", svg)


def build_s5() -> None:
    """S5: Balıkçı Teknesi 4 Günlük Hamsi ve İstavrit Av Miktarları (Çizgi Grafiği)."""
    w, h = 254, 124
    x0, y0 = 36, 94
    chart_h = 62
    xs = [64, 114, 164, 214]
    days = ["Pzt", "Sal", "Çar", "Per"]
    hamsi = [60, 80, 40, 100]
    istavrit = [20, 40, 60, 80]

    def y_of(val: int) -> float:
        return y0 - (val / 100.0) * chart_h

    grid = []
    for v in (0, 20, 40, 60, 80, 100):
        yy = y_of(v)
        grid.append(
            f'<line x1="{x0}" y1="{yy:.1f}" x2="236" y2="{yy:.1f}" stroke="{GRID}" stroke-width="0.65" '
            f'{"stroke-dasharray=\"2.5,2\"" if v > 0 else ""}/>'
            f'<text x="{x0 - 5}" y="{yy + 2.8:.1f}" text-anchor="end" font-size="7.5" font-weight="700" fill="{SLATE}">{v}</text>'
        )
    for x, d in zip(xs, days):
        grid.append(
            f'<line x1="{x}" y1="30" x2="{x}" y2="{y0}" stroke="#E2E8F0" stroke-width="0.6"/>'
            f'<text x="{x}" y="{y0 + 11}" text-anchor="middle" font-size="7.8" font-weight="700" fill="{SLATE}">{d}</text>'
        )

    pts_h = " ".join(f"{x},{y_of(v):.1f}" for x, v in zip(xs, hamsi))
    pts_i = " ".join(f"{x},{y_of(v):.1f}" for x, v in zip(xs, istavrit))
    dots = []
    for x, vh, vi in zip(xs, hamsi, istavrit):
        dots.append(f'<circle cx="{x}" cy="{y_of(vh):.1f}" r="3.1" fill="#4F46E5" stroke="#EEF2FF" stroke-width="1"/>')
        dots.append(f'<circle cx="{x}" cy="{y_of(vi):.1f}" r="3.1" fill="#EA580C" stroke="#FFF7ED" stroke-width="1"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="{w/2}" y="15" text-anchor="middle" font-size="8.4" font-weight="800" fill="{INK}">Günlük Av Miktarları (kg)</text>
  <line x1="62" y1="23" x2="78" y2="23" stroke="#4F46E5" stroke-width="1.8"/>
  <circle cx="70" cy="23" r="2.3" fill="#4F46E5"/>
  <text x="83" y="25.5" font-size="7.2" font-weight="700" fill="{SLATE}">Hamsi</text>
  <line x1="138" y1="23" x2="154" y2="23" stroke="#EA580C" stroke-width="1.8" stroke-dasharray="4,2.5"/>
  <circle cx="146" cy="23" r="2.3" fill="#EA580C"/>
  <text x="159" y="25.5" font-size="7.2" font-weight="700" fill="{SLATE}">İstavrit</text>
  {"".join(grid)}
  <line x1="{x0}" y1="30" x2="{x0}" y2="{y0}" stroke="{SLATE}" stroke-width="1.15"/>
  <line x1="{x0}" y1="{y0}" x2="238" y2="{y0}" stroke="{SLATE}" stroke-width="1.15"/>
  <polyline points="{pts_h}" fill="none" stroke="#4F46E5" stroke-width="1.8"/>
  <polyline points="{pts_i}" fill="none" stroke="#EA580C" stroke-width="1.8" stroke-dasharray="4,2.5"/>
  {"".join(dots)}
  <text x="13" y="64" text-anchor="middle" font-size="7.0" font-weight="700" fill="{MUTED}" transform="rotate(-90 13 64)">Kütle (kg)</text>
</svg>'''
    save_svg("w13_ust_g8_s5.svg", svg)


def build_s7() -> None:
    """S7: 8 Üslü İfade Kartı (2x4 pastel kartlar)."""
    cards = [
        ("(-2)", "3", "#EEF2FF", "#4F46E5"),
        ("-2", "4", "#FEF3C7", "#B45309"),
        ("(-3)", "2", "#DCFCE7", "#15803D"),
        ("-3", "2", "#FCE7F3", "#BE185D"),
        ("(-1)", "8", "#E0F2FE", "#0284C7"),
        ("(-4)", "0", "#F3E8FF", "#7E22CE"),
        ("-(-3)", "2", "#FFEDD5", "#C2410C"),
        ("(-5)", "1", "#F1F5F9", "#475569"),
    ]
    w, h = 250, 74
    elems = []
    for idx, (base, exp, fill, stroke) in enumerate(cards):
        col = idx % 4
        row = idx // 4
        x = 11 + col * 58
        y = 9 + row * 31
        cx = x + 24
        cy = y + 17.5
        # Taban ve üs hizalı (tspan dy)
        dx_exp = 0.5
        elems.append(
            f'<rect x="{x}" y="{y}" width="50" height="25" rx="4.5" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>'
            f'<text x="{cx - 1.5:.1f}" y="{cy:.1f}" text-anchor="middle" font-size="10.2" font-weight="800" fill="{INK}">'
            f'{base}<tspan font-size="7.2" dy="-4.2" dx="{dx_exp}">{exp}</tspan></text>'
        )
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  {"".join(elems)}
</svg>'''
    save_svg("w13_ust_g8_s7.svg", svg)


def build_s9() -> None:
    """S9: Sayı doğrusu üzerinde 7 ile 8 arası ve orta bölge vurgusu."""
    w, h = 250, 58
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <!-- 7 ile 8 arası vurgulanan hedef bölge: 7,5 - 8 -->
  <rect x="130" y="21" width="90" height="10" rx="3" fill="#DCFCE7" stroke="#16A34A" stroke-width="0.9"/>
  <rect x="40" y="21" width="90" height="10" rx="3" fill="#EEF2FF" stroke="#818CF8" stroke-width="0.8"/>
  <!-- Ana sayı doğrusu -->
  <line x1="18" y1="26" x2="234" y2="26" stroke="{SLATE}" stroke-width="1.35"/>
  <polygon points="237,26 231,23 231,29" fill="{SLATE}"/>
  <polygon points="15,26 21,23 21,29" fill="{SLATE}"/>
  <!-- İşaret çizgileri -->
  <line x1="40" y1="18" x2="40" y2="34" stroke="{INK}" stroke-width="1.4"/>
  <line x1="130" y1="19" x2="130" y2="33" stroke="#15803D" stroke-width="1.2" stroke-dasharray="2.5,2"/>
  <line x1="220" y1="18" x2="220" y2="34" stroke="{INK}" stroke-width="1.4"/>
  <!-- Üst etiket -->
  <text x="175" y="16" text-anchor="middle" font-size="7.4" font-weight="800" fill="#15803D">8'e daha yakın bölge</text>
  <text x="85" y="16" text-anchor="middle" font-size="7.1" font-weight="700" fill="#4F46E5">7'ye daha yakın</text>
  <!-- Alt etiketler -->
  <text x="40" y="45" text-anchor="middle" font-size="8.6" font-weight="800" fill="{INK}">7 (√49)</text>
  <text x="130" y="45" text-anchor="middle" font-size="7.8" font-weight="800" fill="#15803D">7,5 (tam orta)</text>
  <text x="220" y="45" text-anchor="middle" font-size="8.6" font-weight="800" fill="{INK}">8 (√64)</text>
</svg>'''
    save_svg("w13_ust_g8_s9.svg", svg)


def build_s10() -> None:
    """S10: Doğa Kampı Atölyeleri (Daire Grafiği)."""
    w, h = 250, 102
    cx, cy, r = 68, 55, 37
    slices = [
        ("Okçuluk", 120, "120°", "#C7D2FE", "#4F46E5"),
        ("Yön Bulma", 90, "90°", "#BAE6FD", "#0284C7"),
        ("İlk Yardım", 90, "90°", "#BBF7D0", "#15803D"),
        ("Yıldız Gözlemi", 60, "?°", "#FDE68A", "#B45309"),
    ]
    cur = 0.0
    pie = []
    leg = []
    for i, (name, deg, lbl, fill, stroke) in enumerate(slices):
        pie.append(f'<path d="{pie_slice_path(cx, cy, r, cur, cur + deg)}" fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>')
        tx, ty = polar(cx, cy, r * 0.56, cur + deg / 2.0)
        pie.append(f'<text x="{tx:.1f}" y="{ty + 2.8:.1f}" text-anchor="middle" font-size="8.1" font-weight="800" fill="{INK}">{lbl}</text>')
        ly = 30 + i * 18
        leg.append(
            f'<rect x="132" y="{ly - 7}" width="11" height="11" rx="2.5" fill="{fill}" stroke="{stroke}" stroke-width="1.0"/>'
            f'<text x="148" y="{ly + 1.5}" font-size="8.0" font-weight="700" fill="{INK}">{name}</text>'
            f'<text x="236" y="{ly + 1.5}" text-anchor="end" font-size="7.6" font-weight="800" fill="{SLATE}">{lbl}</text>'
        )
        cur += deg

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="{w/2}" y="14" text-anchor="middle" font-size="8.4" font-weight="800" fill="{INK}">Doğa Kampı Atölye Seçim Dağılımı</text>
  {"".join(pie)}
  <line x1="122" y1="22" x2="122" y2="90" stroke="#E2E8F0" stroke-width="0.85" stroke-dasharray="3,2"/>
  {"".join(leg)}
</svg>'''
    save_svg("w13_ust_g8_s10.svg", svg)


def build_s12() -> None:
    """S12: İki kutudaki renkli düğmeler (açık pastel kutu kartları)."""
    w, h = 250, 68
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Quicksand, Arial, sans-serif">
  <rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="{BG_SOFT}" stroke="#CBD5E1" stroke-width="0.9"/>

  <!-- 1. Kutu -->
  <rect x="12" y="10" width="108" height="48" rx="6" fill="#FFFFFF" stroke="#6366F1" stroke-width="1.2"/>
  <rect x="12" y="10" width="108" height="16" rx="5" fill="#EEF2FF" stroke="#6366F1" stroke-width="1.0"/>
  <text x="66" y="21" text-anchor="middle" font-size="8.2" font-weight="800" fill="{INK}">1. Kutu</text>
  <circle cx="28" cy="40" r="7.5" fill="#BFDBFE" stroke="#2563EB" stroke-width="1.1"/>
  <text x="28" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">6</text>
  <text x="28" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Mavi</text>
  <circle cx="66" cy="40" r="7.5" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.1"/>
  <text x="66" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">4</text>
  <text x="66" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Sarı</text>
  <circle cx="104" cy="40" r="7.5" fill="#FECACA" stroke="#DC2626" stroke-width="1.1"/>
  <text x="104" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">2</text>
  <text x="104" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Kırmızı</text>

  <!-- 2. Kutu -->
  <rect x="130" y="10" width="108" height="48" rx="6" fill="#FFFFFF" stroke="#0D9488" stroke-width="1.2"/>
  <rect x="130" y="10" width="108" height="16" rx="5" fill="#CCFBF1" stroke="#0D9488" stroke-width="1.0"/>
  <text x="184" y="21" text-anchor="middle" font-size="8.2" font-weight="800" fill="{INK}">2. Kutu</text>
  <circle cx="146" cy="40" r="7.5" fill="#BFDBFE" stroke="#2563EB" stroke-width="1.1"/>
  <text x="146" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">5</text>
  <text x="146" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Mavi</text>
  <circle cx="184" cy="40" r="7.5" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.1"/>
  <text x="184" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">5</text>
  <text x="184" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Sarı</text>
  <circle cx="222" cy="40" r="7.5" fill="#FECACA" stroke="#DC2626" stroke-width="1.1"/>
  <text x="222" y="42.8" text-anchor="middle" font-size="8.0" font-weight="800" fill="{INK}">5</text>
  <text x="222" y="53.5" text-anchor="middle" font-size="6.3" font-weight="700" fill="{SLATE}">Kırmızı</text>
</svg>'''
    save_svg("w13_ust_g8_s12.svg", svg)


if __name__ == "__main__":
    build_s2()
    build_s3()
    build_s4()
    build_s5()
    build_s7()
    build_s9()
    build_s10()
    build_s12()
