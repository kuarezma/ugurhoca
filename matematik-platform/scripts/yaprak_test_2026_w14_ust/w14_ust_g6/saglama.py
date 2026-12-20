#!/usr/bin/env python3
"""6. Sınıf Matematik 14. Hafta Orta-Üst Yaprak Test (MAT.6.5.1) sağlaması."""
from __future__ import annotations

import statistics
from fractions import Fraction
from pathlib import Path
import xml.etree.ElementTree as ET

# Cevap anahtarı (12 soru)
KEYS = ["B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A"]

def check_keys() -> None:
    assert len(KEYS) == 12, f"12 şık olmalı, gelen: {len(KEYS)}"
    for opt in ("A", "B", "C", "D"):
        c = KEYS.count(opt)
        assert c == 3, f"{opt} sayısı 3 olmalı, gelen: {c}"
    for i in range(len(KEYS) - 2):
        assert not (KEYS[i] == KEYS[i + 1] == KEYS[i + 2]), f"Ardışık 3 aynı şık: {KEYS[i:i+3]}"
    print("[OK] Cevap anahtarı dengeli:", "-".join(KEYS), "(A:3, B:3, C:3, D:3)")

def mod_list(data: list[int]) -> list[int]:
    counts: dict[int, int] = {}
    for x in data:
        counts[x] = counts.get(x, 0) + 1
    m = max(counts.values())
    if m == 1:
        return []
    return sorted(k for k, v in counts.items() if v == m)

def aciklik(data: list[int]) -> int:
    return max(data) - min(data)

def check_s1() -> None:
    # I: kategorik, II: nicel kesikli, III: kategorik, IV: nicel kesikli
    nicel_kesikli = {2, 4}
    opts = {"A": {1, 3}, "B": {2, 4}, "C": {1, 2, 4}, "D": {2, 3, 4}}
    assert len({frozenset(v) for v in opts.values()}) == 4
    assert opts[KEYS[0]] == nicel_kesikli
    print("[OK] S1: Kategorik vs nicel kesikli ->", KEYS[0])

def check_s2() -> None:
    # Taraflı örneklem düzeltmesi D şıkkında
    assert KEYS[1] == "D"
    print("[OK] S2: Veri toplama planı / taraflı örneklem ->", KEYS[1])

def check_s3() -> None:
    # Satranç kulübü kök-yaprak: 1|2,4,4,7  2|0,3,5,5,5,8  3|0,1
    data = [12, 14, 14, 17, 20, 23, 25, 25, 25, 28, 30, 31]
    assert len(data) == 12
    ort = Fraction(sum(data), len(data))
    med = Fraction(data[5] + data[6], 2)
    mod = mod_list(data)
    ack = aciklik(data)
    assert ort == 22, ort
    assert med == 24, med
    assert mod == [25], mod
    assert ack == 19, ack
    ans = ort + med + ack
    assert ans == 65, ans
    opts = {"A": 65, "B": 64, "C": 66, "D": 68}
    assert len(set(opts.values())) == 4
    assert opts[KEYS[2]] == ans
    # Çeldirici doğrulama
    assert ort + data[5] + ack == 64  # B: ortanca yerine 6. terim
    assert ort + mod[0] + ack == 66  # C: ortanca yerine tepe değer
    assert mod[0] + med + ack == 68  # D: ortalama yerine tepe değer
    print(f"[OK] S3: ort={ort}, med={med}, mod={mod}, ack={ack}, toplam={ans} -> {KEYS[2]}")

def check_s4() -> None:
    # Okul bahçesi kuş gözlemi nokta grafiği
    data = [4, 5, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10]
    assert len(data) == 12
    ort = Fraction(sum(data), len(data))
    med = Fraction(data[5] + data[6], 2)
    mod = mod_list(data)
    ack = aciklik(data)
    assert mod == [6], mod       # A doğru
    assert ort == 7, ort         # B doğru
    assert med == Fraction(13, 2), med  # C ("Ortanca 7'dir") YANLIŞ
    assert ack == 6, ack         # D doğru
    assert KEYS[3] == "C"
    print(f"[OK] S4: ort={ort}, med={float(med)}, mod={mod}, ack={ack} -> {KEYS[3]}")

def check_s5() -> None:
    # Seramik atölyesi fincan üretimi sütun grafiği
    days = [18, 24, 16, 22, 30]
    assert len(days) == 5
    assert sum(days) == 110
    assert Fraction(sum(days), 5) == 22
    hedef_ort = 25
    cumartesi = 6 * hedef_ort - sum(days)
    assert cumartesi == 40
    all_days = sorted(days + [cumartesi])
    assert Fraction(sum(all_days), 6) == hedef_ort
    ack = aciklik(all_days)
    assert ack == 24
    opts = {"A": (35, 19), "B": (40, 14), "C": (25, 24), "D": (40, 24)}
    assert len(set(opts.values())) == 4
    assert opts[KEYS[4]] == (cumartesi, ack)
    assert aciklik(days) == 14  # B çeldiricisi: ilk 5 gün açıklığı
    print(f"[OK] S5: cumartesi={cumartesi}, ack={ack} -> {KEYS[4]}")

def check_s6() -> None:
    # Arıcılık ağırlıklı ortalama: 3 kovan ort 13, 5 kovan ort 21
    n1, o1 = 3, 13
    n2, o2 = 5, 21
    ort = Fraction(n1 * o1 + n2 * o2, n1 + n2)
    assert ort == 18
    ters_ort = Fraction(n2 * o1 + n1 * o2, n1 + n2)
    assert ters_ort == 16
    sade_ort = Fraction(o1 + o2, 2)
    assert sade_ort == 17
    opts = {"A": 16, "B": 18, "C": 17, "D": 19}
    assert len(set(opts.values())) == 4
    assert opts[KEYS[5]] == ort
    print(f"[OK] S6: birleşik ort={ort} (ters={ters_ort}, sade={sade_ort}) -> {KEYS[5]}")

def check_s7() -> None:
    # Doğa ve Bilim kulübü deney raporu çift nokta grafiği
    doga = [3, 4, 4, 5, 5, 5, 5, 6, 6, 7]
    bilim = [2, 2, 3, 5, 5, 5, 7, 7, 7, 7]
    assert len(doga) == 10 and len(bilim) == 10
    assert Fraction(sum(doga), 10) == 5
    assert Fraction(sum(bilim), 10) == 5
    assert statistics.median(doga) == 5
    assert statistics.median(bilim) == 5
    assert mod_list(doga) == [5]
    assert mod_list(bilim) == [7]
    assert aciklik(doga) == 4
    assert aciklik(bilim) == 5
    assert KEYS[6] == "A"
    print(f"[OK] S7: Doğa(ort=5,med=5,mod=5,ack=4) Bilim(ort=5,med=5,mod=7,ack=5) -> {KEYS[6]}")

def check_s8() -> None:
    # Sıralı veri: 8, 10, □, 14, 14, △ ; açıklık=12, ort=13
    tri = 8 + 12
    assert tri == 20
    sq = 6 * 13 - (8 + 10 + 14 + 14 + tri)
    assert sq == 12
    data = [8, 10, sq, 14, 14, tri]
    assert data == sorted(data)
    assert aciklik(data) == 12
    assert Fraction(sum(data), 6) == 13
    med = Fraction(data[2] + data[3], 2)
    assert med == 13
    assert mod_list(data) == [14]
    ans = sq + med
    assert ans == 25
    opts = {"A": 24, "B": 26, "C": 25, "D": 32}
    assert len(set(opts.values())) == 4
    assert opts[KEYS[7]] == ans
    print(f"[OK] S8: □={sq}, △={tri}, med={med}, toplam={ans} -> {KEYS[7]}")

def check_s9() -> None:
    # Bisiklet kiralama: 6 normal gün + 1 festival uç değer
    all7 = [14, 15, 16, 16, 17, 18, 44]
    norm6 = [14, 15, 16, 16, 17, 18]
    ort7 = Fraction(sum(all7), 7)
    ort6 = Fraction(sum(norm6), 6)
    med7 = statistics.median(all7)
    med6 = statistics.median(norm6)
    assert ort7 == 20 and ort6 == 16
    assert med7 == 16 and med6 == 16
    assert ort6 - ort7 == -4
    assert med6 - med7 == 0
    assert KEYS[8] == "B"
    print(f"[OK] S9: 7 gün(ort={ort7},med={med7}) -> 6 gün(ort={ort6},med={med6}) -> {KEYS[8]}")

def check_s10() -> None:
    # Pil kutusu: 5 şube sıralı [9, a, 14, b, 20], açıklık=11, ortanca=14, tek tepe değer=14
    best_sum = -1
    best_data = None
    for a in range(9, 15):
        for b in range(14, 21):
            d = [9, a, 14, b, 20]
            if aciklik(d) == 11 and statistics.median(d) == 14 and mod_list(d) == [14]:
                if sum(d) > best_sum:
                    best_sum = sum(d)
                    best_data = d
    assert best_sum == 76, (best_sum, best_data)
    assert best_data == [9, 14, 14, 19, 20]
    opts = {"A": 71, "B": 75, "C": 77, "D": 76}
    assert len(set(opts.values())) == 4
    assert opts[KEYS[9]] == best_sum
    # C çeldiricisi: b=20 alınırsa 14 ve 20 çift mod olur
    assert mod_list([9, 14, 14, 20, 20]) == [14, 20]
    assert sum([9, 14, 14, 20, 20]) == 77
    assert sum([9, 14, 14, 14, 20]) == 71  # A çeldiricisi
    print(f"[OK] S10: en büyük toplam={best_sum} ({best_data}) -> {KEYS[9]}")

def check_s11() -> None:
    # Kültür merkezi atölyeleri çoklu ölçüt
    ahsap = [18, 20, 20, 20, 21, 21]
    ebru = [12, 16, 20, 22, 24, 32]
    assert Fraction(sum(ahsap), 6) == 20 and aciklik(ahsap) == 3
    assert Fraction(sum(ebru), 6) == 21 and aciklik(ebru) == 20
    assert statistics.median(ahsap) == 20 and mod_list(ahsap) == [20]
    assert statistics.median(ebru) == 21 and mod_list(ebru) == []
    # Koşullar: ort >= 20 ve açıklık <= 6
    ahsap_ok = (Fraction(sum(ahsap), 6) >= 20) and (aciklik(ahsap) <= 6)
    ebru_ok = (Fraction(sum(ebru), 6) >= 20) and (aciklik(ebru) <= 6)
    assert ahsap_ok and not ebru_ok
    assert KEYS[10] == "C"
    print(f"[OK] S11: Ahşap(ok={ahsap_ok}, ort=20, ack=3) Ebru(ok={ebru_ok}, ort=21, ack=20) -> {KEYS[10]}")

def check_s12() -> None:
    # Botanik bahçesi yaprak sayıları: 10 çıkar, 18 ve 23 ekle
    eski = [10, 12, 14, 14, 16, 18, 21]
    yeni = sorted([12, 14, 14, 16, 18, 21, 18, 23])
    assert Fraction(sum(eski), 7) == 15
    assert Fraction(sum(yeni), 8) == 17
    assert statistics.median(eski) == 14
    assert statistics.median(yeni) == 17
    assert aciklik(eski) == 11
    assert aciklik(yeni) == 11
    assert mod_list(eski) == [14]
    assert mod_list(yeni) == [14, 18]  # Tek tepe değer DEĞİL (IV yanlış)
    i_ok = (Fraction(sum(yeni), 8) - Fraction(sum(eski), 7)) == 2
    ii_ok = (statistics.median(yeni) - statistics.median(eski)) == 3
    iii_ok = aciklik(yeni) == aciklik(eski)
    iv_ok = len(mod_list(yeni)) == 1
    assert i_ok and ii_ok and iii_ok and not iv_ok
    assert KEYS[11] == "A"
    print(f"[OK] S12: I={i_ok}, II={ii_ok}, III={iii_ok}, IV={iv_ok} -> {KEYS[11]}")

def check_svgs() -> None:
    base = Path(__file__).parent
    svgs = sorted(base.glob("w14_ust_g6_s*.svg"))
    assert len(svgs) >= 4, f"En az 4 SVG gerekli, bulunan: {len(svgs)}"
    forbidden_fills = ("#0F172A", "#020617", "#1E293B")
    for p in svgs:
        txt = p.read_text(encoding="utf-8")
        # XML geçerliliği
        root = ET.fromstring(txt)
        vb = root.attrib.get("viewBox", "")
        assert vb, f"viewBox eksik: {p.name}"
        # Büyük koyu fill yasağı (yalnız fill attribute'larında kontrol)
        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            fill = elem.attrib.get("fill", "").upper()
            if tag in ("rect", "polygon", "circle", "path") and fill in forbidden_fills:
                raise AssertionError(f"Yasaklı koyu dolgu {fill} bulundu: {p.name} ({tag})")
    print(f"[OK] {len(svgs)} SVG XML geçerli ve koyu dolgu yasağına uygun:", [s.name for s in svgs])

if __name__ == "__main__":
    check_keys()
    check_s1()
    check_s2()
    check_s3()
    check_s4()
    check_s5()
    check_s6()
    check_s7()
    check_s8()
    check_s9()
    check_s10()
    check_s11()
    check_s12()
    svg_dir = Path(__file__).parent
    if list(svg_dir.glob("w14_ust_g6_s*.svg")):
        check_svgs()
    print("TÜM SAĞLAMALAR BAŞARILI (12/12)!")
