#!/usr/bin/env python3
"""6. Sınıf Hafta 13 (MAT.6.1.8 & MAT.6.5.1) Yaprak Test Matematiksel Sağlama Betiği."""
from fractions import Fraction


def main() -> None:
    keys = ["C", "B", "A", "D", "B", "D", "A", "C", "B", "C", "A", "D"]
    assert len(keys) == 12
    for opt in ("A", "B", "C", "D"):
        assert keys.count(opt) == 3, f"{opt} sayısı 3 değil: {keys.count(opt)}"

    # S1 (MAT.6.1.8 - Kavrama): Uzunluk birimi dönüşüm eşitlikleri (Hangisi yanlıştır?)
    s1_checks = {
        "A": 0.48 * 1000 == 480,      # 0,48 km = 480 m
        "B": 3.5 * 100 == 350,       # 3,5 dam = 350 dm
        "C": 620 / 10 == 6.2,        # YANLIŞ: 620 mm = 62 cm (!= 6,2 cm)
        "D": 1.25 * 100 == 125,      # 1,25 hm = 125 m
    }
    assert s1_checks["A"] and s1_checks["B"] and (not s1_checks["C"]) and s1_checks["D"]
    print("S1 OK -> Yanlış eşitlik: C (620 mm = 62 cm)")

    # S2 (MAT.6.1.8 - Kavrama): 3,4 m + 265 cm + 950 mm kaç cm?
    s2_total_cm = round(3.4 * 100) + 265 + round(950 / 10)
    assert s2_total_cm == 700
    print(f"S2 OK -> Toplam: {s2_total_cm} cm (Şık: B)")

    # S3 (MAT.6.1.8 - Uygulama): Kırık cetvel 2,4 cm -> 11,7 cm kaç mm?
    s3_mm = round((11.7 - 2.4) * 10)
    assert s3_mm == 93
    print(f"S3 OK -> Uzunluk: {s3_mm} mm (Şık: A)")

    # S4 (MAT.6.5.1 - Kavrama): Nicel (kesikli) veri sorusu
    # D: "Sınıfımızdaki öğrencilerin evlerindeki okuma kitabı sayısı kaçtır?"
    print("S4 OK -> Nicel kesikli veri sorusu: D")

    # S5 (MAT.6.5.1 - Uygulama): Satranç nokta grafiği (10 oyuncu)
    # 1:1, 2:1, 3:1, 4:3, 5:2, 6:2
    s5_data = [1, 2, 3, 4, 4, 4, 5, 5, 6, 6]
    assert len(s5_data) == 10
    s5_mean = sum(s5_data) / len(s5_data)
    s5_range = max(s5_data) - min(s5_data)
    assert s5_mean == 4 and s5_range == 5
    s5_ans = int(s5_mean + s5_range)
    assert s5_ans == 9
    print(f"S5 OK -> Ortalama={s5_mean}, Açıklık={s5_range}, Toplam={s5_ans} (Şık: B)")

    # S6 (MAT.6.1.8 - Uygulama): 80 cm adımla 2,8 km parkurda toplam adım sayısı
    s6_cm = round(2.8 * 1000 * 100)
    s6_steps = s6_cm // 80
    assert s6_cm % 80 == 0 and s6_steps == 3500
    print(f"S6 OK -> Adım sayısı: {s6_steps} (Şık: D)")

    # S7 (MAT.6.1.8 - Problem): 3,235 m çıta, her kesimde 5 mm kayıp, 7 kesim (8 eş parça)
    s7_total_mm = round(3.235 * 1000)
    s7_cuts = 7
    s7_pieces = s7_cuts + 1
    s7_loss_mm = s7_cuts * 5
    s7_net_mm = s7_total_mm - s7_loss_mm
    assert s7_net_mm == 3200 and s7_net_mm % s7_pieces == 0
    s7_piece_cm = (s7_net_mm // s7_pieces) // 10
    assert s7_piece_cm == 40
    print(f"S7 OK -> Parça uzunluğu: {s7_piece_cm} cm (Şık: A)")

    # S8 (MAT.6.1.8 - Muhakeme): 54 m kule, 1/300 ölçek + 45 mm kaide -> toplam kaç cm?
    s8_maket_cm = Fraction(54 * 100, 300)
    s8_kaide_cm = Fraction(45, 10)
    s8_total_cm = s8_maket_cm + s8_kaide_cm
    assert s8_maket_cm == 18 and float(s8_total_cm) == 22.5
    print(f"S8 OK -> Maket: {s8_maket_cm} cm + {float(s8_kaide_cm)} cm = {float(s8_total_cm)} cm (Şık: C)")

    # S9 (MAT.6.5.1 - Problem): 4 kulüp ikili sütun grafiği
    clubs = {
        "Robotik": {"kiz": 10, "erkek": 14},
        "Ekoloji": {"kiz": 9, "erkek": 7},
        "Astronomi": {"kiz": 11, "erkek": 12},
        "Tiyatro": {"kiz": 8, "erkek": 6},
    }
    totals = {k: v["kiz"] + v["erkek"] for k, v in clubs.items()}
    assert totals == {"Robotik": 24, "Ekoloji": 16, "Astronomi": 23, "Tiyatro": 14}
    sum_kiz = sum(v["kiz"] for v in clubs.values())
    sum_erkek = sum(v["erkek"] for v in clubs.values())
    assert sum_kiz == 38 and sum_erkek == 39 and not (sum_kiz > sum_erkek)
    assert totals["Ekoloji"] + totals["Tiyatro"] == 30
    print(f"S9 OK -> Kız={sum_kiz}, Erkek={sum_erkek}, Yanlış ifade: B")

    # S10 (MAT.6.5.1 - Muhakeme): İlk 6 antrenman: 6, 18, 9, 10, 7, 10 -> 7. antrenmanla açıklık sabit, ort +1
    s10_first6 = [6, 18, 9, 10, 7, 10]
    s10_mean6 = sum(s10_first6) / 6
    s10_range6 = max(s10_first6) - min(s10_first6)
    assert s10_mean6 == 10 and s10_range6 == 12
    s10_day7 = 7 * 11 - sum(s10_first6)
    s10_all7 = s10_first6 + [s10_day7]
    s10_range7 = max(s10_all7) - min(s10_all7)
    assert s10_day7 == 17 and s10_range7 == s10_range6
    print(f"S10 OK -> 7. antrenman={s10_day7}, Açıklık sabit={s10_range7} (Şık: C)")

    # S11 (MAT.6.1.8 - Analiz): 0,18 hm x 2400 cm bahçe, 25 dm kapı hariç 4 sıra tel, 30 TL/m
    s11_short_m = Fraction(18, 100) * 100   # 18 m
    s11_long_m = Fraction(2400, 100)        # 24 m
    s11_perim_m = 2 * (s11_short_m + s11_long_m)
    s11_gate_m = Fraction(25, 10)           # 2,5 m
    s11_one_row_m = s11_perim_m - s11_gate_m
    s11_four_rows_m = 4 * s11_one_row_m
    s11_cost = s11_four_rows_m * 30
    assert s11_perim_m == 84 and float(s11_one_row_m) == 81.5 and s11_four_rows_m == 326 and s11_cost == 9780
    print(f"S11 OK -> Çevre={s11_perim_m} m, 4 sıra={s11_four_rows_m} m, Tutar={s11_cost} TL (Şık: A)")

    # S12 (MAT.6.5.1 - Analiz): İki okçu 5'er atış (Arda vs Defne)
    arda = [14, 17, 15, 18, 16]
    defne = [8, 20, 12, 22, 18]
    assert sum(arda) / 5 == 16 and sum(defne) / 5 == 16
    arda_range = max(arda) - min(arda)
    defne_range = max(defne) - min(defne)
    assert arda_range == 4 and defne_range == 14 and arda_range < defne_range
    print(f"S12 OK -> Ort=16, Arda açıklık={arda_range}, Defne açıklık={defne_range} -> Seçilen: Arda (Şık: D)")

    print("\nTÜM SAĞLAMALAR BAŞARILI! Cevap Anahtarı:", ",".join(keys))


if __name__ == "__main__":
    main()
