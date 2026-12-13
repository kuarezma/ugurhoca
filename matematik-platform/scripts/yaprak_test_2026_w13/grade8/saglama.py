#!/usr/bin/env python3
"""
8. Sınıf (14–18 Aralık 2026) Yaprak Test — Matematiksel Sağlama ve Sıfır-Kayma SVG Üretici
Kazanımlar: M.8.4.1.2, M.8.5.1.1, M.8.5.1.2
"""
from __future__ import annotations

import math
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


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return False
    return True


def verify_all_questions() -> list[str]:
    """12 sorunun tüm hesaplarını ve cevap anahtarı dengesini assert ile doğrular."""
    # S1: Bahçedeki ağaçlar -> Kayısı merkez açısı
    kiraz, kayisi, seftali, erik = 48, 60, 36, 36
    toplam_agac = kiraz + kayisi + seftali + erik
    assert toplam_agac == 180
    assert (360 * kayisi) % toplam_agac == 0
    s1_ans = (360 * kayisi) // toplam_agac
    assert s1_ans == 120  # C

    # S2: Aylık gider dağılımı daire grafiği
    kira_a, mutfak_a, fatura_a = 140, 100, 40
    ulasim_a = 360 - (kira_a + mutfak_a + fatura_a)
    assert ulasim_a == 80
    fark_a = kira_a - ulasim_a
    assert fark_a == 60
    fark_tl = 6000
    assert fark_tl % fark_a == 0
    tl_per_deg = fark_tl // fark_a
    s2_ans = mutfak_a * tl_per_deg
    assert s2_ans == 10000  # B

    # S3: "GAZİANTEPLİLER" kelimesi harf kartları (M.8.5.1.1)
    kelime = "GAZİANTEPLİLER"
    assert "I" not in kelime  # Türkçe İ/I karışıklığı yok
    a_tum = len(kelime)
    b_farkli = len(set(kelime))
    assert a_tum == 14
    assert b_farkli == 10
    s3_ans = a_tum - b_farkli
    assert s3_ans == 4  # A

    # S4: Kutuda 14 mavi, 9 sarı, 11 kırmızı bilye (M.8.5.1.2)
    mavi, sari, kirmizi = 14, 9, 11
    hedef_sari = mavi + 1  # maviden daha fazla en az tamsayı
    hedef_kirmizi = hedef_sari  # kırmızıya eşit
    eklenen_sari = hedef_sari - sari
    eklenen_kirmizi = hedef_kirmizi - kirmizi
    assert eklenen_sari == 6 and eklenen_kirmizi == 4
    s4_ans = eklenen_sari + eklenen_kirmizi
    assert s4_ans == 10  # D

    # S5: Grafik türü eşleştirmeleri (I: çizgi=Doğru, II: daire=Doğru, III: daire=Yanlış->sütun)
    s5_ans = "I ve II"  # B

    # S6: 10..99 arası tamkare ve tamküp doğal sayılar (her biri birer kez)
    tamkareler = {n * n for n in range(1, 20) if 10 <= n * n <= 99}
    tamkupler = {n**3 for n in range(1, 10) if 10 <= n**3 <= 99}
    assert tamkareler == {16, 25, 36, 49, 64, 81}
    assert tamkupler == {27, 64}
    assert (tamkareler & tamkupler) == {64}
    birlesim = tamkareler | tamkupler
    s6_ans = len(birlesim)
    assert s6_ans == 7  # C

    # S7: K, L, M gömlekleri -> defolular sonrası sağlam K açısı
    k_deg, l_deg, m_deg = 120, 150, 90
    assert k_deg + l_deg + m_deg == 360
    k_sag = k_deg * 80 // 100   # %20 defolu
    l_sag = l_deg * 60 // 100   # %40 defolu
    m_sag = m_deg * 60 // 100   # %40 defolu
    assert (k_sag, l_sag, m_sag) == (96, 90, 54)
    top_sag = k_sag + l_sag + m_sag
    assert top_sag == 240
    assert (360 * k_sag) % top_sag == 0
    s7_ans = (360 * k_sag) // top_sag
    assert s7_ans == 144  # A

    # S8: Elektrikli araç bataryası çizgi grafiği -> 2. saat harcanan merkez açısı
    kalan = [80, 62, 38, 20, 8]
    harcanan = [kalan[i] - kalan[i + 1] for i in range(4)]
    assert harcanan == [18, 24, 18, 12]
    top_harcanan = sum(harcanan)
    assert top_harcanan == 72
    assert (360 * harcanan[1]) % top_harcanan == 0
    s8_ans = (360 * harcanan[1]) // top_harcanan
    assert s8_ans == 120  # D

    # S9: 8 dilimli çark (12, 15, 18, 23, 29, 31 ve 2 boş dilim - ardışık iki doğal sayı)
    mevcut = [12, 15, 18, 23, 29, 31]
    mevcut_asal = sum(1 for x in mevcut if is_prime(x))
    mevcut_3k = sum(1 for x in mevcut if x % 3 == 0)
    assert mevcut_asal == 3 and mevcut_3k == 3
    uygun_ardisik_toplamlar: dict[int, tuple[int, int]] = {}
    for n in range(0, 30):
        x, y = n, n + 1
        if x in mevcut or y in mevcut:
            continue
        top_asal = mevcut_asal + int(is_prime(x)) + int(is_prime(y))
        top_3k = mevcut_3k + int(x % 3 == 0) + int(y % 3 == 0)
        if top_asal == top_3k:
            uygun_ardisik_toplamlar[x + y] = (x, y)
    siklar_s9 = [5, 7, 9, 15]
    gecerli_s9 = [s for s in siklar_s9 if s in uygun_ardisik_toplamlar]
    assert gecerli_s9 == [7], f"Beklenmeyen S9 geçerli şıklar: {gecerli_s9}"
    assert uygun_ardisik_toplamlar[7] == (3, 4)
    s9_ans = 7  # B

    # S10: İki kademeli daire grafiği dönüşümü -> okul toplam öğrenci sayısı
    d_8a, d_8b, d_8c = 105, 90, 85
    d_8d = 360 - (d_8a + d_8b + d_8c)
    assert d_8d == 80
    ogr_8d = 24
    assert (ogr_8d * 360) % d_8d == 0
    toplam_8 = (ogr_8d * 360) // d_8d
    assert toplam_8 == 108
    sinif8_aci = 96
    assert (toplam_8 * 360) % sinif8_aci == 0
    s10_ans = (toplam_8 * 360) // sinif8_aci
    assert s10_ans == 405  # A

    # S11: Alanı 180 cm² olan aralarında asal kenarlı dikdörtgenler
    ciftler = [(a, 180 // a) for a in range(1, math.isqrt(180) + 1) if 180 % a == 0]
    assert len(ciftler) == 9
    aralarinda_asal = [(a, b) for a, b in ciftler if math.gcd(a, b) == 1]
    assert aralarinda_asal == [(1, 180), (4, 45), (5, 36), (9, 20)]
    s11_ans = len(aralarinda_asal)
    assert s11_ans == 4  # D

    # S12: Top aktarımı (A, B, C kutuları)
    a_s, a_l = 8, 10
    b_s, b_l = 11, 9
    c_s, c_l = 7, 8
    # A'dan 3 lacivert B'ye
    a_l -= 3
    b_l += 3
    # B'den 2 sarı C'ye
    b_s -= 2
    c_s += 2
    assert (a_s, a_l) == (8, 7)
    assert (b_s, b_l) == (9, 12)
    assert (c_s, c_l) == (9, 8)
    durum_a = "Daha fazla" if a_s > a_l else ("Eşit" if a_s == a_l else "Daha az")
    durum_b = "Daha fazla" if b_s > b_l else ("Eşit" if b_s == b_l else "Daha az")
    durum_c = "Daha fazla" if c_s > c_l else ("Eşit" if c_s == c_l else "Daha az")
    assert (durum_a, durum_b, durum_c) == ("Daha fazla", "Daha az", "Daha fazla")  # C

    keys = ["C", "B", "A", "D", "B", "C", "A", "D", "B", "A", "D", "C"]
    for ch in ("A", "B", "C", "D"):
        assert keys.count(ch) == 3, f"{ch} sayısı 3 değil!"
    return keys


def build_svg_s2() -> str:
    """S2: Aylık Gider Dağılımı Daire Grafiği (Kira 140°, Mutfak 100°, Fatura 40°, Ulaşım ?)."""
    cx, cy, r = 64.0, 56.0, 44.0
    slices = [
        ("Kira", 0.0, 140.0, "#4F46E5", "140°"),
        ("Mutfak", 140.0, 240.0, "#10B981", "100°"),
        ("Fatura", 240.0, 280.0, "#F59E0B", "40°"),
        ("Ulaşım", 280.0, 360.0, "#E2E8F0", "?"),
    ]
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 245 112" width="245" height="112">',
        '<rect x="0" y="0" width="245" height="112" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>',
        '<text x="122.5" y="12" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="10" fill="#1E1B4B">Aylık Gider Dağılımı</text>',
    ]
    for name, a0, a1, color, lbl in slices:
        d = wedge_path(cx, cy, r, a0, a1)
        parts.append(f'<path d="{d}" fill="{color}" stroke="#FFFFFF" stroke-width="1.6"/>')
        mid = (a0 + a1) / 2.0
        dist = r * 0.63 if name != "Fatura" else r * 0.72
        tx, ty = polar(cx, cy, dist, mid)
        t_col = "#0F172A" if name == "Ulaşım" else "#FFFFFF"
        f_sz = "9.5" if name != "Fatura" else "8.2"
        parts.append(
            f'<text x="{tx:.1f}" y="{ty + 3.2:.1f}" text-anchor="middle" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="{f_sz}" fill="{t_col}">{lbl}</text>'
        )
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#334155" stroke-width="1.2"/>')

    # Sağ Lejant
    lx, ly0 = 124.0, 30.0
    for idx, (name, _a0, _a1, color, lbl) in enumerate(slices):
        y = ly0 + idx * 20.0
        border = "#94A3B8" if name == "Ulaşım" else color
        parts.append(f'<rect x="{lx}" y="{y}" width="11" height="11" rx="2.5" fill="{color}" stroke="{border}" stroke-width="0.9"/>')
        parts.append(
            f'<text x="{lx + 16}" y="{y + 9}" font-family="Quicksand, sans-serif" '
            f'font-weight="700" font-size="10" fill="#0F172A">{name}: {lbl}</text>'
        )

    parts.append("</svg>")
    return "\n".join(parts)


def build_svg_s7() -> str:
    """S7: Sol Daire Grafiği (Üretim Dağılımı) + Sağ Sütun Grafiği (Defolu Yüzdesi %)."""
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 116" width="320" height="116">',
        '<rect x="0" y="0" width="320" height="116" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>',
        '<line x1="158" y1="8" x2="158" y2="108" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3,2"/>',
        '<text x="79" y="13" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="9.5" fill="#1E1B4B">Üretim Dağılımı</text>',
        '<text x="239" y="13" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="9.5" fill="#1E1B4B">Defolu Oranı (%)</text>',
    ]
    # Sol: Daire grafiği
    cx, cy, r = 79.0, 65.0, 41.0
    slices = [
        ("K", 0.0, 120.0, "#4F46E5", "120°"),
        ("L", 120.0, 270.0, "#0EA5E9", "150°"),
        ("M", 270.0, 360.0, "#F59E0B", "90°"),
    ]
    for name, a0, a1, color, deg_lbl in slices:
        d = wedge_path(cx, cy, r, a0, a1)
        parts.append(f'<path d="{d}" fill="{color}" stroke="#FFFFFF" stroke-width="1.6"/>')
        mid = (a0 + a1) / 2.0
        tx, ty = polar(cx, cy, r * 0.56, mid)
        parts.append(
            f'<text x="{tx:.1f}" y="{ty - 1.5:.1f}" text-anchor="middle" '
            f'font-family="Baloo 2, sans-serif" font-weight="800" font-size="9.5" fill="#FFFFFF">{name}</text>'
        )
        parts.append(
            f'<text x="{tx:.1f}" y="{ty + 8.5:.1f}" text-anchor="middle" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.5" fill="#FFFFFF">{deg_lbl}</text>'
        )
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#334155" stroke-width="1.1"/>')

    # Sağ: Sütun grafiği (0 - 50 ölçeği)
    ax_x0, ax_x1 = 186.0, 304.0
    ax_y_bot, ax_y_top = 96.0, 26.0
    h_span = ax_y_bot - ax_y_top  # 70 px = %50 -> 1.4 px per %
    for val in (0, 20, 40):
        y = ax_y_bot - val * 1.4
        if val > 0:
            parts.append(f'<line x1="{ax_x0}" y1="{y:.1f}" x2="{ax_x1}" y2="{y:.1f}" stroke="#CBD5E1" stroke-width="0.8" stroke-dasharray="2.5,2"/>')
        parts.append(
            f'<text x="{ax_x0 - 4}" y="{y + 3:.1f}" text-anchor="end" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.5" fill="#475569">%{val}</text>'
        )
    parts.append(f'<line x1="{ax_x0}" y1="{ax_y_top - 4}" x2="{ax_x0}" y2="{ax_y_bot}" stroke="#334155" stroke-width="1.2"/>')
    parts.append(f'<line x1="{ax_x0}" y1="{ax_y_bot}" x2="{ax_x1}" y2="{ax_y_bot}" stroke="#334155" stroke-width="1.2"/>')

    bars = [
        ("K", 20, "#4F46E5", 202.0),
        ("L", 40, "#0EA5E9", 238.0),
        ("M", 40, "#F59E0B", 274.0),
    ]
    bw = 22.0
    for name, val, color, bx in bars:
        bh = val * 1.4
        by = ax_y_bot - bh
        parts.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw}" height="{bh:.1f}" rx="2" fill="{color}"/>')
        parts.append(
            f'<text x="{bx + bw / 2:.1f}" y="{by - 3.5:.1f}" text-anchor="middle" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.5" fill="#0F172A">%{val}</text>'
        )
        parts.append(
            f'<text x="{bx + bw / 2:.1f}" y="{ax_y_bot + 11:.1f}" text-anchor="middle" '
            f'font-family="Baloo 2, sans-serif" font-weight="800" font-size="9.5" fill="#1E1B4B">{name}</text>'
        )

    parts.append("</svg>")
    return "\n".join(parts)


def build_svg_s8() -> str:
    """S8: Bataryada Kalan Enerji (kWh) Çizgi Grafiği (0..4 saat)."""
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 116" width="280" height="116">',
        '<rect x="0" y="0" width="280" height="116" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>',
        '<text x="145" y="13" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="9.8" fill="#1E1B4B">Bataryada Kalan Enerji (kWh)</text>',
    ]
    x0, x1 = 38.0, 240.0
    y_bot, y_top = 94.0, 24.0
    # 0..80 kWh -> 70 px / 80 = 0.875 px per kWh
    for val in (0, 20, 40, 60, 80):
        y = y_bot - val * 0.875
        if val > 0:
            parts.append(f'<line x1="{x0}" y1="{y:.1f}" x2="{x1}" y2="{y:.1f}" stroke="#E2E8F0" stroke-width="0.9" stroke-dasharray="2.5,2"/>')
        parts.append(
            f'<text x="{x0 - 5}" y="{y + 3:.1f}" text-anchor="end" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.2" fill="#475569">{val}</text>'
        )

    pts_data = [(0, 80), (1, 62), (2, 38), (3, 20), (4, 8)]
    x_step = 44.0
    coords: list[tuple[float, float, int, int]] = []
    for hr, val in pts_data:
        px = x0 + 12.0 + hr * x_step
        py = y_bot - val * 0.875
        coords.append((px, py, hr, val))
        parts.append(f'<line x1="{px:.1f}" y1="{y_top}" x2="{px:.1f}" y2="{y_bot}" stroke="#F1F5F9" stroke-width="0.9"/>')
        parts.append(
            f'<text x="{px:.1f}" y="{y_bot + 10.5:.1f}" text-anchor="middle" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.5" fill="#1E1B4B">{hr}</text>'
        )

    parts.append(
        f'<text x="272" y="{y_bot + 10.5:.1f}" text-anchor="end" '
        f'font-family="Quicksand, sans-serif" font-weight="700" font-size="7.8" fill="#475569">(saat)</text>'
    )
    parts.append(f'<line x1="{x0}" y1="{y_top - 3}" x2="{x0}" y2="{y_bot}" stroke="#334155" stroke-width="1.2"/>')
    parts.append(f'<line x1="{x0}" y1="{y_bot}" x2="{x1}" y2="{y_bot}" stroke="#334155" stroke-width="1.2"/>')

    poly_pts = " ".join(f"{px:.1f},{py:.1f}" for px, py, _, _ in coords)
    parts.append(f'<polyline points="{poly_pts}" fill="none" stroke="#4F46E5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')

    label_offsets = {
        0: (10.5, 2.5),
        1: (7.5, -5.0),
        2: (7.5, -5.0),
        3: (7.5, -5.0),
        4: (0.0, -7.0),
    }
    for px, py, hr, val in coords:
        dx, dy = label_offsets[hr]
        parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.2" fill="#FFFFFF" stroke="#4F46E5" stroke-width="1.8"/>')
        parts.append(
            f'<text x="{px + dx:.1f}" y="{py + dy:.1f}" text-anchor="middle" '
            f'font-family="Quicksand, sans-serif" font-weight="700" font-size="8.6" fill="#1E1B4B">{val}</text>'
        )

    parts.append("</svg>")
    return "\n".join(parts)


def build_svg_s9() -> str:
    """S9: 8 Eş Dilimli Yarışma Çarkı (12, 15, 18, 23, 29, 31 ve 2 boş dilim '?')."""
    cx, cy, r = 90.0, 58.0, 44.0
    labels = ["12", "23", "?", "15", "29", "18", "?", "31"]
    fills = ["#EEF2FF", "#F8FAFC", "#FEF3C7", "#EEF2FF", "#F8FAFC", "#EEF2FF", "#FEF3C7", "#F8FAFC"]
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 110" width="180" height="110">',
        '<rect x="0" y="0" width="180" height="110" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>',
    ]
    for i, (lbl, bg) in enumerate(zip(labels, fills)):
        a0 = i * 45.0 - 22.5
        a1 = a0 + 45.0
        d = wedge_path(cx, cy, r, a0, a1)
        parts.append(f'<path d="{d}" fill="{bg}" stroke="#3730A3" stroke-width="1.2"/>')
        mid = (a0 + a1) / 2.0
        tx, ty = polar(cx, cy, r * 0.66, mid)
        t_col = "#B45309" if lbl == "?" else "#0F172A"
        f_sz = "12" if lbl == "?" else "10.2"
        parts.append(
            f'<text x="{tx:.1f}" y="{ty + 3.6:.1f}" text-anchor="middle" '
            f'font-family="Baloo 2, sans-serif" font-weight="800" font-size="{f_sz}" fill="{t_col}">{lbl}</text>'
        )

    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#3730A3" stroke-width="1.6"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="6.5" fill="#3730A3" stroke="#FFFFFF" stroke-width="1.5"/>')
    # Üst ibre (ok)
    parts.append('<polygon points="84,4 96,4 90,15" fill="#E11D48" stroke="#9F1239" stroke-width="0.9"/>')
    parts.append("</svg>")
    return "\n".join(parts)


def main() -> None:
    keys = verify_all_questions()
    print("Doğrulama BAŞARILI! 12 Soru Cevap Anahtarı:", ",".join(keys))
    for ch in ("A", "B", "C", "D"):
        print(f"  {ch}: {keys.count(ch)} adet")

    svg_files = {
        "g8_s2_daire_butce.svg": build_svg_s2(),
        "g8_s7_fabrika_ikili.svg": build_svg_s7(),
        "g8_s8_elektrikli_arac.svg": build_svg_s8(),
        "g8_s9_olasilik_carki.svg": build_svg_s9(),
    }
    for fname, content in svg_files.items():
        p = OUT_DIR / fname
        p.write_text(content, encoding="utf-8")
        print(f"Üretildi: {p.name} ({len(content)} byte)")


if __name__ == "__main__":
    main()
