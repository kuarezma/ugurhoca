#!/usr/bin/env python3
"""5. Sınıf 13. Hafta Orta-Üst Düzey Yaprak Test 04 — Matematiksel Sağlama."""
from __future__ import annotations

EXPECTED_KEYS = list("CADBCDBADCAB")
EXPECTED_KEYS = ["C", "A", "D", "B", "C", "D", "A", "B", "D", "C", "A", "B"]

def check_question(no: int, options: dict[str, object], correct_letter: str, expected_val: object) -> None:
    assert set(options.keys()) == {"A", "B", "C", "D"}, f"S{no}: eksik/fazla şık"
    assert len(set(options.values())) == 4, f"S{no}: tekrarlanan şık var -> {options}"
    assert options[correct_letter] == expected_val, (
        f"S{no}: {correct_letter} şıkkı {options[correct_letter]!r}, beklenen {expected_val!r}"
    )
    assert correct_letter == EXPECTED_KEYS[no - 1], (
        f"S{no}: anahtar {correct_letter}, beklenen {EXPECTED_KEYS[no - 1]}"
    )
    print(f"S{no:02d} OK | Doğru={correct_letter} ({expected_val}) | Şıklar={options}")


def main() -> None:
    # S1: Serada fide ve sulama bidonları
    toplam_saksi = 24 * 18
    gul = 145
    papatya = toplam_saksi - gul
    s1 = papatya * 2
    assert toplam_saksi == 432 and papatya == 287 and s1 == 574
    check_question(1, {"A": 287, "B": 554, "C": 574, "D": 864}, "C", s1)

    # S2: Halı dokuma atölyesi
    saatlik = 165 + 190
    gunluk = saatlik * 6
    s2 = gunluk * 2
    assert saatlik == 355 and gunluk == 2130 and s2 == 4260
    check_question(2, {"A": 4260, "B": 3960, "C": 2130, "D": 4560}, "A", s2)

    # S3: Okul korosu konser salonu (kat-fark modeli)
    ogrenci = (515 + 45) // 4
    assert (515 + 45) % 4 == 0
    yetiskin = 3 * ogrenci - 45
    assert ogrenci == 140 and yetiskin == 375 and ogrenci + yetiskin == 515
    check_question(3, {"A": 140, "B": 330, "C": 420, "D": 375}, "D", yetiskin)

    # S4: Çömlekçi paketleme ve kırılan ürün firesi
    saglam = 475 - 19
    tam_sandik, kalan_kase = divmod(saglam, 18)
    s4 = tam_sandik + (1 if kalan_kase > 0 else 0)
    assert saglam == 456 and tam_sandik == 25 and kalan_kase == 6 and s4 == 26
    # Çeldirici kontrolleri
    assert divmod(475, 18) == (26, 7)  # fireyi çıkarmazsa 27 sandık
    check_question(4, {"A": 25, "B": 26, "C": 27, "D": 28}, "B", s4)

    # S5: 15 ile zihinden çarpma kısa yolu
    a_val = 1240 // 10
    assert 1240 % 10 == 0
    fark_a = a_val - 18
    adim1 = fark_a * 10
    adim2 = adim1 // 2
    s5 = adim1 + adim2
    assert a_val == 124 and fark_a == 106 and s5 == 1590
    assert s5 == fark_a * 15
    check_question(5, {"A": 1222, "B": 1680, "C": 1590, "D": 1842}, "C", s5)

    # S6: Kıyı vapurunda iskele yolcu değişimi
    b_cikis = 245 - 78 + 114
    c_cikis = b_cikis - 95 + 63
    d_hedef = 300 - 48
    s6 = d_hedef - (c_cikis - 86)
    assert b_cikis == 281 and c_cikis == 249 and d_hedef == 252 and s6 == 89
    assert c_cikis - 86 + s6 == d_hedef
    check_question(6, {"A": 75, "B": 83, "C": 137, "D": 89}, "D", s6)

    # S7: Yuvarlama ve tahmin hatası
    gercek = 4840 + 2385
    kerem = 4800 + 2400  # en yakın yüzlük
    deniz = 4840 + 2390  # en yakın onluk
    kerem_eksik = gercek - kerem
    deniz_fazla = deniz - gercek
    assert gercek == 7225 and kerem == 7200 and deniz == 7230
    assert kerem_eksik == 25 and deniz_fazla == 5
    s7 = f"{kerem_eksik} eksik, {deniz_fazla} fazla"
    check_question(
        7,
        {
            "A": "25 eksik, 5 fazla",
            "B": "5 eksik, 25 fazla",
            "C": "25 eksik, 15 fazla",
            "D": "75 eksik, 5 fazla",
        },
        "A",
        s7,
    )

    # S8: Ters işlem
    tutulan = ((135 // 3) - 28) * 4 + 15
    assert (((tutulan - 15) // 4) + 28) * 3 == 135
    assert tutulan == 83
    s8 = 2 * tutulan - 17
    assert s8 == 149
    check_question(8, {"A": 83, "B": 149, "C": 89, "D": 183}, "B", s8)

    # S9: Bölme işleminde en büyük + en küçük bölünen (kalan >= 0)
    en_kucuk = 14 * 23 + 0
    en_buyuk = 14 * 23 + 13
    s9 = en_kucuk + en_buyuk
    assert en_kucuk == 322 and en_buyuk == 335 and s9 == 657
    check_question(9, {"A": 335, "B": 644, "C": 658, "D": 657}, "D", s9)

    # S10: İki kargo firması maliyet karşılaştırması
    toplam_kg = 15 * 12
    yildiz = 360 + (toplam_kg - 100) * 5
    ruzgar = 15 * 48
    s10 = yildiz - ruzgar
    assert toplam_kg == 180 and yildiz == 760 and ruzgar == 720 and s10 == 40
    # Çeldirici kontrolleri
    assert toplam_kg * 5 - ruzgar == 180
    assert ruzgar - ((toplam_kg - 100) * 5) == 320
    check_question(10, {"A": 80, "B": 180, "C": 40, "D": 320}, "C", s10)

    # S11: Taksitli alışveriş ve indirim stratejisi
    fiyat = 6600
    plan1_toplam = fiyat - 1000
    plan1_parca = plan1_toplam // 10
    assert plan1_toplam % 10 == 0
    plan2_kalan = fiyat - 1260 + 420
    plan2_taksit = plan2_kalan // 12
    assert plan2_kalan % 12 == 0
    s11 = plan1_parca - plan2_taksit
    assert plan1_toplam == 5600 and plan1_parca == 560 and plan2_taksit == 480 and s11 == 80
    # Çeldirici kontrolleri
    assert (fiyat + 420) // 12 - plan1_parca == 25
    assert plan1_parca - ((fiyat - 1260) // 12) == 115
    assert plan1_parca - ((fiyat - 1260 - 420) // 12) == 150
    check_question(11, {"A": 80, "B": 25, "C": 115, "D": 150}, "A", s11)

    # S12: Atık kâğıt toplama sütun grafiği + koşullu karar
    h12 = {"5-A": 145, "5-B": 168, "5-C": 132, "5-D": 155}
    w3_a = (h12["5-A"] + 15) // 2
    assert (h12["5-A"] + 15) % 2 == 0
    w3_b = w3_a - 22
    w3_d = w3_b + 19
    w3_c = 280 - (w3_a + w3_b + w3_d)
    assert (w3_a, w3_b, w3_c, w3_d) == (80, 58, 65, 77)
    toplamlar = {
        "5-A": h12["5-A"] + w3_a,
        "5-B": h12["5-B"] + w3_b,
        "5-C": h12["5-C"] + w3_c,
        "5-D": h12["5-D"] + w3_d,
    }
    assert toplamlar == {"5-A": 225, "5-B": 226, "5-C": 197, "5-D": 232}
    s12 = max(toplamlar.values()) - min(toplamlar.values())
    assert s12 == 35
    check_question(12, {"A": 28, "B": 35, "C": 36, "D": 29}, "B", s12)

    # Cevap anahtarı dengesi
    for letter in ("A", "B", "C", "D"):
        assert EXPECTED_KEYS.count(letter) == 3, f"{letter} sayısı 3 değil!"
    print("\nTÜM 12 SORU DOĞRULANDI! Anahtar:", ",".join(EXPECTED_KEYS))
    print("Dağılım: A=3, B=3, C=3, D=3")


if __name__ == "__main__":
    main()
