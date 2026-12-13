#!/usr/bin/env python3
"""7. Sınıf (MAT.7.6.1) Yaprak Testi: Matematiksel Sağlama & Sıfır-Kayma SVG Üreticisi."""
from __future__ import annotations

import math
from fractions import Fraction
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def verify_all_questions() -> list[str]:
    """12 sorunun tamamını assertion'larla doğrular ve cevap anahtarını döndürür."""
    # S1: Nicel (sürekli) veri -> C (100 m koşu tamamlama süreleri)
    ans_1 = "C"

    # S2: 7 domates fidesi boy uzunlukları -> ortanca + açıklık
    s2_data = [14.2, 16.8, 13.5, 15.4, 18.1, 14.9, 16.0]
    s2_sorted = sorted(s2_data)
    s2_median = s2_sorted[len(s2_sorted) // 2]
    s2_range = round(s2_sorted[-1] - s2_sorted[0], 2)
    s2_total = round(s2_median + s2_range, 2)
    assert s2_median == 15.4
    assert s2_range == 4.6
    assert s2_total == 20.0
    ans_2 = "B"

    # S3: Daire grafiği 720 kitap -> Roman - Bilim
    total_books = 720
    deg_bilim, deg_tarih, deg_siir = 110, 85, 45
    deg_roman = 360 - (deg_bilim + deg_tarih + deg_siir)
    assert deg_roman == 120
    books_roman = total_books * deg_roman // 360
    books_bilim = total_books * deg_bilim // 360
    assert books_roman - books_bilim == 20
    ans_3 = "D"

    # S4: Sera sıcaklıkları 08.00-18.00 -> ortalama + en büyük ardışık artış
    temps = [14, 18, 25, 27, 22, 14]
    assert sum(temps) == 120
    mean_temp = sum(temps) // len(temps)
    assert mean_temp == 20
    diffs = [temps[i + 1] - temps[i] for i in range(len(temps) - 1)]
    max_increase = max(d for d in diffs if d > 0)
    assert max_increase == 7
    assert mean_temp + max_increase == 27
    ans_4 = "A"

    # S5: Kod derleme bekleme süreleri -> |aritmetik ortalama - ortanca|
    s5_data = [11, 13, 12, 14, 12, 15, 63]
    s5_sorted = sorted(s5_data)
    s5_median = s5_sorted[len(s5_sorted) // 2]
    s5_mean = sum(s5_data) // len(s5_data)
    assert s5_median == 13
    assert sum(s5_data) == 140
    assert s5_mean == 20
    assert abs(s5_mean - s5_median) == 7
    ans_5 = "C"

    # S6: Sıklık tablosu 80 öğrenci -> en az 3,0 km yürüyenler % kaç?
    groups = [16, 28, 24, 12]
    assert sum(groups) == 80
    at_least_3 = groups[2] + groups[3]
    assert at_least_3 == 36
    pct = Fraction(at_least_3, 80) * 100
    assert pct == 45
    ans_6 = "B"

    # S7: Tarım kooperatifi sütun -> daire grafiğinde Mercimek açısı
    crops = {"Buğday": 70, "Arpa": 45, "Mercimek": 40, "Nohut": 25}
    total_tons = sum(crops.values())
    assert total_tons == 180
    angle_mercimek = crops["Mercimek"] * 360 // total_tons
    assert angle_mercimek == 80
    ans_7 = "D"

    # S8: Yüzme seçmeleri -> en kısa ortalama ve en küçük açıklık (Arda)
    swimmers = {
        "Arda": (28.4, 1.2),
        "Bora": (28.7, 3.4),
        "Cem": (31.2, 1.5),
        "Deniz": (32.6, 1.3),
    }
    best_time = min(v[0] for v in swimmers.values())
    best_range = min(v[1] for v in swimmers.values())
    winners = [k for k, v in swimmers.items() if v == (best_time, best_range)]
    assert winners == ["Arda"]
    ans_8 = "A"

    # S9: İkili çizgi baraj -> en fazla fark olan ay (Mart: 52-41=11) ve Mayıs ort. ((45+39)/2=42)
    months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs"]
    baraj_a = [42, 46, 52, 48, 45]
    baraj_b = [38, 40, 41, 44, 39]
    abs_diffs = [abs(a - b) for a, b in zip(baraj_a, baraj_b)]
    max_diff_month = months[abs_diffs.index(max(abs_diffs))]
    may_avg = (baraj_a[-1] + baraj_b[-1]) / 2
    assert max_diff_month == "Mart"
    assert abs_diffs == [4, 6, 11, 4, 6]
    assert may_avg == 42.0
    ans_9 = "B"

    # S10: Okul şenliği anket -> 120 + 24 = 144 oy, Doğa Yürüyüşü 105° -> sonradan kaç oy?
    initial_votes = [42, 30, 26, 22]
    assert sum(initial_votes) == 120
    new_total = 120 + 24
    assert new_total == 144
    doga_new = new_total * 105 // 360
    assert doga_new == 42
    added_to_doga = doga_new - initial_votes[1]
    assert added_to_doga == 12
    ans_10 = "C"

    # S11: Elektrikli bisiklet batarya menzil -> 40 km ve üzeri oranının artışı
    bins_before = [10, 12, 10, 8]
    assert sum(bins_before) == 40
    ratio_before = Fraction(bins_before[2] + bins_before[3], 40)
    shift = bins_before[0] // 2
    assert shift == 5
    bins_after = [bins_before[0] - shift, bins_before[1], bins_before[2] + shift, bins_before[3]]
    ratio_after = Fraction(bins_after[2] + bins_after[3], 40)
    delta_ratio = ratio_after - ratio_before
    assert ratio_before == Fraction(9, 20)
    assert ratio_after == Fraction(23, 40)
    assert delta_ratio == Fraction(1, 8)
    ans_11 = "D"

    # S12: Zeytinyağı ilk 5 gün + 6. gün -> yeni medyan
    day5 = [120.5, 132.0, 138.0, 144.5, 155.0]
    assert sum(day5) == 690.0
    total_6 = 6 * 141.0
    day6_val = total_6 - sum(day5)
    assert day6_val == 156.0
    day6_sorted = sorted(day5 + [day6_val])
    median_6 = (day6_sorted[2] + day6_sorted[3]) / 2
    assert median_6 == 141.25
    ans_12 = "A"

    keys = [ans_1, ans_2, ans_3, ans_4, ans_5, ans_6, ans_7, ans_8, ans_9, ans_10, ans_11, ans_12]
    for opt in ("A", "B", "C", "D"):
        assert keys.count(opt) == 3, f"{opt} sayısı 3 olmalı, gelen: {keys.count(opt)}"
    return keys


def svg_header(w: int, h: int) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">\n'
        '  <defs>\n'
        '    <style>\n'
        '      .title { font-family: "Baloo 2", sans-serif; font-weight: 800; fill: #1E1B4B; }\n'
        '      .num   { font-family: "Baloo 2", sans-serif; font-weight: 800; }\n'
        '      .lbl   { font-family: "Quicksand", sans-serif; font-weight: 700; fill: #334155; }\n'
        '      .ax    { font-family: "Quicksand", sans-serif; font-weight: 700; fill: #475569; }\n'
        '    </style>\n'
        '  </defs>\n'
    )


def gen_s3_daire_kutuphane() -> None:
    w, h = 340, 106
    cx, cy, r = 74, 54, 44
    slices = [
        ("Bilim", 110, "#3730A3", "110°"),
        ("Tarih", 85, "#0D9488", "85°"),
        ("Şiir", 45, "#D97706", "45°"),
        ("Roman", 120, "#E11D48", "?"),
    ]
    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="1" y="1" width="{w-2}" height="{h-2}" rx="8" fill="#FAFCFF" stroke="#E2E8F0" stroke-width="1"/>')

    start_deg = -90.0
    for name, deg, color, label_in in slices:
        end_deg = start_deg + deg
        a1 = math.radians(start_deg)
        a2 = math.radians(end_deg)
        x1 = cx + r * math.cos(a1)
        y1 = cy + r * math.sin(a1)
        x2 = cx + r * math.cos(a2)
        y2 = cy + r * math.sin(a2)
        large = 1 if deg > 180 else 0
        d = f"M {cx:.2f} {cy:.2f} L {x1:.2f} {y1:.2f} A {r} {r} 0 {large} 1 {x2:.2f} {y2:.2f} Z"
        lines.append(f'  <path d="{d}" fill="{color}" stroke="#FFFFFF" stroke-width="1.6"/>')

        mid_rad = math.radians(start_deg + deg / 2.0)
        dist = r * (0.68 if deg <= 50 else 0.58)
        lx = cx + dist * math.cos(mid_rad)
        ly = cy + dist * math.sin(mid_rad) + 3.5
        fsize = "13" if label_in == "?" else "10.5"
        lines.append(
            f'  <text x="{lx:.2f}" y="{ly:.2f}" text-anchor="middle" class="num" font-size="{fsize}" fill="#FFFFFF">{label_in}</text>'
        )
        start_deg = end_deg

    # Lejant kutusu (sağ taraf)
    lx0, ly0, lw, lh = 138, 10, 190, 86
    lines.append(f'  <rect x="{lx0}" y="{ly0}" width="{lw}" height="{lh}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append(f'  <text x="{lx0 + lw/2:.1f}" y="{ly0 + 15}" text-anchor="middle" class="title" font-size="10.5">Kitap Türleri (Toplam: 720)</text>')
    lines.append(f'  <line x1="{lx0+10}" y1="{ly0+20}" x2="{lx0+lw-10}" y2="{ly0+20}" stroke="#E2E8F0" stroke-width="1"/>')

    for i, (name, deg, color, label_in) in enumerate(slices):
        ry = ly0 + 34 + i * 14
        deg_txt = f"{deg}°" if label_in != "?" else "?°"
        lines.append(f'  <rect x="{lx0 + 14}" y="{ry - 8}" width="9" height="9" rx="2" fill="{color}"/>')
        lines.append(f'  <text x="{lx0 + 30}" y="{ry}" class="lbl" font-size="10">{name}</text>')
        lines.append(f'  <text x="{lx0 + lw - 16}" y="{ry}" text-anchor="end" class="num" font-size="10" fill="{color}">{deg_txt}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "g7_s3_daire_kutuphane.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s4_cizgi_sera() -> None:
    w, h = 340, 106
    x_left, x_right = 40, 330
    y_bottom, y_top = 82, 22
    y_min, y_max = 10, 30

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    times = ["08.00", "10.00", "12.00", "14.00", "16.00", "18.00"]
    vals = [14, 18, 25, 27, 22, 14]
    xs = [54 + i * 46 for i in range(6)]
    ys = [map_y(v) for v in vals]

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="1" y="1" width="{w-2}" height="{h-2}" rx="8" fill="#FAFCFF" stroke="#E2E8F0" stroke-width="1"/>')
    lines.append(f'  <text x="12" y="14" class="title" font-size="10">Sıcaklık (°C)</text>')
    lines.append(f'  <text x="{x_right}" y="95" text-anchor="end" class="ax" font-size="9">Saat</text>')

    # Yatay kılavuzlar
    for tick in [10, 15, 20, 25, 30]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 10 else "#E2E8F0"
        sw = "1.2" if tick == 10 else "0.9"
        dash = "" if tick == 10 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9.5">{tick}</text>')

    # Y ekseni
    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    # Çizgi
    pts = " ".join(f"{x:.1f},{y:.2f}" for x, y in zip(xs, ys))
    lines.append(f'  <polyline points="{pts}" fill="none" stroke="#3730A3" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>')

    # Noktalar ve etiketler (çizgiye binmeyecek özel ofsetler)
    offsets = [(0, -8), (-4, -8), (-4, -8), (0, -8), (8, -7), (0, -8)]
    for x, y, t_lbl, val, (dx, dy) in zip(xs, ys, times, vals, offsets):
        lines.append(f'  <line x1="{x}" y1="{y_bottom}" x2="{x}" y2="{y_bottom + 3}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 13}" text-anchor="middle" class="ax" font-size="9.5">{t_lbl}</text>')
        lines.append(f'  <circle cx="{x}" cy="{y:.2f}" r="3.6" fill="#FFFFFF" stroke="#3730A3" stroke-width="2"/>')
        lines.append(f'  <text x="{x + dx}" y="{y + dy:.2f}" text-anchor="middle" class="num" font-size="10" fill="#1E1B4B">{val}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "g7_s4_cizgi_sera.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s7_sutun_tahil() -> None:
    w, h = 340, 106
    x_left, x_right = 40, 326
    y_bottom, y_top = 84, 24
    y_max = 80

    def map_y(val: float) -> float:
        return y_bottom - (val / y_max) * (y_bottom - y_top)

    items = [
        ("Buğday", 70, "#3730A3"),
        ("Arpa", 45, "#0D9488"),
        ("Mercimek", 40, "#E11D48"),
        ("Nohut", 25, "#D97706"),
    ]
    xs = [78, 148, 218, 288]
    bar_w = 34

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="1" y="1" width="{w-2}" height="{h-2}" rx="8" fill="#FAFCFF" stroke="#E2E8F0" stroke-width="1"/>')
    lines.append(f'  <text x="10" y="14" class="title" font-size="10">Kütle (ton)</text>')

    for tick in [0, 20, 40, 60, 80]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 0 else "#E2E8F0"
        sw = "1.2" if tick == 0 else "0.9"
        dash = "" if tick == 0 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9.5">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    for x, (name, val, col) in zip(xs, items):
        top_y = map_y(val)
        bh = y_bottom - top_y
        lines.append(f'  <rect x="{x - bar_w/2:.1f}" y="{top_y:.2f}" width="{bar_w}" height="{bh:.2f}" rx="3" fill="{col}"/>')
        lines.append(f'  <text x="{x}" y="{top_y - 4.5:.2f}" text-anchor="middle" class="num" font-size="10.5" fill="{col}">{val}</text>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 13}" text-anchor="middle" class="lbl" font-size="10">{name}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "g7_s7_sutun_tahil.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s9_ikili_cizgi_baraj() -> None:
    w, h = 340, 110
    x_left, x_right = 40, 326
    y_bottom, y_top = 88, 24
    y_min, y_max = 32, 56

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs"]
    baraj_a = [42, 46, 52, 48, 45]
    baraj_b = [38, 40, 41, 44, 39]
    xs = [64, 124, 184, 244, 304]

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="1" y="1" width="{w-2}" height="{h-2}" rx="8" fill="#FAFCFF" stroke="#E2E8F0" stroke-width="1"/>')
    lines.append(f'  <text x="10" y="14" class="title" font-size="10">Yükseklik (m)</text>')

    # Lejant (sağ üst)
    lines.append('  <line x1="158" y1="11" x2="176" y2="11" stroke="#3730A3" stroke-width="2.2"/>')
    lines.append('  <circle cx="167" cy="11" r="3" fill="#3730A3"/>')
    lines.append('  <text x="180" y="14" class="lbl" font-size="9.5" fill="#3730A3">A Barajı</text>')

    lines.append('  <line x1="242" y1="11" x2="260" y2="11" stroke="#EA580C" stroke-width="2.2" stroke-dasharray="4,2"/>')
    lines.append('  <rect x="248" y="8" width="6" height="6" fill="#EA580C"/>')
    lines.append('  <text x="264" y="14" class="lbl" font-size="9.5" fill="#EA580C">B Barajı</text>')

    for tick in [32, 38, 44, 50, 56]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 32 else "#E2E8F0"
        sw = "1.2" if tick == 32 else "0.9"
        dash = "" if tick == 32 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9.5">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    ys_a = [map_y(v) for v in baraj_a]
    ys_b = [map_y(v) for v in baraj_b]
    pts_a = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_a))
    pts_b = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_b))

    lines.append(f'  <polyline points="{pts_a}" fill="none" stroke="#3730A3" stroke-width="2.2" stroke-linejoin="round"/>')
    lines.append(f'  <polyline points="{pts_b}" fill="none" stroke="#EA580C" stroke-width="2.2" stroke-dasharray="5,2.5" stroke-linejoin="round"/>')

    for x, m, ya, yb, va, vb in zip(xs, months, ys_a, ys_b, baraj_a, baraj_b):
        lines.append(f'  <line x1="{x}" y1="{y_bottom}" x2="{x}" y2="{y_bottom + 3}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 13}" text-anchor="middle" class="lbl" font-size="9.5">{m}</text>')
        # A Barajı noktası (etiket daima üstte)
        lines.append(f'  <circle cx="{x}" cy="{ya:.2f}" r="3.4" fill="#FFFFFF" stroke="#3730A3" stroke-width="2"/>')
        lines.append(f'  <text x="{x}" y="{ya - 6.5:.2f}" text-anchor="middle" class="num" font-size="9.5" fill="#3730A3">{va}</text>')
        # B Barajı noktası (etiket daima altta)
        lines.append(f'  <rect x="{x - 3}" y="{yb - 3:.2f}" width="6" height="6" fill="#FFFFFF" stroke="#EA580C" stroke-width="2"/>')
        lines.append(f'  <text x="{x}" y="{yb + 12.5:.2f}" text-anchor="middle" class="num" font-size="9.5" fill="#C2410C">{vb}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "g7_s9_ikili_cizgi_baraj.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s11_histogram_pil() -> None:
    w, h = 340, 106
    x_left, x_right = 40, 326
    y_bottom, y_top = 82, 24
    y_max = 14

    def map_y(val: float) -> float:
        return y_bottom - (val / y_max) * (y_bottom - y_top)

    bins = [
        ("20–30", 10, "#4F46E5"),
        ("30–40", 12, "#0D9488"),
        ("40–50", 10, "#D97706"),
        ("50–60", 8, "#E11D48"),
    ]
    start_x = 48
    bin_w = 54

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="1" y="1" width="{w-2}" height="{h-2}" rx="8" fill="#FAFCFF" stroke="#E2E8F0" stroke-width="1"/>')
    lines.append(f'  <text x="10" y="14" class="title" font-size="10">Batarya Sayısı</text>')
    lines.append(f'  <text x="{x_right}" y="98" text-anchor="end" class="ax" font-size="9">Menzil (km)</text>')

    for tick in [0, 4, 8, 12]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 0 else "#E2E8F0"
        sw = "1.2" if tick == 0 else "0.9"
        dash = "" if tick == 0 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9.5">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    # Sürekli aralık vurgusu için bitişik sütunlar (histogram düzeni)
    for i, (rng, val, col) in enumerate(bins):
        bx = start_x + i * bin_w
        top_y = map_y(val)
        bh = y_bottom - top_y
        lines.append(f'  <rect x="{bx}" y="{top_y:.2f}" width="{bin_w}" height="{bh:.2f}" fill="{col}" stroke="#FFFFFF" stroke-width="1.4"/>')
        cx = bx + bin_w / 2
        lines.append(f'  <text x="{cx:.1f}" y="{top_y - 4.5:.2f}" text-anchor="middle" class="num" font-size="10.5" fill="{col}">{val}</text>')
        lines.append(f'  <text x="{cx:.1f}" y="{y_bottom + 13}" text-anchor="middle" class="lbl" font-size="9.5">{rng}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "g7_s11_histogram_pil.svg").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    keys = verify_all_questions()
    gen_s3_daire_kutuphane()
    gen_s4_cizgi_sera()
    gen_s7_sutun_tahil()
    gen_s9_ikili_cizgi_baraj()
    gen_s11_histogram_pil()
    print("Doğrulama OK! Cevap Anahtarı:", ",".join(keys))
    print("Üretilen SVG'ler:", [p.name for p in sorted(OUT_DIR.glob("g7_*.svg"))])


if __name__ == "__main__":
    main()
