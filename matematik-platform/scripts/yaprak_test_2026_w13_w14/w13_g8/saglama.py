#!/usr/bin/env python3
"""
8. Sınıf — 13. Hafta Ek Yeni Test (w13_g8)
Matematiksel Sağlama ve Baskı/Fotokopi Dostu Sıfır-Kayma SVG Üretici
Kazanımlar: M.8.4.1.2 (5 soru), M.8.5.1.1 (4 soru), M.8.5.1.2 (3 soru)
"""
from __future__ import annotations

import math
from collections import Counter
from fractions import Fraction
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def polar(cx: float, cy: float, r: float, deg_from_top: float) -> tuple[float, float]:
    """Saat 12 yönünü 0° kabul edip saat yönünde ilerleyen kutupsal koordinat."""
    rad = math.radians(deg_from_top - 90.0)
    return cx + r * math.cos(rad), cy + r * math.sin(rad)


def wedge_path(cx: float, cy: float, r: float, a0: float, a1: float) -> str:
    x0, y0 = polar(cx, cy, r, a0)
    x1, y1 = polar(cx, cy, r, a1)
    large_arc = 1 if (a1 - a0) > 180.0 else 0
    return f"M {cx:.2f} {cy:.2f} L {x0:.2f} {y0:.2f} A {r:.2f} {r:.2f} 0 {large_arc} 1 {x1:.2f} {y1:.2f} Z"


def verify_all_questions() -> list[str]:
    """12 sorunun tüm hesaplarını, 4 şık farklılığını ve 3-3-3-3 dağılımını doğrular."""
    answers: dict[int, tuple[str, list[object], object]] = {}

    # S1 (M.8.4.1.2): Spor kulüpleri -> Voleybol - Masa Tenisi merkez açı farkı
    basketbol, voleybol, masa_tenisi, satranc = 45, 60, 30, 45
    toplam_s1 = basketbol + voleybol + masa_tenisi + satranc
    assert toplam_s1 == 180
    aci_voleybol = Fraction(360 * voleybol, toplam_s1)
    aci_masa = Fraction(360 * masa_tenisi, toplam_s1)
    s1_ans = aci_voleybol - aci_masa
    assert s1_ans == 60
    answers[1] = ("B", [45, 60, 75, 90], int(s1_ans))

    # S2 (M.8.4.1.2): Fidan satışı sütun grafiği -> Salı + Çarşamba merkez açıları toplamı
    pzt, sal, car, per = 36, 54, 72, 18
    toplam_s2 = pzt + sal + car + per
    assert toplam_s2 == 180
    s2_ans = Fraction(360 * (sal + car), toplam_s2)
    assert s2_ans == 252
    answers[2] = ("D", [198, 216, 234, 252], int(s2_ans))

    # S3 (M.8.5.1.1): 1..36 arası 36'nın doğal sayı çarpanları -> olası durum sayısı
    carpanlar_36 = [d for d in range(1, 37) if 36 % d == 0]
    assert carpanlar_36 == [1, 2, 3, 4, 6, 9, 12, 18, 36]
    s3_ans = len(carpanlar_36)
    assert s3_ans == 9
    answers[3] = ("A", [9, 8, 10, 12], s3_ans)

    # S4 (M.8.5.1.2): 7 siyah, 11 yeşil, 9 turuncu kalem -> çıkarma sonrası turuncu > yeşil = siyah
    siyah0, yesil0, turuncu0 = 7, 11, 9
    min_cikarilan = 10**9
    for ds in range(siyah0 + 1):
        for dy in range(yesil0 + 1):
            for dt in range(turuncu0 + 1):
                s, y, t = siyah0 - ds, yesil0 - dy, turuncu0 - dt
                if y == s and t > y and s >= 0:
                    min_cikarilan = min(min_cikarilan, ds + dy + dt)
    assert min_cikarilan == 4
    answers[4] = ("C", [2, 3, 4, 6], min_cikarilan)

    # S5 (M.8.5.1.1): 12..45 (dâhil) hem 2'ye hem 3'e tam bölünen sayılar -> olası durum sayısı
    kat6 = [n for n in range(12, 46) if n % 2 == 0 and n % 3 == 0]
    assert kat6 == [12, 18, 24, 30, 36, 42]
    s5_ans = len(kat6)
    assert s5_ans == 6
    answers[5] = ("D", [3, 4, 5, 6], s5_ans)

    # S6 (M.8.5.1.2): 15 roman, 12 öykü, şiir -> 12 < şiir < 15 -> toplam kitap sayısı hangisi olabilir?
    olasi_toplamlar = {15 + 12 + siir for siir in range(13, 15)}
    assert olasi_toplamlar == {40, 41}
    siklar_s6 = [41, 39, 42, 44]
    gecerli_s6 = [x for x in siklar_s6 if x in olasi_toplamlar]
    assert gecerli_s6 == [41]
    answers[6] = ("A", siklar_s6, 41)

    # S7 (M.8.4.1.2): Sera çizgi grafiği -> haftalık toplam ürün daire grafiği en çok - en az açı farkı
    domates = [40, 55, 35, 50]
    salatalik = [30, 45, 50, 55]
    haftalik = [d + s for d, s in zip(domates, salatalik)]
    assert haftalik == [70, 100, 85, 105]
    assert sum(haftalik) == 360
    s7_ans = Fraction(360 * (max(haftalik) - min(haftalik)), sum(haftalik))
    assert s7_ans == 35
    answers[7] = ("C", [25, 30, 35, 40], int(s7_ans))

    # S8 (M.8.4.1.2): 720 L meyve suyu deposu (daire: 140°, 120°, 100°) - satılan sütun (140, 60, 40) -> kalan Portakal açısı
    toplam_l = 720
    elma_b = Fraction(toplam_l * 140, 360)
    port_b = Fraction(toplam_l * 120, 360)
    visne_b = Fraction(toplam_l * 100, 360)
    assert (elma_b, port_b, visne_b) == (280, 240, 200)
    elma_k = elma_b - 140
    port_k = port_b - 60
    visne_k = visne_b - 40
    assert (elma_k, port_k, visne_k) == (140, 180, 160)
    toplam_k = elma_k + port_k + visne_k
    assert toplam_k == 480
    s8_ans = Fraction(360 * port_k, toplam_k)
    assert s8_ans == 135
    answers[8] = ("B", [120, 135, 144, 150], int(s8_ans))

    # S9 (M.8.5.1.1): 40 ile 95 arasında (hariç) 5'e bölünen, rakamları farklı doğal sayılar -> olası durum sayısı
    s9_sayilar = [n for n in range(41, 95) if n % 5 == 0 and len(set(str(n))) == len(str(n))]
    assert s9_sayilar == [45, 50, 60, 65, 70, 75, 80, 85, 90]
    s9_ans = len(s9_sayilar)
    assert s9_ans == 9
    answers[9] = ("D", [6, 7, 8, 9], s9_ans)

    # S10 (M.8.4.1.2): Grafik türlerinin üstün ve zayıf yönleri (A yanlış: toplam bilinmeden gerçek sayısal değer bulunmaz)
    answers[10] = ("A", ["A_yanlis", "B_dogru", "C_dogru", "D_dogru"], "A_yanlis")

    # S11 (M.8.5.1.1): Kareköklü kartlar {√18, √24, √32, √45, √50, √72, √75, √98} içinden √2 ile çarpımı doğal sayı olanlar
    kartlar_s11 = [18, 24, 32, 45, 50, 72, 75, 98]
    uygun_s11 = [x for x in kartlar_s11 if math.isqrt(2 * x) ** 2 == 2 * x]
    assert uygun_s11 == [18, 32, 50, 72, 98]
    s11_ans = len(uygun_s11)
    assert s11_ans == 5
    answers[11] = ("B", [4, 5, 6, 7], s11_ans)

    # S12 (M.8.5.1.2): K, L, M, N tüp düzenekleri -> I, II, III doğru; IV yanlış (6 < 4+2 yanlış, eşit)
    duz = {
        "K": (4, 3, 5),  # mavi, sarı, yeşil
        "L": (5, 5, 2),
        "M": (3, 6, 3),
        "N": (6, 4, 2),
    }
    p1 = duz["K"][2] > duz["K"][0]  # 5 > 4 -> True
    p2 = duz["L"][0] == duz["L"][1]  # 5 == 5 -> True
    p3 = duz["M"][1] > duz["M"][0] and duz["M"][1] > duz["M"][2]  # 6 > 3 -> True
    p4 = duz["N"][0] < (duz["N"][1] + duz["N"][2])  # 6 < 6 -> False
    assert (p1, p2, p3, p4) == (True, True, True, False)
    answers[12] = ("C", ["I ve II", "II ve III", "I, II ve III", "I, II, III ve IV"], "I, II ve III")

    # Genel kontroller: 4 şık farklı, doğru şık eşleşmesi, 3-3-3-3 dağılımı, arka arkaya 3 aynı yok
    harfler = ["A", "B", "C", "D"]
    keys: list[str] = []
    for q in range(1, 13):
        dogru, siklar, beklenen = answers[q]
        assert len(siklar) == 4, f"S{q} 4 şık içermeli"
        assert len(set(siklar)) == 4, f"S{q} şıkları birbirinden farklı olmalı: {siklar}"
        idx = harfler.index(dogru)
        assert siklar[idx] == beklenen, f"S{q} doğru şık uyuşmuyor: {siklar[idx]} != {beklenen}"
        keys.append(dogru)

    sayim = Counter(keys)
    assert sayim == {"A": 3, "B": 3, "C": 3, "D": 3}, f"Dengesiz cevap anahtarı: {sayim}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık: {keys}"

    return keys


def make_s2_svg() -> None:
    """S2: Fidanlıkta 4 günde satılan fidan sayıları — açık zeminli sütun grafiği."""
    w, h = 270, 128
    x_origin, y_base, y_top = 46, 102, 34
    max_val = 72
    scale = (y_base - y_top) / max_val
    bars = [
        ("Pzt", 36, "#BFDBFE", "#1D4ED8"),
        ("Sal", 54, "#DDD6FE", "#6D28D9"),
        ("Çar", 72, "#BBF7D0", "#15803D"),
        ("Per", 18, "#FDE68A", "#B45309"),
    ]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
        f'  <text x="{w/2:.1f}" y="17" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.2" font-weight="700" fill="#1E1B4B">Günlere Göre Satılan Fidan Sayıları</text>',
    ]

    # Yatay kılavuz çizgileri ve y-ekseni değerleri (18'in katları -> etiketler çizgilere değmez)
    for val in (0, 18, 36, 54, 72):
        y = y_base - val * scale
        dash = ' stroke-dasharray="3,3"' if val > 0 else ""
        col = "#E2E8F0" if val > 0 else "#475569"
        sw = "0.7" if val > 0 else "1.1"
        parts.append(f'  <line x1="{x_origin}" y1="{y:.1f}" x2="252" y2="{y:.1f}" stroke="{col}" stroke-width="{sw}"{dash}/>')
        parts.append(f'  <text x="{x_origin-6}" y="{y+3.0:.1f}" text-anchor="end" font-family="Quicksand, Arial, sans-serif" font-size="8.0" font-weight="700" fill="#475569">{val}</text>')

    # Y ekseni
    parts.append(f'  <line x1="{x_origin}" y1="{y_top-4}" x2="{x_origin}" y2="{y_base}" stroke="#475569" stroke-width="1.1"/>')

    # Sütunlar
    slot_w = 48
    bar_w = 26
    for i, (gun, val, fill_c, stroke_c) in enumerate(bars):
        bx = x_origin + 14 + i * slot_w
        bh = val * scale
        by = y_base - bh
        cx = bx + bar_w / 2
        parts.append(f'  <rect x="{bx:.1f}" y="{by:.1f}" width="{bar_w}" height="{bh:.1f}" rx="3" fill="{fill_c}" stroke="{stroke_c}" stroke-width="1.1"/>')
        parts.append(f'  <text x="{cx:.1f}" y="{by-4.5:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.2" font-weight="700" fill="{stroke_c}">{val}</text>')
        parts.append(f'  <text x="{cx:.1f}" y="{y_base+14:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.4" font-weight="700" fill="#1E293B">{gun}</text>')

    parts.append("</svg>")
    (OUT_DIR / "w13_s2_sutun_fidan.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s7_svg() -> None:
    """S7: Serada 4 haftada toplanan domates ve salatalık miktarları (kg) — çizgi grafiği."""
    w, h = 284, 136
    x0, y_base, y_top = 42, 104, 34
    scale = 1.0  # 1 kg = 1 px (0->104, 20->84, 40->64, 60->44)
    xs = [68, 126, 184, 242]
    dom = [40, 55, 35, 50]
    sal = [30, 45, 50, 55]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
        '  <text x="142" y="18" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.2" font-weight="700" fill="#1E1B4B">Haftalık Toplanan Ürün Miktarları (kg)</text>',
        '  <circle cx="88" cy="28" r="3.2" fill="#DC2626"/>',
        '  <text x="95" y="31" text-anchor="start" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#991B1B">Domates</text>',
        '  <circle cx="158" cy="28" r="3.2" fill="#16A34A"/>',
        '  <text x="165" y="31" text-anchor="start" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#166534">Salatalık</text>',
    ]

    for v in (0, 20, 40, 60):
        y = y_base - v * scale
        dash = ' stroke-dasharray="3,3"' if v > 0 else ""
        col = "#E2E8F0" if v > 0 else "#475569"
        parts.append(f'  <line x1="{x0}" y1="{y:.1f}" x2="268" y2="{y:.1f}" stroke="{col}" stroke-width="0.9"{dash}/>')
        parts.append(f'  <text x="{x0-6}" y="{y+3:.1f}" text-anchor="end" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#475569">{v}</text>')

    parts.append(f'  <line x1="{x0}" y1="{y_top+6}" x2="{x0}" y2="{y_base}" stroke="#475569" stroke-width="1"/>')

    dom_pts = " ".join(f"{x},{y_base - v * scale:.1f}" for x, v in zip(xs, dom))
    sal_pts = " ".join(f"{x},{y_base - v * scale:.1f}" for x, v in zip(xs, sal))
    parts.append(f'  <polyline points="{dom_pts}" fill="none" stroke="#DC2626" stroke-width="1.8"/>')
    parts.append(f'  <polyline points="{sal_pts}" fill="none" stroke="#16A34A" stroke-width="1.8" stroke-dasharray="4,2"/>')

    # Kılavuz çizgilerinden (44, 64, 84, 104) ve veri çizgilerinden tamamen ayrı etiketler
    dom_pos = [(68, 56.0), (126, 40.5), (184, 79.5), (255, 58.0)]
    sal_pos = [(56, 77.5), (126, 73.0), (184, 41.5), (242, 40.5)]
    for i, x in enumerate(xs):
        yd = y_base - dom[i] * scale
        ys = y_base - sal[i] * scale
        dlx, dly = dom_pos[i]
        slx, sly = sal_pos[i]
        parts.append(f'  <circle cx="{x}" cy="{yd:.1f}" r="3.2" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.5"/>')
        parts.append(f'  <text x="{dlx:.1f}" y="{dly:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#991B1B">{dom[i]}</text>')
        parts.append(f'  <circle cx="{x}" cy="{ys:.1f}" r="3.2" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.5"/>')
        parts.append(f'  <text x="{slx:.1f}" y="{sly:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#166534">{sal[i]}</text>')
        parts.append(f'  <text x="{x}" y="{y_base+15:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.0" font-weight="700" fill="#1E293B">{i+1}. Hft</text>')

    parts.append("</svg>")
    (OUT_DIR / "w13_s7_cizgi_sera.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s8_svg() -> None:
    """S8: Meyve suyu deposu başlangıç dağılımı (daire) + satılan litre (sütun) ikili grafik."""
    w, h = 304, 132
    cx, cy, r = 68, 72, 42
    slices = [
        (0, 140, "#DCFCE7", "#15803D", "Elma", "140°"),
        (140, 260, "#FEF3C7", "#B45309", "Port.", "120°"),
        (260, 360, "#FFE4E6", "#BE123C", "Vişne", "100°"),
    ]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
        '  <text x="68" y="19" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.4" font-weight="700" fill="#1E1B4B">Başlangıç (720 L)</text>',
        '  <text x="220" y="19" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.4" font-weight="700" fill="#1E1B4B">Satılan Miktar (L)</text>',
        '  <line x1="134" y1="14" x2="134" y2="120" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3,3"/>',
    ]

    # Sol: Daire grafiği
    for a0, a1, fc, sc, lbl, deg_txt in slices:
        parts.append(f'  <path d="{wedge_path(cx, cy, r, a0, a1)}" fill="{fc}" stroke="{sc}" stroke-width="1.1"/>')
        mid = (a0 + a1) / 2.0
        tx, ty = polar(cx, cy, r * 0.56, mid)
        parts.append(f'  <text x="{tx:.1f}" y="{ty-2.5:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.3" font-weight="700" fill="#0F172A">{lbl}</text>')
        parts.append(f'  <text x="{tx:.1f}" y="{ty+8.0:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.4" font-weight="700" fill="{sc}">{deg_txt}</text>')

    # Sağ: Sütun grafiği (Satılan: Elma 140, Portakal 60, Vişne 40)
    x0, y_base, y_top = 166, 102, 34
    max_v = 160
    scale = (y_base - y_top) / max_v  # 0.425 px/L
    for v in (0, 40, 80, 120, 160):
        y = y_base - v * scale
        col = "#E2E8F0" if v > 0 else "#475569"
        dash = ' stroke-dasharray="2,2"' if v > 0 else ""
        parts.append(f'  <line x1="{x0}" y1="{y:.1f}" x2="290" y2="{y:.1f}" stroke="{col}" stroke-width="0.8"{dash}/>')
        parts.append(f'  <text x="{x0-4}" y="{y+2.8:.1f}" text-anchor="end" font-family="Quicksand, Arial, sans-serif" font-size="7.0" font-weight="700" fill="#475569">{v}</text>')

    parts.append(f'  <line x1="{x0}" y1="{y_top-3}" x2="{x0}" y2="{y_base}" stroke="#475569" stroke-width="1"/>')

    bar_data = [
        ("Elma", 140, "#DCFCE7", "#15803D"),
        ("Port.", 60, "#FEF3C7", "#B45309"),
        ("Vişne", 40, "#FFE4E6", "#BE123C"),
    ]
    for i, (name, val, fc, sc) in enumerate(bar_data):
        bx = x0 + 12 + i * 38
        bw = 22
        bh = val * scale
        by = y_base - bh
        bcx = bx + bw / 2
        parts.append(f'  <rect x="{bx:.1f}" y="{by:.1f}" width="{bw}" height="{bh:.1f}" rx="2.5" fill="{fc}" stroke="{sc}" stroke-width="1"/>')
        parts.append(f'  <text x="{bcx:.1f}" y="{by-4:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.6" font-weight="700" fill="{sc}">{val}</text>')
        parts.append(f'  <text x="{bcx:.1f}" y="{y_base+12:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.4" font-weight="700" fill="#1E293B">{name}</text>')

    parts.append("</svg>")
    (OUT_DIR / "w13_s8_ikili_depo.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s12_svg() -> None:
    """S12: K, L, M, N laboratuvar tüp düzenekleri — açık pastel kart görünümü."""
    w, h = 296, 114
    cards = [
        ("K Düzeneği", 4, 3, 5),
        ("L Düzeneği", 5, 5, 2),
        ("M Düzeneği", 3, 6, 3),
        ("N Düzeneği", 6, 4, 2),
    ]
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
    ]

    cw = 65
    gap = 7
    start_x = 11
    for i, (title, mavi, sari, yesil) in enumerate(cards):
        x = start_x + i * (cw + gap)
        cx = x + cw / 2
        parts.append(f'  <rect x="{x}" y="12" width="{cw}" height="90" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="0.9"/>')
        parts.append(f'  <rect x="{x}" y="12" width="{cw}" height="18" rx="6" fill="#EEF2FF" stroke="#94A3B8" stroke-width="0.8"/>')
        parts.append(f'  <text x="{cx:.1f}" y="24" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.8" font-weight="700" fill="#1E1B4B">{title}</text>')

        rows = [
            ("Mavi", mavi, "#DBEAFE", "#1D4ED8"),
            ("Sarı", sari, "#FEF3C7", "#B45309"),
            ("Yeşil", yesil, "#DCFCE7", "#15803D"),
        ]
        for r_idx, (lbl, cnt, fc, sc) in enumerate(rows):
            ry = 36 + r_idx * 21
            parts.append(f'  <rect x="{x+6}" y="{ry}" width="{cw-12}" height="16" rx="4" fill="{fc}" stroke="{sc}" stroke-width="0.7"/>')
            parts.append(f'  <text x="{x+11}" y="{ry+11:.1f}" text-anchor="start" font-family="Quicksand, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#0F172A">{lbl}</text>')
            parts.append(f'  <text x="{x+cw-11}" y="{ry+11:.1f}" text-anchor="end" font-family="Quicksand, Arial, sans-serif" font-size="8.0" font-weight="700" fill="{sc}">{cnt}</text>')

    parts.append("</svg>")
    (OUT_DIR / "w13_s12_duzenek_tupler.svg").write_text("\n".join(parts), encoding="utf-8")


def main() -> None:
    keys = verify_all_questions()
    make_s2_svg()
    make_s7_svg()
    make_s8_svg()
    make_s12_svg()
    print("W13_G8 SAGLAMA OK:", ",".join(keys))


if __name__ == "__main__":
    main()
