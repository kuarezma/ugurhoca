#!/usr/bin/env python3
"""5. Sınıf 14. Hafta Orta-Üst Düzey Yaprak Test 02 — Matematiksel Sağlama & Şık Doğrulaması."""
from __future__ import annotations

KEYS = ["B", "A", "C", "D", "B", "C", "B", "C", "D", "A", "D", "A"]

# 1. Cevap anahtarı dengesi ve ardışık kural kontrolü
assert len(KEYS) == 12, "Tam 12 soru olmalı"
for letter in ("A", "B", "C", "D"):
    assert KEYS.count(letter) == 3, f"{letter} şıkkı 3 kez olmalı, gelen: {KEYS.count(letter)}"
for i in range(len(KEYS) - 2):
    assert not (KEYS[i] == KEYS[i + 1] == KEYS[i + 2]), f"Ardışık 3 aynı şık var: {i+1}-{i+3}"

def check_opts(qno: int, opts: dict[str, object], correct_letter: str, expected: object) -> None:
    assert len(opts) == 4 and set(opts.keys()) == {"A", "B", "C", "D"}, f"S{qno} şık harfleri hatalı"
    assert len(set(opts.values())) == 4, f"S{qno} şıkları benzersiz değil: {opts}"
    assert opts[correct_letter] == expected, f"S{qno} beklenen {expected}, {correct_letter} şıkkı {opts[correct_letter]}"
    assert KEYS[qno - 1] == correct_letter, f"S{qno} anahtar uyuşmuyor"

# S1: Zeytinlik kasa & bez torba
s1_kasa = 24 + (24 + 9)
s1_toplam_kg = s1_kasa * 18
s1_kalan = s1_toplam_kg - 64
assert s1_kalan % 2 == 0
s1_ans = s1_kalan // 2
check_opts(1, {"A": 449, "B": 481, "C": 513, "D": 545}, "B", s1_ans)
assert (s1_toplam_kg // 2) == 513
assert (s1_toplam_kg + 64) // 2 == 545

# S2: Gezi treni boş koltuk
s2_koltuk = 6 * 42
s2_durak2 = s2_koltuk - 56 + 38
assert s2_durak2 % 2 == 0
s2_durak3 = s2_durak2 // 2 + 27
s2_ans = s2_koltuk - s2_durak3
check_opts(2, {"A": 108, "B": 127, "C": 135, "D": 144}, "A", s2_ans)
assert s2_koltuk - ((s2_koltuk - 56) // 2 + 27) == 127
assert s2_koltuk - (s2_durak2 // 2) == 135
assert s2_durak3 == 144

# S3: Fırın / tepsi satış geliri
s3_simit = (12 + 15 + 10) * 16 - 12
s3_pogaca = (8 + 11 + 14) * 20 - 6
s3_ans = s3_simit * 8 + s3_pogaca * 10
check_opts(3, {"A": 11032, "B": 11168, "C": 11180, "D": 11336}, "C", s3_ans)
assert s3_simit * 10 + s3_pogaca * 8 == 11032
assert ((12 + 15 + 10) * 16 - 6) * 8 + ((8 + 11 + 14) * 20 - 12) * 10 == 11168
assert ((12 + 15 + 10) * 16) * 8 + ((8 + 11 + 14) * 20) * 10 == 11336

# S4: 25 ve 99 ile zihinden işlem stratejisi
c1 = (64 * 25 == (64 // 4) * 100 == 1600)
c2 = (48 * 99 == (48 * 100) - 99)
c3 = (36 * 25 == (36 // 2) * 100)
c4 = (73 * 99 == (73 * 100) - 73 == 7227)
s4_ans = tuple(name for name, ok in [("I", c1), ("II", c2), ("III", c3), ("IV", c4)] if ok)
check_opts(4, {"A": ("I", "II"), "B": ("I", "III"), "C": ("II", "IV"), "D": ("I", "IV")}, "D", s4_ans)
assert (48 * 100) - 99 == 4701 and 48 * 99 == 4752
assert (36 // 2) * 100 == 1800 and 36 * 25 == 900

# S5: Kütüphane kitap bağışı — en yakın yüzlüğe yuvarlama
def round_nearest_100(n: int) -> int:
    return ((n + 50) // 100) * 100

s5_nums = [1284, 936, 1642, 728]
s5_gercek = sum(s5_nums)
s5_tahmin = sum(round_nearest_100(x) for x in s5_nums)
assert s5_gercek == 4590 and s5_tahmin == 4500
s5_fark = s5_gercek - s5_tahmin
check_opts(
    5,
    {
        "A": "90 fazladır",
        "B": "90 eksiktir",
        "C": "10 eksiktir",
        "D": "10 fazladır",
    },
    "B",
    f"{s5_fark} eksiktir",
)

# S6: Ters işlem — okuma köşesi bütçesi
s6_step3 = 990 // 2
s6_step2 = s6_step3 + 145
s6_step1 = s6_step2 * 2
s6_ans = s6_step1 - 360
# İleri doğrulama
assert ((((s6_ans + 360) // 2) - 145) * 2) == 990
check_opts(6, {"A": 560, "B": 640, "C": 920, "D": 1280}, "C", s6_ans)
assert (495 + 145 - 360) * 2 == 560
assert s6_step2 == 640
assert s6_step1 == 1280

# S7: 56 cm tel ile doğal sayı dikdörtgen çiftleri (a >= 5 ve b < 3a, kare dahil)
s7_pairs = [(a, 28 - a) for a in range(1, 15) if a >= 5 and (28 - a) < 3 * a]
assert s7_pairs == [(8, 20), (9, 19), (10, 18), (11, 17), (12, 16), (13, 15), (14, 14)]
for a, b in s7_pairs:
    assert 2 * (a + b) == 56 and a <= b and a >= 5 and b < 3 * a
s7_ans = len(s7_pairs)
check_opts(7, {"A": 6, "B": 7, "C": 8, "D": 10}, "B", s7_ans)
assert len([(a, 28 - a) for a in range(5, 15)]) == 10
assert len([(a, 28 - a) for a in range(5, 15) if (28 - a) <= 3 * a]) == 8

# S8: Çevresi 48 m oyun alanı, b > 2a, uzun kenar b en az kaç metre?
s8_valid = [(a, 24 - a) for a in range(1, 13) if (24 - a) > 2 * a]
assert all(2 * (a + b) == 48 for a, b in s8_valid)
s8_ans = min(b for _, b in s8_valid)
assert s8_ans == 17 and (7, 17) in s8_valid
check_opts(8, {"A": 15, "B": 16, "C": 17, "D": 18}, "C", s8_ans)

# S9: Çevresi 120 cm üç saksılık (K, L, M) uzun kenarlar toplamı
# Yarı çevre = 60
k_pairs = [(a, 60 - a) for a in range(1, 31) if (60 - a) == 4 * a]
l_pairs = [(a, 60 - a) for a in range(1, 31) if (60 - a) - a == 16]
m_pairs = [(a, 60 - a) for a in range(1, 31) if (60 - a) - a == 4]
assert k_pairs == [(12, 48)]
assert l_pairs == [(22, 38)]
assert m_pairs == [(28, 32)]
s9_ans = k_pairs[0][1] + l_pairs[0][1] + m_pairs[0][1]
check_opts(9, {"A": 110, "B": 115, "C": 116, "D": 118}, "D", s9_ans)
assert 48 + 30 + 32 == 110
assert 45 + 38 + 32 == 115
assert 48 + 38 + 30 == 116

# S10: Çevresi 160 cm eş çevreli iki duvar afişi
# 1. Afiş: kısa >= 15, fark en büyük -> (15, 65)
# 2. Afiş: kenarlar farklı, fark en küçük -> (39, 41)
s10_all_ge15 = [(a, 80 - a) for a in range(15, 41)]
s10_afis1 = max(s10_all_ge15, key=lambda p: p[1] - p[0])
s10_afis2 = min([(a, 80 - a) for a in range(1, 40)], key=lambda p: p[1] - p[0])
assert s10_afis1 == (15, 65) and s10_afis2 == (39, 41)
s10_ans = s10_afis1[1] - s10_afis2[1]
check_opts(10, {"A": 24, "B": 25, "C": 38, "D": 39}, "A", s10_ans)
assert 65 - 40 == 25 and 79 - 41 == 38 and 79 - 40 == 39

# S11: L ve U yürüyüş parkuru çevresi (14 x 22)
s11_p1 = 14 + 22 + (14 - 4) + 6 + 4 + (22 - 6)
s11_p2 = 14 + 14 + 22 + 9 + 9 + 5 + 4 + 5
assert s11_p1 == 72 and s11_p2 == 82
s11_ans = s11_p2 - s11_p1
check_opts(11, {"A": 4, "B": 5, "C": 8, "D": 10}, "D", s11_ans)

# S12: İki özdeş seramik karo (1. biçim çevre 56, 2. biçim çevre 76)
s12_sols = [
    (a, b)
    for a in range(1, 30)
    for b in range(a + 1, 40)
    if 2 * (2 * a + b) == 56 and 2 * (a + 2 * b) == 76
]
assert s12_sols == [(6, 16)]
a12, b12 = s12_sols[0]
s12_ans = 2 * (a12 + b12)
assert s12_ans == 44 and (56 + 76) // 3 == 44
check_opts(12, {"A": 44, "B": 56, "C": 66, "D": 76}, "A", s12_ans)
assert (56 + 76) // 2 == 66

print("OK: 12/12 soru matematiksel olarak doğrulandı.")
print("Anahtar:", ",".join(KEYS))
print("Dağılım:", {k: KEYS.count(k) for k in ("A", "B", "C", "D")})
print(
    f"Değerler: S1={s1_ans}, S2={s2_ans}, S3={s3_ans}, S4={s4_ans}, "
    f"S5={s5_fark} eksik, S6={s6_ans}, S7={s7_ans}, S8={s8_ans}, "
    f"S9={s9_ans}, S10={s10_ans}, S11={s11_ans}, S12={s12_ans}"
)
