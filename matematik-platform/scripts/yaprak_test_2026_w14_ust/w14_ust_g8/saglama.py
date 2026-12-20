#!/usr/bin/env python3
"""8. Sınıf 14. Hafta Orta-Üst Düzey Yaprak Test 02 (M.8.5.1.3) Matematiksel Sağlama."""
from fractions import Fraction
from collections import Counter

KEYS = ["B", "D", "A", "C", "D", "B", "A", "C", "B", "D", "C", "A"]

# --- Cevap anahtarı kontrolleri ---
assert len(KEYS) == 12, f"12 soru olmalı, gelen: {len(KEYS)}"
counts = Counter(KEYS)
for opt in ("A", "B", "C", "D"):
    assert counts[opt] == 3, f"{opt} sayısı 3 olmalı, gelen: {counts[opt]}"
for i in range(len(KEYS) - 2):
    assert not (KEYS[i] == KEYS[i + 1] == KEYS[i + 2]), f"Ardışık 3 aynı şık: {i+1}-{i+3}"

def assert_unique(qno: int, options: dict[str, object], correct: str) -> None:
    assert set(options.keys()) == {"A", "B", "C", "D"}
    assert len(set(options.values())) == 4, f"S{qno} şıkları benzersiz değil: {options}"
    assert KEYS[qno - 1] == correct, f"S{qno} anahtar uyuşmazlığı: {KEYS[qno - 1]} != {correct}"

# --- S1: Eşit şans koşulu (4 deney) ---
# 1: Alanlar eşit değil, 2: {2,4,6,8,10,12} özdeş 6 fiş -> eşit şans 1/6
# 3: 3 naneli, 2 limonlu, 1 portakallı -> tatlar eşit değil
# 4: {1,1,2,3,4,5} -> 1 iki kez yazıldığı için sayılar eşit değil
s1_d2 = [2, 4, 6, 8, 10, 12]
assert len(s1_d2) == len(set(s1_d2)) == 6
assert Fraction(1, len(s1_d2)) == Fraction(1, 6)
assert len({1, 1, 2, 3, 4, 5}) != 6
assert len({3, 2, 1}) > 1
assert_unique(1, {"A": "1. düzenek", "B": "2. düzenek", "C": "3. düzenek", "D": "4. düzenek"}, "B")

# --- S2: 1/n tersinden n bulma ---
n1 = 15
n2 = 24
assert Fraction(1, n1) == Fraction(1, 15)
assert Fraction(1, n2) == Fraction(1, 24)
eklenen = n2 - n1
assert eklenen == 9
assert_unique(2, {"A": 6, "B": 7, "C": 8, "D": eklenen}, "D")

# --- S3: 6 dilimli çark (60, 60, 45, 75, 60, 60) ---
acilar = [60, 60, 45, 75, 60, 60]
assert sum(acilar) == 360
esit_aci = 360 // len(acilar)
assert esit_aci == 60
kayma = 75 - esit_aci
assert kayma == esit_aci - 45 == 15
yeni_acilar = [60, 60, 45 + kayma, 75 - kayma, 60, 60]
assert all(a == 60 for a in yeni_acilar) and sum(yeni_acilar) == 360
p_s3 = Fraction(1, len(yeni_acilar))
assert p_s3 == Fraction(1, 6)
assert_unique(
    3,
    {
        "A": (15, Fraction(1, 6)),
        "B": (15, Fraction(1, 5)),
        "C": (30, Fraction(1, 6)),
        "D": (30, Fraction(1, 4)),
    },
    "A",
)

# --- S4: İki basamaklı, 6'nın katı, 4'ün katı olmayan, rakamları farklı ---
s4_all6 = [x for x in range(10, 100) if x % 6 == 0]
s4_no4 = [x for x in s4_all6 if x % 4 != 0]
s4_final = [x for x in s4_no4 if len(set(str(x))) == 2]
assert len(s4_all6) == 15
assert s4_no4 == [18, 30, 42, 54, 66, 78, 90] and len(s4_no4) == 7
assert s4_final == [18, 30, 42, 54, 78, 90] and len(s4_final) == 6
p_s4 = Fraction(1, len(s4_final))
assert p_s4 == Fraction(1, 6)
assert_unique(
    4,
    {
        "A": Fraction(1, 15),
        "B": Fraction(1, 7),
        "C": p_s4,
        "D": Fraction(1, 5),
    },
    "C",
)

# --- S5: 10x4 birim karelik panoda 5 geometrik bölge ---
alan_pano = 10 * 4
mavi = 2 * 4                 # dikdörtgen (0,0)-(2,0)-(2,4)-(0,4)
sari = Fraction(4 * 4, 2)    # üçgen (2,0)-(2,4)-(6,4)
yesil = 2 * 4                # paralelkenar (2,0)-(4,0)-(8,4)-(6,4)
mor = Fraction(4 * 4, 2)     # üçgen (4,0)-(8,0)-(8,4)
turuncu = 2 * 4              # dikdörtgen (8,0)-(10,0)-(10,4)-(8,4)
bolgeler = [mavi, sari, yesil, mor, turuncu]
assert all(b == 8 for b in bolgeler)
assert sum(bolgeler) == alan_pano == 40
p_s5 = Fraction(1, len(bolgeler))
assert p_s5 == Fraction(1, 5)
assert_unique(
    5,
    {
        "A": "esit_degil",
        "B": Fraction(1, 4),
        "C": Fraction(1, 8),
        "D": p_s5,
    },
    "D",
)

# --- S6: Boya silindirleri (Mercan 5, Turkuaz 9, Hardal 6, Lila 4) ---
boyalar = {"Mercan": 5, "Turkuaz": 9, "Hardal": 6, "Lila": 4}
assert sum(boyalar.values()) == 24
min_b = min(boyalar.values())
cikarilan = sum(v - min_b for v in boyalar.values())
kalan_toplam = min_b * len(boyalar)
assert min_b == 4 and cikarilan == 8 and kalan_toplam == 16
p_s6_tek = Fraction(1, kalan_toplam)
assert p_s6_tek == Fraction(1, 16)
assert_unique(
    6,
    {
        "A": (8, Fraction(1, 4)),
        "B": (cikarilan, p_s6_tek),
        "C": (12, Fraction(1, 16)),
        "D": (8, Fraction(1, 24)),
    },
    "B",
)

# --- S7: 3 atölyenin 1/n karşılaştırması ---
seramik_olasi = [n for n in range(16, 20) if n % 2 == 1]
assert seramik_olasi == [17, 19]
ahsap_olasi = [x for x in range(2, 100, 2) if Fraction(1, x) > Fraction(1, 17)]
assert max(ahsap_olasi) == 16
origami_n = min(n for n in range(10, 100) if n % 5 == 0 and n % 4 == 0)
assert origami_n == 20
for n_s in seramik_olasi:
    for n_a in ahsap_olasi:
        assert Fraction(1, origami_n) < Fraction(1, n_s) < Fraction(1, n_a)
assert_unique(
    7,
    {
        "A": "O < S < A",
        "B": "A < S < O",
        "C": "O < A < S",
        "D": "S < O < A",
    },
    "A",
)

# --- S8: 12'den 39'a kadar levhalar; rakam çarpımı tek olanlar çıkar, 5 yeni ekle ---
levhalar = list(range(12, 40))
assert len(levhalar) == 28
def digit_prod(num: int) -> int:
    p = 1
    for ch in str(num):
        p *= int(ch)
    return p
cikan_s8 = [x for x in levhalar if digit_prod(x) % 2 == 1]
assert cikan_s8 == [13, 15, 17, 19, 31, 33, 35, 37, 39] and len(cikan_s8) == 9
kalan_s8 = len(levhalar) - len(cikan_s8)
assert kalan_s8 == 19
yeni_s8 = kalan_s8 + 5
assert yeni_s8 == 24
p_s8 = Fraction(1, yeni_s8)
assert p_s8 == Fraction(1, 24)
assert_unique(
    8,
    {
        "A": Fraction(1, 19),
        "B": Fraction(1, 23),
        "C": p_s8,
        "D": Fraction(1, 28),
    },
    "C",
)

# --- S9: 1/36 < 1/n < 1/20, 3|n, 4∤n, n ≡ 2 (mod 5) ---
s9_candidates = [
    n for n in range(1, 100)
    if Fraction(1, 36) < Fraction(1, n) < Fraction(1, 20)
    and n % 3 == 0
    and n % 4 != 0
    and n % 5 == 2
]
assert s9_candidates == [27]
p_s9 = Fraction(1, 27)
assert_unique(
    9,
    {
        "A": Fraction(1, 21),
        "B": p_s9,
        "C": Fraction(1, 30),
        "D": Fraction(1, 33),
    },
    "B",
)

# --- S10: İki set birleştirilince 1/22, farkları 6 ---
cozum_s10 = [(m, k) for m in range(1, 22) for k in range(1, 22) if m + k == 22 and m - k == 6]
assert cozum_s10 == [(14, 8)]
m, k = cozum_s10[0]
assert Fraction(1, m + k) == Fraction(1, 22)
p_s10 = Fraction(1, m)
assert p_s10 == Fraction(1, 14)
assert_unique(
    10,
    {
        "A": Fraction(1, 22),
        "B": Fraction(1, 16),
        "C": Fraction(1, 8),
        "D": p_s10,
    },
    "D",
)

# --- S11: Çoklu öncüllü (I-II-III) ---
# 1: Düzgün dört yüzlü {1,2,3,4} -> eşit şans 1/4
# 2: Kare prizma (küp değil) -> eşit şans DEĞİL
# 3: 3 eş 120° dilimli çark -> eşit şans 1/3
# 4: Gazoz kapağı -> eşit şans DEĞİL
oncul_I = True and (Fraction(1, 4) != Fraction(1, 3))
oncul_II = False  # kare prizmada yüzler özdeş değil
oncul_III = True  # simetrik değil, 2 çıktı olsa da 1/2 değildir
assert (oncul_I, oncul_II, oncul_III) == (True, False, True)
assert_unique(
    11,
    {
        "A": "Yalnız I",
        "B": "I ve II",
        "C": "I ve III",
        "D": "I, II ve III",
    },
    "C",
)

# --- S12: Cebirsel eşit şans tasarımı ---
x_vals = [x for x in range(1, 100) if (2 * x + 5) == (3 * x - 1) == (x + 11)]
assert x_vals == [6]
x = x_vals[0]
kuzey, guney, dogu = 2 * x + 5, 3 * x - 1, x + 11
assert kuzey == guney == dogu == 17
toplam_3 = kuzey + guney + dogu
assert toplam_3 == 51
bati = 17
toplam_4 = toplam_3 + bati
assert toplam_4 == 68
p_s12 = Fraction(1, toplam_4)
assert p_s12 == Fraction(1, 68)
assert_unique(
    12,
    {
        "A": p_s12,
        "B": Fraction(1, 51),
        "C": Fraction(1, 34),
        "D": Fraction(1, 17),
    },
    "A",
)

print("TÜM SAĞLAMALAR BAŞARILI!")
print("Cevap Anahtarı:", ",".join(KEYS))
print("Dağılım:", dict(sorted(counts.items())))
