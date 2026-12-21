#!/usr/bin/env python3
"""G5-C Üretici: MAT.5.3.7, MAT.5.1.1, MAT.5.1.2, MAT.5.4.1 (4 Test / 8 PDF / 48 Özgün Soru)."""
from __future__ import annotations

from collections import Counter
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import intersecting_circles_triangle_svg, rect_dim_svg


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


def tangent_circles_svg(r1: float, r2: float, title="") -> str:
    w, h = 196, 86
    sc = 114.0 / (2 * (r1 + r2))
    cy = 50
    x1 = (w - 2 * (r1 + r2) * sc) / 2.0 + r1 * sc
    x2 = x1 + (r1 + r2) * sc
    parts = []
    if title:
        parts.append(svg_text(w / 2, 9.5, title, size=6.9, fill=INDIGO, weight=800))
    parts.append(f'<circle cx="{x1:.1f}" cy="{cy}" r="{r1*sc:.1f}" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(f'<circle cx="{x2:.1f}" cy="{cy}" r="{r2*sc:.1f}" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.2"/>')
    parts.append(f'<line x1="{x1:.1f}" y1="{cy}" x2="{x2:.1f}" y2="{cy}" stroke="{AMBER}" stroke-width="1.2"/>')
    parts.append(f'<circle cx="{x1:.1f}" cy="{cy}" r="2.2" fill="{INDIGO}"/>')
    parts.append(f'<circle cx="{x2:.1f}" cy="{cy}" r="2.2" fill="{TEAL}"/>')
    parts.append(svg_text(x1, cy + 9, "M", size=6.6, fill=INDIGO, weight=800))
    parts.append(svg_text(x2, cy + 9, "N", size=6.6, fill=TEAL, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def period_boxes_svg(groups: list[str], labels: list[str] | None = None) -> str:
    w, h = 205, 48
    n = len(groups)
    bw, gap = 42, 6
    x0 = (w - (n * bw + (n - 1) * gap)) / 2.0
    parts = []
    for i, g in enumerate(groups):
        x = x0 + i * (bw + gap)
        parts.append(f'<rect x="{x:.1f}" y="16" width="{bw}" height="22" rx="3" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.0"/>')
        parts.append(svg_text(x + bw / 2, 27, g, size=8.4, fill=SLATE_DARK, weight=800))
        if labels and i < len(labels):
            parts.append(svg_text(x + bw / 2, 8.5, labels[i], size=5.8, fill=INDIGO, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def build_m537() -> dict:
    d = ROOT / "m537"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C"]
    assert_key_balance("MAT.5.3.7", keys)
    # Kesişim sağlamaları
    for r1, r2, dist in [(24, 24, 30), (36, 36, 36), (17, 23, 28), (32, 19, 32), (43, 25, 34), (27, 38, 27), (22, 37, 37), (37, 48, 37)]:
        assert abs(r1 - r2) < dist < r1 + r2
    assert 15 + 21 == 36 and 40 - 26 == 14
    assert [x for x in [13, 20, 33, 45, 52, 53] if 13 < x < 53 and len({20, 33, x}) == 3] == [45, 52]

    write_svg(d, "m537_s1.svg", intersecting_circles_triangle_svg(24, 24, 30, r1_lbl="24", r2_lbl="24", d_lbl="30", labels=("M", "N", "P")))
    write_svg(d, "m537_s2.svg", intersecting_circles_triangle_svg(36, 36, 36, r1_lbl="36", r2_lbl="36", d_lbl="36", labels=("M", "N", "P")))
    write_svg(d, "m537_s3.svg", intersecting_circles_triangle_svg(17, 23, 28, r1_lbl="17", r2_lbl="23", d_lbl="28", labels=("M", "N", "P")))
    write_svg(d, "m537_s4.svg", tangent_circles_svg(15, 21, title="r₁=15, r₂=21, MN=36 mm"))
    write_svg(d, "m537_s6.svg", intersecting_circles_triangle_svg(26, 26, 40, r1_lbl="26", r2_lbl="26", d_lbl="40→?", labels=("M", "N", "P")))
    write_svg(d, "m537_s7.svg", intersecting_circles_triangle_svg(43, 25, 34, r1_lbl="43", r2_lbl="25", d_lbl="34", labels=("M", "N", "P"), show_lower=True, lower_lbl="R"))
    write_svg(d, "m537_s9.svg", intersecting_circles_triangle_svg(27, 38, 27, r1_lbl="r₁=27", r2_lbl="r₂=38", d_lbl="MN=27", labels=("M", "N", "P")))

    build_qr_png(d / "qr_m537.png", grade=5, week=7, test_no=2, topic="Kesişen Çemberler ve Üçgenler", keys=keys, kazanimlar=["MAT.5.3.7"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 43mm } else { 50mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eş Yarıçap",
      metin: [Yarıçapları *24 mm* olan iki çemberin merkezleri arası *MN = 30 mm*'dir.],
      gorsel: image("/m537/m537_s1.svg", width: sw),
      kok: [Kesişim noktası P ile kurulan MNP üçgeni hangisidir?],
      secenekler: (("A", [Eşkenar]), ("B", [İkizkenar]), ("C", [Çeşitkenar]), ("D", [Oluşmaz])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Kenarlar 24, 24, 30 mm → yalnız iki kenar eşit (*İkizkenar*).],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Karşılıklı Merkez",
      metin: [Yarıçapları *36 mm* olan iki çemberin her biri *diğerinin merkezinden* geçmektedir.],
      gorsel: image("/m537/m537_s2.svg", width: sw),
      kok: [Oluşan MNP üçgeni kenarlarına göre hangisidir?],
      secenekler: (("A", [Çeşitkenar]), ("B", [Oluşmaz]), ("C", [İkizkenar]), ("D", [Eşkenar])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [MN = 36 mm; MP = NP = MN = 36 mm → *Eşkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kenar Kıyaslama",
      metin: [Çizimde MP = 17 mm, NP = 23 mm ve MN = 28 mm olarak ölçülüyor.],
      gorsel: image("/m537/m537_s3.svg", width: sw),
      kok: [MNP üçgeninin kenarlarına göre türü nedir?],
      secenekler: (("A", [Çeşitkenar]), ("B", [Eşkenar]), ("C", [Oluşmaz]), ("D", [İkizkenar])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Üç kenar birbirinden farklı (6 < 28 < 40) → *Çeşitkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Dıştan Teğet",
      metin: [Yarıçapları *15 mm* ve *21 mm* olan iki çemberin merkez uzaklığı *36 mm*'dir.],
      gorsel: image("/m537/m537_s4.svg", width: sw),
      kok: [Bu çizimde MNP üçgeni için hangisi doğrudur?],
      secenekler: (("A", [Eşkenar]), ("B", [İkizkenar]), ("C", [Oluşmaz]), ("D", [Çeşitkenar])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [15 + 21 = 36 olduğundan çemberler dıştan teğettir; *üçgen oluşmaz*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Uygun Uzaklık",
      metin: [Yarıçapları *32 mm* ve *19 mm* olan iki çember çizilecektir.],
      kok: [Hangi merkez uzaklığında *ikizkenar üçgen* oluşur?],
      secenekler: (("A", [13 mm]), ("B", [51 mm]), ("C", [32 mm]), ("D", [12 mm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [13 < MN < 51 olmalı. *32 mm* ile kenarlar 32, 19, 32 olur.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Dinamik Değişim",
      metin: [Eş yarıçapları *26 mm* olan çemberlerin merkezleri arası *40 mm*'dir. N merkezi M'ye yaklaştırılıyor.],
      gorsel: image("/m537/m537_s6.svg", width: sw),
      kok: [Eşkenar üçgen elde etmek için N kaç mm hareket etmelidir?],
      secenekler: (("A", [14]), ("B", [26]), ("C", [40]), ("D", [66])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [MN = 26 olmalı → 40 − 26 = *14 mm* yaklaşır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "İki Kesişim",
      metin: [Yarıçaplar 43 mm ve 25 mm, MN = 34 mm'dir. Üst (P) ve alt (R) kesişimlerle iki ayrı üçgen kuruluyor.],
      gorsel: image("/m537/m537_s7.svg", width: sw),
      kok: [MNP ve MNR üçgenleri sırasıyla hangi türdedir?],
      secenekler: (
        ("A", [Eşkenar–Eşkenar]), ("B", [İkizkenar–Çeşitkenar]),
        ("C", [Çeşitkenar–İkizkenar]), ("D", [Çeşitkenar–Çeşitkenar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Her ikisinin kenarları 43, 25, 34 → *Çeşitkenar–Çeşitkenar*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Küçük MN",
      metin: [Yarıçapları *12 mm* ve *29 mm* olan iki çember iki noktada kesişecektir (MN tam mm).],
      kok: [Bunun için *en küçük* MN uzaklığı kaç mm olmalıdır?],
      secenekler: (("A", [16]), ("B", [18]), ("C", [17]), ("D", [41])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [29 − 12 = 17 < MN < 41 → en küçük tam değer *18 mm*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Çaptan Yarıçapa",
      metin: [*Çapları* 54 mm ve 76 mm olan iki çemberin merkez uzaklığı *MN = 27 mm*'dir.],
      gorsel: image("/m537/m537_s9.svg", width: sw),
      kok: [Kurulan MNP üçgeninde hangi iki kenar eşittir?],
      secenekler: (("A", [MP – MN]), ("B", [NP – MN]), ("C", [MP – NP]), ("D", [Hiçbiri])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Yarıçaplar 27 ve 38 mm → *MP = MN = 27 mm*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ardışık Durum",
      metin: [İki eş çemberin yarıçapları *31 mm*'dir. Merkez uzaklığı sırasıyla *31 mm, 47 mm ve 62 mm* yapılıyor.],
      kok: [Üçgen türleri sırasıyla nasıl değişir? (Y: oluşmaz)],
      secenekler: (
        ("A", [İkiz–Eşkenar–Çeşit]), ("B", [Eşkenar–Çeşit–İkiz]),
        ("C", [İkiz–İkiz–Eşkenar]), ("D", [Eşkenar–İkiz–Y]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [31→Eşkenar, 47→İkizkenar, 62=31+31→Dıştan teğet (*Y*).],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Çoklu Eleme",
      metin: [Yarıçaplar *20 mm* ve *33 mm*'dir. MN için *13, 20, 33, 45, 52, 53* mm değerleri deneniyor.],
      kok: [Bu denemelerden kaç tanesinde *çeşitkenar* üçgen oluşur?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [13 ve 53 teğet. 20 ve 33 ikizkenar. *45 ve 52* çeşitkenar (*2*).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Koşul",
      metin: [1. panelde yarıçaplar *22 ve 37 mm*, 2. panelde *37 ve 48 mm*'dir. İkisinde de aynı merkez uzaklığı kullanılacaktır.],
      kok: [Hangi uzaklık *her iki panelde de* ikizkenar üçgen oluşturur?],
      secenekler: (("A", [22 mm]), ("B", [48 mm]), ("C", [37 mm]), ("D", [26 mm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [*37 mm*: (22, 37, 37) ve (37, 48, 37) → ikisi de ikizkenar!],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "2",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Kesişen Çemberler ve Üçgenler • MAT.5.3.7",
    keys: keys, qr_path: "/m537/qr_m537.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.7", "dir": "m537", "grade": 5, "order": 2,
        "title": "5. Sınıf Matematik - Kesişen Çemberlerle Üçgen İnşası - Yaprak Test 02",
        "outcome": "MAT.5.3.7. Matematiksel araç ve teknoloji yardımıyla düzlemde iki noktada kesişen çember çiftinin merkezleri ve kesişim noktalarından biri ile inşa edilen üçgenlerin kenar özelliklerine yönelik çıkarım yapabilme",
        "studentFile": "5_Sinif_MAT537_Kesisen_Cemberler_Ucgen_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT537_Kesisen_Cemberler_Ucgen_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Kesişen Çemberlerle Üçgen İnşası (MAT.5.3.7) — İki noktada kesişen gerçek çember çiftleriyle eşkenar/ikizkenar/çeşitkenar üçgen analizi, teğetlik sınırı, çap-yarıçap dönüşümü, en küçük tam uzaklık ve ortak koşul muhakemesi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m511() -> dict:
    d = ROOT / "m511"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "D", "B", "C", "A", "B", "C", "A", "D"]
    assert_key_balance("MAT.5.1.1", keys)
    assert 350_000_000 + 600_000 + 8_000 + 40 == 350_608_040
    assert sum(int(c) for c in "12466074305") == 38

    write_svg(d, "m511_s1.svg", period_boxes_svg(["48", "306", "715"], ["Milyonlar", "Binler", "Birler"]))
    write_svg(d, "m511_s11.svg", period_boxes_svg(["008", "080", "800", "000"]))

    build_qr_png(d / "qr_m511.png", grade=5, week=9, test_no=1, topic="Çok Basamaklı Doğal Sayılar", keys=keys, kazanimlar=["MAT.5.1.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "B", "C", "A", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Bölük Tanıma",
      metin: [Bir dijital sayaç *48 306 715* değerini göstermektedir.],
      gorsel: image("/m511/m511_s1.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Bu sayının milyonlar bölüğündeki sayı kaçtır?],
      secenekler: (("A", [715]), ("B", [306]), ("C", [48]), ("D", [483])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Bölükler 48 | 306 | 715 → milyonlar bölüğü *48*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Yazılışa Geçiş",
      metin: [“*Dokuz milyar kırk iki milyon altı bin on üç*” sayısı okunuyor.],
      kok: [Bu sayının doğru yazılışı hangisidir?],
      secenekler: (
        ("A", [9 042 006 013]), ("B", [9 420 006 013]),
        ("C", [9 042 060 013]), ("D", [9 042 006 130]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [9 | 042 | 006 | 013 → *9 042 006 013*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Basamak Adı",
      metin: [Bir arşiv kodu *724 018 960 532* olarak kaydedilmiştir.],
      kok: [On milyonlar basamağında hangi rakam vardır?],
      secenekler: (("A", [8]), ("B", [0]), ("C", [4]), ("D", [1])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Milyonlar bölüğü 018 → on milyonlar basamağı *1*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Basamak Değeri",
      metin: [*81 405 072* sayısındaki *4* rakamı işaretlenmiştir.],
      kok: [İşaretli rakamın basamak değeri kaçtır?],
      secenekler: (
        ("A", [4]), ("B", [400 000]), ("C", [40 000]), ("D", [4 000 000]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [4 yüz binler basamağındadır → *400 000*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sıfır Bölüğü",
      metin: [*603 000 219 005* sayısı sesli olarak okunacaktır.],
      kok: [Okunuş sırasında aşağıdaki sözcüklerden hangisi *kullanılmaz*?],
      secenekler: (("A", [Milyar]), ("B", [Bin]), ("C", [Beş]), ("D", [Milyon])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Milyonlar bölüğü 000 olduğu için *Milyon* sözcüğü okunmaz.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Çözümleme",
      metin: [Kartlarda *350 000 000*, *600 000*, *8 000* ve *40* değerleri yazmaktadır.],
      kok: [Bu dört kartın toplamı hangi sayıdır?],
      secenekler: (
        ("A", [350 680 040]), ("B", [350 608 040]),
        ("C", [350 608 400]), ("D", [356 008 040]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [350 000 000 + 608 000 + 40 = *350 608 040*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Aynı Rakam",
      metin: [*5 052 700 000* sayısındaki iki *5* rakamı karşılaştırılıyor.],
      kok: [Soldaki 5'in basamak değeri, sağdakinin kaç katıdır?],
      secenekler: (("A", [10]), ("B", [50]), ("C", [100]), ("D", [1 000])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [5 000 000 000 ÷ 50 000 000 = *100* kat.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Bölük Ekleme",
      metin: [*286 093* sayısının sağına *004* bölüğü eklenerek yeni bir sayı oluşturuluyor.],
      kok: [*9* rakamının yeni basamak değeri kaçtır?],
      secenekler: (("A", [90 000]), ("B", [900]), ("C", [9 000]), ("D", [900 000])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Yeni sayı 286 093 004 → 9 on binlerde = *90 000*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Hatalı Kayıt",
      metin: [Beklenen sayı “614 milyon 850 bin 26” iken ekrana *614 085 026* yazılıyor.],
      kok: [Hangi bölük nasıl düzeltilmelidir?],
      secenekler: (
        ("A", [614 → 641]), ("B", [085 → 850]), ("C", [026 → 260]), ("D", [085 → 805]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Doğru sayı 614 850 026 → *085 → 850*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Bölük Değişimi",
      metin: [*405 027 860 319* sayısında milyonlar ve binler bölükleri yer değiştiriyor.],
      kok: [Yeni sayının *on milyonlar* basamağındaki rakam kaçtır?],
      secenekler: (("A", [2]), ("B", [8]), ("C", [6]), ("D", [7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [405 860 027 319 → 860'ın ortasındaki rakam *6*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Bölük Sıralama",
      metin: [Dört kartın tamamı birer kez yan yana dizilerek dört bölüklü sayılar yapılıyor.],
      gorsel: image("/m511/m511_s11.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Oluşturulabilen *ikinci en büyük* sayı hangisidir?],
      secenekler: (
        ("A", [800 080 000 008]), ("B", [800 080 008 000]),
        ("C", [800 008 080 000]), ("D", [800 008 000 080]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [En büyük B'dir. Son iki bölük yer değiştirince *800 080 000 008*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Rakam",
      metin: [*12 4□6 07△ 305* sayısının rakamları toplamı *38* ve milyonlar bölüğü *450'den büyüktür*.],
      kok: [□ ve △ sırasıyla kaçtır?],
      secenekler: (("A", [4 ve 6]), ("B", [7 ve 4]), ("C", [8 ve 3]), ("D", [6 ve 4])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Bilinen toplam 28 → □ + △ = 10. 4□6 > 450 ⇒ *□ = 6, △ = 4*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Çok Basamaklı Sayılar • MAT.5.1.1",
    keys: keys, qr_path: "/m511/qr_m511.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.1.1", "dir": "m511", "grade": 5, "order": 1,
        "title": "5. Sınıf Matematik - Çok Basamaklı Doğal Sayılar - Yaprak Test 01",
        "outcome": "MAT.5.1.1. Altı basamaklı sayıları okuma ve yazmayı çok basamaklı sayılara genelleyebilme",
        "studentFile": "5_Sinif_MAT511_Cok_Basamakli_Sayilar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT511_Cok_Basamakli_Sayilar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Çok Basamaklı Doğal Sayılar (MAT.5.1.1) — Milyonlar ve milyarlar bölüğü, okunuştan yazılışa, basamak adı ve değeri, sıfır bölüğü, çözümleme, bölük ekleme/değiştirme ve çok koşullu eksik rakam orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m512() -> dict:
    d = ROOT / "m512"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "B", "D", "A", "C", "D", "A", "C", "B"]
    assert_key_balance("MAT.5.1.2", keys)

    assert 8 * 27 - 39 == 177
    assert divmod(146, 12) == (12, 2)
    assert 330 + 180 == 510
    assert 16 * 25 == 400
    assert (239 + 31) // 32 == 8
    assert 139 - 57 + 48 * 6 == 370
    assert 500 - (3 * 95 + 2 * 65) == 85
    assert (1554 - 114) // 9 == 160
    assert 5 * 38 + 4 * 7 == 218
    assert (1248 // 24 - 13) // 3 == 13
    assert min(8 * 84, 7 * 84 + 3 * 11, 6 * 84 + 13 * 11) == 621
    assert divmod(27 * 18 + 11 - 43, 14) == (32, 6)

    build_qr_png(d / "qr_m512.png", grade=5, week=13, test_no=5, topic="Doğal Sayılarla Problemler", keys=keys, kazanimlar=["MAT.5.1.2"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "D", "A", "C", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Çarpma–Çıkarma",
      metin: [Her birinde *27 fidan* bulunan 8 kasadan *39 fidan* toprağa dikiliyor.],
      kok: [Kasalarda toplam kaç fidan kalır?],
      secenekler: (("A", [216]), ("B", [255]), ("C", [186]), ("D", [177])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [8 × 27 − 39 = 216 − 39 = *177* fidan.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Kalanlı Bölme",
      metin: [*146 boya kalemi*, 12'şerli tam kutulara yerleştiriliyor.],
      kok: [Kaç kalem kutu dışında kalır?],
      secenekler: (("A", [12]), ("B", [2]), ("C", [10]), ("D", [14])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [146 = 12 × 12 + *2* kalem artar.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Tahmin",
      metin: [Bir yürüyüş parkurunun etapları *325 m* ve *178 m*'dir. Her uzunluk *en yakın onluğa* yuvarlanarak toplanıyor.],
      kok: [Tahminî toplam uzunluk kaç metredir?],
      secenekler: (("A", [500]), ("B", [503]), ("C", [510]), ("D", [520])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [330 + 180 = *510 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Zihinden İşlem",
      metin: [*16 paketin* her birinde *25 rozet* bulunmaktadır.],
      kok: [Toplam kaç rozet vardır?],
      secenekler: (("A", [400]), ("B", [100]), ("C", [375]), ("D", [425])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(4 × 25) × 4 = 100 × 4 = *400* rozet.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Kalanı Yorumlama",
      metin: [*239 ziyaretçi*, her seferinde en fazla *32 kişi* taşıyan tekneyle karşıya geçecektir.],
      kok: [Tüm ziyaretçiler için *en az* kaç sefer gerekir?],
      secenekler: (("A", [7]), ("B", [8]), ("C", [9]), ("D", [15])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [7 × 32 = 224. Kalan 15 kişi için 1 sefer daha → *8* sefer.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Ters İşlem",
      metin: [Bir depodan 48'er ürünlük *6 koli* çıkarılıyor; sonra *57 ürün* ekleniyor. Depoda *139 ürün* kalıyor.],
      kok: [Başlangıçta depoda kaç ürün vardı?],
      secenekler: (("A", [82]), ("B", [196]), ("C", [288]), ("D", [370])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [139 − 57 + 288 = *370* ürün.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Bütçe Hesabı",
      metin: [Tanesi *95 TL* olan 3 albüm ve tanesi *65 TL* olan 2 çerçeve alınıp *500 TL* ödeniyor.],
      kok: [Alınacak para üstü kaç TL'dir?],
      secenekler: (("A", [85]), ("B", [150]), ("C", [215]), ("D", [415])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [500 − (285 + 130) = 500 − 415 = *85 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Paylaştırma",
      metin: [*1 554 cm* kurdelenin *114 cm*'si ayrılıyor; kalanı *9 eş parçaya* kesiliyor.],
      kok: [Bir parçanın uzunluğu kaç santimetredir?],
      secenekler: (("A", [144]), ("B", [154]), ("C", [160]), ("D", [172])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(1 554 − 114) ÷ 9 = 1 440 ÷ 9 = *160 cm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Zaman Aralığı",
      metin: [Her biri *38 dakika* süren *5 gösteri* arasında *7'şer dakika* ara verilmektedir.],
      kok: [İlk gösterinin başından sonuncunun bitimine kaç dakika geçer?],
      secenekler: (("A", [190]), ("B", [197]), ("C", [225]), ("D", [218])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [5 gösteri arasında *4* ara vardır: 5×38 + 4×7 = *218 dk*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "İşlem Zinciri",
      metin: [*1 248 elma* 24'erli kasalara konuyor. *13 kasa* ayrılıyor; kalan kasalar *3 tezgâha* eşit dağıtılıyor.],
      kok: [Her tezgâha kaç kasa düşer?],
      secenekler: (("A", [13]), ("B", [17]), ("C", [39]), ("D", [52])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 248 ÷ 24 = 52 kasa. (52 − 13) ÷ 3 = 39 ÷ 3 = *13 kasa*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ekonomik Seçim",
      metin: [Bir defterin tanesi *11 TL*, 10'lu paketi *84 TL*'dir. En az *73 defter* alınacaktır.],
      kok: [Yapılabilecek *en düşük* ödeme kaç TL'dir?],
      secenekler: (("A", [803]), ("B", [672]), ("C", [621]), ("D", [647])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [7 paket + 3 tekli = 588 + 33 = *621 TL*. (8 paket 672 TL.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "İki Aşamalı Bölme",
      metin: [Boncuklardan 18'erli 27 dizi yapılınca *11 boncuk* artıyor. Hepsi birleştirilip *43'ü ayrılıyor*; kalanla *14'erli bileklik* yapılıyor.],
      kok: [Kaç tam bileklik yapılır ve kaç boncuk artar?],
      secenekler: (
        ("A", [31 ve 11]), ("B", [32 ve 6]), ("C", [33 ve 5]), ("D", [35 ve 7]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [27×18+11 = 497. 497−43 = 454. 454 = 32×14 + 6 → *32 ve 6*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "1", test: "5",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Dört İşlem Problemleri • MAT.5.1.2",
    keys: keys, qr_path: "/m512/qr_m512.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.1.2", "dir": "m512", "grade": 5, "order": 5,
        "title": "5. Sınıf Matematik - Doğal Sayılarla Dört İşlem Problemleri - Yaprak Test 05",
        "outcome": "MAT.5.1.2. Doğal sayılar ve işlemler içeren gerçek yaşam problemlerini çözebilme",
        "studentFile": "5_Sinif_MAT512_Dort_Islem_Problemleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT512_Dort_Islem_Problemleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Doğal Sayılarla Dört İşlem Problemleri (MAT.5.1.2) — Kalanlı bölme ve yorumlama, tahmin, zihinden işlem, ters işlem, bütçe, zaman aralığı, ekonomik paket seçimi ve iki aşamalı bölme orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m541() -> dict:
    d = ROOT / "m541"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["A", "C", "B", "D", "A", "C", "B", "D", "C", "B", "D", "A"]
    assert_key_balance("MAT.5.4.1", keys)

    assert 46 // 2 - 9 == 14
    assert 2 * (12 + 17) == 58
    assert 76 // 4 == 19
    assert len([(a, 16 - a) for a in range(1, 9)]) == 8
    assert (54 // 2 - 5) // 2 == 11
    assert 13 + 21 - 17 == 17
    assert [(a, 25 - a) for a in range(1, 13) if a % 5 == 0 and (25 - a) % 5 == 0] == [(5, 20), (10, 15)]
    assert min(a * (30 - a) for a in range(7, 16)) == 161
    assert max(a * (21 - a) for a in range(1, 11)) == 110
    assert len([(a, 42 - a) for a in range(1, 21) if a % 3 == 0 and 42 - a <= 30]) == 3
    assert max(a * (22 - a) for a in range(1, 11)) - min(a * (22 - a) for a in range(1, 11)) == 99

    write_svg(d, "m541_s1.svg", rect_dim_svg("?", "9 cm", title="Çevre = 46 cm"))
    write_svg(d, "m541_s3.svg", rect_dim_svg("?", "?", rw=52, rh=52, h=86, title="Çevre = 76 cm (Kare)", fill="#CCFBF1", stroke=TEAL))
    write_svg(d, "m541_s6.svg", rect_dim_svg("kısa + 5 cm", "kısa", title="Çevre = 54 cm", fill="#FEF3C7", stroke=AMBER))
    write_svg(d, "m541_s7.svg", rect_dim_svg("21 cm", "13 cm", title="Başlangıç Panosu"))
    write_svg(d, "m541_s9.svg", rect_dim_svg("uzun", "kısa ≥ 7 cm", title="Çevre = 60 cm", fill="#FFE4E6", stroke=ROSE))

    build_qr_png(d / "qr_m541.png", grade=5, week=14, test_no=3, topic="Dikdörtgenin Çevre ve Kenarları", keys=keys, kazanimlar=["MAT.5.4.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "A", "C", "B", "D", "C", "B", "D", "A")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 44mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eksik Kenar",
      metin: [Dikdörtgen bir çerçevenin çevresi *46 cm*, kısa kenarı *9 cm*'dir.],
      gorsel: image("/m541/m541_s1.svg", width: sw),
      kok: [Uzun kenarı kaç santimetredir?],
      secenekler: (("A", [14]), ("B", [23]), ("C", [28]), ("D", [37])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [46 ÷ 2 = 23. 23 − 9 = *14 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Kenar Çifti",
      metin: [*58 cm* uzunluğundaki telin tamamıyla kenarları doğal sayı bir dikdörtgen yapılacaktır.],
      kok: [Aşağıdaki kenar çiftlerinden hangisi uygundur?],
      secenekler: (
        ("A", [11 – 17]), ("B", [13 – 18]), ("C", [12 – 17]), ("D", [14 – 16]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Yarı çevre 29 cm olmalı: 12 + 17 = *29*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kare Durumu",
      metin: [Çevresi *76 cm* olan bir dikdörtgenin bütün kenarları eşittir.],
      gorsel: image("/m541/m541_s3.svg", width: sw),
      kok: [Bu şeklin bir kenarı kaç santimetredir?],
      secenekler: (("A", [38]), ("B", [19]), ("C", [18]), ("D", [24])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [76 ÷ 4 = *19 cm*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kısa Kenar Üst",
      metin: [Çevresi *38 cm* olan bir dikdörtgenin kenarları doğal sayıdır.],
      kok: [Kısa kenar uzunluğu *en fazla* kaç santimetre olabilir?],
      secenekler: (("A", [7]), ("B", [8]), ("C", [10]), ("D", [9])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yarı çevre 19. En yakın çift *9 ve 10* cm.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Çift Sayma",
      metin: [Çevresi *32 cm*, kenarları pozitif doğal sayı olan farklı dikdörtgenler çiziliyor (kare dâhil).],
      kok: [Toplam kaç farklı dikdörtgen çizilebilir?],
      secenekler: (("A", [8]), ("B", [7]), ("C", [15]), ("D", [16])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Toplam 16: (1,15), (2,14), ..., (8,8) → *8* dikdörtgen.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kenar Farkı",
      metin: [Çevresi *54 cm* olan dikdörtgenin uzun kenarı kısa kenarından *5 cm fazladır*.],
      gorsel: image("/m541/m541_s6.svg", width: sw),
      kok: [Dikdörtgenin kenar uzunlukları hangisidir?],
      secenekler: (
        ("A", [10 – 17]), ("B", [12 – 15]), ("C", [11 – 16]), ("D", [13 – 18]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Yarı çevre 27. (27 − 5) ÷ 2 = 11 cm; diğeri 16 cm → *11 – 16*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Çevreyi Koruma",
      metin: [Kenarları *13 cm* ve *21 cm* olan pano, çevresi değişmeden kısa kenarı *4 cm uzatılarak* yeniden yapılıyor.],
      gorsel: image("/m541/m541_s7.svg", width: sw),
      kok: [Yeni şeklin diğer kenarı kaç santimetre olur?],
      secenekler: (("A", [25]), ("B", [17]), ("C", [18]), ("D", [21])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Yarı çevre = 13+21 = 34. Yeni kenar 17 → diğer kenar 34−17 = *17 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kat Koşulu",
      metin: [*50 cm* çevreli dikdörtgenin her kenarı *5 cm*'lik çubuklarla boşluksuz oluşturulacaktır.],
      kok: [Uygun kenar çiftlerinin *tamamı* hangisidir?],
      secenekler: (
        ("A", [Yalnız 5–20]), ("B", [Yalnız 10–15]),
        ("C", [5–20 ve 12–13]), ("D", [5–20 ve 10–15]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Toplam 25; ikisi de 5'in katı → *5–20 ve 10–15*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "En Küçük Alan",
      metin: [Çevresi *60 cm* olan dikdörtgen sebze yatağının kısa kenarı *en az 7 cm* olacaktır.],
      gorsel: image("/m541/m541_s9.svg", width: sw),
      kok: [Bu yatağın alanı *en az* kaç cm² olabilir?],
      secenekler: (("A", [29]), ("B", [154]), ("C", [161]), ("D", [225])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Toplam 30. En uzak çift 7–23 → 7 × 23 = *161 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "En Büyük Alan",
      metin: [*42 cm* uzunluğundaki şeritle kenarları doğal sayı bir dikdörtgen oluşturuluyor.],
      kok: [Bu dikdörtgenin alanı *en çok* kaç cm² olabilir?],
      secenekler: (("A", [108]), ("B", [110]), ("C", [100]), ("D", [121])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Toplam 21. En yakın doğal sayı çifti 10–11 → 10 × 11 = *110 cm²*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Koşullu Liste",
      metin: [Çevre *84 cm*. Kısa kenar *3'ün katı*, uzun kenar *en fazla 30 cm* ve şekil *kare olmayacak*.],
      kok: [Bu koşullara uygun kaç farklı tasarım yapılabilir?],
      secenekler: (("A", [2]), ("B", [4]), ("C", [5]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Toplam 42. Uygun çiftler: 12–30, 15–27, 18–24 (21–21 kare) → *3*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Alan Uçları",
      metin: [*44 cm* çevreli, *kare olmayan* tüm doğal sayı kenarlı dikdörtgenler inceleniyor.],
      kok: [En büyük alan ile en küçük alan arasındaki fark kaç cm²'dir?],
      secenekler: (("A", [99]), ("B", [100]), ("C", [120]), ("D", [121])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Toplam 22. En küçük: 1×21 = 21. En büyük: 10×12 = 120. Fark = *99 cm²*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "4", test: "3",
    konu: "GEOMETRİK NİCELİKLER",
    alt_konu: "Orta Düzey • Dikdörtgen Çevre ve Kenarlar • MAT.5.4.1",
    keys: keys, qr_path: "/m541/qr_m541.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.4.1", "dir": "m541", "grade": 5, "order": 3,
        "title": "5. Sınıf Matematik - Dört İşlem Problemleri ve Dikdörtgenin Çevre Uzunluğu - Yaprak Test 03",
        "outcome": "MAT.5.4.1. Kenar uzunlukları doğal sayı olan bir dikdörtgenin çevre uzunluğu verildiğinde kenar uzunluklarını yorumlayabilme",
        "studentFile": "5_Sinif_MAT541_Dikdortgen_Cevre_Kenar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT541_Dikdortgen_Cevre_Kenar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Dikdörtgenin Çevre Uzunluğu ve Kenarları (MAT.5.4.1) — Eksik kenar, yarı çevre çiftleri, kare özel durumu, farklı dikdörtgen sayma, kat koşulu, en küçük/en büyük alan ve koşullu tasarım listeleme orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    items = [build_m537(), build_m511(), build_m512(), build_m541()]
    print(f"G5-C hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
