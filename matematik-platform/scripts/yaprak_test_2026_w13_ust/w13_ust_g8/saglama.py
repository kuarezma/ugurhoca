#!/usr/bin/env python3
"""8. Sınıf 13. Hafta Orta-Üst Düzey Yaprak Test 03 — Matematiksel Sağlama."""
from __future__ import annotations

from fractions import Fraction


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(n**0.5) + 1))


def distinct_prime_factors(n: int) -> set[int]:
    factors: set[int] = set()
    d = 2
    x = n
    while d * d <= x:
        while x % d == 0:
            factors.add(d)
            x //= d
        d += 1
    if x > 1:
        factors.add(x)
    return factors


def main() -> None:
    expected_keys = "C,D,B,A,D,C,A,B,A,D,C,B".split(",")
    answers: dict[int, str] = {}

    # S1: Uygun olmayan grafik seçimi
    # I. Gölün su seviyesinin 12 aylık değişimi -> daire grafiği (YANLIŞ, çizgi grafiği olmalı)
    # II. 4 salonun aylık katılımcı payları -> daire grafiği (uygun)
    # III. 5 atölyedeki öğrenci sayıları kıyas -> sütun grafiği (uygun)
    # IV. Bitkinin 8 haftalık uzama eğilimi -> çizgi grafiği (uygun)
    s1_opts = {"A": "IV", "B": "II", "C": "I", "D": "III"}
    assert s1_opts["C"] == "I"
    answers[1] = "C"

    # S2: Kültür merkezi sütun -> daire (ekleme sonrası merkez açı)
    s2 = {"Tiyatro": 45, "Konser": 30, "Söyleşi": 15, "Sergi": 30}
    s2_old_total = sum(s2.values())
    assert s2_old_total == 120
    s2_new_sergi = s2["Sergi"] + 15
    s2_new_total = s2_old_total + 15
    assert s2_new_sergi == 45 and s2_new_total == 135
    s2_tiyatro_aci = Fraction(s2["Tiyatro"], s2_new_total) * 360
    assert s2_tiyatro_aci == Fraction(120, 1)
    s2_old_tiyatro_aci = Fraction(s2["Tiyatro"], s2_old_total) * 360
    assert s2_old_tiyatro_aci == Fraction(135, 1)
    s2_opts = {"A": 105, "B": 135, "C": 110, "D": 120}
    assert s2_opts["D"] == int(s2_tiyatro_aci)
    answers[2] = "D"

    # S3: Güneş enerjili lamba atölyesi (daire <-> sütun)
    l1_deg, l3_deg, l4_deg = 108, 120, 60
    l2_deg = 360 - (l1_deg + l3_deg + l4_deg)
    assert l2_deg == 72
    l3_count = 60
    total_lamps = l3_count * Fraction(360, l3_deg)
    assert total_lamps == 180
    l1_count = total_lamps * Fraction(l1_deg, 360)
    l2_count = total_lamps * Fraction(l2_deg, 360)
    l4_count = total_lamps * Fraction(l4_deg, 360)
    assert (l1_count, l2_count, l4_count) == (54, 36, 30)
    assert l1_count + l2_count + l3_count + l4_count == total_lamps
    s3_diff = int(l1_count - l2_count)
    assert s3_diff == 18
    s3_opts = {"A": 15, "B": 18, "C": 24, "D": 36}
    assert s3_opts["B"] == s3_diff
    answers[3] = "B"

    # S4: İki farklı toplamlı daire grafiği (2025: 360.000 TL, 2026: 540.000 TL)
    t25, t26 = 360_000, 540_000
    d25 = {"Zeytinyağı": 120, "Bal": 90, "Peynir": 100, "Reçel": 50}
    d26 = {"Zeytinyağı": 100, "Bal": 60, "Peynir": 120, "Reçel": 80}
    assert sum(d25.values()) == 360 and sum(d26.values()) == 360
    g25 = {k: int(Fraction(v, 360) * t25) for k, v in d25.items()}
    g26 = {k: int(Fraction(v, 360) * t26) for k, v in d26.items()}
    assert g25 == {"Zeytinyağı": 120_000, "Bal": 90_000, "Peynir": 100_000, "Reçel": 50_000}
    assert g26 == {"Zeytinyağı": 150_000, "Bal": 90_000, "Peynir": 180_000, "Reçel": 120_000}
    # A: Zeytinyağı açısı küçüldü ama geliri 30.000 TL arttı (DOĞRU)
    opt_a = (d26["Zeytinyağı"] < d25["Zeytinyağı"]) and (g26["Zeytinyağı"] - g25["Zeytinyağı"] == 30_000)
    # B: Bal geliri 30.000 TL azaldı (YANLIŞ)
    opt_b = (g25["Bal"] - g26["Bal"] == 30_000)
    # C: En fazla artış reçelde (YANLIŞ, peynir 80.000 > reçel 70.000)
    diffs = {k: g26[k] - g25[k] for k in g25}
    opt_c = (max(diffs, key=diffs.get) == "Reçel")
    # D: İki yılın bal geliri toplamı 150.000 TL (YANLIŞ, 180.000 TL)
    opt_d = (g25["Bal"] + g26["Bal"] == 150_000)
    assert opt_a and not opt_b and not opt_c and not opt_d
    answers[4] = "A"

    # S5: Balıkçılık teknesi çizgi -> daire (en fazla - en az gün merkez açı farkı)
    hamsi = {"Pzt": 60, "Sal": 80, "Çar": 40, "Per": 100}
    istavrit = {"Pzt": 20, "Sal": 40, "Çar": 60, "Per": 80}
    gun_top = {g: hamsi[g] + istavrit[g] for g in hamsi}
    assert gun_top == {"Pzt": 80, "Sal": 120, "Çar": 100, "Per": 180}
    toplam_balik = sum(gun_top.values())
    assert toplam_balik == 480
    gun_aci = {g: Fraction(v, toplam_balik) * 360 for g, v in gun_top.items()}
    assert gun_aci == {
        "Pzt": Fraction(60),
        "Sal": Fraction(90),
        "Çar": Fraction(75),
        "Per": Fraction(135),
    }
    assert sum(gun_aci.values()) == 360
    s5_diff = int(max(gun_aci.values()) - min(gun_aci.values()))
    assert s5_diff == 75
    s5_opts = {"A": 60, "B": 90, "C": 100, "D": 75}
    assert s5_opts["D"] == s5_diff
    answers[5] = "D"

    # S6: 10-39 arası (dahil) kartlardan iki farklı asal çarpanlı çift sayı olası durum sayısı
    cards_s6 = list(range(10, 40))
    assert len(cards_s6) == 30
    valid_s6 = [n for n in cards_s6 if n % 2 == 0 and len(distinct_prime_factors(n)) == 2]
    assert valid_s6 == [10, 12, 14, 18, 20, 22, 24, 26, 28, 34, 36, 38]
    assert len(valid_s6) == 12
    answers[6] = "C"

    # S7: 8 üslü ifade kartındaki farklı tam sayı sonuç sayısı
    vals_s7 = [
        (-2) ** 3,      # -8
        -(2 ** 4),      # -16
        (-3) ** 2,      # 9
        -(3 ** 2),      # -9
        (-1) ** 8,      # 1
        (-4) ** 0,      # 1
        -((-3) ** 2),   # -9
        (-5) ** 1,      # -5
    ]
    assert vals_s7 == [-8, -16, 9, -9, 1, 1, -9, -5]
    distinct_s7 = sorted(set(vals_s7))
    assert distinct_s7 == [-16, -9, -8, -5, 1, 9]
    assert len(distinct_s7) == 6
    answers[7] = "A"

    # S8: 25 ile 95 arasındaki (dahil) doğal sayılardan rakamları yer değiştirince 18 büyüyenler
    valid_s8 = []
    for n in range(25, 96):
        a, b = divmod(n, 10)
        swapped = 10 * b + a
        if swapped - n == 18:
            valid_s8.append(n)
    assert valid_s8 == [35, 46, 57, 68, 79]
    assert len(valid_s8) == 5
    answers[8] = "B"

    # S9: 7 < sqrt(x) < 8 ve 8'e 7'den daha yakın x doğal sayıları
    valid_s9 = [x for x in range(50, 64) if (64 - x) < (x - 49)]
    assert valid_s9 == [57, 58, 59, 60, 61, 62, 63]
    assert len(valid_s9) == 7
    # 56 kontrolü: 7'ye daha yakın
    assert (56 - 49) < (64 - 56)
    answers[9] = "A"

    # S10: Doğa kampı daire grafiği öncüllü olasılık karşılaştırması
    kamp = {"Okçuluk": 120, "Yön Bulma": 90, "İlk Yardım": 90}
    kamp["Yıldız Gözlemi"] = 360 - sum(kamp.values())
    assert kamp["Yıldız Gözlemi"] == 60
    p_I = kamp["İlk Yardım"] == kamp["Yön Bulma"]
    p_II = kamp["Yıldız Gözlemi"] < kamp["Okçuluk"]
    # III: Yalnız Okçuluk'tan bir grup İlk Yardım'a geçerse tüm atölyeler eşitlenir -> YANLIŞ (Yıldız 60 < 90)
    p_III = (kamp["Yıldız Gözlemi"] == 90)
    p_IV = (kamp["Yıldız Gözlemi"] + kamp["İlk Yardım"]) > kamp["Okçuluk"]
    assert p_I and p_II and (not p_III) and p_IV
    answers[10] = "D"

    # S11: Poğaça sepeti (18 susamlı, 12 çörek otlu, 15 sade)
    # x çörek otlu, y sade ekleniyor:
    # çörek otlu > susamlı  => 12 + x > 18 => x >= 7
    # sade == susamlı       => 15 + y == 18 => y = 3
    susamli, corek, sade = 18, 12, 15
    x_min = next(x for x in range(1, 50) if corek + x > susamli)
    y_eq = next(y for y in range(0, 50) if sade + y == susamli)
    assert (x_min, y_eq) == (7, 3)
    assert x_min + y_eq == 10
    answers[11] = "C"

    # S12: İki kutu ve birleştirme (yanlış ifadeyi bul)
    k1 = {"M": 6, "S": 4, "K": 2}
    k2 = {"M": 5, "S": 5, "K": 5}
    k3 = {c: k1[c] + k2[c] for c in ("M", "S", "K")}
    assert k3 == {"M": 11, "S": 9, "K": 7}
    s12_a = (k2["M"] == k2["S"] == k2["K"])  # DOĞRU
    s12_b = (k3["S"] > k3["M"])              # YANLIŞ (9 < 11)
    s12_c = (k1["M"] - 2 == k1["S"] == k1["K"] + 2)  # DOĞRU (4=4=4)
    s12_d = (k3["M"] == k3["S"] + 2 == k3["K"] + 4)  # DOĞRU (11=11=11)
    assert s12_a and (not s12_b) and s12_c and s12_d
    answers[12] = "B"

    actual_keys = [answers[i] for i in range(1, 13)]
    assert actual_keys == expected_keys, f"Uyuşmazlık: {actual_keys} != {expected_keys}"
    dist = {ch: actual_keys.count(ch) for ch in ("A", "B", "C", "D")}
    assert dist == {"A": 3, "B": 3, "C": 3, "D": 3}, f"Dengesiz dağılım: {dist}"

    print("TÜM SAĞLAMALAR BAŞARILI ✅")
    print("Cevap Anahtarı:", ",".join(actual_keys))
    print("Dağılım:", dist)
    print(f"S2 Tiyatro (yeni): {int(s2_tiyatro_aci)}° | S3 Fark: {s3_diff} | S5 Açı Farkı: {s5_diff}°")
    print(f"S6 ({len(valid_s6)}): {valid_s6}")
    print(f"S7 ({len(distinct_s7)}): {distinct_s7}")
    print(f"S8 ({len(valid_s8)}): {valid_s8}")
    print(f"S9 ({len(valid_s9)}): {valid_s9}")
    print(f"S11 min x+y: {x_min}+{y_eq}={x_min+y_eq} | S12 Birleşim: {k3}")


if __name__ == "__main__":
    main()
