#!/usr/bin/env python3
"""
8. Sınıf — 14. Hafta Yaprak Test (w14_g8)
Matematiksel Sağlama ve Baskı/Fotokopi Dostu Sıfır-Kayma SVG Üretici
Kazanım: M.8.5.1.3 (Eşit Şansa Sahip Olaylar ve Her Çıktının Olasılık Değeri 1/n)
"""
from __future__ import annotations

import math
from collections import Counter
from fractions import Fraction
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def polar(cx: float, cy: float, r: float, deg_from_top: float) -> tuple[float, float]:
    rad = math.radians(deg_from_top - 90.0)
    return cx + r * math.cos(rad), cy + r * math.sin(rad)


def wedge_path(cx: float, cy: float, r: float, a0: float, a1: float) -> str:
    x0, y0 = polar(cx, cy, r, a0)
    x1, y1 = polar(cx, cy, r, a1)
    large_arc = 1 if (a1 - a0) > 180.0 else 0
    return f"M {cx:.2f} {cy:.2f} L {x0:.2f} {y0:.2f} A {r:.2f} {r:.2f} 0 {large_arc} 1 {x1:.2f} {y1:.2f} Z"


def verify_all_questions() -> list[str]:
    """12 sorunun tüm hesaplarını (Fraction), 4 şık farklılığını ve 3-3-3-3 dağılımını doğrular."""
    answers: dict[int, tuple[str, list[object], object]] = {}

    # S1: Eşit şansa sahip OLMAYAN deney -> "KARAMAN" harf seçimi (A harfi 3 kez tekrar ediyor)
    kelime_s1 = "KARAMAN"
    frekans_s1 = Counter(kelime_s1)
    assert len(set(frekans_s1.values())) > 1 and frekans_s1["A"] == 3
    answers[1] = ("C", ["madeni_para", "duzgun_zar", "karaman_harf", "8_es_dilim"], "karaman_harf")

    # S2: 24 öğrencilik kura kutusu -> herhangi bir öğrencinin seçilme olasılığı 1/24
    s2_ans = Fraction(1, 24)
    answers[2] = ("A", [Fraction(1, 24), Fraction(1, 12), Fraction(1, 23), Fraction(1, 25)], s2_ans)

    # S3: 4 çark (I: 4x90°, II: 3x120°, III: 5x72°, IV: 110°,90°,80°,80°) -> eşit şansa sahip olmayan IV
    carklar = {
        "I": [90, 90, 90, 90],
        "II": [120, 120, 120],
        "III": [72, 72, 72, 72, 72],
        "IV": [110, 90, 80, 80],
    }
    for k, acilar in carklar.items():
        assert sum(acilar) == 360, f"Çark {k} toplamı 360 değil"
    esit_olmayan = [k for k, acilar in carklar.items() if len(set(acilar)) > 1]
    assert esit_olmayan == ["IV"]
    answers[3] = ("D", ["I", "II", "III", "IV"], "IV")

    # S4: İlk durumda her şehir kartı 1/18 -> n=18, 6 farklı kart eklenince n=24 -> 1/24
    p_ilk = Fraction(1, 18)
    n_ilk = p_ilk.denominator
    n_son = n_ilk + 6
    s4_ans = Fraction(1, n_son)
    assert s4_ans == Fraction(1, 24)
    answers[4] = ("B", [Fraction(1, 12), Fraction(1, 24), Fraction(1, 20), Fraction(1, 28)], s4_ans)

    # S5: Başta her masa 1/15 -> n=15, 3 masa kaldırılınca n=12 -> 1/12
    n5 = 15 - 3
    s5_ans = Fraction(1, n5)
    assert s5_ans == Fraction(1, 12)
    answers[5] = ("A", [Fraction(1, 12), Fraction(1, 18), Fraction(1, 10), Fraction(1, 5)], s5_ans)

    # S6: 3 torba: I={P,A,R,K} (eşit), II={M,A,S,A} (değil), III={K,İ,T,A,P,Ç,I} (eşit) -> I ve III
    torba1 = ["P", "A", "R", "K"]
    torba2 = ["M", "A", "S", "A"]
    torba3 = ["K", "İ", "T", "A", "P", "Ç", "I"]
    assert len(set(torba1)) == len(torba1)
    assert len(set(torba2)) < len(torba2)
    assert len(set(torba3)) == len(torba3)
    answers[6] = ("C", ["Yalnız I", "I ve II", "I ve III", "I, II ve III"], "I ve III")

    # S7: 1. çark 12 eş dilim (p=1/12), 2. çark her dilim 45° -> 8 dilim (r=1/8). r - p = 1/24
    n_c1 = 12
    n_c2 = 360 // 45
    assert n_c2 == 8
    p_val = Fraction(1, n_c1)
    r_val = Fraction(1, n_c2)
    s7_ans = r_val - p_val
    assert s7_ans == Fraction(1, 24)
    answers[7] = ("B", [Fraction(1, 16), Fraction(1, 24), Fraction(1, 36), Fraction(1, 48)], s7_ans)

    # S8: 1/30 < 1/n < 1/20 ve n % 4 == 0 -> n ∈ {24, 28}; şıklar {20, 22, 30, 24} -> 24 (D)
    uygun_s8 = [n for n in range(1, 50) if Fraction(1, 30) < Fraction(1, n) < Fraction(1, 20) and n % 4 == 0]
    assert uygun_s8 == [24, 28]
    siklar_s8 = [20, 22, 30, 24]
    gecerli_s8 = [x for x in siklar_s8 if x in uygun_s8]
    assert gecerli_s8 == [24]
    answers[8] = ("D", siklar_s8, 24)

    # S9: A: 2 basamaklı 10'un katları (9 adet -> 1/9), B: 60'ın doğal sayı çarpanları (12 adet -> 1/12). Fark = 1/36
    a_kartlar = [n for n in range(10, 100) if n % 10 == 0]
    b_kartlar = [d for d in range(1, 61) if 60 % d == 0]
    assert len(a_kartlar) == 9
    assert len(b_kartlar) == 12
    s9_ans = Fraction(1, len(a_kartlar)) - Fraction(1, len(b_kartlar))
    assert s9_ans == Fraction(1, 36)
    answers[9] = ("C", [Fraction(1, 18), Fraction(1, 24), Fraction(1, 36), Fraction(1, 48)], s9_ans)

    # S10: 1. kutuda 10, 2. kutuda 16 farklı kart -> eşitlemek için 3 kart aktarılır -> 13'er kart -> 1/13
    n10_1, n10_2 = 10, 16
    assert (n10_1 + n10_2) % 2 == 0
    hedef_n = (n10_1 + n10_2) // 2
    assert hedef_n == 13
    s10_ans = Fraction(1, hedef_n)
    answers[10] = ("A", [Fraction(1, 13), Fraction(1, 12), Fraction(1, 14), Fraction(1, 26)], s10_ans)

    # S11: Başta 1/32 -> kalanlarda 2 * (1/32) = 1/16 -> kalan 16 -> bakıma alınan 32 - 16 = 16
    p11_ilk = Fraction(1, 32)
    p11_son = 2 * p11_ilk
    assert p11_son == Fraction(1, 16)
    bakim = p11_ilk.denominator - p11_son.denominator
    assert bakim == 16
    answers[11] = ("D", [8, 10, 12, 16], bakim)

    # S12: A: 1/14 (n=14), P(B) > 1/14 -> n_B < 14, P(C) < 1/14 -> n_C > 14
    siklar_s12 = [(16, 12), (11, 19), (14, 18), (10, 13)]
    gecerli_s12 = [
        (nb, nc)
        for nb, nc in siklar_s12
        if Fraction(1, nb) > Fraction(1, 14) and Fraction(1, nc) < Fraction(1, 14)
    ]
    assert gecerli_s12 == [(11, 19)]
    answers[12] = ("B", siklar_s12, (11, 19))

    harfler = ["A", "B", "C", "D"]
    keys: list[str] = []
    for q in range(1, 13):
        dogru, siklar, beklenen = answers[q]
        assert len(siklar) == 4
        assert len(set(siklar)) == 4, f"S{q} şıkları benzersiz değil: {siklar}"
        assert siklar[harfler.index(dogru)] == beklenen, f"S{q} şık hatası"
        keys.append(dogru)

    sayim = Counter(keys)
    assert sayim == {"A": 3, "B": 3, "C": 3, "D": 3}, f"Dengesiz dağılım: {sayim}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık: {keys}"

    return keys


def make_s3_svg() -> None:
    """S3: 4 farklı çark (I: 4x90°, II: 3x120°, III: 5x72°, IV: 110°,90°,80°,80°)."""
    w, h = 308, 106
    r = 29
    cy = 58
    centers = [42, 114, 186, 260]
    configs = [
        ("I. Çark", [90, 90, 90, 90], ["#DBEAFE", "#DCFCE7", "#FEF3C7", "#FFE4E6"]),
        ("II. Çark", [120, 120, 120], ["#E0E7FF", "#FEF3C7", "#DCFCE7"]),
        ("III. Çark", [72, 72, 72, 72, 72], ["#DBEAFE", "#DCFCE7", "#FEF3C7", "#FCE7F3", "#EDE9FE"]),
        ("IV. Çark", [110, 90, 80, 80], ["#FFE4E6", "#DBEAFE", "#DCFCE7", "#FEF3C7"]),
    ]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
    ]

    for idx, (title, angles, colors) in enumerate(configs):
        cx = centers[idx]
        parts.append(f'  <text x="{cx}" y="19" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.4" font-weight="700" fill="#1E1B4B">{title}</text>')
        a = 0.0
        for ang, col in zip(angles, colors):
            parts.append(f'  <path d="{wedge_path(cx, cy, r, a, a + ang)}" fill="{col}" stroke="#475569" stroke-width="0.95"/>')
            mid = a + ang / 2.0
            tx, ty = polar(cx, cy, r * 0.57, mid)
            parts.append(f'  <text x="{tx:.1f}" y="{ty+2.8:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="6.8" font-weight="700" fill="#0F172A">{ang}°</text>')
            a += ang
        parts.append(f'  <circle cx="{cx}" cy="{cy}" r="2.2" fill="#3730A3"/>')

    parts.append("</svg>")
    (OUT_DIR / "w14_s3_carklar.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s6_svg() -> None:
    """S6: Üç harf torbası — I: P,A,R,K; II: M,A,S,A; III: K,İ,T,A,P,Ç,I."""
    w, h = 304, 108
    bags = [
        ("I. Torba", ["P", "A", "R", "K"], "#EEF2FF", "#4338CA"),
        ("II. Torba", ["M", "A", "S", "A"], "#FEF3C7", "#B45309"),
        ("III. Torba", ["K", "İ", "T", "A", "P", "Ç", "I"], "#DCFCE7", "#15803D"),
    ]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
    ]

    xs = [12, 108, 204]
    bw = 88
    for idx, (title, letters, bg, sc) in enumerate(bags):
        x = xs[idx]
        cx = x + bw / 2
        parts.append(f'  <rect x="{x}" y="12" width="{bw}" height="84" rx="8" fill="{bg}" stroke="{sc}" stroke-width="1"/>')
        parts.append(f'  <text x="{cx:.1f}" y="26" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.4" font-weight="700" fill="{sc}">{title}</text>')

        # Kartları düzenli 2 satırda yerleştir
        if len(letters) <= 4:
            row1 = letters[:2]
            row2 = letters[2:]
            rows = [(row1, 36), (row2, 64)]
        else:
            row1 = letters[:4]
            row2 = letters[4:]
            rows = [(row1, 36), (row2, 64)]

        for row_letters, ry in rows:
            n = len(row_letters)
            cw = 17
            cg = 4
            tot_w = n * cw + (n - 1) * cg
            rx0 = cx - tot_w / 2
            for j, ch in enumerate(row_letters):
                rx = rx0 + j * (cw + cg)
                parts.append(f'  <rect x="{rx:.1f}" y="{ry}" width="{cw}" height="20" rx="3.5" fill="#FFFFFF" stroke="{sc}" stroke-width="0.9"/>')
                parts.append(f'  <text x="{rx+cw/2:.1f}" y="{ry+13.5:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.0" font-weight="700" fill="#0F172A">{ch}</text>')

    parts.append("</svg>")
    (OUT_DIR / "w14_s6_torba_kartlar.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s7_svg() -> None:
    """S7: İki çark — 1. Çark 12 eş dilim, 2. Çark 45°'lik 8 eş dilim."""
    w, h = 296, 122
    cy = 68
    r = 38

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
        '  <text x="78" y="19" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.6" font-weight="700" fill="#1E1B4B">1. Çark (12 Eş Dilim)</text>',
        '  <text x="218" y="19" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="8.6" font-weight="700" fill="#1E1B4B">2. Çark (Her Dilim 45°)</text>',
        '  <line x1="148" y1="14" x2="148" y2="110" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3,3"/>',
    ]

    # 1. Çark: 12 eş dilim (30° her biri)
    cx1 = 78
    pal1 = ["#EEF2FF", "#DBEAFE", "#DCFCE7", "#FEF3C7"]
    for i in range(12):
        a0 = i * 30
        a1 = (i + 1) * 30
        parts.append(f'  <path d="{wedge_path(cx1, cy, r, a0, a1)}" fill="{pal1[i % 4]}" stroke="#475569" stroke-width="0.85"/>')
        tx, ty = polar(cx1, cy, r * 0.72, a0 + 15)
        parts.append(f'  <text x="{tx:.1f}" y="{ty+2.6:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="6.4" font-weight="700" fill="#1E293B">{i+1}</text>')
    parts.append(f'  <circle cx="{cx1}" cy="{cy}" r="3.0" fill="#3730A3"/>')

    # 2. Çark: 8 eş dilim (45° her biri), bir dilimde 45° etiketi açıkça vurgulu
    cx2 = 218
    pal2 = ["#FEF3C7", "#FFE4E6", "#DCFCE7", "#DBEAFE"]
    for i in range(8):
        a0 = i * 45
        a1 = (i + 1) * 45
        fc = "#FDE68A" if i == 0 else pal2[i % 4]
        parts.append(f'  <path d="{wedge_path(cx2, cy, r, a0, a1)}" fill="{fc}" stroke="#475569" stroke-width="0.9"/>')
        if i == 0:
            tx, ty = polar(cx2, cy, r * 0.62, a0 + 22.5)
            parts.append(f'  <text x="{tx:.1f}" y="{ty+2.8:.1f}" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.6" font-weight="700" fill="#92400E">45°</text>')
    parts.append(f'  <circle cx="{cx2}" cy="{cy}" r="3.0" fill="#3730A3"/>')

    parts.append("</svg>")
    (OUT_DIR / "w14_s7_iki_cark.svg").write_text("\n".join(parts), encoding="utf-8")


def make_s10_svg() -> None:
    """S10: İki kutu arası kart aktarımı (1. Kutu: 10 farklı kart, 2. Kutu: 16 farklı kart)."""
    w, h = 296, 102
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'  <rect x="4" y="4" width="{w-8}" height="{h-8}" rx="8" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>',
        # 1. Kutu
        '  <rect x="16" y="16" width="102" height="70" rx="8" fill="#EEF2FF" stroke="#4338CA" stroke-width="1.2"/>',
        '  <text x="67" y="34" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.0" font-weight="700" fill="#3730A3">1. Kutu</text>',
        '  <rect x="28" y="42" width="78" height="34" rx="5" fill="#FFFFFF" stroke="#A5B4FC" stroke-width="0.9"/>',
        '  <text x="67" y="57" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#0F172A">10 Kart</text>',
        '  <text x="67" y="70" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.2" font-weight="700" fill="#475569">Tamkare Sayılar</text>',
        # Aktarım oku (2. kutudan 1. kutuya)
        '  <line x1="170" y1="52" x2="128" y2="52" stroke="#15803D" stroke-width="2.0"/>',
        '  <polygon points="124,52 132,47 132,57" fill="#15803D"/>',
        '  <text x="148" y="42" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.6" font-weight="700" fill="#15803D">Aktarım</text>',
        '  <text x="148" y="68" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.4" font-weight="700" fill="#475569">Eşit Şans</text>',
        # 2. Kutu
        '  <rect x="178" y="16" width="102" height="70" rx="8" fill="#DCFCE7" stroke="#15803D" stroke-width="1.2"/>',
        '  <text x="229" y="34" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.0" font-weight="700" fill="#15803D">2. Kutu</text>',
        '  <rect x="190" y="42" width="78" height="34" rx="5" fill="#FFFFFF" stroke="#86EFAC" stroke-width="0.9"/>',
        '  <text x="229" y="57" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="9.6" font-weight="700" fill="#0F172A">16 Kart</text>',
        '  <text x="229" y="70" text-anchor="middle" font-family="Quicksand, Arial, sans-serif" font-size="7.2" font-weight="700" fill="#475569">Asal Sayılar</text>',
        '</svg>',
    ]
    (OUT_DIR / "w14_s10_kutu_duzenek.svg").write_text("\n".join(parts), encoding="utf-8")


def main() -> None:
    keys = verify_all_questions()
    make_s3_svg()
    make_s6_svg()
    make_s7_svg()
    make_s10_svg()
    print("W14_G8 SAGLAMA OK:", ",".join(keys))


if __name__ == "__main__":
    main()
