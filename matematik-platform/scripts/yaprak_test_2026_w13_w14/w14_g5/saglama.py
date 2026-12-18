#!/usr/bin/env python3
"""5. Sınıf 14. Hafta (Test 1 - w14_g5) Matematiksel Sağlama & Cevap Anahtarı Doğrulama."""
from collections import Counter

EXPECTED_KEYS = ["A", "C", "B", "D", "C", "A", "B", "D", "C", "A", "D", "B"]


def verify():
    results = []

    # S1: Atık pil toplama (MAT.5.1.2)
    s1_6sinif = 1460 - 285
    s1_ans = 1460 + s1_6sinif
    s1_opts = {"A": 2635, "B": 2745, "C": 2920, "D": 3205}
    results.append((1, s1_ans, s1_opts, "A"))

    # S2: Kitaplık raf sayısı - kalanı yukarı tamamlama (MAT.5.1.2)
    s2_tam, s2_kalan = divmod(310, 24)
    s2_ans = s2_tam + (1 if s2_kalan > 0 else 0)
    s2_opts = {"A": 11, "B": 12, "C": 13, "D": 14}
    results.append((2, s2_ans, s2_opts, "C"))

    # S3: Akvaryum gişe bilet + grup indirimi (MAT.5.1.2, SVG)
    s3_bilet = 4 + 7
    assert s3_bilet >= 10
    s3_ans = 4 * 165 + 7 * 95 - 120
    s3_opts = {"A": 1185, "B": 1205, "C": 1265, "D": 1325}
    results.append((3, s3_ans, s3_opts, "B"))

    # S4: 50 ile zihinden çarpma (MAT.5.1.2)
    s4_bas = 43 * 2
    s4_sonuc = 43 * 100
    assert s4_bas * 50 == s4_sonuc
    s4_ans = s4_bas + s4_sonuc
    s4_opts = {"A": 4300, "B": 4343, "C": 4368, "D": 4386}
    results.append((4, s4_ans, s4_opts, "D"))

    # S5: İzcilik kamp malzemeleri yüzlüğe yuvarlama (MAT.5.1.2)
    s5_gercek = 2840 + 2 * 1370
    s5_tahmin = 2800 + 2 * 1400
    s5_ans = s5_tahmin - s5_gercek
    s5_opts = {"A": 10, "B": 15, "C": 20, "D": 40}
    results.append((5, s5_ans, s5_opts, "C"))

    # S6: Ahşap küp blok kutulama ve gelir (MAT.5.1.2)
    s6_toplam_blok = 144 * 6
    assert s6_toplam_blok % 36 == 0
    s6_kutu = s6_toplam_blok // 36
    s6_ans = s6_kutu * 210
    s6_opts = {"A": 5040, "B": 4840, "C": 5240, "D": 5400}
    results.append((6, s6_ans, s6_opts, "A"))

    # S7: Çevresi 20 cm doğal sayı kenarlı farklı dikdörtgen sayısı (kare dahil) (MAT.5.4.1, SVG)
    s7_yari = 20 // 2
    s7_ciftler = [(k, s7_yari - k) for k in range(1, s7_yari // 2 + 1)]
    assert s7_ciftler == [(1, 9), (2, 8), (3, 7), (4, 6), (5, 5)]
    s7_ans = len(s7_ciftler)
    s7_opts = {"A": 4, "B": 5, "C": 6, "D": 9}
    results.append((7, s7_ans, s7_opts, "B"))

    # S8: 2 sıra telli bahçe, uzun kenar kısanın 3 katı (MAT.5.4.1)
    s8_cevre = 288 // 2
    s8_yari = s8_cevre // 2
    assert s8_yari % 4 == 0
    s8_kisa = s8_yari // 4
    s8_uzun = 3 * s8_kisa
    assert 2 * (s8_kisa + s8_uzun) * 2 == 288
    s8_ans = s8_uzun
    s8_opts = {"A": 18, "B": 36, "C": 48, "D": 54}
    results.append((8, s8_ans, s8_opts, "D"))

    # S9: Eşit çevreli iki sınıf panosu (MAT.5.4.1, SVG)
    s9_yari = 14 + 28
    s9_ans = s9_yari - 33
    assert 2 * (14 + 28) == 2 * (s9_ans + 33)
    s9_opts = {"A": 7, "B": 8, "C": 9, "D": 11}
    results.append((9, s9_ans, s9_opts, "C"))

    # S10: Çevre 36 cm, kısa > 4 cm ve kare değil -> en büyük uzun kenar (MAT.5.4.1)
    s10_yari = 36 // 2
    s10_adaylar = [s10_yari - k for k in range(5, s10_yari) if k < s10_yari - k]
    s10_ans = max(s10_adaylar)
    assert s10_ans == 13
    s10_opts = {"A": 13, "B": 14, "C": 15, "D": 17}
    results.append((10, s10_ans, s10_opts, "A"))

    # S11: Kenarı 15 cm kare telden farkı 6 cm olan dikdörtgen bükme (MAT.5.4.1, SVG)
    s11_cevre = 4 * 15
    s11_yari = s11_cevre // 2
    s11_kisa = (s11_yari - 6) // 2
    s11_uzun = s11_kisa + 6
    assert 2 * (s11_kisa + s11_uzun) == s11_cevre
    s11_ans = s11_uzun
    s11_opts = {"A": 12, "B": 15, "C": 16, "D": 18}
    results.append((11, s11_ans, s11_opts, "D"))

    # S12: Çevresi 32 cm, kısa kenarı 6 cm olan 3 özdeş dikdörtgenin uzun kenarlarından birleştirilmesi (MAT.5.4.1)
    s12_uzun = 32 // 2 - 6
    assert s12_uzun == 10
    s12_yeni_kenar1 = s12_uzun
    s12_yeni_kenar2 = 3 * 6
    s12_ans = 2 * (s12_yeni_kenar1 + s12_yeni_kenar2)
    s12_opts = {"A": 48, "B": 56, "C": 72, "D": 96}
    results.append((12, s12_ans, s12_opts, "B"))

    assert len(results) == 12
    keys = []
    for no, ans, opts, key in results:
        assert len(opts) == 4, f"S{no}: 4 şık olmalı"
        assert len(set(opts.values())) == 4, f"S{no}: 4 şık birbirinden farklı olmalı -> {opts}"
        assert opts[key] == ans, f"S{no}: beklenen {ans}, şık {key}={opts[key]}"
        keys.append(key)

    assert keys == EXPECTED_KEYS, f"Anahtar uyumsuz: {keys} != {EXPECTED_KEYS}"
    dist = Counter(keys)
    assert dist == {"A": 3, "B": 3, "C": 3, "D": 3}, f"3-3-3-3 dağılım bozuk: {dist}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"Arka arkaya 3 aynı şık: {keys}"

    print("✅ w14_g5 (Test 1) 12/12 soru matematiği, şık benzersizliği ve 3-3-3-3 dağılım doğrulandı!")
    print("   Anahtar:", ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)))


if __name__ == "__main__":
    verify()
