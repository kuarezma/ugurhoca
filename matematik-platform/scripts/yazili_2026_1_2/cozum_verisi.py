#!/usr/bin/env python3
"""5. ve 6. Sınıf Şablon 19 — kısa, net, çocukların kolayca anlayacağı kitapçık içi çözümler."""

TEACHER_TABLES = {
    (6, 2): [
        ["3", "8", "3 ÷ 8", "[[kesir:3:8]]", "0,375", "Sonlu"],
        ["5", "4", "5 ÷ 4", "[[kesir:5:4]]", "1,25", "Sonlu"],
        ["2", "3", "2 ÷ 3", "[[kesir:2:3]]", "0,[[devirli:6]]", "Devirli"],
        ["7", "6", "7 ÷ 6", "[[kesir:7:6]]", "1,1[[devirli:6]]", "Devirli"],
    ],
    (6, 6): [
        ["2", "3"],
        ["3", "7"],
        ["4", "5"],
        ["5", "3"],
        ["6", "2"],
        ["Toplam", "20"],
    ],
}

TEACHER_SOLUTIONS = {
    5: {
        1: [
            (
                [
                    "307 046 590 → Üç yüz yedi milyon kırk altı bin",
                    "beş yüz doksan.",
                    "İkinci uydu → 62 009 418",
                ],
                "62 009 418",
            ),
            (
                [
                    "0 başa gelemez → en küçük sıra: 2 0 3 5 6",
                    "Kalan 8 ve 9'dan çift olması için sona 8 gelir.",
                    "Sayı: 2 035 698",
                ],
                "2 035 698",
            ),
        ],
        2: [
            (
                [
                    "8 → On binler basamağı • Değeri: 80 000 • Sayı değ.: 8",
                    "Soldaki 6 → 6 000 000   |   Sağdaki 6 → 6 000",
                    "6 000 000 ÷ 6 000 = 1 000 katıdır.",
                ],
                "1 000 katı",
            ),
            (
                [
                    "(4 × 10 000 000) + (6 × 1 000 000)",
                    "+ (2 × 100 000) + (8 × 10 000) + (6 × 1 000)",
                    "+ (7 × 100) + (1 × 10) + (3 × 1)",
                ],
                "Çözümlendi",
            ),
        ],
        3: [
            (
                [
                    "Kâğıdın yarısı: 1 248 ÷ 2 = 624 kg",
                    "Plastik: 624 + 136 = 760 kg",
                    "Cam: 760 × 3 = 2 280 → 2 280 − 425 = 1 855 kg",
                ],
                "760 kg ve 1 855 kg",
            ),
            (
                [
                    "Toplam: 1 248 + 760 + 1 855 = 3 863 kg",
                    "4 000 − 3 863 = 137 kg",
                    "Hedefe ulaşamadı, 137 kg altında kaldı.",
                ],
                "137 kg altında",
            ),
        ],
        4: [
            (
                [
                    "640 ÷ 46 = 13, kalan 42 kişi.",
                    "Kalan 42 kişi için 1 otobüs daha → 14 otobüs.",
                    "Boş koltuk: (14 × 46) − 640 = 644 − 640 = 4",
                ],
                "14 otobüs, 4 boş",
            ),
            (
                [
                    "Toplam kira: 14 × 975 = 13 650 TL",
                    "15 000 − 13 650 = 1 350 TL",
                    "Bütçe yeterlidir, 1 350 TL artar.",
                ],
                "1 350 TL artar",
            ),
        ],
        5: [
            (
                [
                    "C noktası iki çemberin de üzerindedir.",
                    "Merkeze uzaklığı yarıçapa eşittir:",
                    "|AC| = 7 km   •   |BC| = 9 km",
                ],
                "7 km ve 9 km",
            ),
            (
                [
                    "|AB| = 28 − (7 + 9) = 28 − 16 = 12 km",
                    "Kenarlar: 7 km, 9 km, 12 km (hepsi farklı).",
                    "Bu yüzden çeşitkenar üçgendir.",
                ],
                "12 km, çeşitkenar",
            ),
        ],
        6: [
            (
                [
                    "1. çizim: 8, 8, 8 cm → Eşkenar üçgen",
                    "2. çizim: 8, 8, 13 cm → İkizkenar üçgen",
                    "3. çizim: 5, 9, 11 cm → Çeşitkenar üçgen",
                ],
                "Eş / İkiz / Çeşit",
            ),
            (
                [
                    "İki kenarın eşit olması gerekir.",
                    "Uzaklık, yarıçaplardan birine eşit olur:",
                    "5 cm (5, 5, 9)   veya   9 cm (5, 9, 9)",
                ],
                "5 cm veya 9 cm",
            ),
        ],
        7: [
            (
                [
                    "Kısa + uzun = 26 ÷ 2 = 13 m",
                    "1 ve 12  •  2 ve 11  •  3 ve 10",
                    "4 ve 9   •  5 ve 8   •  6 ve 7  (6 çift)",
                ],
                "6 farklı çift",
            ),
            (
                [
                    "Kısa kenarın 2 katının 1 fazlası uzun kenar olmalı:",
                    "4 × 2 + 1 = 9 m  ✓",
                    "Kısa kenar 4 m, uzun kenar 9 m.",
                ],
                "4 m ve 9 m",
            ),
        ],
        8: [
            (
                [
                    "Tüm alan: 7 × 12 = 84 m²",
                    "K = 4 × 5 = 20 m²   •   L = 3 × 7 = 21 m²",
                    "L bölgesi, K'den 21 − 20 = 1 m² fazladır.",
                ],
                "84 m², L 1 m² fazla",
            ),
            (
                [
                    "Döşenen panel: 20 + 21 = 41",
                    "Gereken panel: 84 − 41 = 43",
                ],
                "43 panel",
            ),
        ],
    },
    6: {
        1: [
            (
                [
                    "5 + (3 × [[kesir:1:10]]) + (0 × [[kesir:1:100]]) + (8 × [[kesir:1:1000]])",
                    "3 rakamı → [[kesir:3:10]]   •   8 rakamı → [[kesir:8:1000]]",
                ],
                "[[kesir:3:10]] ve [[kesir:8:1000]]",
            ),
            (
                [
                    "5,38'de 8 rakamı yüzde birler basamağındadır ([[kesir:8:100]]).",
                    "5,380 > 5,308 → gerçek değerinden büyük yazılmıştır.",
                ],
                "Büyük yazılmış",
            ),
        ],
        2: [
            (
                [
                    "Kural: a ÷ b = [[kesir:a:b]]  (b sayısı 0 olamaz).",
                    "Kalan 0 ise sonlu; kalan tekrar ederse devirli olur.",
                ],
                "a÷b = [[kesir:a:b]], b ≠ 0",
            ),
            (
                [
                    "17 ÷ 5 = [[kesir:17:5]] = [[tam_kesir:3:2:5]]",
                    "Ondalık hâli: 3,4 kg",
                ],
                "[[tam_kesir:3:2:5]] = 3,4 kg",
            ),
        ],
        3: [
            (
                [
                    "Bone: 80 × [[kesir:15:100]] = 12 TL indirim → 68 TL",
                    "Gözlük: 122,50 ÷ 10 = 12,25 TL zam → 134,75 TL",
                    "12 bone: 12 × 68 = 816 TL → Kalan: 1 500 − 816 = 684 TL",
                ],
                "684 TL",
            ),
            (
                [
                    "5 × 134,75 = 673,75 TL  (bütçeye sığar)",
                    "6 × 134,75 = 808,50 TL  (yetmez)",
                    "Artan: 684 − 673,75 = 10,25 TL",
                ],
                "5 gözlük, 10,25 TL",
            ),
        ],
        4: [
            (
                [
                    "Satılan: 150 × [[kesir:30:100]] = 45 L → Kalan: 150 − 45 = 105 L",
                    "Tanka: 105 ÷ 7 = 15 → 15 × 2 = 30 L",
                ],
                "105 L ve 30 L",
            ),
            (
                [
                    "Şişelenecek yağ: 105 − 30 = 75 L",
                    "Şişe sayısı: 75 ÷ 1,25 = 60 şişe",
                ],
                "60 şişe",
            ),
        ],
        5: [
            (
                [
                    "Liman uzaklığı → km  (uzun mesafe)",
                    "Kule yüksekliği → m  (orta uzunluk)",
                    "Cam kalınlığı → mm  (çok ince ölçü)",
                ],
                "km • m • mm",
            ),
            (
                [
                    "2 450 m   •   1,86 m   •   0,7 cm",
                    "Halat: 12 m 6 dm = 1 260 cm",
                    "1 260 ÷ 84 = 15 parça",
                ],
                "15 parça",
            ),
        ],
        6: [
            (
                [
                    "1. soru → Nicel (kesikli)  (sayılarak bulunur)",
                    "2. soru → Kategorik  (gezegen adı)",
                    "Tablo yukarıda yeşil renkle tamamlandı.",
                ],
                "Kesikli / Kategorik",
            ),
            (
                [
                    "En çok görülen: 3 meteor (7 öğrenci)",
                    "4 ve üzeri: 5 + 3 + 2 = 10 öğrenci",
                    "Oran: [[kesir:10:20]] = %50",
                ],
                "3 meteor • %50",
            ),
        ],
        7: [
            (
                [
                    "Değerler: 45 + 70 + 30 + 40 + 15 = 200 ziyaretçi",
                    "Fark: 70 − 15 = 55",
                    "Orkide: [[kesir:70:200]] = [[kesir:7:20]] = %35",
                ],
                "200 • 55 • %35",
            ),
            (
                [
                    "Orkide (70) ve Kaktüs (45) seçilmeli.",
                    "70 + 45 = 115 > 100 (yarısından fazla).",
                    "Öneri: Bonsai (15 kişi) için tanıtım etkinliği yapılabilir.",
                ],
                "Orkide ve Kaktüs",
            ),
        ],
    },
}
