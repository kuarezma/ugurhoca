#!/usr/bin/env python3
"""5. Sınıf MAT.5.1.2 Yaprak Test 2 — Matematiksel Sağlama ve Cevap Anahtarı Kontrolü."""

KEYS = ["C", "B", "D", "A", "B", "D", "C", "A", "D", "B", "A", "C"]

# 1. Cevap anahtarı dağılım ve ardışıklık kontrolü
assert len(KEYS) == 12, "12 soru olmalı"
for letter in ("A", "B", "C", "D"):
    assert KEYS.count(letter) == 3, f"{letter} şıkkı tam 3 adet olmalı"
for i in range(len(KEYS) - 2):
    assert not (KEYS[i] == KEYS[i + 1] == KEYS[i + 2]), f"Üst üste 3 aynı şık: {i+1}-{i+3}"

# S1: Planetaryum
s1_ans = (2480 + 3670) - 1890
s1_opts = {"A": 3260, "B": 4160, "C": 4260, "D": 4360}
assert s1_opts[KEYS[0]] == s1_ans == 4260
assert len(set(s1_opts.values())) == 4

# S2: Zeytinyağı Kooperatifi
s2_max_rem = 18 - 1
s2_ans = 18 * 24 + s2_max_rem
s2_opts = {"A": 432, "B": 449, "C": 450, "D": 455}
assert s2_opts[KEYS[1]] == s2_ans == 449
assert len(set(s2_opts.values())) == 4

# S3: Kaynak Suyu Şişeleme
s3_rem = 2400 - 650
assert s3_rem % 25 == 0
s3_ans = s3_rem // 25
s3_opts = {"A": 64, "B": 68, "C": 72, "D": 70}
assert s3_opts[KEYS[2]] == s3_ans == 70
assert len(set(s3_opts.values())) == 4

# S4: Konferans Salonu
s4_cap = 16 * 24 + 8 * 18
s4_ans = s4_cap - 465
s4_opts = {"A": 63, "B": 73, "C": 81, "D": 93}
assert s4_opts[KEYS[3]] == s4_ans == 63
assert len(set(s4_opts.values())) == 4

# S5: Kütüphane Yuvarlama Tahmini
s5_real = 24630 + 18480
s5_est = 24600 + 18500
s5_ans = s5_real - s5_est  # 10 TL eksik
s5_opts = {"A": 20, "B": 10, "C": 50, "D": 90}
assert s5_opts[KEYS[4]] == s5_ans == 10
assert len(set(s5_opts.values())) == 4

# S6: Zihinden İşlem (25 ile çarpma)
s6_step1 = 3600
s6_start = s6_step1 // 100
s6_res = s6_step1 // 4
assert s6_start * 25 == s6_res == 900
s6_opts = {"A": (36, 900), "B": (90, 360), "C": (800, 32), "D": (900, 36)}
assert s6_opts[KEYS[5]] == (s6_res, s6_start)
assert len(set(s6_opts.values())) == 4

# S7: Yüksek Hızlı Tren
s7_cap = 412
s7_passengers = 285 - 68 + 94 - 47 + 56
s7_ans = s7_cap - s7_passengers
s7_opts = {"A": 82, "B": 88, "C": 92, "D": 102}
assert s7_opts[KEYS[6]] == s7_ans == 92
assert len(set(s7_opts.values())) == 4

# S8: Doğa Kulübü Fidan Bağışı
s8_new_per_person = (15 * 8) // 3
s8_ans = 18 * s8_new_per_person
assert 15 * (s8_new_per_person + 8) == s8_ans == 720
s8_opts = {"A": 720, "B": 600, "C": 640, "D": 840}
assert s8_opts[KEYS[7]] == s8_ans == 720
assert len(set(s8_opts.values())) == 4

# S9: Kargo Merkezi Dijital Tartılar
s9_navy = (56 - 24) // 2
s9_orange = (24 - s9_navy) // 2
assert 3 * s9_navy + 2 * s9_orange == 56
assert 1 * s9_navy + 2 * s9_orange == 24
s9_opts = {"A": 8, "B": 16, "C": 6, "D": 4}
assert s9_opts[KEYS[8]] == s9_orange == 4
assert len(set(s9_opts.values())) == 4

# S10: Bozuk Tuşlu Hesap Makinesi
s10_real = 34 * 26
s10_err = 84 * 26
s10_ans = s10_err - s10_real
s10_opts = {"A": 1200, "B": 1300, "C": 1350, "D": 1500}
assert s10_opts[KEYS[9]] == s10_ans == 1300
assert len(set(s10_opts.values())) == 4

# S11: Okuma Kampı
s11_p1 = 5 * 36
s11_p2 = 4 * (36 + 12)
s11_rem = 540 - (s11_p1 + s11_p2)
assert s11_rem % 3 == 0
s11_ans = s11_rem // 3
s11_opts = {"A": 56, "B": 52, "C": 60, "D": 64}
assert s11_opts[KEYS[10]] == s11_ans == 56
assert len(set(s11_opts.values())) == 4

# S12: Yürüyüş Yolu Direk ve Banklar
s12_intervals = 480 // 16
s12_poles_one_side = s12_intervals + 1
s12_poles = 2 * s12_poles_one_side
s12_benches = 2 * (s12_intervals * 2)
s12_ans = s12_poles + s12_benches
s12_opts = {"A": 91, "B": 180, "C": 182, "D": 184}
assert s12_opts[KEYS[11]] == s12_ans == 182
assert len(set(s12_opts.values())) == 4

print("TÜM 12 SORU SAĞLAMASI BAŞARILI:", ",".join(KEYS))
