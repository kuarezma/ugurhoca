#!/usr/bin/env python3
"""7. Sınıf 13. Hafta Orta-Üst Düzey Yaprak Test 05 — Kesin Fraction Sağlaması."""
from __future__ import annotations

from collections import Counter
from fractions import Fraction


def mean(vals: list[Fraction]) -> Fraction:
    return sum(vals) / Fraction(len(vals))


def median(vals: list[Fraction]) -> Fraction:
    s = sorted(vals)
    n = len(s)
    if n % 2 == 1:
        return s[n // 2]
    return (s[n // 2 - 1] + s[n // 2]) / 2


def data_range(vals: list[Fraction]) -> Fraction:
    return max(vals) - min(vals)


def mad(vals: list[Fraction]) -> Fraction:
    m = mean(vals)
    return sum(abs(v - m) for v in vals) / Fraction(len(vals))


def f_list(items: list[str]) -> list[Fraction]:
    return [Fraction(x) for x in items]


def main() -> None:
    expected_keys = ["A", "C", "B", "D", "A", "B", "C", "D", "B", "A", "D", "C"]
    keys: dict[int, str] = {}

    # S1: Anket sorusunda yönlendirici ifade düzeltme + veri türü eşleştirmesi
    # 1. soru ("Çok eğlenceli olan seramik...") yönlendirici; kaldırılmalı, kategorik.
    # 2. soru ("Haftada kaç saat masa tenisi...") nicel (sürekli).
    keys[1] = "A"

    # S2: Gölet su derinliğinin mevsimsel değişimi -> Çizgi grafiği (zaman içinde sürekli veri)
    keys[2] = "C"

    # S3: Arı kovanı bal verimi (kg) çizgi grafiği -> OMS
    s3 = f_list(["6.5", "8.5", "13.0", "10.5", "9.0"])
    assert mean(s3) == Fraction("9.5")
    assert median(s3) == Fraction("9.0")
    assert data_range(s3) == Fraction("6.5")
    assert mad(s3) == Fraction("1.8")
    # Çeldirici kontrolleri
    mad_from_median = sum(abs(v - median(s3)) for v in s3) / Fraction(len(s3))
    assert mad_from_median == Fraction("1.7")
    mad_div_4 = sum(abs(v - mean(s3)) for v in s3) / Fraction(4)
    assert mad_div_4 == Fraction("2.25")
    keys[3] = "B"
    print(f"S3 OK: mean={float(mean(s3))}, med={float(median(s3))}, range={float(data_range(s3))}, OMS={float(mad(s3))}")

    # S4: Şehir parkı yürüyüş parkuru (dk) nokta grafiği -> ortalama üstü kişi sayısı ve OMS
    s4 = f_list(["14.0", "14.5", "15.0", "15.0", "15.0", "16.0", "16.5", "18.0"])
    assert len(s4) == 8
    assert mean(s4) == Fraction("15.5")
    assert median(s4) == Fraction("15.0")
    above_mean = sum(1 for v in s4 if v > mean(s4))
    assert above_mean == 3
    assert mad(s4) == Fraction("1.0")
    s4_mad_med = sum(abs(v - median(s4)) for v in s4) / Fraction(len(s4))
    assert s4_mad_med == Fraction("0.875")
    keys[4] = "D"
    print(f"S4 OK: mean={float(mean(s4))}, med={float(median(s4))}, >mean={above_mean}, OMS={float(mad(s4))}")

    # S5: Çay yaprağı kurutma kütlesi (g) -> OMS aralığındaki tepsi sayısı ve ortanca
    s5 = f_list(["47.3", "48.5", "49.7", "50.6", "51.2", "52.7"])
    assert mean(s5) == Fraction("50.0")
    assert median(s5) == Fraction("50.15")
    assert mad(s5) == Fraction("1.5")
    ideal_count = sum(1 for v in s5 if abs(v - mean(s5)) <= mad(s5))
    strict_count = sum(1 for v in s5 if abs(v - mean(s5)) < mad(s5))
    assert ideal_count == 4
    assert strict_count == 3
    keys[5] = "A"
    print(f"S5 OK: mean={float(mean(s5))}, med={float(median(s5))}, OMS={float(mad(s5))}, ideal={ideal_count}")

    # S6: El yapımı sabun kalıbı net kütlesi (g) -> Kural dışı ayrıldığında ortalama & açıklık değişimi
    s6_all = f_list(["95.6", "97.0", "98.2", "100.6", "102.2", "105.2"])
    s6_valid = [v for v in s6_all if abs(v - Fraction("100")) <= Fraction("3.5")]
    assert len(s6_valid) == 4
    assert mean(s6_all) == Fraction("99.8")
    assert mean(s6_valid) == Fraction("99.5")
    assert mean(s6_all) - mean(s6_valid) == Fraction("0.3")
    assert data_range(s6_all) == Fraction("9.6")
    assert data_range(s6_valid) == Fraction("5.2")
    assert data_range(s6_all) - data_range(s6_valid) == Fraction("4.4")
    keys[6] = "B"
    print(
        f"S6 OK: all_mean={float(mean(s6_all))}, valid_mean={float(mean(s6_valid))}, "
        f"delta_mean=-0.3, all_range={float(data_range(s6_all))}, valid_range={float(data_range(s6_valid))}, delta_range=-4.4"
    )

    # S7: İki tren hattı varış sapma süreleri (dk) -> Eşit ort/ortanca/açıklık, farklı OMS
    kuzey = f_list(["2.0", "4.0", "4.0", "4.0", "6.0"])
    guney = f_list(["2.0", "2.5", "4.0", "5.5", "6.0"])
    assert mean(kuzey) == mean(guney) == Fraction("4.0")
    assert median(kuzey) == median(guney) == Fraction("4.0")
    assert data_range(kuzey) == data_range(guney) == Fraction("4.0")
    assert mad(kuzey) == Fraction("0.8")
    assert mad(guney) == Fraction("1.4")
    keys[7] = "C"
    print(f"S7 OK: Kuzey OMS={float(mad(kuzey))}, Guney OMS={float(mad(guney))}")

    # S8: Uzun atlama eksik veri -> Açıklık ve OMS
    s8_known = f_list(["4.30", "4.50", "4.60", "4.90"])
    target_mean = Fraction("4.70")
    x = target_mean * 5 - sum(s8_known)
    assert x == Fraction("5.20")
    s8_full = s8_known + [x]
    assert mean(s8_full) == target_mean
    assert data_range(s8_known) == Fraction("0.60")
    assert data_range(s8_full) == Fraction("0.90")
    assert mad(s8_full) == Fraction("0.28")
    assert sum(abs(v - target_mean) for v in s8_full) / 4 == Fraction("0.35")
    keys[8] = "D"
    print(f"S8 OK: x={float(x)}, range={float(data_range(s8_full))}, OMS={float(mad(s8_full))}")

    # S9: Ekşi maya ekmeği pişme süreleri (dk) -> Uç değerin ortalama/ortanca/OMS etkisi
    s9_before = f_list(["34.0", "35.0", "36.0", "36.5", "38.5"])
    s9_after = s9_before + [Fraction("48.0")]
    assert mean(s9_before) == Fraction("36.0")
    assert mean(s9_after) == Fraction("38.0")
    assert mean(s9_after) - mean(s9_before) == Fraction("2.0")
    assert median(s9_before) == Fraction("36.0")
    assert median(s9_after) == Fraction("36.25")
    assert median(s9_after) - median(s9_before) == Fraction("0.25")
    assert mad(s9_before) == Fraction("1.2")
    assert mad(s9_after) == Fraction("3.5")
    assert mad(s9_after) - mad(s9_before) == Fraction("2.3")
    keys[9] = "B"
    print(f"S9 OK: dMean={float(mean(s9_after)-mean(s9_before))}, dMed={float(median(s9_after)-median(s9_before))}, dOMS={float(mad(s9_after)-mad(s9_before))}")

    # S10: Geri dönüşüm kâğıt kütlesi (kg) -> Kesik eksenli yanıltıcı grafik
    s10 = f_list(["400", "404", "408", "416"])
    apparent_ratio = (s10[-1] - Fraction("396")) / (s10[0] - Fraction("396"))
    real_pct_increase = (s10[-1] - s10[0]) / s10[0] * 100
    assert apparent_ratio == Fraction("5")
    assert real_pct_increase == Fraction("4")
    keys[10] = "A"
    print(f"S10 OK: apparent_ratio={float(apparent_ratio)}x, real_pct_increase=%{float(real_pct_increase)}")

    # S11: Kuru kayısı paket tedarikçileri -> 3 ölçütlü karar
    k = f_list(["494", "499", "500", "502", "505"])
    l = f_list(["497", "498", "501", "501", "503"])
    m = f_list(["498", "500", "501", "502", "504"])
    for name, grp, exp in [
        ("K", k, (False, False)),  # mean OK, range fail, OMS fail
        ("L", l, (True, False)),   # mean OK, range OK, OMS fail
        ("M", m, (True, True)),    # all OK
    ]:
        ok_mean = mean(grp) >= Fraction("500")
        ok_range = data_range(grp) <= Fraction("6")
        ok_mad = mad(grp) <= Fraction("1.8")
        assert ok_mean is True
        assert (ok_range, ok_mad) == exp
        print(f"S11 {name}: mean={float(mean(grp))}, range={float(data_range(grp))}, OMS={float(mad(grp))}")
    assert mean(k) == 500 and data_range(k) == 11 and mad(k) == Fraction("2.8")
    assert mean(l) == 500 and data_range(l) == 6 and mad(l) == Fraction("2.0")
    assert mean(m) == 501 and data_range(m) == 6 and mad(m) == Fraction("1.6")
    keys[11] = "D"

    # S12: Deniz suyu sıcaklığı (°C) -> İki veri değiştirerek ortalama sabit (21,0) & OMS = 1,5
    s12_base = f_list(["19.0", "20.0", "21.0", "21.0", "22.0", "23.0"])
    assert mean(s12_base) == Fraction("21.0")
    assert mad(s12_base) == Fraction("1.0")
    opt_a = f_list(["18.0", "20.0", "21.0", "21.0", "22.0", "24.0"])
    opt_b = f_list(["17.5", "20.0", "21.0", "21.0", "24.0", "23.0"])
    opt_c = f_list(["17.5", "20.0", "21.0", "21.0", "22.0", "24.5"])
    opt_d = f_list(["19.0", "18.0", "21.0", "21.0", "24.0", "23.0"])
    assert mean(opt_a) == Fraction("21.0") and mad(opt_a) == Fraction(8, 6)
    assert mean(opt_b) != Fraction("21.0")
    assert mean(opt_c) == Fraction("21.0") and mad(opt_c) == Fraction("1.5") and median(opt_c) == Fraction("21.0")
    assert mean(opt_d) == Fraction("21.0") and mad(opt_d) == Fraction(10, 6)
    # Tam olarak tek doğru şık olduğunu doğrula
    valid = [
        label
        for label, grp in [("A", opt_a), ("B", opt_b), ("C", opt_c), ("D", opt_d)]
        if mean(grp) == Fraction("21.0") and mad(grp) == Fraction("1.5")
    ]
    assert valid == ["C"]
    keys[12] = "C"
    print(f"S12 OK: base OMS={float(mad(s12_base))}, C mean={float(mean(opt_c))}, C OMS={float(mad(opt_c))}, valid={valid}")

    actual_keys = [keys[i] for i in range(1, 13)]
    assert actual_keys == expected_keys, f"Beklenen: {expected_keys}, Gelen: {actual_keys}"
    dist = Counter(actual_keys)
    assert dist == {"A": 3, "B": 3, "C": 3, "D": 3}, f"Dengesiz dağılım: {dist}"
    print("CEVAP ANAHTARI DOĞRULANDI:", ",".join(actual_keys))
    print("DAĞILIM:", dict(sorted(dist.items())))


if __name__ == "__main__":
    main()
