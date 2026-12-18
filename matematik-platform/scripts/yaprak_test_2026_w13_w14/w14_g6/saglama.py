#!/usr/bin/env python3
"""6. Sınıf Hafta 14 Test 1 (MAT.6.5.1) Matematiksel Sağlama Betiği."""
from fractions import Fraction


def check_distinct(q_no: int, options: dict[str, object], correct_key: str, expected_val: object) -> None:
    assert len(options) == 4 and set(options.keys()) == {"A", "B", "C", "D"}, f"S{q_no} şık seti hatalı"
    vals = list(options.values())
    assert len(set(vals)) == 4, f"S{q_no} şıkları benzersiz değil: {options}"
    assert options[correct_key] == expected_val, f"S{q_no} doğru şık uyuşmuyor: {options[correct_key]} != {expected_val}"


def main() -> None:
    keys = ["A", "C", "B", "D", "C", "A", "D", "B", "A", "D", "C", "B"]
    assert len(keys) == 12
    for opt in ("A", "B", "C", "D"):
        assert keys.count(opt) == 3, f"{opt} sayısı 3 değil: {keys.count(opt)}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık: {i+1}"

    # S1 (Kavrama): İki grubu karşılaştıran araştırma sorusu
    check_distinct(1, {"A": "6-A ve 6-B karşılaştırma", "B": "tek sayı", "C": "tek grup betimleme", "D": "genel bilgi"}, keys[0], "6-A ve 6-B karşılaştırma")
    print("S1 OK -> Karşılaştırma sorusu: A")

    # S2 (Kavrama): I. Evcil hayvan sayısı (Nicel), II. Müzik aleti (Kategorik), III. Aile kişi sayısı (Nicel)
    check_distinct(2, {
        "A": ("Kategorik", "Nicel", "Kategorik"),
        "B": ("Nicel", "Nicel", "Kategorik"),
        "C": ("Nicel", "Kategorik", "Nicel"),
        "D": ("Kategorik", "Kategorik", "Nicel"),
    }, keys[1], ("Nicel", "Kategorik", "Nicel"))
    print("S2 OK -> Sıralama: Nicel - Kategorik - Nicel (Şık: C)")

    # S3 (Uygulama, SVG): Masa tenisi nokta grafiği (10 öğrenci) -> ortalamadan fazla set oynayanlar
    s3_data = [3, 3, 4, 4, 5, 5, 6, 6, 6, 8]
    assert len(s3_data) == 10
    s3_mean = Fraction(sum(s3_data), len(s3_data))
    assert s3_mean == 5
    s3_above = sum(1 for x in s3_data if x > s3_mean)
    assert s3_above == 4
    check_distinct(3, {"A": 3, "B": 4, "C": 5, "D": 6}, keys[2], s3_above)
    print(f"S3 OK -> Ortalama={s3_mean}, >{s3_mean} öğrenci sayısı={s3_above} (Şık: B)")

    # S4 (Kavrama): Temsili veri toplama planı (örneklem)
    check_distinct(4, {"A": "sadece 5-A", "B": "sadece basketbol", "C": "sadece mercimek", "D": "tüm şubelerden rastgele eşit"}, keys[3], "tüm şubelerden rastgele eşit")
    print("S4 OK -> Doğru veri toplama planı: D")

    # S5 (Uygulama): 12, 18, 15, 12, 24, 15, 12, 16, 20 -> ortalama, ortanca, tepe değer
    s5_data = sorted([12, 18, 15, 12, 24, 15, 12, 16, 20])
    assert len(s5_data) == 9
    s5_mean = Fraction(sum(s5_data), len(s5_data))
    s5_median = s5_data[len(s5_data) // 2]
    s5_mode = max(set(s5_data), key=s5_data.count)
    assert s5_mean == 16 and s5_median == 15 and s5_mode == 12
    check_distinct(5, {
        "A": (15, 16, 12),
        "B": (16, 12, 15),
        "C": (16, 15, 12),
        "D": (15, 12, 16),
    }, keys[4], (int(s5_mean), s5_median, s5_mode))
    print(f"S5 OK -> Ort={s5_mean}, Ortanca={s5_median}, Mod={s5_mode} (Şık: C)")

    # S6 (Uygulama, SVG): Kök-yaprak (11 takım) -> ortanca - açıklık
    s6_data = [42, 45, 48, 51, 54, 56, 59, 60, 63, 67, 68]
    assert len(s6_data) == 11
    s6_median = s6_data[5]
    s6_range = max(s6_data) - min(s6_data)
    s6_diff = s6_median - s6_range
    assert s6_median == 56 and s6_range == 26 and s6_diff == 30
    check_distinct(6, {"A": 30, "B": 32, "C": 34, "D": 36}, keys[5], s6_diff)
    print(f"S6 OK -> Ortanca={s6_median}, Açıklık={s6_range}, Fark={s6_diff} (Şık: A)")

    # S7 (Problem): 7 yüzücü ort 16 -> 22 ayrılıp yeni sporcu gelince ort 15 -> yeni sporcu kaç?
    s7_old_sum = 7 * 16
    s7_new_sum = 7 * 15
    s7_new_val = s7_new_sum - (s7_old_sum - 22)
    assert s7_old_sum == 112 and s7_new_sum == 105 and s7_new_val == 15
    check_distinct(7, {"A": 12, "B": 13, "C": 14, "D": 15}, keys[6], s7_new_val)
    print(f"S7 OK -> Yeni sporcu: {s7_new_val} (Şık: D)")

    # S8 (Problem, SVG): Okul ulaşım sütun grafiği (Yürüyerek 42, Servis 50, Otobüs 28, Özel 20)
    s8_counts = {"Yürüyerek": 42, "Servis": 50, "Otobüs": 28, "Özel Araç": 20}
    s8_total = sum(s8_counts.values())
    s8_checks = {
        "A": s8_total == 140,
        "B": s8_counts["Servis"] <= 2 * 18,  # YANLIŞ: 50 > 36
        "C": max(s8_counts, key=lambda k: s8_counts[k]) == "Servis",
        "D": (s8_counts["Yürüyerek"] + s8_counts["Otobüs"]) * 2 == s8_total,
    }
    assert s8_checks["A"] and (not s8_checks["B"]) and s8_checks["C"] and s8_checks["D"]
    print(f"S8 OK -> Toplam={s8_total}, Servis=50 > 36 -> Yanlış: B")

    # S9 (Muhakeme): Sıralı 10, 11, 14, ■, 22, 27 ortanca=16 -> ortalama kaç?
    s9_box = 2 * 16 - 14
    assert 14 <= s9_box <= 22 and s9_box == 18
    s9_data = [10, 11, 14, s9_box, 22, 27]
    s9_mean = Fraction(sum(s9_data), len(s9_data))
    assert s9_mean == 17
    check_distinct(9, {"A": 17, "B": 18, "C": 19, "D": 20}, keys[8], int(s9_mean))
    print(f"S9 OK -> Kutu={s9_box}, Ortalama={s9_mean} (Şık: A)")

    # S10 (Muhakeme): Uç değer etkisi: 40, 42, 44, 45, 46, 48, 155
    s10_data = [40, 42, 44, 45, 46, 48, 155]
    s10_mean = Fraction(sum(s10_data), len(s10_data))
    s10_median = s10_data[3]
    s10_range = max(s10_data) - min(s10_data)
    assert s10_mean == 60 and s10_median == 45 and s10_range == 115
    check_distinct(10, {"A": "Ortalama (60)", "B": "Açıklık (115)", "C": "Tepe değer", "D": "Ortanca (45)"}, keys[9], "Ortanca (45)")
    print(f"S10 OK -> Ortalama={s10_mean}, Ortanca={s10_median} (uç değer 155) -> D")

    # S11 (Analiz, SVG): Mavi Kargo vs Turuncu Kargo nokta grafikleri
    mavi = [3, 4, 4, 4, 4, 5]
    turuncu = [1, 2, 4, 4, 6, 7]
    assert Fraction(sum(mavi), 6) == 4 and Fraction(sum(turuncu), 6) == 4
    mavi_r = max(mavi) - min(mavi)
    turuncu_r = max(turuncu) - min(turuncu)
    assert mavi_r == 2 and turuncu_r == 6 and mavi_r < turuncu_r
    check_distinct(11, {"A": "Mavi ort küçük", "B": "Turuncu 1 gün", "C": "Mavi ort eşit açıklık küçük", "D": "Açıklık eşit"}, keys[10], "Mavi ort eşit açıklık küçük")
    print(f"S11 OK -> Ort=4, Mavi açıklık={mavi_r}, Turuncu açıklık={turuncu_r} -> C")

    # S12 (Analiz): 14, 22, 10, 18, 16 hatalı adım düzeltme
    s12_raw = [14, 22, 10, 18, 16]
    s12_sorted = sorted(s12_raw)
    s12_median = s12_sorted[2]
    s12_range = max(s12_raw) - min(s12_raw)
    assert s12_median == 16 and s12_range == 12
    check_distinct(12, {"A": "Hata yok", "B": "1. adım sıralama yok, ortanca 16", "C": "2. adım hatalı", "D": "İkisi de hatalı"}, keys[11], "1. adım sıralama yok, ortanca 16")
    print(f"S12 OK -> Doğru ortanca={s12_median}, açıklık={s12_range} -> B")

    print("\nTÜM W14_G6 SAĞLAMALARI BAŞARILI! Cevap Anahtarı:", ",".join(keys))


if __name__ == "__main__":
    main()
