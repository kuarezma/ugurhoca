#!/usr/bin/env python3
"""Paket 3 Üretici: MAT.7.4.4, MAT.7.4.5, MAT.7.4.6.
- Kesin Fraction ve birim dönüşümü sağlamaları
- Vektörel SVG'ler (prizmalar, katmanlar, sayaçlar, dereceli kaplar, açınım, akvaryum)
- e-Okul Optik QR + Typst dosyaları
"""
from __future__ import annotations

from collections import Counter
from fractions import Fraction
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import (
    AMBER,
    INDIGO,
    INDIGO_LIGHT,
    ROSE,
    SLATE_DARK,
    SLATE_MID,
    TEAL,
    prism_svg,
    svg_text,
    svg_wrap,
)
from svg_tema4_ek import (
    digital_meters_svg,
    flow_steps_svg,
    graduated_cylinders_svg,
    solid_cube_block_svg,
)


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


def unit_models_svg(*, w: float = 205.0, h: float = 54.0) -> str:
    parts = []
    # A: kare 1 cm²
    parts.append('<rect x="14" y="16" width="22" height="22" fill="#EEF2FF" stroke="#3730A3" stroke-width="1.1"/>')
    parts.append(svg_text(25, 45.5, "A: 1 cm²", size=6.2, fill=SLATE_DARK))
    # B: küçük küp 1 cm
    parts.append('<polygon points="62,21 76,21 76,35 62,35" fill="#818CF8" stroke="#1E1B4B" stroke-width="0.9"/>')
    parts.append('<polygon points="62,21 69,14 83,14 76,21" fill="#C7D2FE" stroke="#1E1B4B" stroke-width="0.9"/>')
    parts.append('<polygon points="76,21 83,14 83,28 76,35" fill="#4F46E5" stroke="#1E1B4B" stroke-width="0.9"/>')
    parts.append(svg_text(72, 45.5, "B: 1 cm küp", size=6.2, fill=INDIGO, weight=800))
    # C: çubuk 1 cm
    parts.append('<line x1="106" y1="27" x2="132" y2="27" stroke="#0F766E" stroke-width="3.0" stroke-linecap="round"/>')
    parts.append(svg_text(119, 45.5, "C: 1 cm", size=6.2, fill=SLATE_DARK))
    # D: büyük küp 1 dm
    parts.append('<polygon points="154,18 175,18 175,39 154,39" fill="#FCD34D" stroke="#92400E" stroke-width="0.9"/>')
    parts.append('<polygon points="154,18 164,9 185,9 175,18" fill="#FEF3C7" stroke="#92400E" stroke-width="0.9"/>')
    parts.append('<polygon points="175,18 185,9 185,30 175,39" fill="#D97706" stroke="#92400E" stroke-width="0.9"/>')
    parts.append(svg_text(169, 45.5, "D: 1 dm küp", size=6.2, fill=SLATE_DARK))
    return svg_wrap(w, h, "\n".join(parts))


def layer_lines_svg(lines: int = 10, *, w: float = 135.0, h: float = 82.0) -> str:
    parts = []
    x0, y0, bw, bh = 38, 12, 58, 54
    parts.append(f'<rect x="{x0}" y="{y0}" width="{bw}" height="{bh}" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.2"/>')
    for i in range(lines):
        y = y0 + i * (bh / (lines - 1))
        parts.append(f'<line x1="{x0}" y1="{y:.1f}" x2="{x0+bw}" y2="{y:.1f}" stroke="{INDIGO}" stroke-width="0.85"/>')
    parts.append(svg_text(w / 2, y0 + bh + 9.0, "10 yatay çizgi → ? katman", size=6.6, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def cut_prism_svg(*, w: float = 205.0, h: float = 54.0) -> str:
    parts = []
    for i in range(4):
        x = 14 + i * 46
        parts.append(f'<rect x="{x}" y="15" width="38" height="24" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.1"/>')
        parts.append(f'<polygon points="{x},{15} {x+7},{9} {x+45},{9} {x+38},{15}" fill="#C7D2FE" stroke="{INDIGO}" stroke-width="0.9"/>')
        parts.append(f'<polygon points="{x+38},{15} {x+45},{9} {x+45},{33} {x+38},{39}" fill="#818CF8" stroke="{INDIGO}" stroke-width="0.9"/>')
        if i < 3:
            parts.append(f'<line x1="{x+46}" y1="6" x2="{x+46}" y2="43" stroke="{ROSE}" stroke-width="1.2" stroke-dasharray="2.5,2"/>')
    parts.append(svg_text(w / 2, 46.5, "Örnek: 3 kesim → 4 parça (6 yeni kesit yüzü)", size=6.3, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def joined_blocks_svg(*, w: float = 190.0, h: float = 68.0) -> str:
    parts = []
    parts.append('<rect x="20" y="18" width="66" height="34" fill="#DBEAFE" stroke="#3730A3" stroke-width="1.1"/>')
    parts.append(svg_text(53, 35, "920 cm²", size=7.8, fill=INDIGO, weight=800))
    parts.append('<rect x="86" y="18" width="12" height="34" fill="#FCA5A5" stroke="#BE123C" stroke-width="1.0" stroke-dasharray="2,2"/>')
    parts.append('<rect x="98" y="18" width="72" height="34" fill="#CCFBF1" stroke="#0F766E" stroke-width="1.1"/>')
    parts.append(svg_text(134, 35, "1200 cm²", size=7.8, fill=TEAL, weight=800))
    parts.append(svg_text(92, 10, "Temas yüzü: 180 cm²", size=6.6, fill=ROSE, weight=800))
    parts.append(svg_text(92, 59, "Yapıştırıldığında 2 yüz içte kalır", size=6.4, fill=SLATE_MID, weight=700))
    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 1) MAT.7.4.4 — Dikdörtgenler Prizmasının Hacim Bağıntısı
# ---------------------------------------------------------------------------
def build_m744() -> dict:
    d = ROOT / "m744"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "B", "A", "D", "C", "C", "A", "D", "B"]
    assert_key_balance("MAT.7.4.4", keys)

    assert 4 * 3 * 5 == 60
    assert 42 * 23 == 966
    assert 6 * 9 == 54
    assert 26 * 2 + 17 == 69
    assert (384 + 96) // 32 == 15
    assert (16 * 15) // 24 == 10
    assert (10 - 1) * 35 == 315
    assert 153 * 2 // 3 == 102
    assert 133 // 7 == 19
    assert (48 // 12) * (72 // 12) * 12 == 288
    assert 65 + 104 - 13 == 156

    write_svg(d, "m744_s1.svg", unit_models_svg())
    write_svg(d, "m744_s2.svg", solid_cube_block_svg(4, 3, 5, w=165, h=94, edge_labels=("4", "3", "5")))
    write_svg(d, "m744_s3.svg", prism_svg("Taban: 42 cm²", "", "23 cm", w=168, h=86, fill_front="#EEF2FF", fill_right="#C7D2FE", fill_top="#E0E7FF"))
    write_svg(d, "m744_s4.svg", prism_svg("6 cm", "9 cm", "34 cm", title="Dik Konum", w=155, h=90, sx_len=36, sy_len=24, sz_len=48))
    write_svg(d, "m744_s6.svg", prism_svg("Taban: 32 cm²", "", "h = ?", title="384 cm³ + 96 cm³", w=168, h=86, water_ratio=0.8, water_color="#818CF8"))
    write_svg(d, "m744_s7.svg", prism_svg("T₁ = 16 cm²", "", "15 cm", title="1. Prizma", w=115, h=78, sx_len=36, sy_len=20, sz_len=40))
    write_svg(d, "m744_s7b.svg", prism_svg("T₂ = 24 cm²", "", "?", title="2. Prizma", w=115, h=78, sx_len=48, sy_len=22, sz_len=28, fill_front="#CCFBF1", fill_right="#5EEAD4", fill_top="#99F6E4", stroke=TEAL))
    write_svg(d, "m744_s8.svg", layer_lines_svg(10))
    write_svg(d, "m744_s9.svg", flow_steps_svg([("Uzunluk", "× 2", INDIGO), ("Genişlik", "sabit", AMBER), ("Yükseklik", "÷ 3", TEAL)], w=198, h=48))
    write_svg(d, "m744_s11.svg", prism_svg("Ön: 48 cm²", "Sağ: 72 cm²", "12 cm", w=186, h=90))
    write_svg(d, "m744_s12.svg", solid_cube_block_svg(13, 5, 8, w=185, h=90, highlight_base=True, highlight_back_wall=True, cube_size=7.0, title="Ortak sıra (sarı): 13 küp"))

    qr_name = "qr_m744.png"
    build_qr_png(d / qr_name, grade=7, week=10, test_no=1, topic="Prizmanın Hacim Bağıntısı", keys=keys, kazanimlar=["MAT.7.4.4"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "B", "A", "D", "C", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Birim Küp Seçimi",
      metin: [Bir kutunun hacmi *santimetreküp* cinsinden ölçülecektir.],
      gorsel: image("/m744/m744_s1.svg", width: if is_ogretmen { 52mm } else { 59mm }),
      kok: [Hangi model ölçü birimi olarak kullanılmalıdır?],
      secenekler: (
        ("A", [1 cm² kare]), ("B", [1 cm'lik küp]), ("C", [1 cm çubuk]), ("D", [1 dm'lik küp]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [1 × 1 × 1 = 1 cm³ → *ayrıtı 1 cm olan küp* (B).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Birim Küp Sayma",
      metin: [4×3 tabanlı ve 5 katlı modelin içi tamamen birim küplerle doldurulmuştur.],
      gorsel: image("/m744/m744_s2.svg", width: sw),
      kok: [Modelde toplam kaç birim küp vardır?],
      secenekler: (("A", [12]), ("B", [20]), ("C", [15]), ("D", [60])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4 × 3 = 12 küp/kat. 12 × 5 = *60* birim küp.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Taban × Yükseklik",
      metin: [Bir prizmanın taban alanı *42 cm²*, yüksekliği *23 cm*'dir.],
      gorsel: image("/m744/m744_s3.svg", width: sw),
      kok: [Prizmanın hacmi kaç santimetreküptür?],
      secenekler: (("A", [966]), ("B", [65]), ("C", [42]), ("D", [1932])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [V = Taban Alanı × Yükseklik = 42 × 23 = *966 cm³*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Taban Değişimi",
      metin: [34, 6 ve 9 cm ayrıtlı bir prizma, *34 cm*'lik ayrıtı düşey olacak biçimde çevriliyor.],
      gorsel: image("/m744/m744_s4.svg", width: if is_ogretmen { 40mm } else { 46mm }),
      kok: [Yeni taban alanı kaç santimetrekaredir?],
      secenekler: (("A", [204]), ("B", [306]), ("C", [54]), ("D", [1836])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Düşey ayrıt 34 ise yeni taban 6 × 9 = *54 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Katman",
      metin: [Tam katmanların her birinde 26 küp vardır. 2 katman tamamlanmış, 3. katmana *17 küp* yerleştirilmiştir.],
      kok: [Şu ana kadar toplam kaç küp kullanılmıştır?],
      secenekler: (("A", [43]), ("B", [69]), ("C", [52]), ("D", [78])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [2 × 26 + 17 = 52 + 17 = *69* küp.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Hacim Artışı",
      metin: [Taban alanı 32 cm², hacmi 384 cm³ olan prizmaya aynı tabanlı *96 cm³*'lük bölüm ekleniyor.],
      gorsel: image("/m744/m744_s6.svg", width: sw),
      kok: [Yeni toplam yükseklik kaç santimetredir?],
      secenekler: (("A", [15]), ("B", [3]), ("C", [12]), ("D", [9])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(384 + 96) ÷ 32 = 480 ÷ 32 = *15 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eş Hacimli Taban",
      metin: [Taban alanı 16 cm², yüksekliği 15 cm olan prizmanın bütün küpleri, taban alanı 24 cm² olan prizmaya boşluksuz aktarılıyor.],
      gorsel: grid(columns: (1fr, 1fr), gutter: 2pt, image("/m744/m744_s7.svg", width: 100%), image("/m744/m744_s7b.svg", width: 100%)),
      kok: [İkinci prizmanın yüksekliği kaç santimetredir?],
      secenekler: (("A", [8]), ("B", [15]), ("C", [23]), ("D", [10])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [V = 16 × 15 = 240. h₂ = 240 ÷ 24 = *10 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Çizgi ve Aralık",
      metin: [Modelde ardışık iki yatay çizgi arasında 1 katman vardır. Her katmanda *35 birim küp* bulunmaktadır.],
      gorsel: image("/m744/m744_s8.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Model toplam kaç birim küpten oluşur?],
      secenekler: (("A", [350]), ("B", [280]), ("C", [315]), ("D", [44])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [10 çizgi → 10 − 1 = 9 katman. 9 × 35 = *315* küp.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ayrıt Değişimi",
      metin: [Hacmi *153 cm³* olan prizmanın uzunluğu 2 katına, yüksekliği üçte birine getiriliyor. Genişliği sabit kalıyor.],
      gorsel: image("/m744/m744_s9.svg", width: if is_ogretmen { 50mm } else { 57mm }),
      kok: [Yeni hacim kaç santimetreküptür?],
      secenekler: (("A", [51]), ("B", [306]), ("C", [102]), ("D", [918])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [153 ÷ 3 × 2 = 51 × 2 = *102 cm³*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Hacim Farkı",
      metin: [Tabanları eş iki prizmanın yükseklik farkı *7 cm*, hacim farkı *133 cm³*'tür.],
      kok: [Prizmalardan birinin taban alanı kaç santimetrekaredir?],
      secenekler: (("A", [19]), ("B", [126]), ("C", [140]), ("D", [931])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Taban Alanı = Hacim Farkı ÷ Yükseklik Farkı = 133 ÷ 7 = *19 cm²*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "İki Yüzden Hacim",
      metin: [Bir prizmanın ön yüz alanı *48 cm²*, sağ yüz alanı *72 cm²* ve yüksekliği *12 cm*'dir.],
      gorsel: image("/m744/m744_s11.svg", width: sw),
      kok: [Prizmanın hacmi kaç santimetreküptür?],
      secenekler: (("A", [120]), ("B", [3456]), ("C", [24]), ("D", [288])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [En = 48÷12 = 4, Boy = 72÷12 = 6. V = 4 × 6 × 12 = *288 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Sıra",
      metin: [Şeffaf prizmanın yalnız taban katmanında (65 küp) ve arka duvar katmanında (104 küp) küp vardır. Ortak sırada *13 küp* bulunur.],
      gorsel: image("/m744/m744_s12.svg", width: sw),
      kok: [Bu iki katmanı kurmak için toplam kaç *farklı* küp kullanılmıştır?],
      secenekler: (("A", [169]), ("B", [156]), ("C", [143]), ("D", [104])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ortak sıra iki kez sayılmaz: 65 + 104 − 13 = *156* küp.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Hacim Bağıntısı • MAT.7.4.4",
    keys: keys, qr_path: "/m744/qr_m744.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.4",
        "dir": "m744",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Dikdörtgenler Prizmasının Hacim Bağıntısı - Yaprak Test 01",
        "outcome": "MAT.7.4.4. Dikdörtgenler prizmasının hacim bağıntısını değerlendirebilme",
        "studentFile": "7_Sinif_MAT744_Prizma_Hacim_Bagintisi_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT744_Prizma_Hacim_Bagintisi_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Dikdörtgenler Prizmasının Hacim Bağıntısı (MAT.7.4.4) — Birim küp ölçütü, gizli küpleri sayma, taban alanı × yükseklik, taban değişimi, eksik katman, hacim artışı, eş hacimli tabanlar, çizgi-aralık ayrımı, ayrıt değişiminin etkisi, iki yüzden hacim ve ortak sıra analizi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "carbon_3d",
    }


# ---------------------------------------------------------------------------
# 2) MAT.7.4.5 — Hacim Ölçme Birimleri
# ---------------------------------------------------------------------------
def build_m745() -> dict:
    d = ROOT / "m745"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "D", "C", "B", "A", "D", "B", "A", "C"]
    assert_key_balance("MAT.7.4.5", keys)

    assert round((2.438 - 2.412) * 1000) == 26
    assert 83000 // 1000 == 83
    assert 37 * 100 == 3700
    assert 670 - 580 == 90
    assert 3600 // 75 == 48
    assert (472 - 425) * 1000 == 47000
    diffs = {"A": abs(1240 - 1250), "B": abs(1200 - 1250), "C": abs(1270 - 1250), "D": abs(1310 - 1250)}
    assert min(diffs, key=diffs.get) == "A"
    assert 4600 - 2800 + 390 == 2190
    assert (85000 - 8750) // 2500 == 30
    assert 1000 // 10 == 100

    write_svg(d, "m745_s2.svg", digital_meters_svg("2,412 m³", "2,438 m³"))
    write_svg(d, "m745_s7.svg", graduated_cylinders_svg(425, 472, 600))
    write_svg(d, "m745_s10.svg", flow_steps_svg([("Başlangıç", "4,6 L", INDIGO), ("Alınan", "− 28 dL", ROSE), ("Eklenen", "+ 39 cL", TEAL)]))
    write_svg(d, "m745_s12.svg", flow_steps_svg([("1. Zincir", "dL → cL", INDIGO), ("2. Zincir", "cm³ → mm³", TEAL)], w=185, h=48))

    qr_name = "qr_m745.png"
    build_qr_png(d / qr_name, grade=7, week=10, test_no=1, topic="Hacim Ölçme Birimleri", keys=keys, kazanimlar=["MAT.7.4.5"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "C", "B", "A", "D", "B", "A", "C")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let sw = if is_ogretmen { 50mm } else { 58mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Uygun Birim",
      metin: [Ayrıtı 1 m olan büyük küpün hacmi ile ayrıtı 1 dm olan küçük kabın sıvı kapasitesi, *sayısal değerleri 1* olacak şekilde yazılacaktır.],
      kok: [Sırasıyla hangi birimler seçilmelidir?],
      secenekler: (
        ("A", [m² ve L]), ("B", [m³ ve dL]), ("C", [m³ ve L]), ("D", [dm³ ve mL]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Büyük küp 1 m³, küçük kap 1 dm³ = *1 L* kapasitelidir.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sayaç Okuma",
      metin: [Bir su sayacının kullanım öncesi ve sonrası değerleri ekranda verilmiştir.],
      gorsel: image("/m745/m745_s2.svg", width: sw),
      kok: [Toplam kaç litre su kullanılmıştır?],
      secenekler: (("A", [26]), ("B", [0,026]), ("C", [2,6]), ("D", [260])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [2,438 − 2,412 = 0,026 m³. 1 m³ = 1000 L → *26 L*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kübik Dönüşüm",
      metin: [Bir metal parçanın hacmi *83 000 mm³* olarak ölçülmüştür.],
      kok: [Bu hacim kaç santimetreküptür?],
      secenekler: (("A", [0,083]), ("B", [830]), ("C", [8300]), ("D", [83])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [1 cm³ = 1000 mm³ → 83 000 ÷ 1000 = *83 cm³*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Sıvı–Hacim",
      metin: [Bir ölçü kabında *37 dL* sıvı bulunmaktadır.],
      kok: [Sıvının kapladığı hacim kaç santimetreküptür?],
      secenekler: (("A", [37]), ("B", [3700]), ("C", [370]), ("D", [37 000])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [37 dL = 3700 mL = *3700 cm³*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Birimler",
      metin: [İki boya haznesinde *0,67 dm³* ve *58 cL* boya bulunmaktadır.],
      kok: [Haznelerdeki boya miktarlarının farkı kaç mililitredir?],
      secenekler: (("A", [9]), ("B", [612]), ("C", [1250]), ("D", [90])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [0,67 dm³ = 670 mL, 58 cL = 580 mL. Fark = *90 mL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Porsiyonlama",
      metin: [*0,036 m³* meyve suyu deposunun tamamı *75 cL*'lik şişelere doldurulacaktır.],
      kok: [Toplam kaç şişe tamamen dolar?],
      secenekler: (("A", [27]), ("B", [36]), ("C", [48]), ("D", [480])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [0,036 m³ = 36 L = 3600 cL. 3600 ÷ 75 = *48* şişe.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Su Taşırma",
      metin: [Bir taş tamamen suya batırıldığında su seviyesi 425 mL'den 472 mL'ye yükseliyor (su taşmıyor).],
      gorsel: image("/m745/m745_s7.svg", width: if is_ogretmen { 44mm } else { 52mm }),
      kok: [Taşın hacmi kaç *milimetreküptür*?],
      secenekler: (("A", [47]), ("B", [47 000]), ("C", [470]), ("D", [897 000])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [472 − 425 = 47 mL = 47 cm³ = *47 000 mm³*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "En Yakın Ölçüm",
      metin: [Bir karışım için hedef olarak *1,25 L* su gerekmektedir.],
      kok: [Aşağıdaki ölçümlerden hangisi hedefe *en yakındır*?],
      secenekler: (
        ("A", [124 cL]), ("B", [12 dL]), ("C", [1270 mL]), ("D", [1,31 dm³]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Hedef 1250 mL. A=1240 (fark *10 mL*), B=1200 (50), C=1270 (20), D=1310 (60).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Hatalı Kayıt",
      metin: [Aynı deponun kapasitesi dört farklı birimle kaydedilmiştir; kayıtlardan *biri* hatalıdır.],
      kok: [Hangi kayıt diğerlerinden farklı bir hacim gösterir?],
      secenekler: (
        ("A", [0,052 m³]), ("B", [520 dL]), ("C", [52 000 cm³]), ("D", [520 cL]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [A, B ve C = 52 L. *D = 520 cL = 5,2 L*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ardışık İşlem",
      metin: [4,6 L sıvı bulunan kaptan 28 dL alınıp ardından kaba 39 cL sıvı ekleniyor.],
      gorsel: image("/m745/m745_s10.svg", width: sw),
      kok: [Son durumda kapta kaç mililitre sıvı vardır?],
      secenekler: (("A", [1410]), ("B", [2190]), ("C", [4710]), ("D", [5700])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [4600 − 2800 + 390 = *2190 mL*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Yedek ve Kapasite",
      metin: [*0,085 m³* suyun en az *8750 cm³*'ü yedek tutulacaktır. Kalan su *25 dL*'lik kaplara doldurulacaktır.],
      kok: [En fazla kaç kap *tamamen* doldurulabilir?],
      secenekler: (("A", [30]), ("B", [31]), ("C", [34]), ("D", [37])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(85 000 − 8750) ÷ 2500 = 76 250 ÷ 2500 = 30,5 → *30* tam kap.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Dönüşüm Katsayısı",
      metin: [Bir ölçüm dL'den cL'ye, başka bir ölçüm cm³'ten mm³'e çevriliyor.],
      gorsel: image("/m745/m745_s12.svg", width: sw),
      kok: [İkinci dönüşümün çarpanı, birinci dönüşümün çarpanının kaç katıdır?],
      secenekler: (("A", [10]), ("B", [1000]), ("C", [100]), ("D", [0,01])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [dL → cL çarpanı *10*, cm³ → mm³ çarpanı *1000*. 1000 ÷ 10 = *100*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "1",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Hacim Ölçme Birimleri • MAT.7.4.5",
    keys: keys, qr_path: "/m745/qr_m745.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.5",
        "dir": "m745",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Hacim Ölçme Birimleri - Yaprak Test 01",
        "outcome": "MAT.7.4.5. Hacim ölçme birimleri arasındaki ilişkileri değerlendirebilme",
        "studentFile": "7_Sinif_MAT745_Hacim_Olcme_Birimleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT745_Hacim_Olcme_Birimleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Hacim Ölçme Birimleri (MAT.7.4.5) — m³ ve litre ölçütleri, sayaç okuma, mm³–cm³–dm³–m³ ile mL–cL–dL–L dönüşümleri, eşit porsiyonlama, su taşırma yöntemi, en yakın ölçüm ve hatalı kayıt belirleme, yedekli tam kapasite ve dönüşüm çarpanları genellemesi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "standard",
    }


# ---------------------------------------------------------------------------
# 3) MAT.7.4.6 — Günlük Hayatta Yüzey Alanı ve Hacim Problemleri
# ---------------------------------------------------------------------------
def build_m746() -> dict:
    d = ROOT / "m746"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "C", "D", "A", "B", "A", "C", "B", "D"]
    assert_key_balance("MAT.7.4.6", keys)

    assert 2 * 29 * 14 == 812
    assert 3128 // 46 == 68
    assert 31 * 20 + 2 * (31 + 20) * 11 == 1742
    assert 40 * 50 * 20 == 40000
    assert 55 * 40 * (27 - 18) == 19800
    assert (114 + 2) * 33 == 3828
    assert (56 // 8) * (41 // 8) * (30 // 8) == 105
    assert 920 + 1200 - 2 * 180 == 1760
    assert ((94 + 54 - 19) * 2 + 44) // 45 == 6
    assert (250 - 64) * 36 == 6696
    assert (260 - 244) * 26 == 416

    write_svg(d, "m746_s1.svg", prism_svg("29 cm", "22 cm", "14 cm", fill_front="#C7D2FE", w=168, h=86))
    write_svg(d, "m746_s2.svg", prism_svg("T = ?", "", "46 cm", title="V = 3128 cm³", w=160, h=86, sx_len=46, sy_len=24, sz_len=44))
    write_svg(d, "m746_s3.svg", prism_svg("31 cm", "20 cm", "11 cm", title="Üstü Açık Kutu", fill_top="#FFFFFF", w=168, h=86))
    write_svg(d, "m746_s4.svg", prism_svg("38 cm", "51 cm", "21 cm", w=168, h=84))
    write_svg(d, "m746_s5.svg", prism_svg("55 cm", "40 cm", "18→27 cm", title="Akvaryum", water_ratio=0.72, w=170, h=86))
    write_svg(d, "m746_s7.svg", prism_svg("56 cm", "41 cm", "30 cm", title="Sandık (Küp: 8 cm)", w=168, h=86))
    write_svg(d, "m746_s8.svg", joined_blocks_svg())
    write_svg(d, "m746_s10.svg", prism_svg("Dış: 250 cm²", "Oyuk: 64 cm²", "36 cm", title="Oyuklu Ahşap Blok", w=188, h=90))
    write_svg(d, "m746_s12.svg", cut_prism_svg())

    qr_name = "qr_m746.png"
    build_qr_png(d / qr_name, grade=7, week=11, test_no=2, topic="Prizma Yüzey Alanı Hacim Problemleri", keys=keys, kazanimlar=["MAT.7.4.6"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "C", "D", "A", "B", "A", "C", "B", "D")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Karşılıklı Yüzler",
      metin: [29×22×14 cm kapalı kutunun *yalnızca* 29 cm ve 14 cm ayrıtlı karşılıklı iki yüzüne etiket yapıştırılacaktır.],
      gorsel: image("/m746/m746_s1.svg", width: sw),
      kok: [Etiketlerin toplam alanı kaç santimetrekaredir?],
      secenekler: (("A", [406]), ("B", [616]), ("C", [1276]), ("D", [812])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2 × 29 × 14 = 2 × 406 = *812 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Taban Alanı",
      metin: [Hacmi *3128 cm³* olan prizma biçimindeki ahşap bloğun yüksekliği *46 cm*'dir.],
      gorsel: image("/m746/m746_s2.svg", width: sw),
      kok: [Bloğun zeminde kapladığı alan kaç santimetrekaredir?],
      secenekler: (("A", [3082]), ("B", [68]), ("C", [3174]), ("D", [143 888])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Taban Alanı = 3128 ÷ 46 = *68 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Kapaksız Kutu",
      metin: [31×20×11 cm ölçülerinde *üst yüzü açık* bir düzenleyici kutu yapılacaktır (yapıştırma payı yok).],
      gorsel: image("/m746/m746_s3.svg", width: sw),
      kok: [En az kaç santimetrekare karton gerekir?],
      secenekler: (("A", [620]), ("B", [1122]), ("C", [1742]), ("D", [2362])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Taban: 31×20 = 620. Yan: 2×(31+20)×11 = 1122. Toplam = *1742 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Hacim Tahmini",
      metin: [38×51×21 cm ölçülerindeki kolinin her ayrıtı *en yakın onluğa* yuvarlanarak hacmi tahmin edilecektir.],
      gorsel: image("/m746/m746_s4.svg", width: sw),
      kok: [Tahmin edilen hacim kaç santimetreküptür?],
      secenekler: (("A", [40 000]), ("B", [2000]), ("C", [4000]), ("D", [42 000])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [40 × 50 × 20 = *40 000 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Su Seviyesi",
      metin: [İç tabanı 55×40 cm olan akvaryumun su yüksekliği 18 cm'den *27 cm*'ye çıkarılıyor.],
      gorsel: image("/m746/m746_s5.svg", width: sw),
      kok: [Akvaryuma kaç santimetreküp su eklenmiştir?],
      secenekler: (("A", [39 600]), ("B", [59 400]), ("C", [19 800]), ("D", [99 000])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [55 × 40 × (27 − 18) = 2200 × 9 = *19 800 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Bindirme Payı",
      metin: [Taban çevresi *114 cm*, yüksekliği *33 cm* olan kutunun dört yan yüzü tek parça kâğıtla sarılacaktır. Birleşim yerinde *2 cm* bindirme payı bırakılacaktır.],
      kok: [Kullanılacak kâğıdın alanı kaç santimetrekaredir?],
      secenekler: (("A", [3762]), ("B", [3764]), ("C", [3894]), ("D", [3828])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [(114 + 2) × 33 = 116 × 33 = *3828 cm²*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Tam Sığma",
      metin: [İç ölçüleri 56×41×30 cm olan sandığa, ayrıtı *8 cm* olan küp kutular ayrıtları paralel olacak biçimde yerleştirilecektir.],
      gorsel: image("/m746/m746_s7.svg", width: sw),
      kok: [Sandığa en fazla kaç küp kutu sığar?],
      secenekler: (("A", [105]), ("B", [134]), ("C", [140]), ("D", [126])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [56÷8 = 7, 41÷8 = 5 (kalanlı), 30÷8 = 3 (kalanlı). 7×5×3 = *105*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Birleşik Cisim",
      metin: [Yüzey alanları 920 cm² ve 1200 cm² olan iki blok, 180 cm²'lik eş yüzlerinden yapıştırılıyor.],
      gorsel: image("/m746/m746_s8.svg", width: if is_ogretmen { 48mm } else { 56mm }),
      kok: [Yeni cismin dış yüzey alanı kaç santimetrekaredir?],
      secenekler: (("A", [2120]), ("B", [1760]), ("C", [1940]), ("D", [1400])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [920 + 1200 − 2×180 = 2120 − 360 = *1760 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Boya Planı",
      metin: [Duvarları toplam 94 m², tavanı 54 m² olan odada 19 m² açıklık boyanmayacaktır. *İki kat* boya yapılacaktır. 1 kutu boya *45 m²* boyar.],
      kok: [En az kaç kutu boya alınmalıdır?],
      secenekler: (("A", [6]), ("B", [5]), ("C", [3]), ("D", [7])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(94 + 54 − 19) × 2 = 258 m². 258 ÷ 45 ≈ 5,73 → *6* kutu.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Oyuklu Blok",
      metin: [Dış taban alanı 250 cm², yüksekliği 36 cm olan bloktan, tabandan üste uzanan 64 cm² kesitli parça çıkarılıyor.],
      gorsel: image("/m746/m746_s10.svg", width: sw),
      kok: [Kalan ahşabın hacmi kaç santimetreküptür?],
      secenekler: (("A", [9000]), ("B", [2304]), ("C", [6696]), ("D", [8936])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(250 − 64) × 36 = 186 × 36 = *6696 cm³*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Malzeme Tasarrufu",
      metin: [
        Katlama paysız üretilecek iki kapalı kutunun bilgileri:
        #v(4pt)
        #table(
          columns: (0.7fr, 1.1fr, 1.1fr, 0.8fr),
          align: center + horizon,
          inset: 2.8pt,
          stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*Kutu*], [*Taban A.*], [*Taban Ç.*], [*h*],
          [K], [3600 cm²], [260 cm], [26 cm],
          [L], [3600 cm²], [244 cm], [26 cm],
        )
      ],
      kok: [L kutusunda K'ye göre kaç cm² *daha az* malzeme kullanılır?],
      secenekler: (("A", [16]), ("B", [416]), ("C", [832]), ("D", [0])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Tabanlar eşit. Fark: (260 − 244) × 26 = 16 × 26 = *416 cm²*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Kesim Genellemesi",
      metin: [Kesit alanı *S* olan prizma, tabanına paralel *k* farklı kesimle parçalara ayrılıyor (kayıp yok).],
      gorsel: image("/m746/m746_s12.svg", width: if is_ogretmen { 50mm } else { 58mm }),
      kok: [Parçaların toplam yüzey alanındaki artışı hangi ifade verir?],
      secenekler: (
        ("A", [k × S]), ("B", [(k + 1) × S]), ("C", [2 × (k + 1) × S]), ("D", [2 × k × S]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Her kesim *2 yeni yüz* oluşturur: artış = *2 × k × S*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "4", test: "2",
    konu: "GEOMETRİK NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Prizma Problemleri • MAT.7.4.6",
    keys: keys, qr_path: "/m746/qr_m746.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.4.6",
        "dir": "m746",
        "grade": 7,
        "order": 2,
        "title": "7. Sınıf Matematik - Dikdörtgenler Prizmasının Yüzey Alanı ve Hacmi - Yaprak Test 02",
        "outcome": "MAT.7.4.6. Günlük hayat durumlarında dikdörtgenler prizmaları ile modellenen cisimlerin yüzey alanı ve hacmine yönelik problem çözebilme",
        "studentFile": "7_Sinif_MAT746_Prizma_Alan_Hacim_Problem_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT746_Prizma_Alan_Hacim_Problem_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Dikdörtgenler Prizması Yüzey Alanı ve Hacim Problemleri (MAT.7.4.6) — Karşılıklı yüz etiketleme, taban alanı bulma, kapaksız kutu, hacim kestirimi, akvaryum su değişimi, bindirme payı, tam sığma, birleştirilen cisimler, boya planlama, oyuklu blok, malzeme tasarrufu ve kesim genellemesi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "carbon_3d",
    }


def build_all() -> list[dict]:
    items = [build_m744(), build_m745(), build_m746()]
    print(f"Paket 3 hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
