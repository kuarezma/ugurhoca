#!/usr/bin/env python3
"""7. Sınıf 14. Hafta Test 3 (MAT.7.6.1): Matematiksel Sağlama & Sıfır-Kayma SVG Üreticisi."""
from __future__ import annotations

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


def calc_oms(vals: list[Fraction]) -> Fraction:
    m = calc_mean(vals)
    return sum((abs(v - m) for v in vals), Fraction(0)) / len(vals)


def verify_all_questions() -> list[str]:
    """12 sorunun matematiğini, şık benzersizliğini ve 3-3-3-3 dağılımını doğrular."""
    all_opts: list[tuple[str, list[str]]] = []

    # S1: 7 kırtasiye günlük defter gelirleri (TL) -> uç değer varken doğru ölçü: Ortanca (950 TL) = A
    s1_vals = [Fraction(x) for x in [800, 850, 900, 950, 1000, 1050, 4950]]
    assert calc_mean(s1_vals) == 1500
    assert calc_median(s1_vals) == 950
    assert max(s1_vals) - min(s1_vals) == 4150
    s1_opts = [
        "Ortanca (950 TL); çünkü 4950 TL'lik uç değer ortalamayı yukarı çeker.",
        "Aritmetik ortalama (1500 TL); çünkü uç değerlerden hiç etkilenmez.",
        "Açıklık (4150 TL); çünkü kırtasiyelerin tipik günlük gelirini verir.",
        "Tepe değer; çünkü her gelir birbirinden farklı olsa da ortalamayı verir.",
    ]
    ans_1 = "A"
    all_opts.append((ans_1, s1_opts))

    # S2: Bisiklet yolu anketi yanlı örneklem -> yeniden planlama (g maddesi) = C
    s2_opts = [
        "Anketi yalnız sabah saatlerinde tekrarlamak",
        "Ankete katılan kişi sayısını 60'tan 20'ye indirmek",
        "Örneklemi farklı mahallelerden bisiklet kullanan ve kullanmayanları kapsayacak biçimde genişletmek",
        "Toplanan yanıtlardan yalnızca olumlu olanları grafiğe aktarmak",
    ]
    ans_2 = "C"
    all_opts.append((ans_2, s2_opts))

    # S3: İkili nokta grafiği X ve Y kâğıt uçakları (m) -> hangisi yanlıştır? = D
    x_vals = [Fraction(x) for x in [6, 7, 8, 8, 9, 10]]
    y_vals = [Fraction(x) for x in [5, 7, 9, 9, 11, 13]]
    assert calc_mean(x_vals) == 8 and calc_mean(y_vals) == 9
    assert calc_median(x_vals) == 8 and calc_median(y_vals) == 9
    assert (max(x_vals) - min(x_vals)) == 4
    assert (max(y_vals) - min(y_vals)) == 8
    assert calc_oms(x_vals) == 1 and calc_oms(y_vals) == 2
    s3_opts = [
        "Y uçağının ortalama uçuş mesafesi X uçağından 1 m fazladır.",
        "X uçağının uçuş mesafelerinin açıklığı 4 m'dir.",
        "X uçağının ölçümleri ortalamasına Y uçağına göre daha yakındır.",
        "Her iki uçağın da uçuş mesafelerinin ortancası (medyanı) 8 m'dir.",
    ]
    ans_3 = "D"
    all_opts.append((ans_3, s3_opts))

    # S4: Yanıltıcı sütun grafiği (M=48 sa, N=52 sa; eksen 46'dan başlıyor) = B
    m_h, n_h, base_y = 48, 52, 46
    assert n_h - m_h == 4
    assert (n_h - base_y) // (m_h - base_y) == 3
    s4_opts = [
        "N pili, M pilinin tam 3 katı süre dayanmaktadır.",
        "Eksen 46'dan başladığı için 4 saatlik fark, grafikte 3 katmış gibi abartılmıştır.",
        "Eksen 0'dan başlarsa N pilinin yanma süresi 52 saatten 48 saate düşer.",
        "M ve N pillerinin gerçek yanma süreleri arasında 2 saat fark vardır.",
    ]
    ans_4 = "B"
    all_opts.append((ans_4, s4_opts))

    # S5: Satranç turnuvası Ege ve Mert 5'er maç hamle süreleri (sn) -> Ege OMS - Mert OMS
    ege = [Fraction(x) for x in [18, 22, 24, 26, 30]]
    mert = [Fraction(x) for x in [20, 23, 24, 25, 28]]
    assert calc_mean(ege) == calc_mean(mert) == 24
    ege_oms = calc_oms(ege)
    mert_oms = calc_oms(mert)
    assert ege_oms == Fraction(16, 5)  # 3,2
    assert mert_oms == Fraction(10, 5)  # 2,0
    assert ege_oms - mert_oms == Fraction(6, 5)  # 1,2
    s5_opts = ["0,6", "0,8", "1,0", "1,2"]
    ans_5 = "D"
    all_opts.append((ans_5, s5_opts))

    # S6: Fırın 5 ekmek + 305 g uç değer -> ortalama (+9) ve ortanca (+1) artışı = A
    bread_5 = [Fraction(x) for x in [248, 250, 250, 252, 255]]
    bread_6 = bread_5 + [Fraction(305)]
    assert calc_mean(bread_5) == 251 and calc_mean(bread_6) == 260
    assert calc_median(bread_5) == 250 and calc_median(bread_6) == 251
    assert calc_mean(bread_6) - calc_mean(bread_5) == 9
    assert calc_median(bread_6) - calc_median(bread_5) == 1
    s6_opts = ["9 g ve 1 g", "9 g ve 2 g", "10 g ve 1 g", "11 g ve 2 g"]
    ans_6 = "A"
    all_opts.append((ans_6, s6_opts))

    # S7: Seramik kursu 4 vazo (20, 22, 26, a) ort=24 -> OMS = 3 cm = C
    a_val = Fraction(4 * 24 - (20 + 22 + 26))
    assert a_val == 28
    vases = [Fraction(20), Fraction(22), Fraction(26), a_val]
    assert calc_mean(vases) == 24
    assert calc_oms(vases) == 3
    s7_opts = ["2", "2,5", "3", "4"]
    ans_7 = "C"
    all_opts.append((ans_7, s7_opts))

    # S8: Hatalı ölçüm düzeltme (52 -> 42 cm) -> OMS kaç cm azalır? = 2,4 cm = B
    g_wrong = [Fraction(x) for x in [34, 36, 38, 40, 52]]
    g_right = [Fraction(x) for x in [34, 36, 38, 40, 42]]
    assert calc_mean(g_wrong) == 40 and calc_oms(g_wrong) == Fraction(24, 5)
    assert calc_mean(g_right) == 38 and calc_oms(g_right) == Fraction(12, 5)
    assert calc_oms(g_wrong) - calc_oms(g_right) == Fraction(12, 5)  # 2,4
    s8_opts = ["2,0", "2,4", "3,2", "4,8"]
    ans_8 = "B"
    all_opts.append((ans_8, s8_opts))

    # S9: İkili çizgi grafiği Yayla ve Vadi rüzgâr hızları -> Yayla OMS + Vadi OMS = 3,6 = A
    yayla = [Fraction(x) for x in [22, 28, 30, 26, 24]]
    vadi = [Fraction(x) for x in [16, 17, 19, 18, 20]]
    assert calc_mean(yayla) == 26 and calc_oms(yayla) == Fraction(12, 5)
    assert calc_mean(vadi) == 18 and calc_oms(vadi) == Fraction(6, 5)
    assert calc_oms(yayla) + calc_oms(vadi) == Fraction(18, 5)  # 3,6
    s9_opts = ["3,6", "3,2", "2,8", "4,0"]
    ans_9 = "A"
    all_opts.append((ans_9, s9_opts))

    # S10: Kargo firması 4 güzergâh (ort <= 32 ve en küçük OMS) -> 4. Güzergâh = D
    routes = {
        "1. Güzergâh": (30, 30, 4.6),
        "2. Güzergâh": (36, 30, 5.4),
        "3. Güzergâh": (35, 35, 1.1),
        "4. Güzergâh": (31, 31, 1.5),
    }
    eligible = {k: v for k, v in routes.items() if v[0] <= 32}
    best_route = min(eligible, key=lambda k: eligible[k][2])
    assert best_route == "4. Güzergâh"
    s10_opts = ["1. Güzergâh", "2. Güzergâh", "3. Güzergâh", "4. Güzergâh"]
    ans_10 = "D"
    all_opts.append((ans_10, s10_opts))

    # S11: Kuzey ve Güney akvaryumları nokta grafiği -> bakım sonrası Güney yeni OMS / Kuzey OMS = 2 = B
    kuzey = [Fraction(x) for x in [23, 23, 24, 25, 25]]
    guney_old = [Fraction(x) for x in [20, 22, 24, 26, 28]]
    guney_new = [Fraction(x) for x in [22, 22, 24, 26, 26]]
    assert calc_mean(kuzey) == calc_mean(guney_old) == calc_mean(guney_new) == 24
    k_oms = calc_oms(kuzey)
    g_old_oms = calc_oms(guney_old)
    g_new_oms = calc_oms(guney_new)
    assert k_oms == Fraction(4, 5)       # 0,8
    assert g_old_oms == Fraction(12, 5)  # 2,4
    assert g_new_oms == Fraction(8, 5)   # 1,6
    assert g_new_oms / k_oms == 2
    s11_opts = ["1,5", "2", "2,5", "3"]
    ans_11 = "B"
    all_opts.append((ans_11, s11_opts))

    # S12: Resim atölyesi 5 öğrenci (28, 32, 34, 36, 70) -> 70 çıkarılıp yeni öğrenci eklenince ort=34 -> yeni OMS = 3,2 = C
    s12_old = [Fraction(x) for x in [28, 32, 34, 36, 70]]
    assert calc_mean(s12_old) == 40
    new_student = Fraction(5 * 34 - (28 + 32 + 34 + 36))
    assert new_student == 40
    s12_new = [Fraction(28), Fraction(32), Fraction(34), Fraction(36), new_student]
    assert calc_mean(s12_new) == 34
    assert calc_oms(s12_new) == Fraction(16, 5)  # 3,2
    s12_opts = ["2,4", "2,8", "3,2", "4,0"]
    ans_12 = "C"
    all_opts.append((ans_12, s12_opts))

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


def gen_s3_nokta_ucak() -> None:
    """S3: X ve Y kâğıt uçaklarının 6'şar denemedeki uçuş mesafeleri (m) ikili nokta grafiği."""
    w, h = 340, 114
    x_left, x_right = 58, 318
    y_x = 46
    y_y = 88
    ticks = list(range(5, 14))
    x_cnt = {5: 0, 6: 1, 7: 1, 8: 2, 9: 1, 10: 1, 11: 0, 12: 0, 13: 0}
    y_cnt = {5: 1, 6: 0, 7: 1, 8: 0, 9: 2, 10: 0, 11: 1, 12: 0, 13: 1}
    step = (x_right - x_left - 20) / (len(ticks) - 1)

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.5">Uçuş Mesafesi (m)</text>')
    lines.append(f'  <text x="{w-16}" y="19" text-anchor="end" class="ax" font-size="8.2">Her nokta 1 deneme</text>')

    # X ekseni
    lines.append(f'  <text x="16" y="{y_x - 2}" class="num" font-size="9.5" fill="#3730A3">X Uçağı</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_x}" x2="{x_right}" y2="{y_x}" stroke="#64748B" stroke-width="1.2"/>')

    # Y ekseni
    lines.append(f'  <text x="16" y="{y_y - 2}" class="num" font-size="9.5" fill="#B45309">Y Uçağı</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_y}" x2="{x_right}" y2="{y_y}" stroke="#64748B" stroke-width="1.2"/>')

    for i, t in enumerate(ticks):
        cx = x_left + 10 + i * step
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_x - 2.5}" x2="{cx:.1f}" y2="{y_x + 2.5}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_y - 2.5}" x2="{cx:.1f}" y2="{y_y + 2.5}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{cx:.1f}" y="{y_y + 14}" text-anchor="middle" class="ax" font-size="9">{t}</text>')

        for k in range(x_cnt[t]):
            cy = y_x - 10 - k * 11.5
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.0" fill="#E0E7FF" stroke="#3730A3" stroke-width="1.7"/>')
        for k in range(y_cnt[t]):
            cy = y_y - 10 - k * 11.5
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.0" fill="#FEF3C7" stroke="#B45309" stroke-width="1.7"/>')

    lines.append("</svg>\n")
    (OUT_DIR / "w14_s3_nokta_ucak.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s4_yaniltici_pil() -> None:
    """S4: Eksen 46'dan başlayan yanıltıcı sütun grafiği (M=48 sa, N=52 sa)."""
    w, h = 340, 114
    x_left, x_right = 52, 236
    y_bottom, y_top = 88, 32
    y_min, y_max = 46, 54

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.5">Yanma Süresi (saat)</text>')

    for tick in [46, 48, 50, 52, 54]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 46 else "#E2E8F0"
        sw = "1.2" if tick == 46 else "0.9"
        dash = "" if tick == 46 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    # M pili (48 saat) ve N pili (52 saat) - açık pastel dolgulu sütunlar
    bars = [
        ("M Pili", 48, 102, "#DBEAFE", "#1D4ED8"),
        ("N Pili", 52, 184, "#DCFCE7", "#15803D"),
    ]
    bar_w = 42
    for name, val, cx, fill_c, stroke_c in bars:
        top_y = map_y(val)
        bh = y_bottom - top_y
        lines.append(f'  <rect x="{cx - bar_w/2:.1f}" y="{top_y:.2f}" width="{bar_w}" height="{bh:.2f}" rx="3" fill="{fill_c}" stroke="{stroke_c}" stroke-width="1.6"/>')
        lines.append(f'  <text x="{cx}" y="{top_y - 4.5:.2f}" text-anchor="middle" class="num" font-size="9.8" fill="{stroke_c}">{val} sa</text>')
        lines.append(f'  <text x="{cx}" y="{y_bottom + 14}" text-anchor="middle" class="lbl" font-size="9.5">{name}</text>')

    # Sağ bilgi notu kutusu (açık zemin)
    lines.append('  <rect x="246" y="30" width="80" height="58" rx="6" fill="#FFFFFF" stroke="#F59E0B" stroke-width="1.1"/>')
    lines.append('  <text x="286" y="46" text-anchor="middle" class="title" font-size="8.5" fill="#B45309">Reklam İddiası</text>')
    lines.append('  <text x="286" y="61" text-anchor="middle" class="lbl" font-size="8.5">"N pili 3 kat</text>')
    lines.append('  <text x="286" y="74" text-anchor="middle" class="lbl" font-size="8.5">daha uzun!"</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "w14_s4_yaniltici_pil.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s9_ikili_cizgi_ruzgar() -> None:
    """S9: Yayla ve Vadi 5 günlük rüzgâr hızları (saatte km) ikili çizgi grafiği."""
    w, h = 340, 120
    x_left, x_right = 44, 322
    y_bottom, y_top = 94, 34
    y_min, y_max = 10, 34

    def map_y(val: float) -> float:
        return y_bottom - ((val - y_min) / (y_max - y_min)) * (y_bottom - y_top)

    days = ["Pzt", "Sal", "Çar", "Per", "Cum"]
    yayla = [22, 28, 30, 26, 24]
    vadi = [16, 17, 19, 18, 20]
    xs = [68, 126, 184, 242, 300]

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.5">Hız (saatte km)</text>')

    # Lejant
    lines.append('  <line x1="162" y1="16" x2="180" y2="16" stroke="#3730A3" stroke-width="2.2"/>')
    lines.append('  <circle cx="171" cy="16" r="3" fill="#3730A3"/>')
    lines.append('  <text x="184" y="19" class="lbl" font-size="9" fill="#3730A3">Yayla</text>')

    lines.append('  <line x1="238" y1="16" x2="256" y2="16" stroke="#0D9488" stroke-width="2.2" stroke-dasharray="4,2"/>')
    lines.append('  <rect x="244" y="13" width="6" height="6" fill="#0D9488"/>')
    lines.append('  <text x="260" y="19" class="lbl" font-size="9" fill="#0F766E">Vadi</text>')

    for tick in [10, 18, 26, 34]:
        yy = map_y(tick)
        stroke = "#64748B" if tick == 10 else "#E2E8F0"
        sw = "1.2" if tick == 10 else "0.9"
        dash = "" if tick == 10 else ' stroke-dasharray="3,2"'
        lines.append(f'  <line x1="{x_left}" y1="{yy:.2f}" x2="{x_right}" y2="{yy:.2f}" stroke="{stroke}" stroke-width="{sw}"{dash}/>')
        lines.append(f'  <text x="{x_left - 6}" y="{yy + 3.2:.2f}" text-anchor="end" class="ax" font-size="9">{tick}</text>')

    lines.append(f'  <line x1="{x_left}" y1="{y_top - 4}" x2="{x_left}" y2="{y_bottom}" stroke="#64748B" stroke-width="1.2"/>')

    ys_y = [map_y(v) for v in yayla]
    ys_v = [map_y(v) for v in vadi]
    pts_y = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_y))
    pts_v = " ".join(f"{x},{y:.2f}" for x, y in zip(xs, ys_v))

    lines.append(f'  <polyline points="{pts_y}" fill="none" stroke="#3730A3" stroke-width="2.2" stroke-linejoin="round"/>')
    lines.append(f'  <polyline points="{pts_v}" fill="none" stroke="#0D9488" stroke-width="2.2" stroke-dasharray="5,2.5" stroke-linejoin="round"/>')

    # Etiket konumları: kılavuz çizgilerine (88, 68, 48, 28) kesinlikle değmeyecek şekilde
    y_offs = [(0, -11.5), (0, -6.5), (0, -11.5), (0, -6.5), (0, -7.5)]
    v_offs = [(0, 12.0), (0, 13.0), (0, 13.5), (0, 13.0), (0, 14.5)]

    for x, d, yy, yv, vy, vv, (yx, yd), (vx, vd) in zip(xs, days, ys_y, ys_v, yayla, vadi, y_offs, v_offs):
        lines.append(f'  <line x1="{x}" y1="{y_bottom}" x2="{x}" y2="{y_bottom + 3}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{x}" y="{y_bottom + 14}" text-anchor="middle" class="lbl" font-size="9.5">{d}</text>')
        lines.append(f'  <circle cx="{x}" cy="{yy:.2f}" r="3.4" fill="#FFFFFF" stroke="#3730A3" stroke-width="2"/>')
        lines.append(f'  <text x="{x + yx}" y="{yy + yd:.2f}" text-anchor="middle" class="num" font-size="9.0" fill="#3730A3">{vy}</text>')
        lines.append(f'  <rect x="{x - 3}" y="{yv - 3:.2f}" width="6" height="6" fill="#FFFFFF" stroke="#0D9488" stroke-width="2"/>')
        lines.append(f'  <text x="{x + vx}" y="{yv + vd:.2f}" text-anchor="middle" class="num" font-size="9.0" fill="#0F766E">{vv}</text>')

    lines.append("</svg>\n")
    (OUT_DIR / "w14_s9_ikili_cizgi_ruzgar.svg").write_text("\n".join(lines), encoding="utf-8")


def gen_s11_nokta_akvaryum() -> None:
    """S11: Kuzey ve Güney akvaryumlarının 5 günlük su sıcaklıkları (°C) ikili nokta grafiği."""
    w, h = 340, 114
    x_left, x_right = 62, 318
    y_k = 46
    y_g = 88
    ticks = list(range(20, 29))
    k_cnt = {20: 0, 21: 0, 22: 0, 23: 2, 24: 1, 25: 2, 26: 0, 27: 0, 28: 0}
    g_cnt = {20: 1, 21: 0, 22: 1, 23: 0, 24: 1, 25: 0, 26: 1, 27: 0, 28: 1}
    step = (x_right - x_left - 20) / (len(ticks) - 1)

    lines = [svg_header(w, h)]
    lines.append(f'  <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="8" fill="#F0FDFA" stroke="#99F6E4" stroke-width="1"/>')
    lines.append('  <text x="16" y="19" class="title" font-size="9.5">Su Sıcaklığı (°C)</text>')
    lines.append(f'  <text x="{w-16}" y="19" text-anchor="end" class="ax" font-size="8.2">5 günlük ölçüm • İdeal: 24 °C</text>')

    lines.append(f'  <text x="16" y="{y_k - 2}" class="num" font-size="9.5" fill="#0F766E">Kuzey</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_k}" x2="{x_right}" y2="{y_k}" stroke="#64748B" stroke-width="1.2"/>')

    lines.append(f'  <text x="16" y="{y_g - 2}" class="num" font-size="9.5" fill="#BE123C">Güney</text>')
    lines.append(f'  <line x1="{x_left}" y1="{y_g}" x2="{x_right}" y2="{y_g}" stroke="#64748B" stroke-width="1.2"/>')

    for i, t in enumerate(ticks):
        cx = x_left + 10 + i * step
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_k - 2.5}" x2="{cx:.1f}" y2="{y_k + 2.5}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <line x1="{cx:.1f}" y1="{y_g - 2.5}" x2="{cx:.1f}" y2="{y_g + 2.5}" stroke="#64748B" stroke-width="1"/>')
        lines.append(f'  <text x="{cx:.1f}" y="{y_g + 14}" text-anchor="middle" class="ax" font-size="9">{t}</text>')

        for k in range(k_cnt[t]):
            cy = y_k - 10 - k * 11.5
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.0" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.7"/>')
        for k in range(g_cnt[t]):
            cy = y_g - 10 - k * 11.5
            lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.0" fill="#FFE4E6" stroke="#BE123C" stroke-width="1.7"/>')

    lines.append("</svg>\n")
    (OUT_DIR / "w14_s11_nokta_akvaryum.svg").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    keys = verify_all_questions()
    gen_s3_nokta_ucak()
    gen_s4_yaniltici_pil()
    gen_s9_ikili_cizgi_ruzgar()
    gen_s11_nokta_akvaryum()
    print("w14_g7 Sağlama OK! Cevap Anahtarı:", ",".join(keys))
    print("Üretilen SVG'ler:", [p.name for p in sorted(OUT_DIR.glob("w14_*.svg"))])


if __name__ == "__main__":
    main()
