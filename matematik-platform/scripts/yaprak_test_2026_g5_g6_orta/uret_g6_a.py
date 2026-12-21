#!/usr/bin/env python3
"""G6-A Üretici: MAT.6.1.1, MAT.6.1.2, MAT.6.1.3, MAT.6.1.4 (4 Test / 8 PDF / 48 Özgün Soru)."""
from __future__ import annotations

from collections import Counter
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import rect_dim_svg


def write_svg(folder: Path, name: str, content: str) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_text(content, encoding="utf-8")


def assert_key_balance(name: str, keys: list[str]) -> None:
    assert len(keys) == 12
    cnt = Counter(keys)
    assert all(cnt[k] == 3 for k in ("A", "B", "C", "D")), f"{name}: dengesiz {cnt}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"{name}: 3 ardışık {keys[i]}"


def make_typ_header() -> str:
    return '#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari\n\n'


def write_wrappers(folder: Path) -> None:
    (folder / "ogrenci.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: false)\n', encoding="utf-8")
    (folder / "ogretmen.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: true)\n', encoding="utf-8")


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(n**0.5) + 1))


def number_line_jumps_svg() -> str:
    w, h = 205, 58
    pts = ["0", "11", "22", "33", "□", "55"]
    x0, x1 = 18.0, w - 18.0
    step = (x1 - x0) / 5.0
    y = 38.0
    parts = [f'<line x1="{x0-8}" y1="{y}" x2="{x1+8}" y2="{y}" stroke="{SLATE_DARK}" stroke-width="1.2"/>']
    for i in range(5):
        a = x0 + i * step
        b = a + step
        parts.append(f'<path d="M {a:.1f},{y-2} Q {(a+b)/2:.1f},{y-24} {b:.1f},{y-2}" fill="none" stroke="{INDIGO}" stroke-width="1.0" stroke-dasharray="2.5,1.8"/>')
    for i, lbl in enumerate(pts):
        x = x0 + i * step
        col = ROSE if lbl == "□" else SLATE_DARK
        parts.append(f'<circle cx="{x:.1f}" cy="{y}" r="2.7" fill="{col}"/>')
        parts.append(svg_text(x, y + 11.5, lbl, size=7.4, fill=col, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def flower_factors_svg() -> str:
    import math
    w, h = 152, 84
    cx, cy = w / 2.0, h / 2.0 + 1.0
    vals = ["1", "2", "5", "10", "20", "25", "50"]
    parts = []
    for i, v in enumerate(vals):
        ang = math.radians(-90 + i * (360.0 / 7.0))
        px = cx + 28.5 * math.cos(ang)
        py = cy + 28.5 * math.sin(ang)
        parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="11.0" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="0.9"/>')
        parts.append(svg_text(px, py + 0.5, v, size=6.9, fill=SLATE_DARK, weight=800))
    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="13.5" fill="#FEF3C7" stroke="{AMBER}" stroke-width="1.2"/>')
    parts.append(svg_text(cx, cy + 0.5, "50", size=8.4, fill=SLATE_DARK, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def screens_seq_svg() -> str:
    w, h = 200, 44
    vals = ["132", "□", "?", "168"]
    bw, gap = 40, 8
    x0 = (w - (4 * bw + 3 * gap)) / 2.0
    parts = []
    for i, v in enumerate(vals):
        x = x0 + i * (bw + gap)
        fill = "#FEF3C7" if v in ("□", "?") else INDIGO_LIGHT
        col = AMBER if v in ("□", "?") else INDIGO
        parts.append(f'<rect x="{x:.1f}" y="8" width="{bw}" height="28" rx="4" fill="{fill}" stroke="{col}" stroke-width="1.1"/>')
        parts.append(svg_text(x + bw / 2, 22.5, v, size=8.6, fill=SLATE_DARK, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def tiles_svg(items: list[str], title: str = "") -> str:
    w, h = 186, 48 if title else 38
    bw, gap = 30, 8
    x0 = (w - (len(items) * bw + (len(items) - 1) * gap)) / 2.0
    y0 = 16.0 if title else 7.0
    parts = []
    if title:
        parts.append(svg_text(w / 2, 8.5, title, size=6.7, fill=INDIGO, weight=800))
    for i, ch in enumerate(items):
        x = x0 + i * (bw + gap)
        is_box = ch in ("□", "?")
        parts.append(f'<rect x="{x:.1f}" y="{y0}" width="{bw}" height="24" rx="3" fill="{"#FEF3C7" if is_box else "#EEF2FF"}" stroke="{AMBER if is_box else INDIGO}" stroke-width="1.1"/>')
        parts.append(svg_text(x + bw / 2, y0 + 12.5, ch, size=9.2, fill=ROSE if is_box else SLATE_DARK, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def factor_tree_svg(root_lbl: str, left_lbl: str, right_lbl: str, l2_lbl: str, r2_lbl: str) -> str:
    w, h = 156, 76
    parts = [
        f'<line x1="78" y1="18" x2="50" y2="38" stroke="{SLATE_MID}" stroke-width="1.1"/>',
        f'<line x1="78" y1="18" x2="108" y2="38" stroke="{SLATE_MID}" stroke-width="1.1"/>',
        f'<line x1="50" y1="42" x2="30" y2="62" stroke="{SLATE_MID}" stroke-width="1.1"/>',
        f'<line x1="50" y1="42" x2="70" y2="62" stroke="{SLATE_MID}" stroke-width="1.1"/>',
        f'<circle cx="78" cy="14" r="10.5" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.1"/>',
        svg_text(78, 14.5, root_lbl, size=7.8, fill=SLATE_DARK, weight=800),
        f'<circle cx="50" cy="40" r="9.5" fill="#F8FAFC" stroke="{INDIGO}" stroke-width="1.0"/>',
        svg_text(50, 40.5, left_lbl, size=7.6, fill=SLATE_DARK, weight=800),
        f'<circle cx="108" cy="40" r="9.5" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.0"/>',
        svg_text(108, 40.5, right_lbl, size=7.6, fill=SLATE_DARK, weight=800),
        f'<circle cx="30" cy="63" r="9.5" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.0"/>',
        svg_text(30, 63.5, l2_lbl, size=7.6, fill=SLATE_DARK, weight=800),
        f'<circle cx="70" cy="63" r="9.5" fill="{"#FEF3C7" if r2_lbl == "□" else "#CCFBF1"}" stroke="{AMBER if r2_lbl == "□" else TEAL}" stroke-width="1.1"/>',
        svg_text(70, 63.5, r2_lbl, size=8.0, fill=ROSE if r2_lbl == "□" else SLATE_DARK, weight=800),
    ]
    return svg_wrap(w, h, "\n".join(parts))


def venn_divisors_svg() -> str:
    w, h = 200, 82
    parts = [
        f'<circle cx="75" cy="46" r="32" fill="#EEF2FF" fill-opacity="0.55" stroke="{INDIGO}" stroke-width="1.2"/>',
        f'<circle cx="125" cy="46" r="32" fill="#CCFBF1" fill-opacity="0.55" stroke="{TEAL}" stroke-width="1.2"/>',
        svg_text(60, 10, "18'in bölenleri", size=6.1, fill=INDIGO, weight=800),
        svg_text(140, 10, "27'nin bölenleri", size=6.1, fill=TEAL, weight=800),
        svg_text(58, 39, "2  6", size=7.2, fill=SLATE_DARK, weight=700),
        svg_text(58, 53, "18", size=7.2, fill=SLATE_DARK, weight=700),
        svg_text(100, 34, "1", size=7.2, fill=SLATE_DARK, weight=800),
        svg_text(100, 46, "3", size=7.2, fill=SLATE_DARK, weight=800),
        svg_text(100, 58, "?", size=8.0, fill=ROSE, weight=800),
        svg_text(142, 46, "27", size=7.2, fill=SLATE_DARK, weight=700),
    ]
    return svg_wrap(w, h, "\n".join(parts))


def build_m611() -> dict:
    d = ROOT / "m611"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C"]
    assert_key_balance("MAT.6.1.1", keys)

    assert 7 * 13 == 91
    assert 33 + 11 == 44 and 44 + 11 == 55
    assert [x for x in [1, 2, 5, 10, 20, 25, 50] if 50 % x != 0] == [20]
    assert 102 + 17 == 119
    assert [x for x in [6, 13, 12, 26] if 78 % x != 0] == [12]
    assert (230 - 46) // 23 == 8
    assert 14 * 7 == 98 and 103 - 98 == 5 and 14 * 8 - 103 == 9
    assert [x for x in range(11, 25) if 96 % x == 0] == [12, 16, 24]
    assert 35 % 5 == 0 and 35 % 15 != 0
    assert len([k for k in range(1, 75, 8)]) == 10
    assert [9 * n + 4 for n in range(20) if 80 < 9 * n + 4 < 100 and (9 * n + 4) % 2 == 1] == [85]
    assert 132 + 2 * ((168 - 132) // 3) == 156

    write_svg(d, "m611_s2.svg", number_line_jumps_svg())
    write_svg(d, "m611_s3.svg", flower_factors_svg())
    write_svg(d, "m611_s12.svg", screens_seq_svg())

    build_qr_png(d / "qr_m611.png", grade=6, week=1, test_no=4, topic="Çarpanlar ve Katlar", keys=keys, kazanimlar=["MAT.6.1.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Çarpan İlişkisi",
      metin: [Bir makine *7 × 13 → 91* işlemini üreterek sonucu ekrana yazıyor.],
      kok: [Bu işleme göre aşağıdaki ifadelerden hangisi *doğrudur*?],
      secenekler: (
        ("A", [91, 7'nin çarpanıdır.]), ("B", [13, 91'in çarpanıdır.]),
        ("C", [7, 13'ün katıdır.]), ("D", [13, 91'in katıdır.]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [91 ÷ 13 = 7 olduğundan *13, 91'in çarpanıdır*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Ritmik İlerleme",
      metin: [Bir kurbağa sayı doğrusunda eşit sıçramalarla *0, 11, 22, 33, □, 55* noktalarına basıyor.],
      gorsel: image("/m611/m611_s2.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Silinen □ sayısı kaçtır?],
      secenekler: (("A", [33]), ("B", [45]), ("C", [55]), ("D", [44])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Her sıçrama +11'dir: 33 + 11 = *44*. (Kontrol: 44 + 11 = 55.)],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Hata Bulma",
      metin: [50'nin çarpanları olarak yazılan yapraklardan *biri hatalıdır*.],
      gorsel: image("/m611/m611_s3.svg", width: if is_ogretmen { 31mm } else { 37mm }),
      kok: [Hangi yaprak çıkarılmalıdır?],
      secenekler: (("A", [20]), ("B", [10]), ("C", [25]), ("D", [50])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [50 = 2 × 20 + 10 olduğundan *20* sayısı 50'yi tam bölmez.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sonraki Kat",
      metin: [Her başarılı atış *17 puandır*. Bir oyuncunun şu an *102 puanı* vardır.],
      kok: [Bir başarılı atış daha yaparsa puanı kaç olur?],
      secenekler: (("A", [85]), ("B", [103]), ("C", [119]), ("D", [136])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [102 = 6 × 17 → 7 × 17 = 102 + 17 = *119*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Parçalama",
      metin: [*78 cm* uzunluğundaki kurdele, hiç artmayacak biçimde eşit uzunlukta parçalara ayrılacaktır.],
      kok: [Bir parçanın uzunluğu aşağıdakilerden hangisi *olamaz*?],
      secenekler: (("A", [6 cm]), ("B", [13 cm]), ("C", [12 cm]), ("D", [26 cm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [78 = 6 × 13 = 3 × 26'dır; 12 × 6 = 72 olduğundan *12 cm olamaz*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kat Eksiltme",
      metin: [Her ruloda *23 bilet* vardır. Toplam *230 biletten 46'sı* kullanılıyor.],
      kok: [Kalan biletler kaç *tam ruloya* eşittir?],
      secenekler: (("A", [8]), ("B", [9]), ("C", [10]), ("D", [12])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [230 − 46 = 184; 184 ÷ 23 = *8* tam rulo.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "En Yakın Kat",
      metin: [*103 rozet*, on dörderli tam paketler hâline getirilecektir. Rozet eklenebilir veya çıkarılabilir.],
      kok: [Bunun için gereken *en az değişiklik* hangisidir?],
      secenekler: (
        ("A", [3 çıkar]), ("B", [9 ekle]), ("C", [5 ekle]), ("D", [5 çıkar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [14 × 7 = 98 (fark 5); 14 × 8 = 112 (fark 9). En az: *5 çıkar*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sınırlı Çarpan",
      metin: [Bir robot *96 m*'lik yolu eşit sıçramalarla tamamlıyor. Her sıçrama *10 m'den büyük, 25 m'den küçük* ve tam metredir.],
      kok: [Kaç farklı sıçrama uzunluğu mümkündür?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [96 = 12 × 8 = 16 × 6 = 24 × 4 → *3* farklı (12, 16, 24 m).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Karşı Örnek",
      metin: [“5'in her pozitif katı, 15'in de katıdır.” iddiası ortaya atılıyor.],
      kok: [Aşağıdaki sayılardan hangisi bu iddiayı *çürütür*?],
      secenekler: (("A", [35]), ("B", [45]), ("C", [60]), ("D", [75])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [35 = 5 × 7 olduğu hâlde 15'in katı değildir → *35*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Başlangıç Noktası",
      metin: [Bir ritimde *1. vuruşta* zil çalıyor. Sonrasında *her 8 vuruşta bir* tekrar çalıyor.],
      kok: [İlk *74 vuruşta* zil toplam kaç kez çalar?],
      secenekler: (("A", [8]), ("B", [9]), ("C", [11]), ("D", [10])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [1, 9, 17, 25, 33, 41, 49, 57, 65, 73 → toplam *10* kez.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Koşullu Paket",
      metin: [Bir albümde dokuzlu paketlerden çıkan çıkartmalar ve ayrıca *4 hediye* çıkartma vardır. Toplam sayı *80 ile 100 arasında* ve *tektir*.],
      kok: [Albümde toplam kaç çıkartma vardır?],
      secenekler: (("A", [81]), ("B", [85]), ("C", [90]), ("D", [94])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [9 × 9 + 4 = *85* (tek). 9 × 10 + 4 = 94 (çift).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Kat Dizisi",
      metin: [Ekranlarda aynı doğal sayının artan sırayla dört ardışık katı gösteriliyor.],
      gorsel: image("/m611/m611_s12.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Üçüncü ekranda (?) hangi sayı vardır?],
      secenekler: (("A", [144]), ("B", [150]), ("C", [156]), ("D", [160])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [168 − 132 = 36; üç aralık 12'şer → 132, 144, *156*, 168.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Çarpanlar ve Katlar • MAT.6.1.1",
    keys: keys, qr_path: "/m611/qr_m611.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.1", "dir": "m611", "grade": 6, "order": 4,
        "title": "6. Sınıf Matematik - Çarpanlar ve Katlar - Yaprak Test 04",
        "outcome": "MAT.6.1.1. Karşılaştığı problem durumlarında bir doğal sayının çarpan ve katlarına yönelik muhakeme yapabilme",
        "studentFile": "6_Sinif_MAT611_Carpanlar_ve_Katlar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT611_Carpanlar_ve_Katlar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Doğal Sayının Çarpanları ve Katları (MAT.6.1.1) — Çarpan ilişkisi, ritmik ilerleme, hata bulma, en yakın kat, sınırlı çarpan, karşı örnek, başlangıç noktalı ritim, koşullu paket ve ardışık kat dizisi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m612() -> dict:
    d = ROOT / "m612"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A"]
    assert_key_balance("MAT.6.1.2", keys)

    assert all(7450 % k == 0 for k in (2, 5, 10))
    assert [n for n in [5721, 5722, 5723, 5725] if n % 3 == 0] == [5721]
    assert 7316 % 4 == 0 and 16 % 4 == 0
    assert all(int(p) % 9 == 0 for p in ("243", "234", "423", "432", "324", "342"))
    assert [n for n in [5436, 5433, 5434, 5435] if n % 6 == 0] == [5436]
    assert 635 % 5 == 0 and 635 % 10 != 0
    assert [r for r in range(10) if (810 + r) % 4 == 0] == [2, 6]
    assert (2614 + 5) % 9 == 0 and all((2614 + k) % 9 != 0 for k in range(5))
    assert 114 % 6 == 0 and 114 % 9 != 0
    assert [n for n in [315, 327, 426, 325] if n % 3 == 0 and n % 6 != 0 and n % 9 != 0] == [327]
    assert 5184 % 3 == 0 and 5184 % 4 == 0 and 8514 % 4 != 0 and 5418 % 4 != 0
    assert [r for r in range(10) if (4060 + 100 * r + r) % 4 == 0 and (4060 + 100 * r + r) % 9 == 0] == [4]

    write_svg(d, "m612_s6.svg", tiles_svg(["6", "3", "□"], title="5'e bölünür, 10'a bölünmez"))
    write_svg(d, "m612_s11.svg", tiles_svg(["8", "1", "5", "4"], title="Mıknatıslı Rakamlar"))
    write_svg(d, "m612_s12.svg", tiles_svg(["4", "□", "6", "□"], title="Aynı rakam yazılacak"))

    build_qr_png(d / "qr_m612.png", grade=6, week=2, test_no=2, topic="Tam Bölünebilme Kriterleri", keys=keys, kazanimlar=["MAT.6.1.2"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Son Basamak",
      metin: [Bir sayı tam bölündüğü sayıların lambalarını yakıyor. Ekranda *7450* yazıyor.],
      kok: [2, 5 ve 10 lambalarından hangileri yanar?],
      secenekler: (
        ("A", [Yalnız 2]), ("B", [Yalnız 5]), ("C", [2, 5 ve 10]), ("D", [2 ve 5]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Birler basamağı 0 olduğundan *2, 5 ve 10*'un üçüne de bölünür.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Rakam Toplamı",
      metin: [Kodu *3'e tam bölünen* kargo kutusu yeşil banda alınacaktır.],
      kok: [Aşağıdaki kodlardan hangisi yeşil banda alınır?],
      secenekler: (("A", [5721]), ("B", [5722]), ("C", [5723]), ("D", [5725])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Rakam toplamları 15, 16, 17, 19'dur. Yalnız *5721* (15) 3'ün katıdır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Son İki Basamak",
      metin: [*7316* sayısının *4'e bölünebilmesi*, son iki basamağın oluşturduğu sayı incelenerek araştırılıyor.],
      kok: [İncelenmesi gereken sayı aşağıdakilerden hangisidir?],
      secenekler: (("A", [6]), ("B", [73]), ("C", [17]), ("D", [16])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Son iki basamak *16*'dır; 16 = 4 × 4 olduğundan tam bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Değişmeyen Özellik",
      metin: [*2, 4 ve 3* rakamları birer kez kullanılarak farklı üç basamaklı sayılar yazılıyor.],
      kok: [Yazılan bu sayıların *tamamı* aşağıdakilerden hangisine bölünür?],
      secenekler: (("A", [2]), ("B", [9]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Rakam toplamı 2 + 4 + 3 = 9 daima sabittir → hepsi *9*'a bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Birleşik Kriter",
      metin: [Bir sayı hem *çift* hem de rakamları toplamı *3'ün katıysa* kontrol kapısından geçiyor.],
      kok: [Aşağıdaki sayılardan hangisi kapıdan geçer?],
      secenekler: (("A", [5436]), ("B", [5433]), ("C", [5434]), ("D", [5435])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [*5436* çifttir ve 5+4+3+6 = 18 (3'ün katı) → 6'ya tam bölünür.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kural Ayrımı",
      metin: [Üç haneli kasa şifresi *5'e tam bölünüyor* fakat *10'a tam bölünmüyor*.],
      gorsel: image("/m612/m612_s6.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Son rakam (□) kaçtır?],
      secenekler: (("A", [0]), ("B", [2]), ("C", [5]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Son rakam 0 olamaz; 5'e bölünmesi için *5* olmalıdır (635).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Olasılık Sayma",
      metin: [Son rakamı silinen *81□* üç basamaklı sayısı *4'e tam bölünmektedir*.],
      kok: [□ yerine kaç farklı rakam yazılabilir?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [3]), ("D", [4])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [10–19 arasında 4'ün katları 12 ve 16'dır → *2* rakam (2 ve 6).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Az Ekleme",
      metin: [Bir oyunda bonus almak için puanın *9'un katı* olması gerekiyor. Mevcut puan *2614*'tür.],
      kok: [Bonus için en az kaç puan daha gerekir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2+6+1+4 = 13; 18 − 13 = *5*. (Kontrol: 2619 ÷ 9 = 291.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Genelleme Denetimi",
      metin: [“6'ya bölünen bütün sayılar 9'a da bölünür.” iddiası öne sürülüyor.],
      kok: [Hangi kart bu iddianın *yanlışlığını* kanıtlar?],
      secenekler: (("A", [162]), ("B", [234]), ("C", [342]), ("D", [114])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [*114* ÷ 6 = 19 tamdır; fakat 1+1+4 = 6 olduğundan 9'a bölünmez.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Üçlü Eleme",
      metin: [Aranan sayı *3'e tam bölünüyor*; *6'ya ve 9'a* ise tam bölünmüyor.],
      kok: [Aranan sayı aşağıdakilerden hangisidir?],
      secenekler: (("A", [315]), ("B", [327]), ("C", [426]), ("D", [325])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [*327* tek (6✗), rakam toplamı 12 (3✓, 9✗).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "En Büyük Sayı",
      metin: [Rakamların her biri birer kez kullanılarak hem *3'e hem 4'e* bölünen dört basamaklı sayılar oluşturuluyor.],
      gorsel: image("/m612/m612_s11.svg", width: if is_ogretmen { 41mm } else { 48mm }),
      kok: [Oluşturulabilen *en büyük* sayı kaçtır?],
      secenekler: (("A", [8514]), ("B", [5418]), ("C", [5184]), ("D", [5148])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Toplam 18 (3✓). Son ikili 48 veya 84 olmalı → en büyük *5184*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Aynı Rakam Koşulu",
      metin: [İki kareye *aynı rakam* yazılacaktır. Oluşan sayı hem *4'e hem 9'a* tam bölünmelidir.],
      gorsel: image("/m612/m612_s12.svg", width: if is_ogretmen { 41mm } else { 48mm }),
      kok: [Karelere hangi rakam yazılmalıdır?],
      secenekler: (("A", [4]), ("B", [0]), ("C", [8]), ("D", [9])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [4464'te toplam 18 (9✓), son ikili 64 (4✓) → *4*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "2",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Bölünebilme Kriterleri • MAT.6.1.2",
    keys: keys, qr_path: "/m612/qr_m612.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.2", "dir": "m612", "grade": 6, "order": 2,
        "title": "6. Sınıf Matematik - Bölünebilme Kriterleri - Yaprak Test 02",
        "outcome": "MAT.6.1.2. Bir doğal sayının 2, 3, 4, 5, 6, 9 ve 10 ile tam bölünebilme kriterlerine ilişkin çıkarım yapabilme",
        "studentFile": "6_Sinif_MAT612_Bolunebilme_Kriterleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT612_Bolunebilme_Kriterleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Tam Bölünebilme Kriterleri (MAT.6.1.2) — 2, 3, 4, 5, 6, 9 ve 10 ile tam bölünebilme, değişmeyen rakam toplamı, olasılık sayma, en az ekleme, karşı örnek, üçlü eleme ve çok koşullu sayı kurma orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m613() -> dict:
    d = ROOT / "m613"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D"]
    assert_key_balance("MAT.6.1.3", keys)

    assert len([x for x in range(1, 2) if 1 % x == 0]) == 1 and not is_prime(1)
    assert 3 * 19 == 57
    assert 2 * 3 * 11 == 66
    assert is_prime(29) and is_prime(31) and not is_prime(33) and not is_prime(39)
    assert 2 * 2 * 3 * 7 == 84 and 2 + 3 + 7 == 12
    assert not is_prime(49) and 49 % 2 != 0 and 49 % 3 != 0 and 49 % 5 != 0
    assert 56 == 2 * 2 * 2 * 7
    assert is_prime(71) and is_prime(17) and not is_prime(34) and not is_prime(16) and not is_prime(38)
    assert 90 == 2 * 3 * 3 * 5 and is_prime(7)
    assert 108 == 2 * 2 * 3 * 3 * 3
    pairs = [(p, 26 - p) for p in range(2, 13) if is_prime(p) and is_prime(26 - p)]
    assert max(a * b for a, b in pairs) == 133
    assert [k for k in range(1, 151) if 150 % k == 0 and len({p for p in (2, 3, 5) if (150 // k) % p == 0}) == 1][0] == 6

    write_svg(d, "m613_s3.svg", factor_tree_svg("66", "6", "11", "2", "□"))

    build_qr_png(d / "qr_m613.png", grade=6, week=3, test_no=1, topic="Asal Sayılar ve Çarpanlar", keys=keys, kazanimlar=["MAT.6.1.3"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Asal Tanımı",
      metin: [Bir sayının asal olması için *iki farklı pozitif böleni* bulunmalıdır.],
      kok: [*1* sayısının kaç farklı pozitif böleni vardır?],
      secenekler: (("A", [0]), ("B", [2]), ("C", [3]), ("D", [1])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yalnızca kendisi (1) → *1* bölen. Bu nedenle 1 asal değildir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Asal Olmama",
      metin: [Bir öğrenci *57*'nin asal olmadığını çarpma işlemiyle kanıtlayacaktır.],
      kok: [Bunun için hangi işlem yeterlidir?],
      secenekler: (("A", [1 × 57]), ("B", [3 × 19]), ("C", [5 × 11]), ("D", [7 × 8])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [*3 × 19 = 57*; iki çarpan da 1'den büyük olduğundan asal değildir.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Eksik Asal Dal",
      metin: [Çarpan ağacının bütün son dallarında asal sayılar bulunacaktır.],
      gorsel: image("/m613/m613_s3.svg", width: if is_ogretmen { 33mm } else { 39mm }),
      kok: [Eksik sayı (□) kaçtır?],
      secenekler: (("A", [2]), ("B", [6]), ("C", [3]), ("D", [11])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [6 ÷ 2 = *3*. (Kontrol: 2 × 3 × 11 = 66.)],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Asal Çift",
      metin: [Bir köprüden geçmek için üzerindeki *iki sayının da asal* olması gerekiyor.],
      kok: [Hangi köprüden geçilebilir?],
      secenekler: (("A", [29 – 31]), ("B", [33 – 35]), ("C", [37 – 39]), ("D", [39 – 41])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [*29 ve 31* asaldır. Diğerlerinde 33=3×11 veya 39=3×13 vardır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Asallar",
      metin: [İki arkadaş *84*'ü farklı çarpan ağaçları kurarak asal çarpanlarına ayırıyor.],
      kok: [84'ün *farklı* asal çarpanlarının toplamı kaçtır?],
      secenekler: (("A", [10]), ("B", [12]), ("C", [14]), ("D", [21])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [84 = 2 × 2 × 3 × 7 → farklılar 2, 3, 7; toplam *12*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Eleme Yöntemi",
      metin: [1–60 sayı tablosunda 1 sayısı ile 2, 3 ve 5'in *kendileri dışındaki katları* siliniyor.],
      kok: [Silinmeyen sayılardan hangisi *asal değildir*?],
      secenekler: (("A", [25]), ("B", [39]), ("C", [51]), ("D", [49])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [*49 = 7 × 7* olduğu için asal değildir; 2, 3 ve 5'e bölünmez.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Asal Kümesi",
      metin: [Bir sayının farklı asal çarpanları *yalnızca 2 ve 7*'dir.],
      kok: [Bu sayı aşağıdakilerden hangisi olabilir?],
      secenekler: (("A", [56]), ("B", [42]), ("C", [70]), ("D", [63])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [*56 = 2 × 2 × 2 × 7*. (42'de 3, 70'te 5 var; 63'te 2 yok.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ters Okuma",
      metin: [Bir asal sayının rakamları yer değiştirdiğinde *yine asal sayı* elde ediliyor.],
      kok: [Aşağıdaki kartlardan hangisi bu özelliğe sahiptir?],
      secenekler: (("A", [43]), ("B", [61]), ("C", [71]), ("D", [83])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [*71 ve 17* ikisi de asaldır. Diğer tersler (34, 16, 38) çifttir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yeni Asal",
      metin: [*90* sayısı bir asal sayıyla çarpılacaktır. Sonuçta 90'ın asal çarpanlarından *farklı* bir asal çarpan bulunmalıdır.],
      kok: [Kullanılabilecek *en küçük* asal sayı kaçtır?],
      secenekler: (("A", [5]), ("B", [7]), ("C", [11]), ("D", [13])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [90 = 2 × 3 × 3 × 5 → mevcut olmayan en küçük asal *7*'dir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Asal Yaprak",
      metin: [*108* sayısı, bütün son dalları asal oluncaya kadar ayrıştırılıyor. Tekrarlanan asallar *ayrı ayrı* sayılıyor.],
      kok: [Toplam kaç son dal (asal çarpan) oluşur?],
      secenekler: (("A", [2]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [108 = 2 × 2 × 3 × 3 × 3 → *5* asal yaprak.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Asal Çiftler",
      metin: [*Birbirinden farklı* iki asal sayının toplamı *26*'dır.],
      kok: [Bu iki sayının çarpımı *en çok* kaç olabilir?],
      secenekler: (("A", [133]), ("B", [169]), ("C", [69]), ("D", [165])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Uygun çiftler: 3+23 (69) ve 7+19 (*133*). (13+13 eşit, 11+15 asal değil.)],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Asal Azaltma",
      metin: [*150* sayısı bir pozitif bölenine bölünüyor. Sonucun *yalnız bir* farklı asal çarpanı olması isteniyor.],
      kok: [Kullanılabilecek *en küçük* bölen kaçtır?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [150 ÷ *6* = 25 = 5 × 5 (tek asal). 75, 50 ve 30'da birden fazla asal var.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Asal Sayılar ve Çarpanlar • MAT.6.1.3",
    keys: keys, qr_path: "/m613/qr_m613.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.3", "dir": "m613", "grade": 6, "order": 1,
        "title": "6. Sınıf Matematik - Asal Sayılar ve Asal Çarpanlar - Yaprak Test 01",
        "outcome": "MAT.6.1.3. Bir doğal sayının asal olma durumunu ve asal çarpanlarını çözümleyebilme",
        "studentFile": "6_Sinif_MAT613_Asal_Sayilar_ve_Carpanlar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT613_Asal_Sayilar_ve_Carpanlar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Asal Sayılar ve Asal Çarpanlar (MAT.6.1.3) — Asal tanımı, bileşik sayı kanıtı, çarpan ağacı, asal çiftler, eleme yöntemi, ters okuma, yeni asal ekleme, toplamları verilen asal çiftler ve asal azaltma orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m614() -> dict:
    d = ROOT / "m614"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["A", "C", "B", "D", "D", "B", "C", "A", "C", "A", "D", "B"]
    assert_key_balance("MAT.6.1.4", keys)

    assert 16 % 4 == 0 and 28 % 4 == 0
    assert 24 % 6 == 0 and 24 % 8 == 0
    assert {x for x in range(1, 19) if 18 % x == 0} & {x for x in range(1, 28) if 27 % x == 0} == {1, 3, 9}
    assert 32 // 16 + 48 // 16 == 5
    assert [x for x in range(1, 400) if x % 14 == 0 and x % 22 == 0][0] == 154
    assert 40 // 8 + 56 // 8 == 12
    assert 1 + 35 == 36
    assert [x for x in range(1, 221) if x % 9 == 0 and x % 24 == 0] == [72, 144, 216]
    assert [x for x in range(8, 16) if 36 % x == 0 and 54 % x == 0] == [9]
    assert sum(x for x in range(51, 90) if (x - 3) % 8 == 0 and (x - 3) % 12 == 0) == 126
    assert [x for x in range(6, 15) if 42 % x == 0 and 63 % x == 0] == [7] and (2 * (42 + 63)) // 7 == 30

    write_svg(d, "m614_s3.svg", venn_divisors_svg())
    write_svg(d, "m614_s12.svg", rect_dim_svg("63 m", "42 m", rw=104, rh=64 * 42 / 63, h=78, title="Bahçe Çevresi (Aralık: 5–15 m)"))

    build_qr_png(d / "qr_m614.png", grade=6, week=3, test_no=1, topic="Ortak Kat ve Ortak Bölen", keys=keys, kazanimlar=["MAT.6.1.4"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "D", "B", "C", "A", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Ortak Bölen",
      metin: [İki ipteki *16 ve 28 boncuk*, renkleri karıştırılmadan eşit sayılı gruplara ayrılacaktır.],
      kok: [Bir grupta kaç boncuk *olabilir*?],
      secenekler: (("A", [4]), ("B", [8]), ("C", [7]), ("D", [14])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [16 ÷ 4 = 4 ve 28 ÷ 4 = 7 → *4* ikisinin de ortak bölenidir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Ortak Kat",
      metin: [Yumurtalar ister *altışarlı* ister *sekizerli* yerleştirilsin hiç artmıyor.],
      kok: [Yumurta sayısı aşağıdakilerden hangisi olabilir?],
      secenekler: (("A", [12]), ("B", [16]), ("C", [24]), ("D", [32])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [*24* = 6 × 4 = 8 × 3 olduğundan ikisinin de ortak katıdır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kesişim Bölgesi",
      metin: [İki kesişen halkada 18 ve 27'nin bölenleri gösterilmiştir. Ortak bölgede bir sayı siliktir.],
      gorsel: image("/m614/m614_s3.svg", width: if is_ogretmen { 44mm } else { 51mm }),
      kok: [Silik sayı (?) kaçtır?],
      secenekler: (("A", [6]), ("B", [9]), ("C", [18]), ("D", [27])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [18'in ve 27'nin ortak bölenleri 1, 3 ve *9*'dur.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Tekrar Eden Olay",
      metin: [İki ışık birlikte yanıyor. Biri *10*, diğeri *15 saniyede bir* yanıyor. İlk tekrar *30. saniyededir*.],
      kok: [*İkinci tekrar* kaçıncı saniyede gerçekleşir?],
      secenekler: (("A", [40]), ("B", [45]), ("C", [50]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Ortak yanma anları 30, *60*, 90… → ikinci tekrar *60*. saniye.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Özdeş Paket",
      metin: [*32 yıldız* ve *48 ay* çıkartması, her zarfta aynı sayıda yıldız ve aynı sayıda ay olacak biçimde *en fazla sayıda* zarfa hiç artmadan dağıtılıyor.],
      kok: [Bir zarfta *toplam* kaç çıkartma olur?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [16]), ("D", [5])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [En büyük ortak bölen 16 zarftır. Her zarfta 2 yıldız + 3 ay = *5*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Eşit Değer",
      metin: [İki kişi farklı kuponlar biriktiriyor. Birinin kuponları *14 TL*, diğerinin *22 TL* değerindedir.],
      kok: [Pozitif toplam değerleri *ilk kez* kaç TL'de eşit olabilir?],
      secenekler: (("A", [77]), ("B", [154]), ("C", [308]), ("D", [36])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [14 × 11 = *154* ve 22 × 7 = *154*. (Daha küçük ortak kat yok.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Sınırlı Kesim",
      metin: [*40 cm* ve *56 cm*'lik iki çıta artmadan eşit parçalara ayrılıyor. Parçalar *4–9 cm* arasında (sınırlar dâhil) ve tam santimetredir.],
      kok: [Buna göre *en az* kaç parça elde edilir?],
      secenekler: (("A", [8]), ("B", [10]), ("C", [12]), ("D", [24])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Uygun ortak bölenler 4 ve 8. En az parça 8 cm ile: 5 + 7 = *12*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Takvim Yorumu",
      metin: [Seramik çalışması *5 günde*, drama çalışması *7 günde bir* yapılıyor. İkisi de *1. gün* yapılmıştır.],
      kok: [İlk kez tekrar *kaçıncı gün* birlikte yapılırlar?],
      secenekler: (("A", [36]), ("B", [35]), ("C", [12]), ("D", [13])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [5 ve 7'nin ilk ortak katı 35. 1. güne eklenince: 1 + 35 = *36. gün*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Sinyal Sayısı",
      metin: [İki sensörden biri *9 sn*'de, diğeri *24 sn*'de bir sinyal veriyor. Başlangıçta birlikte sinyal veriyorlar.],
      kok: [Başlangıç hariç ilk *220 saniyede* kaç kez birlikte sinyal verirler?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [3]), ("D", [4])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [24'ün katlarından 9'a bölünenler: 72, 144, 216 → *3* kez.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Aralıklı Bölen",
      metin: [*36 mor* ve *54 turuncu* taş renkleri karıştırılmadan eşit gruplara ayrılacak. Her grupta *7 ile 16 arasında* taş bulunacaktır.],
      kok: [Bir grupta kaç taş olmalıdır?],
      secenekler: (("A", [9]), ("B", [6]), ("C", [12]), ("D", [18])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ortak bölenler: 1, 2, 3, 6, 9, 18. 7 ile 16 arasındaki tek değer *9*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Kalan",
      metin: [Kitaplar *sekizerli* veya *on ikişerli* dizildiğinde her defasında *3 kitap artıyor*. Toplam sayı *50 ile 90 arasındadır*.],
      kok: [Olası kitap sayılarının *toplamı* kaçtır?],
      secenekler: (("A", [51]), ("B", [75]), ("C", [120]), ("D", [126])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Ortak katlar: 48 ve 72. Artan 3 eklenince 51 ve 75 → toplam *126*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Çevre & Aralık",
      metin: [Bahçenin çevresine *köşeler dâhil* eşit aralıklarla fidan dikilecek. Aralık *5–15 m* arasında ve tam metredir.],
      gorsel: image("/m614/m614_s12.svg", width: if is_ogretmen { 41mm } else { 48mm }),
      kok: [Buna göre çevrede toplam kaç fidan bulunur?],
      secenekler: (("A", [15]), ("B", [30]), ("C", [34]), ("D", [10])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ortak bölenler 1, 3, 7, 21 → aralık *7 m*. Çevre 210 ÷ 7 = *30* fidan.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Ortak Kat ve Ortak Bölen • MAT.6.1.4",
    keys: keys, qr_path: "/m614/qr_m614.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.4", "dir": "m614", "grade": 6, "order": 1,
        "title": "6. Sınıf Matematik - Ortak Kat ve Ortak Bölen - Yaprak Test 01",
        "outcome": "MAT.6.1.4. Günlük hayat problemleri ya da matematiksel durumlar üzerinden ortak kat ve ortak böleni yorumlayabilme",
        "studentFile": "6_Sinif_MAT614_Ortak_Kat_ve_Bolen_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT614_Ortak_Kat_ve_Bolen_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Ortak Kat ve Ortak Bölen (MAT.6.1.4) — Listeleme ve yorumlama yoluyla ortak bölen, ortak kat, Venn kesişimi, tekrar eden olay, özdeş paket, eşit değer, sınırlı kesim, takvim yorumu, ortak kalan ve bahçe çevresi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    return [build_m611(), build_m612(), build_m613(), build_m614()]


if __name__ == "__main__":
    print(f"uret_g6_a OK: {len(build_all())} test")
