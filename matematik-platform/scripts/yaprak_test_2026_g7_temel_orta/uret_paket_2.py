#!/usr/bin/env python3
"""Paket 2 Üretici: MAT.7.4.1, MAT.7.4.2, MAT.7.4.3.
- Eş küp sorularında `kat_plani` TEK VERİ KAYNAĞI (3B izometrik + 2B görünümler + anahtar + kaba kuvvet en az/en çok!)
- Açınım sorularında `S(a,b,h;i,j)` tek veri kaynağı
- e-Okul Optik QR + Typst dosyaları
"""
from __future__ import annotations

from collections import Counter
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import (
    AMBER,
    INDIGO,
    ROSE,
    TEAL,
    cube_views,
    isometric_cubes_svg,
    multi_views_svg,
    prism_svg,
    solve_min_max_bruteforce,
    solve_min_max_cubes,
    svg_text,
    svg_wrap,
    view_grid_svg,
)
from svg_tema4_ek import height_plan_table_svg, labeled_net_svg, solid_cube_block_svg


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


def heights_str_to_grid(hs: list[int]) -> list[list[int]]:
    mh = max(hs)
    return [[1 if (mh - lv) <= h else 0 for h in hs] for lv in range(mh)]


# ---------------------------------------------------------------------------
# 1) MAT.7.4.1 — Cisimlerin Farklı Yönlerden Görünümleri (TEK VERİ KAYNAĞI!)
# ---------------------------------------------------------------------------
def build_m741() -> dict:
    d = ROOT / "m741"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C"]
    assert_key_balance("MAT.7.4.1", keys)

    mats = {
        1: [[0, 2, 1], [1, 1, 3], [2, 0, 1]],
        2: [[0, 1, 2, 0], [1, 4, 1, 1], [1, 1, 0, 0]],
        3: [[0, 1, 0, 0], [2, 3, 1, 0], [0, 2, 1, 1]],
        4: [[1, 0, 0], [2, 3, 1], [0, 1, 2]],
        5: [[1, 2, 0], [3, 1, 1], [0, 1, 2]],
        6: [[0, 1, 1, 0], [1, 1, 4, 2], [3, 0, 1, 1]],
        7: [[0, 4, 1], [1, 3, 2], [2, 1, 0]],
        8: [[0, 1, 3, 1], [2, 2, 4, 0], [1, 4, 1, 0]],
        9: [[0, 1, 0], [1, 3, 2], [0, 1, 2]],
        10: [[0, 3, 1, 0], [2, 1, 3, 1], [1, 0, 1, 4]],
        11: [[0, 3, 1], [2, 1, 2], [1, 3, 0]],
        12: [[1, 0, 2, 1], [2, 3, 1, 0], [0, 1, 2, 4]],
    }

    # Sağlama + SVG üretimi
    v1 = cube_views(mats[1]); assert v1["on_h"] == [2, 2, 3]
    v2 = cube_views(mats[2]); assert sum(v2["sag_h"]) == 7
    v3 = cube_views(mats[3]); assert v3["ust"] == [[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 1, 1]]
    v4 = cube_views(mats[4]); assert v4["sol_h"] == [1, 3, 2]
    v5_before = cube_views(mats[5])
    m5_after = [r[:] for r in mats[5]]; m5_after[1][1] += 1
    v5_after = cube_views(m5_after)
    assert v5_before["on_h"] == v5_after["on_h"] and v5_before["sag_h"] == v5_after["sag_h"]
    v6 = cube_views(mats[6]); assert sum(v6["on_h"]) - sum(v6["sag_h"]) == 2
    v7 = cube_views(mats[7]); assert v7["sag_h"] == [2, 3, 4]
    v8_before = cube_views(mats[8])
    m8_after = [r[:] for r in mats[8]]; m8_after[1][2] = 0
    v8_after = cube_views(m8_after)
    assert (sum(v8_before["on_h"]) - sum(v8_after["on_h"])) + (sum(v8_before["sag_h"]) - sum(v8_after["sag_h"])) == 3
    v9 = cube_views(mats[9])
    both_change = 0
    for r in range(3):
        for c in range(3):
            if mats[9][r][c] > 0:
                t = [row[:] for row in mats[9]]; t[r][c] += 1
                vt = cube_views(t)
                if vt["on_h"] != v9["on_h"] and vt["sag_h"] != v9["sag_h"]:
                    both_change += 1
    assert both_change == 2
    v10 = cube_views(mats[10])
    # K=(1,0), L=(2,0) swap
    m10_l = [r[:] for r in mats[10]]; m10_l[1][0], m10_l[2][0] = m10_l[2][0], m10_l[1][0]
    v10_l = cube_views(m10_l)
    assert v10_l["on_h"] == v10["on_h"] and v10_l["sag_h"] == v10["sag_h"] and v10_l["ust"] == v10["ust"]
    v11 = cube_views(mats[11])
    mn11, mx11 = solve_min_max_bruteforce(v11["ust"], v11["on_h"], v11["sag_h"])
    assert (mn11, mx11) == solve_min_max_cubes(v11["ust"], v11["on_h"], v11["sag_h"]) == (13, 16)
    v12 = cube_views(mats[12])
    mn12, mx12 = solve_min_max_bruteforce(v12["ust"], v12["on_h"], v12["sag_h"])
    assert (mn12, mx12) == solve_min_max_cubes(v12["ust"], v12["on_h"], v12["sag_h"]) == (16, 22)

    # 3B izometrik SVG'ler (Soru 1-6)
    write_svg(d, "m741_s1.svg", isometric_cubes_svg(mats[1], w=155, h=92, cube_size=13.5))
    # Q1 küçük seçenek silüetleri (tek kaynak!)
    write_svg(d, "m741_s1_a.svg", view_grid_svg(heights_str_to_grid([2, 3, 2]), cell=9.5, w=44, h=40))
    write_svg(d, "m741_s1_b.svg", view_grid_svg(v1["on"], cell=9.5, w=44, h=40))
    write_svg(d, "m741_s1_c.svg", view_grid_svg(heights_str_to_grid([3, 2, 2]), cell=9.5, w=44, h=40))
    write_svg(d, "m741_s1_d.svg", view_grid_svg(heights_str_to_grid([3, 4, 5]), cell=6.8, w=44, h=42))

    write_svg(d, "m741_s2.svg", isometric_cubes_svg(mats[2], w=175, h=98, cube_size=13.0))
    write_svg(d, "m741_s3.svg", isometric_cubes_svg(mats[3], w=165, h=90, cube_size=12.5))
    # Q3 üst görünüm seçenek silüetleri
    write_svg(d, "m741_s3_a.svg", view_grid_svg(v3["ust"], cell=8.5, fill_on="#4F46E5", w=46, h=36))
    write_svg(d, "m741_s3_b.svg", view_grid_svg(v3["ust"][::-1], cell=8.5, fill_on="#4F46E5", w=46, h=36))
    write_svg(d, "m741_s3_c.svg", view_grid_svg([r[::-1] for r in v3["ust"]], cell=8.5, fill_on="#4F46E5", w=46, h=36))
    write_svg(d, "m741_s3_d.svg", view_grid_svg([[1 if h >= 2 else 0 for h in row] for row in mats[3]], cell=8.5, fill_on="#4F46E5", w=46, h=36))

    write_svg(d, "m741_s4.svg", isometric_cubes_svg(mats[4], w=160, h=90, cube_size=13.0))
    write_svg(d, "m741_s5.svg", height_plan_table_svg(mats[5], w=140, h=102, cell=21.5, title="Kat Planı (★ hücre)", highlight_cell=(1, 1), labels={(1, 1): "★"}))
    write_svg(d, "m741_s6.svg", isometric_cubes_svg(mats[6], w=175, h=96, cube_size=12.5))

    # Sayfa 2 (Soru 7-12) — Q7 plan + sağ silüet yan yana
    def s7_combo():
        left = height_plan_table_svg(mats[7], w=98, h=82, cell=19, title="Kat Planı", mask_cell=(1, 1))
        right = view_grid_svg(v7["sag"], label="Sağ", cell=11, fill_on="#0F766E", w=60, h=70)
        # Merge into single SVG
        b1 = left.split("\n", 1)[1].rsplit("</svg>", 1)[0]
        b2 = right.split("\n", 1)[1].rsplit("</svg>", 1)[0]
        return svg_wrap(180, 86, f'<g transform="translate(2,2)">{b1}</g><g transform="translate(110,8)">{b2}</g>')

    write_svg(d, "m741_s7.svg", s7_combo())
    write_svg(d, "m741_s8.svg", height_plan_table_svg(mats[8], w=145, h=80, cell=18.5, title="Kat Planı (Taralı = kalkar)", highlight_cell=(1, 2)))
    write_svg(d, "m741_s9.svg", height_plan_table_svg(mats[9], w=130, h=80, cell=19, title="Kat Planı"))
    write_svg(d, "m741_s10.svg", height_plan_table_svg(mats[10], w=156, h=104, cell=22.0, title="Kat Planı", highlight_cell=(1, 0), labels={(1, 0): "K", (2, 0): "L", (1, 1): "M", (1, 2): "N", (2, 3): "P"}))
    # Q11 & Q12: YALNIZCA Ön, Sağ ve Üst görünümler! (Kaynak 3B yapı gösterilmez!)
    write_svg(d, "m741_s11.svg", multi_views_svg([("Üst", v11["ust"], "#3730A3"), ("Ön", v11["on"], "#E11D48"), ("Sağ", v11["sag"], "#0F766E")], cell=11.5, w=195, h=64))
    write_svg(d, "m741_s12.svg", multi_views_svg([("Üst", v12["ust"], "#3730A3"), ("Ön", v12["on"], "#E11D48"), ("Sağ", v12["sag"], "#0F766E")], cell=10.5, w=205, h=68))

    qr_name = "qr_m741.png"
    build_qr_png(d / qr_name, grade=7, week=8, test_no=2, topic="Cisimlerin Görünümleri", keys=keys, kazanimlar=["MAT.7.4.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.3pt } else { 7.6pt }
  let svg_w = if is_ogretmen { 36mm } else { 42mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Ön Görünüm",
      metin: [Eş küplerle şekildeki yapı oluşturulmuştur.],
      gorsel: image("/m741/m741_s1.svg", width: svg_w),
      kok: [Yapının *ön* görünümü hangisidir?],
      secenekler: (
        ("A", image("/m741/m741_s1_a.svg", width: 11.5mm)),
        ("B", image("/m741/m741_s1_b.svg", width: 11.5mm)),
        ("C", image("/m741/m741_s1_c.svg", width: 11.5mm)),
        ("D", image("/m741/m741_s1_d.svg", width: 11.5mm)),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Önden sütun maksimumları soldan sağa *2–2–3* (7 kare).],
      islem_alani: 2pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sağ Görünüm",
      metin: [Eş küplerle oluşturulan yapıya *sağ* (ok) tarafından bakılıyor.],
      gorsel: image("/m741/m741_s2.svg", width: svg_w),
      kok: [Oluşan görünüm kaç birim kareden oluşur?],
      secenekler: (("A", [4]), ("B", [8]), ("C", [12]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Sağ profil (önden arkaya): 1–4–2 → 1+4+2 = *7* kare.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Üst Görünüm",
      metin: [Yapının ön tarafı okla belirtilmiştir.],
      gorsel: image("/m741/m741_s3.svg", width: svg_w),
      kok: [Yukarıdan bakıldığında hangi görünüm elde edilir?],
      secenekler: (
        ("A", image("/m741/m741_s3_a.svg", width: 12mm)),
        ("B", image("/m741/m741_s3_b.svg", width: 12mm)),
        ("C", image("/m741/m741_s3_c.svg", width: 12mm)),
        ("D", image("/m741/m741_s3_d.svg", width: 12mm)),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Üstten dolu kareler (arkadan öne): 1 + 3 + 3 = 7 kare (*A*).],
      islem_alani: 2pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sol Bakış",
      metin: [Eş küplerden oluşan yapının *sol* tarafından fotoğrafı çekiliyor (ön okla gösterilmiştir).],
      gorsel: image("/m741/m741_s4.svg", width: svg_w),
      kok: [Fotoğraftaki yükseklikler soldan sağa (arkadan öne) nasıldır?],
      secenekler: (
        ("A", [2–3–1]), ("B", [2–3–2]), ("C", [1–3–2]), ("D", [0–1–2]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Satır maksimumları (arkadan öne): *1–3–2*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Görünüm Koruma",
      metin: [Yıldızlı (★) hücredeki kulenin üzerine 1 küp ekleniyor.],
      gorsel: image("/m741/m741_s5.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Ön ve sağ görünümlerden hangileri değişir?],
      secenekler: (
        ("A", [Yalnız ön]), ("B", [Yalnız sağ]), ("C", [Hiçbiri]), ("D", [İkisi de]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [1→2 olur. Sütun maks. 2, satır maks. 3 olduğundan *hiçbiri* değişmez.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Alan Farkı",
      metin: [Yapının ön ve sağ görünümleri kareli kâğıda çiziliyor.],
      gorsel: image("/m741/m741_s6.svg", width: svg_w),
      kok: [Ön görünümde sağdakinden kaç *fazla* kare vardır?],
      secenekler: (("A", [2]), ("B", [1]), ("C", [7]), ("D", [18])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ön: 3+1+4+2 = 10 kare. Sağ: 3+4+1 = 8 kare. Fark = *2*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Kule",
      metin: [Kat planındaki bir yükseklik (?) silinmiştir. Sağ görünüm yanda verilmiştir.],
      gorsel: image("/m741/m741_s7.svg", width: if is_ogretmen { 48mm } else { 56mm }),
      kok: [Sağ görünümün oluşması için *?* kaç olmalıdır?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [4]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Orta satırın sağ görünüm yüksekliği 3'tür: maks(1, ?, 2) = 3 → *? = 3*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kule Kaldırma",
      metin: [Kat planında taralı (4 küplük) kulenin *tamamı* kaldırılıyor.],
      gorsel: image("/m741/m741_s8.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Ön ve sağ görünümlerdeki toplam kare sayısı kaç azalır?],
      secenekler: (("A", [1]), ("B", [3]), ("C", [2]), ("D", [4])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ön: 2441→2431 (−1). Sağ: 443→423 (−2). Toplam *3* azalır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "İki Görünüm",
      metin: [Mevcut (0 olmayan) kulelerden birinin üzerine 1 küp konacaktır.],
      gorsel: image("/m741/m741_s9.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Kaç farklı kule seçilirse *hem ön hem sağ* görünüm değişir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Hem satır hem sütun maksimumu olan kuleler: *3* (orta) ve *2* (sağ-ön) → *2* kule.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yer Değişimi",
      metin: [*K* kulesi, işaretli başka bir kuleyle bütünüyle yer değiştirecektir.],
      gorsel: image("/m741/m741_s10.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Hangi seçimde ön, sağ ve üst görünümlerin *üçü de* korunur?],
      secenekler: (("A", [M]), ("B", [N]), ("C", [P]), ("D", [L])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [K ve *L* aynı sütundadır; satır maksimumları 4 ve 3 olarak kalır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "En Az Küp",
      metin: [Üst, ön ve sağ görünümleri verilen eş küplü yapı oluşturulacaktır.],
      gorsel: image("/m741/m741_s11.svg", width: if is_ogretmen { 52mm } else { 60mm }),
      kok: [Bu yapı *en az* kaç eş küple oluşturulabilir?],
      secenekler: (("A", [11]), ("B", [13]), ("C", [14]), ("D", [16])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [7 dolu hücre (7) + arka ve ön satırda 3 (4 ek) + sol ve sağ sütunda 2 (2 ek) = *13*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "En Çok Küp",
      metin: [Üç görünüm değişmeden eş küplü yapı yeniden kurulacaktır.],
      gorsel: image("/m741/m741_s12.svg", width: if is_ogretmen { 54mm } else { 62mm }),
      kok: [Yapıda *en çok* kaç eş küp kullanılabilir?],
      secenekler: (("A", [11]), ("B", [17]), ("C", [22]), ("D", [27])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Her dolu hücreye min(satır, sütun) yazılır: 2022 + 2320 + 0324 = 6+7+9 = *22*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "2",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Cisimlerin Görünümleri • MAT.7.4.1",
    keys: keys, qr_path: "/m741/qr_m741.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.1",
        "dir": "m741",
        "grade": 7,
        "order": 2,
        "title": "7. Sınıf Matematik - Cisimlerin Farklı Yönlerden Görünümleri - Yaprak Test 02",
        "outcome": "MAT.7.4.1. Eş küplerle oluşturulan yapılar ile görünümleri arasındaki ilişkiyi çözümleyebilme",
        "studentFile": "7_Sinif_MAT741_Cisimlerin_Gorunumleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT741_Cisimlerin_Gorunumleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Cisimlerin Farklı Yönlerden Görünümleri (MAT.7.4.1) — Tek veri kaynağından üretilen eş küplü yapılar, ön/sağ/sol/üst görünümler, kat planı okuma, kule ekleme-kaldırma-yer değiştirme ve üç görünümden en az/en çok küp sayısı orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "carbon_3d",
    }


# ---------------------------------------------------------------------------
# 2) MAT.7.4.2 — Dikdörtgenler Prizmasının Yüzey Alanı
# ---------------------------------------------------------------------------
def build_m742() -> dict:
    d = ROOT / "m742"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "D", "B", "A", "C", "B", "D", "C", "A"]
    assert_key_balance("MAT.7.4.2", keys)

    def sa(a, b, h):
        return 2 * (a * b + a * h + b * h)

    assert 2 * 8 * 5 == 80
    assert sa(7, 4, 2) == 100
    assert 2 * (10 + 3) * 6 - 2 * (10 + 6) * 3 == 60
    assert 194 + 11 * 4 == sa(11, 5, 4) == 238
    assert sa(12, 7, 3) - 12 * 7 == 198
    assert sa(8, 6, 5) - 2 * 6 == 224
    assert sa(13, 4, 5) - sa(13, 4, 2) == 102
    assert sa(9, 6, 4) - sa(12, 3, 4) == 36
    assert sa(14, 5, 3) == 254
    assert min(22 * 8 - sa(8, 3, 2), 20 * 7 - sa(8, 2, 3)) == 48

    write_svg(d, "m742_s1.svg", labeled_net_svg(6, 3, 4, 1, 3, face_labels={1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6"}, show_dims=False, h=86))
    write_svg(d, "m742_s2.svg", labeled_net_svg(8, 5, 3, 2, 4, face_fills={5: "#A5B4FC", 6: "#A5B4FC"}, h=88))
    write_svg(d, "m742_s3.svg", labeled_net_svg(7, 4, 2, 3, 1, h=84))
    write_svg(
        d, "m742_s4.svg",
        labeled_net_svg(
            9, 4, 5, 1, 2, omit_bot=True, show_dims=False,
            face_labels={1: "1", 2: "2", 3: "3", 4: "4", 5: "Üst"},
            candidate_edges={"A": (3, "top"), "B": (2, "bottom"), "C": (4, "top"), "D": (2, "top")},
            h=90,
        ),
    )
    write_svg(d, "m742_s5.svg", labeled_net_svg(10, 6, 3, 1, 3, title="I", face_fills={1: "#C7D2FE", 2: "#C7D2FE", 3: "#C7D2FE", 4: "#C7D2FE"}, w=110, h=76, show_dims=True))
    write_svg(d, "m742_s5b.svg", labeled_net_svg(10, 3, 6, 2, 4, title="II", face_fills={1: "#99F6E4", 2: "#99F6E4", 3: "#99F6E4", 4: "#99F6E4"}, w=110, h=76, show_dims=True))
    write_svg(d, "m742_s6.svg", labeled_net_svg(11, 5, 4, 2, 3, face_fills={1: "#FFFFFF", 2: "#C7D2FE", 3: "#C7D2FE", 4: "#C7D2FE", 5: "#C7D2FE", 6: "#C7D2FE"}, face_labels={1: "1"}, h=88))
    write_svg(d, "m742_s7.svg", labeled_net_svg(12, 7, 3, 4, 1, hatch_faces={6}, h=86))
    write_svg(d, "m742_s8.svg", labeled_net_svg(8, 6, 5, 2, 2, cutouts={1: (2, 3), 3: (2, 3)}, h=88))
    write_svg(d, "m742_s9.svg", labeled_net_svg(13, 4, 5, 3, 2, h=86))
    write_svg(d, "m742_s10.svg", labeled_net_svg(9, 6, 4, 1, 4, title="K (9,6,4)", w=108, h=78))
    write_svg(d, "m742_s10b.svg", labeled_net_svg(12, 3, 4, 3, 2, title="L (12,3,4)", w=108, h=78))
    write_svg(d, "m742_s11.svg", labeled_net_svg(14, 5, 3, 1, 4, show_dims=False, face_labels={1: "14×3?", 2: "5×3", 5: "14×5"}, h=86))
    write_svg(d, "m742_s12.svg", labeled_net_svg(8, 3, 2, 1, 3, title="I", dashed_bbox=True, show_dims=False, w=110, h=80))
    write_svg(d, "m742_s12b.svg", labeled_net_svg(8, 2, 3, 1, 3, title="II", dashed_bbox=True, show_dims=False, w=110, h=80))

    qr_name = "qr_m742.png"
    build_qr_png(d / qr_name, grade=7, week=9, test_no=1, topic="Prizmanın Yüzey Alanı", keys=keys, kazanimlar=["MAT.7.4.2"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "B", "A", "C", "B", "D", "C", "A")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 48mm } else { 56mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Karşıt Yüzler",
      metin: [Verilen açınım katlanarak kapalı bir kutu oluşturuluyor.],
      gorsel: image("/m742/m742_s1.svg", width: sw),
      kok: [2 numaralı yüzün karşısına hangi yüz gelir?],
      secenekler: (("A", [1]), ("B", [3]), ("C", [4]), ("D", [5])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Yan şeritte bir yüz atlanır: (1,3), *(2,4)* ve (5,6) karşılıklıdır.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Eş Kapaklar",
      metin: [Açınımdaki koyu renkli iki kapak renkli kartondan kesilecektir (ölçüler cm).],
      gorsel: image("/m742/m742_s2.svg", width: sw),
      kok: [Renkli kartonların toplam alanı kaç cm²'dir?],
      secenekler: (("A", [80]), ("B", [40]), ("C", [48]), ("D", [30])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Kapak alanı 8 × 5 = 40 cm². İki kapak = *80 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Yüzey Alanı",
      metin: [Ölçüleri cm cinsinden verilen açınımın tamamı kullanılacaktır.],
      gorsel: image("/m742/m742_s3.svg", width: sw),
      kok: [Oluşan prizmanın yüzey alanı kaç cm²'dir?],
      secenekler: (("A", [50]), ("B", [72]), ("C", [112]), ("D", [100])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2 × (7·4 + 7·2 + 4·2) = 2 × (28+14+8) = *100 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eksik Kapak",
      metin: [Üst kapak takılmış, alt kapak henüz eklenmemiştir.],
      gorsel: image("/m742/m742_s4.svg", width: sw),
      kok: [Eksik alt kapak hangi kenara eklenmelidir?],
      secenekler: (
        ("A", [3'ün üstü]), ("B", [2'nin altı]), ("C", [4'ün üstü]), ("D", [2'nin üstü]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Alt açıklığı yalnız *2'nin altına* eklenen kapak kapatır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Açınım",
      metin: [Aynı prizma iki farklı yüzü taban alınarak açılmıştır (cm).],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s5.svg", width: 100%), image("/m742/m742_s5b.svg", width: 100%)),
      kok: [II'nin renkli yan şerit alanı I'inkinden kaç cm² fazladır?],
      secenekler: (("A", [30]), ("B", [120]), ("C", [252]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [I: 2×16×3 = 96. II: 2×13×6 = 156. Fark = *60 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Yüz",
      metin: [Açınımdaki beyaz (1 no'lu) yüz dışındaki beş renkli yüzün toplam alanı *194 cm²*'dir.],
      gorsel: image("/m742/m742_s6.svg", width: sw),
      kok: [Kutunun tamamının yüzey alanı kaç cm²'dir?],
      secenekler: (("A", [214]), ("B", [238]), ("C", [249]), ("D", [282])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Beyaz yüz 11×4 = 44 cm². Toplam = 194+44 = *238 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Beş Yüz Kaplama",
      metin: [Bir kutunun çarpı işaretli alt yüzü hariç bütün yüzleri kaplanacaktır (cm).],
      gorsel: image("/m742/m742_s7.svg", width: sw),
      kok: [Kaç cm² kaplama gerekir?],
      secenekler: (("A", [198]), ("B", [114]), ("C", [141]), ("D", [282])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Tam alan 2×(84+36+21) = 282. Alt yüz (84) çıkar: *198 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Pencere Kesme",
      metin: [Kartondan 1. ve 3. yüzlerdeki *2×3 cm*'lik iki eş pencere kesilip çıkarılıyor.],
      gorsel: image("/m742/m742_s8.svg", width: sw),
      kok: [Kalan kartonun alanı kaç cm²'dir?],
      secenekler: (("A", [230]), ("B", [236]), ("C", [224]), ("D", [212])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Tam alan 2×(48+40+30) = 236. İki pencere 2×6 = 12. Kalan = *224 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yükseklik Artışı",
      metin: [Tabanı 13×4 cm olan prizmanın yüksekliği 2 cm'den *5 cm*'ye çıkarılıyor (3 cm artış).],
      gorsel: image("/m742/m742_s9.svg", width: sw),
      kok: [Yüzey alanı kaç cm² artar?],
      secenekler: (("A", [51]), ("B", [102]), ("C", [78]), ("D", [170])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Tabanlar değişmez. Çevre × Δh = 2×(13+4)×3 = 34×3 = *102 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "İki Açınım",
      metin: [Yan şerit alanları eşit olan K ve L kutularının açınımları verilmiştir (cm).],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s10.svg", width: 100%), image("/m742/m742_s10b.svg", width: 100%)),
      kok: [K'nin toplam yüzey alanı L'ninkinden kaç cm² fazladır?],
      secenekler: (("A", [0]), ("B", [18]), ("C", [90]), ("D", [36])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Yan alanlar 120'şer. Kapak farkı: 2×(54 − 36) = *36 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Kısmi Ölçü",
      metin: [Açınımda ortak kenarlı *14×5* ve *5×3* yüzlerin ölçüleri okunabilmektedir (cm).],
      gorsel: image("/m742/m742_s11.svg", width: sw),
      kok: [Altı yüzün toplam alanı kaç cm²'dir?],
      secenekler: (("A", [127]), ("B", [170]), ("C", [254]), ("D", [310])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Üçüncü ayrıt 3 cm → yüz 14×3 = 42. Toplam 2×(70+15+42) = *254 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Karton Artığı",
      metin: [Aynı 8×3×2 cm kutunun iki açınımı kesikli dış dikdörtgen kartonlardan kesilecektir.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m742/m742_s12.svg", width: 100%), image("/m742/m742_s12b.svg", width: 100%)),
      kok: [Daha az karton harcanan seçimde kaç cm² *artık* kalır?],
      secenekler: (("A", [48]), ("B", [84]), ("C", [36]), ("D", [140])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Yüzey alanı = 92. I: 22×8−92 = 84. II: 20×7−92 = *48 cm²*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Yüzey Alanı ve Açınım • MAT.7.4.2",
    keys: keys, qr_path: "/m742/qr_m742.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.2",
        "dir": "m742",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Dikdörtgenler Prizmasının Yüzey Alanı - Yaprak Test 01",
        "outcome": "MAT.7.4.2. Dikdörtgenler prizmasının yüzey alanını yorumlayabilme",
        "studentFile": "7_Sinif_MAT742_Prizma_Yuzey_Alani_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT742_Prizma_Yuzey_Alani_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Dikdörtgenler Prizmasının Yüzey Alanı (MAT.7.4.2) — Karşılıklı yüzler, yüzey açınımından alan hesabı, eksik kapak tamamlama, farklı açınımları karşılaştırma, açık kutu ve pencereli açınım, ayrıt değişimi ve karton artığı optimizasyonu orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "carbon_3d",
    }


# ---------------------------------------------------------------------------
# 3) MAT.7.4.3 — Dikdörtgenler Prizmasının Hacmi (Eş Nesneler)
# ---------------------------------------------------------------------------
def build_m743() -> dict:
    d = ROOT / "m743"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "A", "C", "B", "D", "C", "A", "D", "B"]
    assert_key_balance("MAT.7.4.3", keys)

    assert 5 * 3 * 4 == 60
    assert 168 // (6 * 4) == 7
    assert 4 * 4 * 6 == 8 * 3 * 4 == 96
    assert 3 * 2 * 4 * 8 == 192
    assert 7 * 5 * 4 - (2 * 35 + 21) == 49
    assert (9 * 4 * 5) // (6 * 5) == 6
    assert (12 // 3) * (8 // 2) * (3 // 1) == 48 and 48 * 6 == 288
    assert 7 * 5 * 4 - 11 * 4 * 3 == 8
    assert divmod(215, 40) == (5, 15)
    assert 8 * 7 * 5 - 3 * 2 * 2 == 268
    assert (6 * 4 * 8 - 5 * 24) == (5 * 36 - 9 * 4 * 3) == 72
    assert (18 // 2) * (12 // 2) * (8 // 2) == 216

    write_svg(d, "m743_s1.svg", solid_cube_block_svg(5, 3, 4, w=175, h=90, edge_labels=("5", "3", "4")))
    write_svg(d, "m743_s2.svg", solid_cube_block_svg(6, 4, 4, w=175, h=88, top_only_mode=True, edge_labels=("6", "4", "?")))
    write_svg(d, "m743_s3.svg", solid_cube_block_svg(4, 4, 6, w=155, h=96, edge_labels=("4", "4", "6")))
    write_svg(d, "m743_s4.svg", solid_cube_block_svg(3, 2, 4, w=155, h=90, edge_labels=("3", "2", "4"), title="Her küp ayrıtı: 2 cm"))
    write_svg(d, "m743_s5.svg", solid_cube_block_svg(7, 5, 4, w=180, h=94, top_partial=(2, 3), cube_size=11.0))
    write_svg(d, "m743_s6.svg", prism_svg("9", "4", "5", title="İlk Yapı", w=120, h=78, sx_len=52, sy_len=22, sz_len=34))
    write_svg(d, "m743_s6b.svg", prism_svg("6", "5", "?", title="Yeni Taban", w=120, h=78, sx_len=44, sy_len=26, sz_len=38, fill_front="#CCFBF1", fill_right="#5EEAD4", fill_top="#99F6E4", stroke=TEAL))
    write_svg(d, "m743_s7.svg", prism_svg("12 cm", "8 cm", "3 cm", title="Kutu (Blok: 3×2×1 cm)", w=175, h=86))
    write_svg(d, "m743_s8.svg", prism_svg("11", "4", "3", title="K", w=118, h=76, sx_len=54, sy_len=20, sz_len=26))
    write_svg(d, "m743_s8b.svg", prism_svg("7", "5", "4", title="L", w=118, h=76, sx_len=42, sy_len=24, sz_len=34, fill_front="#FEF3C7", fill_right="#FCD34D", fill_top="#FDE68A", stroke=AMBER))
    write_svg(d, "m743_s9.svg", solid_cube_block_svg(8, 5, 1, w=175, h=76, title="1 kat = 8 × 5", cube_size=10.5))
    write_svg(d, "m743_s10.svg", solid_cube_block_svg(8, 7, 5, w=185, h=96, missing_box=(3, 2, 2), cube_size=9.5, title="Boş köşe: 3×2×2"))
    write_svg(d, "m743_s11.svg", prism_svg("6", "4", "8", title="K (6×4×8)", w=118, h=80, sx_len=38, sy_len=20, sz_len=44))
    write_svg(d, "m743_s11b.svg", prism_svg("9", "4", "3", title="L (9×4×3)", w=118, h=80, sx_len=50, sy_len=20, sz_len=22, fill_front="#CCFBF1", fill_right="#5EEAD4", fill_top="#99F6E4", stroke=TEAL))
    write_svg(d, "m743_s12.svg", prism_svg("18 cm", "12 cm", "8 cm", title="Kutu P(18, 12, 8)", w=175, h=86))

    qr_name = "qr_m743.png"
    build_qr_png(d / qr_name, grade=7, week=9, test_no=1, topic="Prizmanın Hacmi Eş Nesneler", keys=keys, kazanimlar=["MAT.7.4.3"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "A", "C", "B", "D", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Katman Sayma",
      metin: [Prizma dört eş katmandan oluşturulmuştur.],
      gorsel: image("/m743/m743_s1.svg", width: sw),
      kok: [Prizmada toplam kaç birim küp vardır?],
      secenekler: (("A", [15]), ("B", [20]), ("C", [12]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Her kat 5×3 = 15 küp. 4 kat → 15×4 = *60* birim küp.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Kat Sayısı",
      metin: [168 birim küpün tamamıyla tabanı 6×4 olan prizma oluşturuluyor.],
      gorsel: image("/m743/m743_s2.svg", width: sw),
      kok: [Oluşan prizma kaç katlıdır?],
      secenekler: (("A", [6]), ("B", [7]), ("C", [8]), ("D", [24])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [1 katta 6×4 = 24 küp. 168 ÷ 24 = *7* kat.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Eş Hacim",
      metin: [Verilen 4×4×6 prizmanın bütün küpleri sökülüyor.],
      gorsel: image("/m743/m743_s3.svg", width: sw),
      kok: [Küp artırmadan veya eksiltmeden hangi prizma yapılabilir?],
      secenekler: (
        ("A", [7×5×3]), ("B", [7×4×3]), ("C", [8×3×4]), ("D", [6×5×3]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [4×4×6 = 96. *8×3×4 = 96*. (Diğerleri: 105, 84, 90.)],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Küp Birimi",
      metin: [Prizma 24 eş küple oluşturulmuştur; her küçük küpün ayrıtı *2 cm*'dir.],
      gorsel: image("/m743/m743_s4.svg", width: sw),
      kok: [Prizmanın hacmi kaç cm³'tür?],
      secenekler: (("A", [192]), ("B", [24]), ("C", [48]), ("D", [96])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 küp = 2×2×2 = 8 cm³. 24 × 8 = *192 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Katman",
      metin: [7×5×4 şeffaf kutunun ilk 2 katı tam, 3. katında 7'şerli 3 sıra doludur.],
      gorsel: image("/m743/m743_s5.svg", width: sw),
      kok: [Kutuyu tamamen doldurmak için kaç küp daha gerekir?],
      secenekler: (("A", [49]), ("B", [70]), ("C", [21]), ("D", [91])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Kapasite 140. Mevcut 70+21 = 91. Eksik 140−91 = *49*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Yeniden Dizme",
      metin: [İlk prizmadaki tüm küpler sökülerek 6×5 yeni tabana diziliyor.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m743/m743_s6.svg", width: 100%), image("/m743/m743_s6b.svg", width: 100%)),
      kok: [Yeni prizmanın yüksekliği kaç birim olur?],
      secenekler: (("A", [5]), ("B", [9]), ("C", [6]), ("D", [30])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [9×4×5 = 180 küp. Yeni kat 30 küp → 180÷30 = *6* birim.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eş Blok",
      metin: [12×8×3 cm kutu, ayrıtları 3×2×1 cm olan eş bloklarla aynı yönde boşluksuz dolduruluyor.],
      gorsel: image("/m743/m743_s7.svg", width: sw),
      kok: [Blok sayısı ve kutunun hacmi (cm³) sırasıyla kaçtır?],
      secenekler: (
        ("A", [48 ve 48]), ("B", [48 ve 288]), ("C", [96 ve 288]), ("D", [288 ve 288]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [(12÷3)×(8÷2)×(3÷1) = 4×4×3 = *48* blok. Hacim 48×6 = *288 cm³*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Hacim Farkı",
      metin: [İki yapı eş büyüklükteki birim küplerden oluşturulmuştur.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m743/m743_s8.svg", width: 100%), image("/m743/m743_s8b.svg", width: 100%)),
      kok: [Hangi yapıda kaç *fazla* küp vardır?],
      secenekler: (
        ("A", [K'de 8]), ("B", [K'de 9]), ("C", [L'de 35]), ("D", [L'de 8]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [K = 11×4×3 = 132, L = 7×5×4 = 140. *L'de 8* fazla küp.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Tam Kat Artan",
      metin: [*215* birim küp, 8×5 tabanı tamamen örten katlar hâlinde dizilecektir.],
      gorsel: image("/m743/m743_s9.svg", width: sw),
      kok: [En fazla kaç tam kat oluşur ve kaç küp artar?],
      secenekler: (
        ("A", [5 kat, 0]), ("B", [6 kat, 0]), ("C", [5 kat, 15]), ("D", [5 kat, 25]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [1 kat = 40. 215 = 5×40 + 15 → *5 kat, 15 artar*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Boş Köşe",
      metin: [8×7×5 kutunun yalnız üst köşesindeki 3×2×2 birimlik bölüm boştur.],
      gorsel: image("/m743/m743_s10.svg", width: sw),
      kok: [Kutuda kaç birim küp bulunmaktadır?],
      secenekler: (("A", [268]), ("B", [274]), ("C", [280]), ("D", [12])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [8×7×5 = 280. Boşluk 3×2×2 = 12. Dolu = *268*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Kat Eşitleme",
      metin: [K'den L'ye küp aktarılarak tabanları sabit iki yapı *eşit yükseklikte* tam katlı prizmalara dönüştürülecektir.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m743/m743_s11.svg", width: 100%), image("/m743/m743_s11b.svg", width: 100%)),
      kok: [K'den L'ye kaç küp aktarılmalıdır?],
      secenekler: (("A", [3]), ("B", [42]), ("C", [108]), ("D", [72])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Toplam 192+108 = 300. 1'er kat = 24+36 = 60. Ortak boy 300÷60 = 5 kat. \ Aktarılan: 3×24 = *72* küp.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Uygun Küp Boyu",
      metin: [18×12×8 cm kutu, ayrıtı *1, 2, 3 veya 4 cm* olan tek boy eş küplerle boşluksuz doldurulacaktır.],
      gorsel: image("/m743/m743_s12.svg", width: sw),
      kok: [*En az* kaç küp gerekir?],
      secenekler: (("A", [27]), ("B", [216]), ("C", [64]), ("D", [1728])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [4 ve 3 tüm ayrıtları bölmez; *2 cm* böler: 9×6×4 = *216* küp.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Eş Nesnelerle Hacim • MAT.7.4.3",
    keys: keys, qr_path: "/m743/qr_m743.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.3",
        "dir": "m743",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Dikdörtgenler Prizmasının Hacmi (Eş Nesneler) - Yaprak Test 01",
        "outcome": "MAT.7.4.3. Dikdörtgenler prizmasının hacmini eş nesneler aracılığıyla yorumlayabilme",
        "studentFile": "7_Sinif_MAT743_Prizma_Hacmi_Es_Nesneler_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT743_Prizma_Hacmi_Es_Nesneler_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Dikdörtgenler Prizmasının Hacmi — Eş Nesneler (MAT.7.4.3) — Katmanlardan hacim bulma, kat sayısı, eş hacimli düzenler, standart olmayan küp ve blok birimleri, eksik katman ve boş köşe hesabı, kat eşitleme aktarımı ve tam sığan en büyük eş küp seçimi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "carbon_3d",
    }


def build_all() -> list[dict]:
    items = [build_m741(), build_m742(), build_m743()]
    print(f"Paket 2 hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
