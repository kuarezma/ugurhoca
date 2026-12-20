#!/usr/bin/env python3
"""6. Sınıf Matematik 13. Hafta Orta-Üst Düzey Yaprak Test 03 — Matematiksel Sağlama."""
from __future__ import annotations

from collections import Counter
from decimal import Decimal
from fractions import Fraction
from statistics import median


EXPECTED_KEYS = ["D", "B", "C", "A", "B", "C", "D", "A", "C", "D", "B", "A"]

# Birim dönüşüm katsayıları (metre cinsinden)
TO_M = {
    "km": Decimal("1000"),
    "hm": Decimal("100"),
    "dam": Decimal("10"),
    "m": Decimal("1"),
    "dm": Decimal("0.1"),
    "cm": Decimal("0.01"),
    "mm": Decimal("0.001"),
}


def conv(val: str | int | Decimal, src: str, dst: str) -> Decimal:
    return (Decimal(str(val)) * TO_M[src]) / TO_M[dst]


def verify_all() -> dict[int, str]:
    ans: dict[int, str] = {}

    # S1: Gerçekçi uzunluk birimi değerlendirmesi (MAT.6.1.8)
    s1_I_m = conv("1.6", "dam", "m")      # 16 m (yemek masası için gerçekçi değil)
    s1_II_mm = conv("0.8", "mm", "mm")    # 0.8 mm (dikiş iğnesi kalınlığı - gerçekçi)
    s1_III_m = conv("4.5", "km", "m")     # 4500 m (mahalle - şehir merkezi - gerçekçi)
    s1_IV_m = conv("32", "dm", "m")       # 3.2 m (apartman kat yüksekliği - gerçekçi)
    assert s1_I_m == Decimal("16") and s1_I_m > Decimal("5")
    assert Decimal("0.4") <= s1_II_mm <= Decimal("1.5")
    assert Decimal("1000") <= s1_III_m <= Decimal("25000")
    assert Decimal("2.5") <= s1_IV_m <= Decimal("4")
    s1_opts = {"A": "I ve II", "B": "I, II ve IV", "C": "II ve III", "D": "II, III ve IV"}
    ans[1] = "D"
    assert s1_opts[ans[1]] == "II, III ve IV"

    # S2: Maket köprü çubukları, 2 m ölçüt karşılaştırması (MAT.6.1.8)
    sari_cm = conv("0.018", "hm", "cm")      # 180 cm
    mavi_cm = conv("205", "cm", "cm")        # 205 cm
    yesil_cm = conv("1.95", "m", "cm")       # 195 cm
    turuncu_cm = conv("0.21", "dam", "cm")   # 210 cm
    assert (sari_cm, mavi_cm, yesil_cm, turuncu_cm) == (
        Decimal("180"), Decimal("205"), Decimal("195"), Decimal("210")
    )
    kisa_toplam = sum(x for x in (sari_cm, mavi_cm, yesil_cm, turuncu_cm) if x < Decimal("200"))
    uzun_toplam = sum(x for x in (sari_cm, mavi_cm, yesil_cm, turuncu_cm) if x > Decimal("200"))
    fark_s2 = uzun_toplam - kisa_toplam
    assert kisa_toplam == Decimal("375") and uzun_toplam == Decimal("415") and fark_s2 == Decimal("40")
    s2_opts = {"A": Decimal("25"), "B": Decimal("40"), "C": Decimal("55"), "D": Decimal("60")}
    ans[2] = next(k for k, v in s2_opts.items() if v == fark_s2)

    # S3: Terzi kumaş şeritleri, ek yeri bindirme ve uç kıvırma payı (MAT.6.1.8)
    serit_cm = conv("2.45", "m", "cm")     # 245 cm
    bindirme_cm = conv("120", "mm", "cm")  # 12 cm
    uc_kivirma_cm = conv("7", "cm", "cm")  # 7 cm
    s3_cm = 4 * serit_cm - 3 * bindirme_cm - 2 * uc_kivirma_cm
    s3_m = conv(s3_cm, "cm", "m")
    assert s3_cm == Decimal("930") and s3_m == Decimal("9.3")
    s3_opts = {"A": Decimal("9.16"), "B": Decimal("9.22"), "C": Decimal("9.3"), "D": Decimal("9.44")}
    ans[3] = next(k for k, v in s3_opts.items() if v == s3_m)

    # S4: Asansör boşluğu toplam yüksekliği (MAT.6.1.8)
    kuyu_m = conv("1400", "mm", "m")          # 1.4 m
    zemin_m = conv("0.42", "dam", "m")        # 4.2 m
    ust_katlar_m = 6 * conv("31.5", "dm", "m")  # 18.9 m
    makine_m = conv("230", "cm", "m")         # 2.3 m
    toplam_m = kuyu_m + zemin_m + ust_katlar_m + makine_m
    toplam_dam = conv(toplam_m, "m", "dam")
    assert toplam_m == Decimal("26.8") and toplam_dam == Decimal("2.68")
    s4_opts = {"A": Decimal("2.68"), "B": Decimal("2.54"), "C": Decimal("2.45"), "D": Decimal("26.8")}
    ans[4] = next(k for k, v in s4_opts.items() if v == toplam_dam)

    # S5: Koşu pisti eşit aralıklı bayrak mesafesi (MAT.6.1.8)
    pist_m = conv("0.108", "km", "m")   # 108 m
    aralik_sayisi = 10 - 1              # 9 aralık
    bir_aralik_m = pist_m / Decimal(aralik_sayisi)
    assert bir_aralik_m == Decimal("12")
    # 3. bayraktan 8. bayrağa (5 aralık), sonra 8.'den 5.'ye (3 aralık)
    kosulan_m = ((8 - 3) + (8 - 5)) * bir_aralik_m
    kosulan_dam = conv(kosulan_m, "m", "dam")
    assert kosulan_m == Decimal("96") and kosulan_dam == Decimal("9.6")
    s5_opts = {"A": Decimal("8.4"), "B": Decimal("9.6"), "C": Decimal("10.8"), "D": Decimal("12")}
    ans[5] = next(k for k, v in s5_opts.items() if v == kosulan_dam)

    # S6: Ahşap çıta kesme & talaş payı (MAT.6.1.8)
    cita_mm = conv("27.25", "dm", "mm")  # 2725 mm
    kesim_sayisi = 6 - 1                 # 5 kesim
    kayip_mm = kesim_sayisi * Decimal("5")
    parca_mm = (cita_mm - kayip_mm) / Decimal("6")
    parca_cm = conv(parca_mm, "mm", "cm")
    assert kayip_mm == Decimal("25") and parca_mm == Decimal("450") and parca_cm == Decimal("45")
    s6_opts = {"A": Decimal("41.25"), "B": Decimal("42.5"), "C": Decimal("45"), "D": Decimal("54")}
    ans[6] = next(k for k, v in s6_opts.items() if v == parca_cm)

    # S7: Doğa yürüyüşü levhaları — tersinden ara uzunluk (MAT.6.1.8)
    giris_kamp = conv("4.2", "km", "m")     # 4200 m
    giris_seyir = conv("29.5", "hm", "m")   # 2950 m
    selale_kamp = conv("240", "dam", "m")   # 2400 m
    selale_seyir = giris_seyir + selale_kamp - giris_kamp
    giris_selale = giris_kamp - selale_kamp
    seyir_kamp = giris_kamp - giris_seyir
    assert giris_selale == Decimal("1800") and seyir_kamp == Decimal("1250")
    assert giris_selale + selale_seyir + seyir_kamp == giris_kamp
    assert selale_seyir == Decimal("1150")
    s7_opts = {"A": Decimal("950"), "B": Decimal("1050"), "C": Decimal("1250"), "D": Decimal("1150")}
    ans[7] = next(k for k, v in s7_opts.items() if v == selale_seyir)

    # S8: Akvaryum üst çerçevesi ve su hortumu yargı kontrolü (MAT.6.1.8)
    uzun_cm = conv("120", "cm", "cm")
    en_cm = conv("5", "dm", "cm")
    cevre_m = conv(2 * (uzun_cm + en_cm), "cm", "m")
    assert cevre_m == Decimal("3.4")
    s8_I = conv("0.34", "dam", "m") == cevre_m               # True (3.4 == 3.4)
    s8_II = conv(4 * Decimal("850"), "mm", "m") == cevre_m   # True (3.4 == 3.4)
    hortum_m = conv("0.08", "hm", "m")                       # 8 m
    lavabo_m = Decimal("6.5")
    s8_III = (hortum_m < lavabo_m) and (lavabo_m - hortum_m == conv("15", "dm", "m"))  # False
    assert s8_I is True and s8_II is True and s8_III is False
    ans[8] = "A"  # I ve II

    # S9: Müzik kursu haftalık/aylık prova sayısı — Kök-Yaprak (MAT.6.5.1)
    prova = [12, 15, 15, 18, 20, 22, 24, 26, 31, 37]
    assert len(prova) == 10
    s9_ort = Fraction(sum(prova), len(prova))
    s9_ortanca = Fraction(prova[4] + prova[5], 2)
    s9_aciklik = Fraction(max(prova) - min(prova), 1)
    s9_cnt = Counter(prova)
    s9_mod_val, s9_mod_freq = s9_cnt.most_common(1)[0]
    assert sum(1 for v in s9_cnt.values() if v == s9_mod_freq) == 1  # tek tepe değer
    s9_mod = Fraction(s9_mod_val, 1)
    assert (s9_ort, s9_ortanca, s9_aciklik, s9_mod) == (
        Fraction(22), Fraction(21), Fraction(25), Fraction(15)
    )
    s9_fark = (s9_ort + s9_aciklik) - (s9_ortanca + s9_mod)
    assert s9_fark == Fraction(11)
    s9_opts = {"A": Fraction(9), "B": Fraction(10), "C": Fraction(11), "D": Fraction(13)}
    ans[9] = next(k for k, v in s9_opts.items() if v == s9_fark)

    # S10: Gül fidanları tomurcuk sayısı — Nokta Grafiği ve uç değer etkisi (MAT.6.5.1)
    tomurcuk_12 = [3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 11]
    tomurcuk_11 = tomurcuk_12[:-1]
    assert len(tomurcuk_12) == 12 and len(tomurcuk_11) == 11
    ort_12 = Fraction(sum(tomurcuk_12), 12)
    ort_11 = Fraction(sum(tomurcuk_11), 11)
    ortanca_12 = Fraction(tomurcuk_12[5] + tomurcuk_12[6], 2)
    ortanca_11 = Fraction(tomurcuk_11[5], 1)
    aciklik_12 = max(tomurcuk_12) - min(tomurcuk_12)
    aciklik_11 = max(tomurcuk_11) - min(tomurcuk_11)
    assert (ort_12, ort_11) == (Fraction(11, 2), Fraction(5))
    assert ort_12 - ort_11 == Fraction(1, 2)
    assert ortanca_12 == Fraction(5) and ortanca_11 == Fraction(5)
    assert aciklik_12 == 8 and aciklik_11 == 4 and aciklik_12 - aciklik_11 == 4
    assert median(tomurcuk_12) == 5 and median(tomurcuk_11) == 5
    ans[10] = "D"

    # S11: Çınarlı ve Dereboyu mahalleleri ağaç sayısı — çoklu ölçütlü karar (MAT.6.5.1)
    cinarli = [12, 13, 14, 15, 16, 50]
    dereboyu = [16, 17, 18, 18, 19, 20]
    c_ort = Fraction(sum(cinarli), len(cinarli))
    d_ort = Fraction(sum(dereboyu), len(dereboyu))
    c_ortanca = Fraction(cinarli[2] + cinarli[3], 2)
    d_ortanca = Fraction(dereboyu[2] + dereboyu[3], 2)
    c_aciklik = max(cinarli) - min(cinarli)
    d_aciklik = max(dereboyu) - min(dereboyu)
    assert c_ort == Fraction(20) and d_ort == Fraction(18)
    assert c_ortanca == Fraction(29, 2) and d_ortanca == Fraction(18)
    assert c_aciklik == 38 and d_aciklik == 4
    # Ölçüt: ortancası daha küçük AND açıklığı daha büyük -> Çınarlı
    assert c_ortanca < d_ortanca and c_aciklik > d_aciklik
    ans[11] = "B"

    # S12: Kâğıt uçak yarışması — birim dönüşümü + kararlılık (MAT.6.1.8 & MAT.6.5.1)
    mavi = [
        conv("0.8", "dam", "m"),
        conv("90", "dm", "m"),
        conv("11", "m", "m"),
        conv("1200", "cm", "m"),
        conv("10", "m", "m"),
    ]
    yesil = [
        conv("60", "dm", "m"),
        conv("1.1", "dam", "m"),
        conv("900", "cm", "m"),
        conv("14", "m", "m"),
        conv("10", "m", "m"),
    ]
    m_s = sorted(mavi)
    y_s = sorted(yesil)
    assert m_s == [Decimal("8"), Decimal("9"), Decimal("10"), Decimal("11"), Decimal("12")]
    assert y_s == [Decimal("6"), Decimal("9"), Decimal("10"), Decimal("11"), Decimal("14")]
    assert sum(m_s) == sum(y_s) == Decimal("50")
    assert sum(m_s) / 5 == sum(y_s) / 5 == Decimal("10")
    assert m_s[2] == y_s[2] == Decimal("10")
    m_aciklik = m_s[-1] - m_s[0]
    y_aciklik = y_s[-1] - y_s[0]
    assert m_aciklik == Decimal("4") and y_aciklik == Decimal("8")
    assert y_aciklik - m_aciklik == Decimal("4")
    ans[12] = "A"

    return ans


def main() -> None:
    ans = verify_all()
    got = [ans[i] for i in range(1, 13)]
    assert got == EXPECTED_KEYS, f"Beklenen {EXPECTED_KEYS}, bulunan {got}"
    counts = Counter(got)
    assert all(counts[k] == 3 for k in ("A", "B", "C", "D")), f"Dengesiz dağılım: {counts}"
    print("OK saglama.py: 12/12 soru doğrulandı.")
    print("Cevap anahtarı:", ",".join(got))
    print("Dağılım:", dict(sorted(counts.items())))


if __name__ == "__main__":
    main()
