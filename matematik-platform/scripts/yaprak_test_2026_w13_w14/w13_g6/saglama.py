#!/usr/bin/env python3
"""6. Sınıf Hafta 13 Test 2 (MAT.6.1.8 & MAT.6.5.1) Matematiksel Sağlama Betiği."""
from fractions import Fraction


def check_distinct(q_no: int, options: dict[str, object], correct_key: str, expected_val: object) -> None:
    assert len(options) == 4 and set(options.keys()) == {"A", "B", "C", "D"}, f"S{q_no} şık seti hatalı"
    vals = list(options.values())
    assert len(set(vals)) == 4, f"S{q_no} şıkları benzersiz değil: {options}"
    assert options[correct_key] == expected_val, f"S{q_no} doğru şık uyuşmuyor: {options[correct_key]} != {expected_val}"


def main() -> None:
    keys = ["B", "D", "A", "C", "A", "D", "C", "B", "D", "A", "C", "B"]
    assert len(keys) == 12
    for opt in ("A", "B", "C", "D"):
        assert keys.count(opt) == 3, f"{opt} sayısı 3 değil: {keys.count(opt)}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık: {i+1}"

    # S1 (MAT.6.1.8 - Kavrama): Metreyi ölçüt alarak en uzun kurdele
    s1_m = {
        "Sarı": Fraction(45, 1000) * 1000,    # 0,045 km = 45 m
        "Mor": Fraction(42, 10) * 10,         # 4,2 dam = 42 m
        "Yeşil": Fraction(460, 10),           # 460 dm = 46 m
        "Turuncu": Fraction(4350, 100),       # 4350 cm = 43,5 m
    }
    assert s1_m["Sarı"] == 45 and s1_m["Mor"] == 42 and s1_m["Yeşil"] == 46 and s1_m["Turuncu"] == Fraction(87, 2)
    s1_longest = max(s1_m, key=lambda k: s1_m[k])
    check_distinct(1, {"A": "Sarı", "B": "Yeşil", "C": "Turuncu", "D": "Mor"}, keys[0], s1_longest)
    print(f"S1 OK -> En uzun: {s1_longest} ({s1_m[s1_longest]} m) (Şık: {keys[0]})")

    # S2 (MAT.6.1.8 - Kavrama): Gerçekçi olmayan birim eşleştirmesi
    # 18 dm = 180 cm = 1,8 m (bir kurşun kalem için gerçekçi değil)
    s2_kalem_cm = Fraction(18, 1) * 10
    assert s2_kalem_cm == 180
    check_distinct(2, {"A": "12 mm silgi", "B": "2,1 m kapı", "C": "38 km ilçe", "D": "18 dm kalem"}, keys[1], "18 dm kalem")
    print(f"S2 OK -> Gerçekçi olmayan: 18 dm = {s2_kalem_cm} cm kalem (Şık: {keys[1]})")

    # S3 (MAT.6.1.8 - Uygulama, SVG): 1,25 m rafa 25 mm kalınlığında 18 ansiklopedi -> kalan kaç cm?
    s3_raf_cm = Fraction(125, 100) * 100
    s3_kitap_cm = 18 * Fraction(25, 10)
    s3_kalan_cm = s3_raf_cm - s3_kitap_cm
    assert s3_kitap_cm == 45 and s3_kalan_cm == 80
    check_distinct(3, {"A": 80, "B": 85, "C": 90, "D": 100}, keys[2], int(s3_kalan_cm))
    print(f"S3 OK -> Kalan boşluk: {s3_kalan_cm} cm (Şık: {keys[2]})")

    # S4 (MAT.6.5.1 - Kavrama): Kategorik veri toplayan geçerli araştırma sorusu
    check_distinct(4, {"A": "masa sayısı (tek değer)", "B": "kitap sayısı (nicel)", "C": "kitap türü (kategorik)", "D": "sayfa sayısı (tek değer)"}, keys[3], "kitap türü (kategorik)")
    print(f"S4 OK -> Kategorik araştırma sorusu: C")

    # S5 (MAT.6.1.8 - Uygulama): 0,6 dam kablodan 185 cm ve 2350 mm kullanılırsa kalan kaç dm?
    s5_toplam_dm = Fraction(6, 10) * 100      # 60 dm
    s5_used1_dm = Fraction(185, 10)           # 18,5 dm
    s5_used2_dm = Fraction(2350, 100)         # 23,5 dm
    s5_kalan_dm = s5_toplam_dm - (s5_used1_dm + s5_used2_dm)
    assert s5_toplam_dm == 60 and (s5_used1_dm + s5_used2_dm) == 42 and s5_kalan_dm == 18
    check_distinct(5, {"A": 18, "B": 22, "C": 28, "D": 42}, keys[4], int(s5_kalan_dm))
    print(f"S5 OK -> Kalan kablo: {s5_kalan_dm} dm (Şık: {keys[4]})")

    # S6 (MAT.6.5.1 - Uygulama, SVG): 11 öğrencinin fidan dikimi nokta grafiği -> ortanca + tepe değer
    s6_data = [2, 2, 3, 3, 3, 4, 5, 5, 5, 5, 6]
    assert len(s6_data) == 11
    s6_sorted = sorted(s6_data)
    s6_median = s6_sorted[len(s6_sorted) // 2]
    s6_mode = max(set(s6_sorted), key=s6_sorted.count)
    assert s6_median == 4 and s6_mode == 5
    s6_ans = s6_median + s6_mode
    check_distinct(6, {"A": 6, "B": 7, "C": 8, "D": 9}, keys[5], s6_ans)
    print(f"S6 OK -> Ortanca={s6_median}, Mod={s6_mode}, Toplam={s6_ans} (Şık: {keys[5]})")

    # S7 (MAT.6.1.8 - Problem): 3,9 dam ip, iki uçtan 300'er cm boşluk, 12 flama -> aralık kaç cm?
    s7_ip_cm = Fraction(39, 10) * 1000        # 3900 cm
    s7_net_cm = s7_ip_cm - 2 * 300            # 3300 cm
    s7_aralik = s7_net_cm / (12 - 1)          # 300 cm
    assert s7_net_cm == 3300 and s7_aralik == 300
    check_distinct(7, {"A": 250, "B": 275, "C": 300, "D": 325}, keys[6], int(s7_aralik))
    print(f"S7 OK -> Flama aralığı: {s7_aralik} cm (Şık: {keys[6]})")

    # S8 (MAT.6.1.8 - Problem, SVG): 4,5 km parkur; 1. etap 14,5 hm, 2. etap 165 dam -> 3. etap kaç m?
    s8_total_m = Fraction(45, 10) * 1000      # 4500 m
    s8_e1_m = Fraction(145, 10) * 100         # 1450 m
    s8_e2_m = Fraction(165, 1) * 10           # 1650 m
    s8_e3_m = s8_total_m - (s8_e1_m + s8_e2_m)
    assert s8_e1_m == 1450 and s8_e2_m == 1650 and s8_e3_m == 1400
    check_distinct(8, {"A": 1300, "B": 1400, "C": 1450, "D": 1500}, keys[7], int(s8_e3_m))
    print(f"S8 OK -> 3. Etap: {s8_e3_m} m (Şık: {keys[7]})")

    # S9 (MAT.6.5.1 - Muhakeme): 5 günlük ortalama 26; ilk 4 gün 24, 30, 18, 28 -> Cuma kaç?
    s9_ilk4 = [24, 30, 18, 28]
    s9_cuma = 5 * 26 - sum(s9_ilk4)
    assert sum(s9_ilk4) == 100 and s9_cuma == 30
    check_distinct(9, {"A": 24, "B": 26, "C": 28, "D": 30}, keys[8], s9_cuma)
    print(f"S9 OK -> Cuma satışı: {s9_cuma} (Şık: {keys[8]})")

    # S10 (MAT.6.1.8 - Muhakeme): 6 adet 4,5 dm boru, 5 bağlantıda 25 mm iç içe geçme -> kaç cm?
    s10_ham_cm = 6 * Fraction(45, 10) * 10    # 270 cm
    s10_kayip_cm = 5 * Fraction(25, 10)       # 12,5 cm
    s10_net_cm = s10_ham_cm - s10_kayip_cm    # 257,5 cm
    assert s10_ham_cm == 270 and s10_kayip_cm == Fraction(25, 2) and s10_net_cm == Fraction(515, 2)
    check_distinct(10, {"A": Fraction(515, 2), "B": Fraction(255, 1), "C": Fraction(535, 2), "D": Fraction(270, 1)}, keys[9], s10_net_cm)
    print(f"S10 OK -> Boru hattı: {float(s10_net_cm)} cm (Şık: {keys[9]})")

    # S11 (MAT.6.1.8 - Analiz): 3,2 m alt geçit, 115 cm kasa, 15 cm güvenlik, 380 mm koliler -> en fazla kaç koli?
    s11_gecit_mm = int(Fraction(32, 10) * 1000)
    s11_kasa_mm = 115 * 10
    s11_guvenlik_mm = 15 * 10
    s11_net_mm = s11_gecit_mm - s11_kasa_mm - s11_guvenlik_mm
    s11_max_koli = s11_net_mm // 380
    assert s11_net_mm == 1900 and s11_net_mm % 380 == 0 and s11_max_koli == 5
    check_distinct(11, {"A": 3, "B": 4, "C": 5, "D": 6}, keys[10], s11_max_koli)
    print(f"S11 OK -> En fazla koli: {s11_max_koli} (Şık: {keys[10]})")

    # S12 (MAT.6.5.1 - Analiz, SVG): Kök-yaprak (12 öğrenci) -> Yanlış ifade hangisi?
    s12_data = [14, 16, 18, 18, 20, 23, 25, 25, 25, 31, 34, 39]
    assert len(s12_data) == 12
    s12_mode = max(set(s12_data), key=s12_data.count)
    s12_range = max(s12_data) - min(s12_data)
    s12_median = Fraction(s12_data[5] + s12_data[6], 2)
    s12_ge25 = sum(1 for x in s12_data if x >= 25)
    assert s12_mode == 25 and s12_range == 25 and s12_median == 24 and s12_ge25 == 6
    s12_checks = {
        "A": s12_mode == 25,
        "B": s12_range == 22,     # YANLIŞ: 39 - 14 = 25
        "C": s12_median == 24,
        "D": s12_ge25 == 6,
    }
    assert s12_checks["A"] and (not s12_checks["B"]) and s12_checks["C"] and s12_checks["D"]
    print(f"S12 OK -> Mod={s12_mode}, Açıklık={s12_range} (!=22), Ortanca={s12_median}, >=25:{s12_ge25} (Yanlış: {keys[11]})")

    print("\nTÜM W13_G6 SAĞLAMALARI BAŞARILI! Cevap Anahtarı:", ",".join(keys))


if __name__ == "__main__":
    main()
