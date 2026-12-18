#!/usr/bin/env python3
"""5. Sınıf 13. Hafta Ek Test (Test 3 - w13_g5) Matematiksel Sağlama & Cevap Anahtarı Doğrulama."""
from collections import Counter

EXPECTED_KEYS = ["B", "D", "A", "C", "A", "B", "D", "C", "A", "D", "B", "C"]


def verify():
    results = []

    # S1: Yumurta satışı
    s1_sali = 1845 + 375
    s1_toplam = 1845 + s1_sali
    s1_ans = s1_toplam - 1290
    s1_opts = {"A": 2400, "B": 2775, "C": 2875, "D": 3150}
    results.append((1, s1_ans, s1_opts, "B"))

    # S2: Bilim şenliği servis aracı (yukarı tamamlama)
    s2_kisi = 234 + 14
    s2_tam, s2_kalan = divmod(s2_kisi, 18)
    s2_ans = s2_tam + (1 if s2_kalan > 0 else 0)
    s2_opts = {"A": 11, "B": 12, "C": 13, "D": 14}
    results.append((2, s2_ans, s2_opts, "D"))

    # S3: Kırtasiye fişi para üstü (SVG)
    s3_tutar = 3 * 85 + 4 * 120 + 2 * 65
    s3_ans = 1000 - s3_tutar
    s3_opts = {"A": 135, "B": 145, "C": 165, "D": 235}
    results.append((3, s3_ans, s3_opts, "A"))

    # S4: En yakın binliğe yuvarlama (çalışma masası + kitaplık)
    s4_gercek = 14380 + 9740
    s4_tahmin = 14000 + 10000
    s4_ans = s4_gercek - s4_tahmin
    s4_opts = {"A": 80, "B": 100, "C": 120, "D": 220}
    results.append((4, s4_ans, s4_opts, "C"))

    # S5: 9 ile zihinden çarpma
    s5_sayi = 780 // 10
    s5_ans = 780 - s5_sayi
    assert s5_ans == s5_sayi * 9
    s5_opts = {"A": 702, "B": 712, "C": 720, "D": 771}
    results.append((5, s5_ans, s5_opts, "A"))

    # S6: Sayı makinesi ters işlem (SVG)
    s6_ans = (195 * 2 - 45) // 5
    assert ((s6_ans * 5) + 45) // 2 == 195 and ((s6_ans * 5) + 45) % 2 == 0
    s6_opts = {"A": 59, "B": 69, "C": 78, "D": 87}
    results.append((6, s6_ans, s6_opts, "B"))

    # S7: Masa tenisi masası taksitli kalan borç
    s7_kalan_bas = 8640 - 2160
    assert s7_kalan_bas % 12 == 0
    s7_taksit = s7_kalan_bas // 12
    s7_ans = s7_kalan_bas - 5 * s7_taksit
    assert s7_ans == 7 * s7_taksit
    s7_opts = {"A": 2700, "B": 3240, "C": 3680, "D": 3780}
    results.append((7, s7_ans, s7_opts, "D"))

    # S8: Bisiklet parkuru rota mesafesi (SVG)
    s8_etap1 = 135
    s8_etap3 = s8_etap1 - 27
    s8_ans = 420 - (s8_etap1 + s8_etap3)
    s8_opts = {"A": 157, "B": 167, "C": 177, "D": 187}
    results.append((8, s8_ans, s8_opts, "C"))

    # S9: Pastane simit-poğaça kat-fark
    s9_pogaca = (354 - 18) // 4
    assert (354 - 18) % 4 == 0
    s9_simit = 3 * s9_pogaca + 18
    assert s9_simit + s9_pogaca == 354
    s9_ans = s9_simit - s9_pogaca
    s9_opts = {"A": 186, "B": 168, "C": 196, "D": 270}
    results.append((9, s9_ans, s9_opts, "A"))

    # S10: Kumbara eşitleme
    s10_fark = 450 - 130
    s10_haftalik_kapanma = 65 - 25
    assert s10_fark % s10_haftalik_kapanma == 0
    s10_ans = s10_fark // s10_haftalik_kapanma
    assert 450 + s10_ans * 25 == 130 + s10_ans * 65
    s10_opts = {"A": 5, "B": 6, "C": 7, "D": 8}
    results.append((10, s10_ans, s10_opts, "D"))

    # S11: Serada çilek hasat grafiği (SVG)
    s11_kasa = 14 + 18 + 12 + 16
    s11_kg = s11_kasa * 6
    s11_ans = s11_kg * 45
    s11_opts = {"A": 14400, "B": 16200, "C": 16800, "D": 18000}
    results.append((11, s11_ans, s11_opts, "B"))

    # S12: Kuruyemişçi fındık paketleme kârı
    s12_alis = 35 * 240
    s12_paket = 35 * 2
    s12_satis = s12_paket * 155
    s12_ans = s12_satis - s12_alis
    s12_opts = {"A": 2150, "B": 2350, "C": 2450, "D": 2650}
    results.append((12, s12_ans, s12_opts, "C"))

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

    print("✅ w13_g5 (Test 3) 12/12 soru matematiği, şık benzersizliği ve 3-3-3-3 dağılım doğrulandı!")
    print("   Anahtar:", ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)))


if __name__ == "__main__":
    verify()
