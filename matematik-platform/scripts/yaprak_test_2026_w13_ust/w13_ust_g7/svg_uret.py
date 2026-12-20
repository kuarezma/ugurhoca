#!/usr/bin/env python3
"""7. Sınıf 13. Hafta Orta-Üst Düzey Yaprak Test 05 — Açık/Pastel Fotokopi Dostu SVG Üretici."""
from __future__ import annotations

from pathlib import Path

OUT = Path("/Users/ugurmac/Desktop/ugurhoca/matematik-platform/scripts/yaprak_test_2026_w13_ust/w13_ust_g7")
OUT.mkdir(parents=True, exist_ok=True)


def save_svg(name: str, content: str) -> None:
    forbidden = ["#0F172A", "#020617", "#1E293B", "#0f172a", "#020617", "#1e293b", "/"]
    # Allow closing tags </...>, self-closing />, and xmlns="http://..."
    cleaned = content.replace("http://www.w3.org/2000/svg", "")
    cleaned = cleaned.replace("</", "").replace("/>", "")
    for bad in ["#0F172A", "#020617", "#1E293B", "#0f172a", "#020617", "#1e293b"]:
        assert bad not in content, f"{name}: koyu renk yasak: {bad}"
    assert "/" not in cleaned, f"{name}: beklenmedik eğik çizgi tespit edildi!"
    (OUT / name).write_text(content.strip() + "\n", encoding="utf-8")
    print(f"Oluşturuldu: {OUT / name}")


def make_s3_line_beehive() -> None:
    # Aylık arı kovanı bal verimi (kg): Nis 6,5 | May 8,5 | Haz 13,0 | Tem 10,5 | Ağu 9,0
    # viewBox: 0 0 280 128 (>= 5px padding on all sides)
    vals = [("Nis", 6.5), ("May", 8.5), ("Haz", 13.0), ("Tem", 10.5), ("Ağu", 9.0)]
    x0, y0 = 42, 102
    pw, ph = 216, 72  # y=0 at 102, y=15 at 30
    y_max = 15.0

    def map_y(v: float) -> float:
        return y0 - (v / y_max) * ph

    def map_x(i: int) -> float:
        return x0 + 20 + i * 44

    grid_lines = []
    for tick in [0, 3, 6, 9, 12, 15]:
        ty = map_y(tick)
        col = "#CBD5E1" if tick > 0 else "#475569"
        sw = "0.7" if tick > 0 else "1.2"
        dash = ' stroke-dasharray="3,2"' if tick > 0 else ""
        grid_lines.append(f'<line x1="{x0}" y1="{ty:.1f}" x2="{x0 + pw}" y2="{ty:.1f}" stroke="{col}" stroke-width="{sw}"{dash}/>')
        grid_lines.append(f'<text x="{x0 - 6}" y="{ty + 3.2:.1f}" text-anchor="end" font-family="Arial, sans-serif" font-size="8.2" font-weight="700" fill="#334155">{tick}</text>')

    pts = [(map_x(i), map_y(v), lbl, v) for i, (lbl, v) in enumerate(vals)]
    poly_pts = " ".join(f"{x:.1f},{y:.1f}" for x, y, _, _ in pts)
    # Soft pastel area under line
    area_pts = f"{pts[0][0]:.1f},{y0} {poly_pts} {pts[-1][0]:.1f},{y0}"

    point_nodes = []
    for x, y, lbl, v in pts:
        v_txt = f"{v:.1f}".replace(".", ",")
        dy_lbl = -8 if v != 13.0 else -8
        point_nodes.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" fill="#FDE68A" stroke="#B45309" stroke-width="1.6"/>')
        point_nodes.append(f'<text x="{x:.1f}" y="{y + dy_lbl:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.2" font-weight="700" fill="#92400E">{v_txt}</text>')
        point_nodes.append(f'<text x="{x:.1f}" y="{y0 + 13}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" font-weight="700" fill="#334155">{lbl}</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 128" width="280" height="128">
  <rect x="6" y="6" width="268" height="116" rx="8" fill="#FFFBEB" stroke="#FCD34D" stroke-width="1.1"/>
  <text x="140" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#78350F">Aylık Bal Verimi (kg)</text>
  {"".join(grid_lines)}
  <line x1="{x0}" y1="28" x2="{x0}" y2="{y0}" stroke="#475569" stroke-width="1.2"/>
  <polygon points="{area_pts}" fill="#FEF3C7" opacity="0.65"/>
  <polyline points="{poly_pts}" fill="none" stroke="#D97706" stroke-width="2.1" stroke-linejoin="round"/>
  {"".join(point_nodes)}
  <text x="19" y="66" text-anchor="middle" transform="rotate(-90 19 66)" font-family="Arial, sans-serif" font-size="8" font-weight="700" fill="#475569">kg</text>
</svg>'''
    save_svg("w13_ust_g7_s3.svg", svg)


def make_s4_dotplot_park() -> None:
    # Şehir parkı yürüyüş parkuru (dk): 14,0(1), 14,5(1), 15,0(3), 16,0(1), 16,5(1), 18,0(1)
    counts = {14.0: 1, 14.5: 1, 15.0: 3, 15.5: 0, 16.0: 1, 16.5: 1, 17.0: 0, 17.5: 0, 18.0: 1}
    x0 = 28
    step = 28
    base_y = 82

    ticks = []
    dots = []
    for idx, val in enumerate([14.0, 14.5, 15.0, 15.5, 16.0, 16.5, 17.0, 17.5, 18.0]):
        x = x0 + idx * step
        ticks.append(f'<line x1="{x}" y1="{base_y - 3}" x2="{x}" y2="{base_y + 3.5}" stroke="#475569" stroke-width="1.1"/>')
        lbl = f"{val:.1f}".replace(".", ",") if val % 1 != 0 else f"{int(val)}"
        ticks.append(f'<text x="{x}" y="{base_y + 15}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.0" font-weight="700" fill="#334155">{lbl}</text>')
        for k in range(counts[val]):
            cy = base_y - 12 - k * 14
            dots.append(f'<circle cx="{x}" cy="{cy}" r="5.0" fill="#A5F3FC" stroke="#0E7490" stroke-width="1.4"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 118" width="280" height="118">
  <rect x="6" y="6" width="268" height="106" rx="8" fill="#ECFEFF" stroke="#67E8F9" stroke-width="1.1"/>
  <text x="140" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#155E75">Yürüyüş Parkuru Süreleri (dk)</text>
  <line x1="16" y1="{base_y}" x2="264" y2="{base_y}" stroke="#475569" stroke-width="1.4"/>
  {"".join(ticks)}
  {"".join(dots)}
  <text x="140" y="106" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.6" font-weight="700" fill="#475569">Her nokta 1 katılımcının süresini gösterir (Toplam 8 kişi)</text>
</svg>'''
    save_svg("w13_ust_g7_s4.svg", svg)


def make_s6_soap_bars() -> None:
    # 6 el yapımı sabun kalıbı: 95,6 | 97,0 | 98,2 | 100,6 | 102,2 | 105,2 (hedef 100 g ± 3,5 g)
    bars = [
        ("K1", "95,6 g", False),
        ("K2", "97,0 g", True),
        ("K3", "98,2 g", True),
        ("K4", "100,6 g", True),
        ("K5", "102,2 g", True),
        ("K6", "105,2 g", False),
    ]
    nodes = []
    for i, (code, mass, _valid) in enumerate(bars):
        col = i % 3
        row = i // 3
        bx = 16 + col * 84
        by = 30 + row * 38
        fill = "#F0F9FF"
        stroke = "#0284C7"
        dash = ""
        tcol = "#0C4A6E"
        nodes.append(f'<rect x="{bx}" y="{by}" width="76" height="30" rx="6" fill="{fill}" stroke="{stroke}" stroke-width="1.2"{dash}/>')
        nodes.append(f'<text x="{bx + 38}" y="{by + 11.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.6" font-weight="700" fill="#475569">{code}</text>')
        nodes.append(f'<text x="{bx + 38}" y="{by + 23.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.0" font-weight="700" fill="{tcol}">{mass}</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 276 116" width="276" height="116">
  <rect x="6" y="6" width="264" height="104" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.1"/>
  <text x="138" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.2" font-weight="700" fill="#334155">Sabun Kalıbı Kütle Ölçümleri (Hedef: 100 g)</text>
  {"".join(nodes)}
</svg>'''
    save_svg("w13_ust_g7_s6.svg", svg)


def make_s7_dual_train() -> None:
    # Kuzey: 2,0 | 4,0 | 4,0 | 4,0 | 6,0
    # Güney: 2,0 | 2,5 | 4,0 | 5,5 | 6,0
    kuzey = [2.0, 4.0, 4.0, 4.0, 6.0]
    guney = [2.0, 2.5, 4.0, 5.5, 6.0]
    x0, y0 = 38, 106
    pw, ph = 224, 66  # y=0 at 106, y=7 at 40
    y_max = 7.0

    def my(v: float) -> float:
        return y0 - (v / y_max) * ph

    def mx(i: int) -> float:
        return x0 + 22 + i * 45

    grid = []
    for t in [0, 2, 4, 6]:
        ty = my(t)
        col = "#CBD5E1" if t > 0 else "#475569"
        sw = "0.7" if t > 0 else "1.2"
        dash = ' stroke-dasharray="3,2"' if t > 0 else ""
        grid.append(f'<line x1="{x0}" y1="{ty:.1f}" x2="{x0 + pw}" y2="{ty:.1f}" stroke="{col}" stroke-width="{sw}"{dash}/>')
        grid.append(f'<text x="{x0 - 6}" y="{ty + 3.0:.1f}" text-anchor="end" font-family="Arial, sans-serif" font-size="8.0" font-weight="700" fill="#334155">{t}</text>')

    kp = " ".join(f"{mx(i):.1f},{my(v):.1f}" for i, v in enumerate(kuzey))
    gp = " ".join(f"{mx(i):.1f},{my(v):.1f}" for i, v in enumerate(guney))

    marks = []
    for i in range(5):
        x = mx(i)
        marks.append(f'<text x="{x:.1f}" y="{y0 + 13}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.8" font-weight="700" fill="#334155">{i + 1}. Sef.</text>')
        # Güney square
        gy = my(guney[i])
        marks.append(f'<rect x="{x - 3.0:.1f}" y="{gy - 3.0:.1f}" width="6.0" height="6.0" fill="#FED7AA" stroke="#C2410C" stroke-width="1.3"/>')
        # Kuzey circle
        ky = my(kuzey[i])
        marks.append(f'<circle cx="{x:.1f}" cy="{ky:.1f}" r="3.4" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="1.4"/>')
        # Distinct labels without overlap
        if i == 0:
            marks.append(f'<text x="{x:.1f}" y="{ky + 12:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#334155">2,0</text>')
        elif i == 1:
            marks.append(f'<text x="{x:.1f}" y="{ky - 7:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#1D4ED8">4,0</text>')
            marks.append(f'<text x="{x:.1f}" y="{gy + 12:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#C2410C">2,5</text>')
        elif i == 2:
            marks.append(f'<text x="{x:.1f}" y="{ky - 7:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#334155">4,0</text>')
        elif i == 3:
            marks.append(f'<text x="{x:.1f}" y="{gy - 7:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#C2410C">5,5</text>')
            marks.append(f'<text x="{x:.1f}" y="{ky + 12:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#1D4ED8">4,0</text>')
        elif i == 4:
            marks.append(f'<text x="{x:.1f}" y="{ky - 7:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.0" font-weight="700" fill="#334155">6,0</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 282 130" width="282" height="130">
  <rect x="6" y="6" width="270" height="118" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.1"/>
  <text x="141" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.0" font-weight="700" fill="#334155">İki Tren Hattının Varış Sapması (dk)</text>
  <line x1="66" y1="31" x2="84" y2="31" stroke="#1D4ED8" stroke-width="2.0"/>
  <circle cx="75" cy="31" r="2.8" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="1.2"/>
  <text x="89" y="34" font-family="Arial, sans-serif" font-size="7.4" font-weight="700" fill="#1D4ED8">Kuzey Hattı</text>
  <line x1="156" y1="31" x2="174" y2="31" stroke="#C2410C" stroke-width="1.8" stroke-dasharray="4,2"/>
  <rect x="162" y="28" width="5.5" height="5.5" fill="#FED7AA" stroke="#C2410C" stroke-width="1.2"/>
  <text x="179" y="34" font-family="Arial, sans-serif" font-size="7.4" font-weight="700" fill="#C2410C">Güney Hattı</text>
  {"".join(grid)}
  <line x1="{x0}" y1="38" x2="{x0}" y2="{y0}" stroke="#475569" stroke-width="1.2"/>
  <polyline points="{gp}" fill="none" stroke="#EA580C" stroke-width="1.8" stroke-dasharray="4,2.5"/>
  <polyline points="{kp}" fill="none" stroke="#2563EB" stroke-width="2.0"/>
  {"".join(marks)}
  <text x="17" y="73" text-anchor="middle" transform="rotate(-90 17 73)" font-family="Arial, sans-serif" font-size="7.6" font-weight="700" fill="#475569">dk</text>
</svg>'''
    save_svg("w13_ust_g7_s7.svg", svg)


def make_s10_misleading_bars() -> None:
    # Geri dönüşüm kâğıt kütlesi (kg): Eyl 400, Eki 404, Kas 408, Ara 416
    vals = [("Eyl", 400), ("Eki", 404), ("Kas", 408), ("Ara", 416)]

    # Left panel: Grafik I (y-axis starts at 396, ends at 420)
    def build_panel(ox: float, title: str, y_min: int, y_max: int, ticks: list[int], fill_bar: str, stroke_bar: str, bg: str, border: str) -> str:
        x_base = ox + 26
        y_bot = 100
        pw, ph = 94, 62
        out = [f'<rect x="{ox}" y="10" width="128" height="106" rx="6" fill="{bg}" stroke="{border}" stroke-width="1.0"/>']
        out.append(f'<text x="{ox + 64}" y="23" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.0" font-weight="700" fill="#334155">{title}</text>')
        for t in ticks:
            ty = y_bot - ((t - y_min) / (y_max - y_min)) * ph
            col = "#CBD5E1" if t != y_min else "#475569"
            sw = "0.6" if t != y_min else "1.1"
            out.append(f'<line x1="{x_base}" y1="{ty:.1f}" x2="{x_base + pw}" y2="{ty:.1f}" stroke="{col}" stroke-width="{sw}"/>')
            out.append(f'<text x="{x_base - 3}" y="{ty + 2.6:.1f}" text-anchor="end" font-family="Arial, sans-serif" font-size="6.8" font-weight="700" fill="#475569">{t}</text>')
        out.append(f'<line x1="{x_base}" y1="{y_bot - ph}" x2="{x_base}" y2="{y_bot}" stroke="#475569" stroke-width="1.1"/>')
        for i, (m, v) in enumerate(vals):
            bx = x_base + 7 + i * 22
            bh = ((v - y_min) / (y_max - y_min)) * ph
            by = y_bot - bh
            out.append(f'<rect x="{bx}" y="{by:.1f}" width="15" height="{bh:.1f}" rx="1.5" fill="{fill_bar}" stroke="{stroke_bar}" stroke-width="0.9"/>')
            out.append(f'<text x="{bx + 7.5}" y="{by - 3:.1f}" text-anchor="middle" font-family="Arial, sans-serif" font-size="6.4" font-weight="700" fill="#334155">{v}</text>')
            out.append(f'<text x="{bx + 7.5}" y="{y_bot + 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="6.8" font-weight="700" fill="#334155">{m}</text>')
        return "".join(out)

    p1 = build_panel(8, "Grafik I (kg)", 396, 420, [396, 404, 412, 420], "#BAE6FD", "#0284C7", "#F0F9FF", "#7DD3FC")
    p2 = build_panel(144, "Grafik II (kg)", 0, 500, [0, 250, 500], "#C7D2FE", "#4338CA", "#EEF2FF", "#A5B4FC")

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 124" width="280" height="124">
  {p1}
  {p2}
</svg>'''
    save_svg("w13_ust_g7_s10.svg", svg)


def make_s11_apricot_strips() -> None:
    # K: 494, 499, 500, 502, 505
    # L: 497, 498, 501, 501, 503
    # M: 498, 500, 501, 502, 504
    groups = [
        ("K", [494, 499, 500, 502, 505], "#2563EB", "#DBEAFE", 42),
        ("L", [497, 498, 501, 501, 503], "#7C3AED", "#EDE9FE", 69),
        ("M", [498, 500, 501, 502, 504], "#0D9488", "#CCFBF1", 96),
    ]
    x0 = 42  # 492 g
    x1 = 258 # 506 g (span 14 g -> 15.42 px per g)

    def mx(v: float) -> float:
        return x0 + (v - 492) / 14.0 * (x1 - x0)

    ticks = []
    for t in [492, 494, 496, 498, 500, 502, 504, 506]:
        tx = mx(t)
        ticks.append(f'<line x1="{tx:.1f}" y1="30" x2="{tx:.1f}" y2="104" stroke="#E2E8F0" stroke-width="0.7"/>')
        ticks.append(f'<text x="{tx:.1f}" y="116" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.2" font-weight="700" fill="#475569">{t}</text>')

    target_x = mx(500)
    rows = []
    for lbl, vals, stroke, fill, ry in groups:
        rows.append(f'<text x="20" y="{ry + 3}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.6" font-weight="700" fill="{stroke}">{lbl}</text>')
        rows.append(f'<line x1="{x0}" y1="{ry}" x2="{x1}" y2="{ry}" stroke="#94A3B8" stroke-width="1.0"/>')
        seen: dict[int, int] = {}
        for v in vals:
            cnt = seen.get(v, 0)
            seen[v] = cnt + 1
            cx = mx(v)
            cy = ry - cnt * 8.2
            rows.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.6" fill="{fill}" stroke="{stroke}" stroke-width="1.3"/>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 128" width="280" height="128">
  <rect x="6" y="6" width="268" height="116" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.1"/>
  <text x="148" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.8" font-weight="700" fill="#334155">Tedarikçi Paket Kütleleri (g) — Hedef: 500 g</text>
  {"".join(ticks)}
  <line x1="{target_x:.1f}" y1="28" x2="{target_x:.1f}" y2="104" stroke="#3730A3" stroke-width="1.2" stroke-dasharray="3.5,2.5"/>
  {"".join(rows)}
</svg>'''
    save_svg("w13_ust_g7_s11.svg", svg)


if __name__ == "__main__":
    make_s3_line_beehive()
    make_s4_dotplot_park()
    make_s6_soap_bars()
    make_s7_dual_train()
    make_s10_misleading_bars()
    make_s11_apricot_strips()
