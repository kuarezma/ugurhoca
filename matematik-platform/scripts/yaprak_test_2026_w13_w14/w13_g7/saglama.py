#!/usr/bin/env python3
"""7. Sınıf 13. Hafta Test 2 (MAT.7.6.1): Matematiksel Sağlama & Sıfır-Kayma SVG Üreticisi."""
from __future__ import annotations

from collections import Counter
from fractions import Fraction
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def calc_mean(vals: list[Fraction]) -> Fraction:
    return sum(vals, Fraction(0)) / len(vals)


def calc_median(vals: list[Fraction]) -> Fraction:
    s = sorted(vals)
    n = len(s)
    if n % 2 == 1:
        return s[n // 2]
    return (s[n // 2 - 1] + s[n // 2]) / 2


def calc_mode(vals: list[Fraction]) -> Fraction:
    cnt = Counter(vals)
    top_val, top_freq = cnt.most_common(1)[0]
    assert sum(1 for _, f in cnt.items() if f == top_freq) == 1
    return top_val


def calc_oms(vals: list[Fraction]) -> Fraction:
    m = calc_mean(vals)
    return sum((abs(v - m) for v in vals), Fraction(0)) / len(vals)


def verify_all_questions() -> list[str]:
    """12 sorunun matematiğini, şık benzersizliğini ve 3-3-3-3 dağılımını doğrular."""
    all_opts: list[tuple[str, list[str]]] = []

    # S1: Araştırma sorusu -> nicel (sürekli) veri = B (çam gövde çevre uzunlukları)
    s1_opts = [
        "Okul bahçesindeki ağaçların türleri nelerdir?",
        "Bahçedeki çam ağaçlarının gövde çevre uzunlukları kaç santimetredir?",
        "Okul bahçesinde toplam kaç adet çam ağacı vardır?",
        "Öğrencilerin en çok sevdiği ağaç türü hangisidir?",
    ]
    ans_1 = "B"
    all_opts.append((ans_1, s1_opts))

    # S2: Tarafsız veri toplama planı -> D
    s2_opts = [
        "Yalnızca bilgisayar kulübündeki 15 öğrenciye sormak",
        "Sadece kendi sınıfındaki en yakın 10 arkadaşıyla görüşmek",
        "Yalnızca hafta sonu oyun oynayan öğrencileri listelemek",
        "Her sınıf düzeyinden rastgele seçilen öğrencilerle hafta içi ve hafta sonu sürelerini kaydetmek",
    ]
    ans_2 = "D"
    all_opts.append((ans_2, s2_opts))

    # S3: Nokta grafiği 9 portakal kütlesi (g) -> mod + açıklık
    s3_vals = [Fraction(x) for x in [175, 180, 185, 185, 190, 195, 195, 195, 210]]
    assert len(s3_vals) == 9
    s3_mode = calc_mode(s3_vals)
    s3_range = max(s3_vals) - min(s3_vals)
    s3_res = s3_mode + s3_range
    assert s3_mode == 195
    assert s3_range == 35
    assert s3_res == 230
    s3_opts = ["230", "225", "220", "195"]
    ans_3 = "A"
    assert s3_opts[0] == str(int(s3_res))
    all_opts.append((ans_3, s3_opts))

    # S4: Çizgi grafiği 6 günlük yağış (mm) -> ortalama ve ortalamadan fazla yağış alan gün sayısı
    s4_vals = [Fraction(x) for x in [12, 18, 15, 24, 21, 18]]
    s4_mean = calc_mean(s4_vals)
    s4_above = sum(1 for v in s4_vals if v > s4_mean)
    assert s4_mean == 18
    assert s4_above == 2
    s4_opts = ["16 mm — 3 gün", "18 mm — 3 gün", "18 mm — 2 gün", "19 mm — 2 gün"]
    ans_4 = "C"
    assert s4_opts[2] == f"{int(s4_mean)} mm — {s4_above} gün"
    all_opts.append((ans_4, s4_opts))

    # S5: Koşu ısınma parkuru 5 sporcu (dk) -> OMS
    s5_vals = [Fraction(x) for x in [14, 17, 19, 20, 25]]
    s5_mean = calc_mean(s5_vals)
    s5_oms = calc_oms(s5_vals)
    assert s5_mean == 19
    assert s5_oms == Fraction(14, 5)
    assert float(s5_oms) == 2.8
    s5_opts = ["2,8", "3,2", "3,5", "11,0"]
    ans_5 = "A"
    all_opts.append((ans_5, s5_opts))

    # S6: Ayakkabı mağazası en çok satılan numara -> Tepe değer (mod) = D
    s6_opts = ["Açıklık", "Ortalama mutlak sapma", "Aritmetik ortalama", "Tepe değer (mod)"]
    ans_6 = "D"
    all_opts.append((ans_6, s6_opts))

    # S7: 6 deney tüpü sıvı hacimleri (mL) -> 42,4 çıkıp 48,4 gelince ortanca artışı
    s7_old = [Fraction("42.4"), Fraction("44.0"), Fraction("45.2"), Fraction("47.6"), Fraction("48.8"), Fraction("51.0")]
    s7_new = [Fraction("44.0"), Fraction("45.2"), Fraction("47.6"), Fraction("48.4"), Fraction("48.8"), Fraction("51.0")]
    med_old = calc_median(s7_old)
    med_new = calc_median(s7_new)
    med_diff = med_new - med_old
    assert med_old == Fraction("46.4")
    assert med_new == Fraction("48.0")
    assert med_diff == Fraction("1.6")
    s7_opts = ["1,0", "1,6", "2,4", "6,0"]
    ans_7 = "B"
    all_opts.append((ans_7, s7_opts))

    # S8: K ve L kahve paketleme makineleri (g) -> eşit ortalama/açıklık, daha tutarlı makine ve OMS
    k_vals = [Fraction(x) for x in [244, 249, 250, 251, 256]]
    l_vals = [Fraction(x) for x in [244, 246, 250, 254, 256]]
    assert calc_mean(k_vals) == calc_mean(l_vals) == 250
    assert (max(k_vals) - min(k_vals)) == (max(l_vals) - min(l_vals)) == 12
    k_oms = calc_oms(k_vals)
    l_oms = calc_oms(l_vals)
    assert k_oms == Fraction(14, 5)  # 2,8
    assert l_oms == Fraction(20, 5)  # 4,0
    assert k_oms < l_oms
    s8_opts = ["K makinesi — 2,4 g", "L makinesi — 2,8 g", "K makinesi — 2,8 g", "L makinesi — 4,0 g"]
    ans_8 = "C"
    all_opts.append((ans_8, s8_opts))

    # S9: Nokta grafiği 8 okçu hedef uzaklığı (cm) -> OMS
    s9_vals = [Fraction(x) for x in [4, 4, 6, 8, 8, 10, 12, 12]]
    assert len(s9_vals) == 8
    assert calc_mean(s9_vals) == 8
    s9_oms = calc_oms(s9_vals)
    assert s9_oms == Fraction(5, 2)  # 2,5
    s9_opts = ["1,5", "2,0", "2,25", "2,5"]
    ans_9 = "D"
    all_opts.append((ans_9, s9_opts))

    # S10: Bisikletçi 5 gün (18, 22, 22, 26, x) ortalama 23 -> açıklık + ortanca
    x_val = Fraction(5 * 23 - (18 + 22 + 22 + 26))
    assert x_val == 27
    s10_vals = [Fraction(18), Fraction(22), Fraction(22), Fraction(26), x_val]
    assert calc_mean(s10_vals) == 23
    s10_range = max(s10_vals) - min(s10_vals)
    s10_med = calc_median(s10_vals)
    assert s10_range == 9
    assert s10_med == 22
    assert s10_range + s10_med == 31
    s10_opts = ["31", "32", "27", "36"]
    ans_10 = "A"
    all_opts.append((ans_10, s10_opts))

    # S11: İkili çizgi grafiği P ve R okul servisleri yakıt (L) -> P OMS - R OMS
    p_vals = [Fraction(x) for x in [26, 30, 28, 34, 32]]
    r_vals = [Fraction(x) for x in [22, 24, 26, 22, 26]]
    assert calc_mean(p_vals) == 30
    assert calc_mean(r_vals) == 24
    p_oms = calc_oms(p_vals)
    r_oms = calc_oms(r_vals)
    assert p_oms == Fraction(12, 5)  # 2,4
    assert r_oms == Fraction(8, 5)   # 1,6
    assert p_oms - r_oms == Fraction(4, 5)  # 0,8
    s11_opts = ["0,4", "0,6", "0,8", "1,2"]
    ans_11 = "C"
    all_opts.append((ans_11, s11_opts))

    # S12: 7 keman öğrencisi haftalık çalışma süreleri (saat) -> 22 çıkarılınca ort. azalması / ortanca azalması
    s12_all = [Fraction(x) for x in [3, 4, 4, 5, 5, 6, 22]]
    s12_trim = [Fraction(x) for x in [3, 4, 4, 5, 5, 6]]
    m_all, m_trim = calc_mean(s12_all), calc_mean(s12_trim)
    med_all, med_trim = calc_median(s12_all), calc_median(s12_trim)
    assert m_all == 7 and m_trim == Fraction(9, 2)
    assert med_all == 5 and med_trim == Fraction(9, 2)
    ratio = (m_all - m_trim) / (med_all - med_trim)
    assert ratio == 5
    s12_opts = ["4", "5", "6", "7"]
    ans_12 = "B"
    all_opts.append((ans_12, s12_opts))

    # Şık benzersizliği ve 3-3-3-3 dağılım kontrolü
    keys: list[str] = []
    for idx, (ans, opts) in enumerate(all_opts, start=1):
        assert len(opts) == 4, f"S{idx}: 4 şık olmalı"
        assert len(set(opts)) == 4, f"S{idx}: şıklar benzersiz olmalı: {opts}"
        assert ans in ("A", "B", "C", "D")
        keys.append(ans)

    for opt in ("A", "B", "C", "D"):
        assert keys.count(opt) == 3, f"{opt} sayısı 3 olmalı, gelen: {keys.count(opt)}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık yasak: {keys}"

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


def gen_s3_nokta_portakal() -> None:
    """S3: 9 portakalın kütleleri (g) nokta grafiği."""
    w, h = 340, 100
    x_left, x_right = 24, 316
    y_axis = 74
    ticks = [175, 180, 185, 190, 195, 200, 205, 210]
    counts = {175: 1, 180: 1, 185: 2, 190: 1, 195: 3, 200: 0, 205: 0, 210: 1}
    step = (x_right - x_left - 24) / (len(ticks) - 1)

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append(f'  <text x="16" y="21" class="title" font-size="10">Portakal Kütleleri (g)</text>')
    lines.append(f'  <text x="{w-16}" y="21" text-anchor="end" class="ax" font-size="8.5">Her nokta 1 portakal</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_axis}" x2="{x_right}" y2="{y_axis}" stroke="#475569" stroke-width="1.3"/>')

    for i, t in enumerate(ticks):
        cx = x_left + 12 + i * step
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_axis - 3}" x2="{cx:.1f}" y2="{y_axis + 3}" stroke="#475569" stroke-width="1.1"/>')
        lines.append(f'  <text x="{cx:.1f}" y="{y_axis + 15}" text-anchor="middle" class="ax" font-size="9.5">{t}</text>')
        for k in range(counts[t]):
            cy = y_axis - 12 - k * 14
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.8" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.8"/>')

    lines.append("</svg>\n")
    (OUT_DIR / "w13_s3_nokta_portakal.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s4_cizgi_yagis() -> None:
    """S4: 6 günlük yağış miktarları (mm) çizgi grafiği."""
    w, h = 340, 114
    x_left, x_right = 44, 322
    y_bottom, y_top = 90, 30
    y_min, y_max = 6, 30

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"]
    vals = [12, 18, 15, 24, 21, 18]
    xs = [64 + i * 48 for i in range(6)]
    ys = [map_y(v) for v in vals]

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.5">Günlük Yağış (mm)</text>')

    for tick in [6, 12, 18, 24, 30]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 6 else "#E2E8F0"
        sw = "1.2" if tick == 6 else "0.9"
        dash = "" if tick == 6 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    pts = " ".join(f"{x:.1f},{y:.2f}" for x, y in zip(xs, ys))
    lines.append(f'  <polyline points="{pts}" fill="none" stroke="#0D9488" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>')

    # Etiket ofsetleri (yatay kılavuz çizgileri 30, 45, 60, 75, 90 arasına tam oturacak şekilde)
    offsets = [(0, -6.0), (0, -6.0), (0, 15.0), (0, -6.0), (0, 16.0), (0, -6.0)]
    for x, y, d_lbl, val, (dx, dy) in zip(xs, ys, days, vals, offsets):
        lines.append(f'  <line x1="{x}" y1="{y_bottom}" x2="{x}" y2="{y_bottom + 3}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 14}" text-anchor="middle" class="lbl" font-size="9.5">{d_lbl}</text>')
        lines.append(f'  <circle cx="{x}" cy="{y:.2f}" r="3.6" fill="#FFFFFF" stroke="#0D9488" stroke-width="2"/>')
        lines.append(f'  <text x="{x + dx}" y="{y + dy:.2f}" text-anchor="middle" class="num" font-size="9.4" fill="#0F766E">{val}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "w13_s4_cizgi_yagis.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s9_nokta_okculuk() -> None:
    """S9: 8 okçunun hedef merkezine uzaklıkları (cm) nokta grafiği."""
    w, h = 340, 96
    x_left, x_right = 26, 314
    y_axis = 70
    ticks = [4, 6, 8, 10, 12]
    counts = {4: 2, 6: 1, 8: 2, 10: 1, 12: 2}
    step = (x_right - x_left - 44) / (len(ticks) - 1)

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#FEFCE8" stroke="#FDE68A" stroke-width="1"/>')
    lines.append('  <text x="16" y="21" class="title" font-size="10">Hedefe Uzaklık (cm)</text>')
    lines.append(f'  <text x="{w-16}" y="21" text-anchor="end" class="ax" font-size="8.5">8 sporcu • 1 nokta = 1 atış</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_axis}" x2="{x_right}" y2="{y_axis}" stroke="#475569" stroke-width="1.3"/>')

    for i, t in enumerate(ticks):
        cx = x_left + 22 + i * step
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_axis - 3}" x2="{cx:.1f}" y2="{y_axis + 3}" stroke="#475569" stroke-width="1.1"/>')
        lines.append(f'  <text x="{cx:.1f}" y="{y_axis + 15}" text-anchor="middle" class="ax" font-size="9.5">{t} cm</text>')
        for k in range(counts[t]):
            cy = y_axis - 13 - k * 15
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="5.0" fill="#FEF3C7" stroke="#B45309" stroke-width="1.9"/>')

    lines.append("</svg>\n")
    (OUT_DIR / "w13_s9_nokta_okculuk.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s11_ikili_cizgi_yakit() -> None:
    """S11: P ve R okul servislerinin 5 günlük yakıt tüketimi (L) ikili çizgi grafiği."""
    w, h = 340, 118
    x_left, x_right = 44, 322
    y_bottom, y_top = 92, 32
    y_min, y_max = 16, 40

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    days = ["Pzt", "Sal", "Çar", "Per", "Cum"]
    p_vals = [26, 30, 28, 34, 32]
    r_vals = [22, 24, 26, 22, 26]
    xs = [68, 126, 184, 242, 300]

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.8">Yakıt (L)</text>')

    # Lejant
    lines.append('  <line x1="152" y1="16" x2="170" y2="16" stroke="#3730A3" stroke-width="2.2"/>')
    lines.append('  <circle cx="161" cy="16" r="3" fill="#3730A3"/>')
    lines.append('  <text x="174" y="19" class="lbl" font-size="9" fill="#3730A3">P Servisi</text>')

    lines.append('  <line x1="238" y1="16" x2="256" y2="16" stroke="#D97706" stroke-width="2.2" stroke-dasharray="4,2"/>')
    lines.append('  <rect x="244" y="13" width="6" height="6" fill="#D97706"/>')
    lines.append('  <text x="260" y="19" class="lbl" font-size="9" fill="#B45309">R Servisi</text>')

    for tick in [16, 24, 32, 40]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 16 else "#E2E8F0"
        sw = "1.2" if tick == 16 else "0.9"
        dash = "" if tick == 16 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    ys_p = [map_y(v) for v in p_vals]
    ys_r = [map_y(v) for v in r_vals]
    pts_p = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_p))
    pts_r = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_r))

    lines.append(f'  <polyline points="{pts_p}" fill="none" stroke="#3730A3" stroke-width="2.2" stroke-linejoin="round"/>')
    lines.append(f'  <polyline points="{pts_r}" fill="none" stroke="#D97706" stroke-width="2.2" stroke-dasharray="5,2.5" stroke-linejoin="round"/>')

    p_offs = [(0, -6.5), (0, -7.5), (0, -12.0), (0, -6.5), (0, -6.5)]
    r_offs = [(0, 12.5), (0, 12.5), (0, 14.5), (0, 12.5), (0, 14.5)]

    for x, d, yp, yr, vp, vr, (px, py), (rx, ry) in zip(xs, days, ys_p, ys_r, p_vals, r_vals, p_offs, r_offs):
        lines.append(f'  <line x1="{x}" y1="{y_bottom}" x2="{x}" y2="{y_bottom + 3}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 14}" text-anchor="middle" class="lbl" font-size="9.5">{d}</text>')
        lines.append(f'  <circle cx="{x}" cy="{yp:.2f}" r="3.4" fill="#FFFFFF" stroke="#3730A3" stroke-width="2"/>')
        lines.append(f'  <text x="{x + px}" y="{yp + py:.2f}" text-anchor="middle" class="num" font-size="9.0" fill="#3730A3">{vp}</text>')
        lines.append(f'  <rect x="{x - 3}" y="{yr - 3:.2f}" width="6" height="6" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/>')
        lines.append(f'  <text x="{x + rx}" y="{yr + ry:.2f}" text-anchor="middle" class="num" font-size="9.0" fill="#B45309">{vr}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "w13_s11_ikili_cizgi_yakit.svg").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    keys = verify_all_questions()
    gen_s3_nokta_portakal()
    gen_s4_cizgi_yagis()
    gen_s9_nokta_okculuk()
    gen_s11_ikili_cizgi_yakit()
    print("w13_g7 Sağlama OK! Cevap Anahtarı:", ",".join(keys))
    print("Üretilen SVG'ler:", [p.name for p in sorted(OUT_DIR.glob("w13_*.svg"))])


if __name__ == "__main__":
    main()
