#!/usr/bin/env python3
"""Paket 1 Üretici: MAT.7.1.1, MAT.7.1.2, MAT.7.1.3, MAT.7.1.4.
- Kesin Fraction sağlaması
- Vektörel SVG üretimi (sayı doğrusu, alan modeli, bölme tablosu, şerit vb.)
- e-Okul Optik QR üretimi
- Öğrenci & Öğretmen Typst dosyaları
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
    number_line_svg,
    svg_frac,
    svg_text,
    svg_wrap,
)


def write_svg(folder: Path, name: str, content: str) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_text(content, encoding="utf-8")


def assert_key_balance(name: str, keys: list[str]) -> None:
    assert len(keys) == 12, f"{name}: 12 şık gerekli"
    cnt = Counter(keys)
    assert all(cnt[k] == 3 for k in ("A", "B", "C", "D")), f"{name}: dengesiz anahtar {cnt}"
    for i in range(len(keys) - 2):
        assert not (keys[i] == keys[i + 1] == keys[i + 2]), f"{name}: 3 ardışık {keys[i]}"


def make_typ_header() -> str:
    return (
        '#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari\n'
        '#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.0pt, x: 0.4pt), baseline: 0%)[#d]\n\n'
    )


def write_wrappers(folder: Path) -> None:
    (folder / "ogrenci.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: false)\n', encoding="utf-8")
    (folder / "ogretmen.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: true)\n', encoding="utf-8")


# ---------------------------------------------------------------------------
# EK SVG YARDIMCILARI (Tema 1)
# ---------------------------------------------------------------------------
def digit_boxes_svg(digits: list[str], *, w: float = 178.0, h: float = 34.0) -> str:
    bw, gap = 22.0, 4.0
    tot = len(digits) * bw + (len(digits) - 1) * gap
    x0 = (w - tot) / 2.0
    parts = []
    for i, d in enumerate(digits):
        x = x0 + i * (bw + gap)
        parts.append(f'<rect x="{x:.1f}" y="7" width="{bw}" height="20" rx="3" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.0"/>')
        parts.append(svg_text(x + bw / 2, 17, d, size=8.8, fill=SLATE_DARK, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def area_model_5x4_svg(*, w: float = 175.0, h: float = 72.0) -> str:
    cols, rows = 5, 4
    cw, ch = 26.0, 12.5
    ox = (w - cols * cw) / 2.0
    oy = 10.0
    parts = []
    for r in range(rows):
        for c in range(cols):
            if c < 3 and r == 0:
                fill = "#FCA5A5"
            elif c < 3:
                fill = "#86EFAC"
            else:
                fill = "#F8FAFC"
            parts.append(f'<rect x="{ox+c*cw:.1f}" y="{oy+r*ch:.1f}" width="{cw}" height="{ch}" fill="{fill}" stroke="#334155" stroke-width="0.9"/>')
            if c < 3 and r == 0:
                parts.append(f'<line x1="{ox+c*cw+2:.1f}" y1="{oy+r*ch+ch-2:.1f}" x2="{ox+c*cw+cw-2:.1f}" y2="{oy+r*ch+2:.1f}" stroke="{ROSE}" stroke-width="0.9"/>')
    parts.append(svg_text(ox + 1.5 * cw, oy + rows * ch + 9.0, "Çiçek alanı", size=6.6, fill=TEAL, weight=800))
    parts.append(svg_text(ox + 4 * cw, oy + rows * ch + 7.5, "Diğer", size=6.6, fill=SLATE_MID, weight=700))
    return svg_wrap(w, h, "\n".join(parts))


def overlap_plates_svg(*, w: float = 200.0, h: float = 48.0) -> str:
    parts = []
    pw, ph, ov = 58.0, 16.0, 11.0
    x0 = (w - (3 * pw - 2 * ov)) / 2.0
    colors = ["#DBEAFE", "#E0E7FF", "#DBEAFE"]
    for i in range(3):
        x = x0 + i * (pw - ov)
        parts.append(f'<rect x="{x:.1f}" y="13" width="{pw}" height="{ph}" rx="2" fill="{colors[i]}" fill-opacity="0.85" stroke="{INDIGO}" stroke-width="1.05"/>')
        parts.append(svg_text(x + pw / 2, 21, f"{i+1}. levha", size=6.6, fill=SLATE_DARK, weight=800))
    for i in range(2):
        ox = x0 + (i + 1) * pw - (i + 1) * ov
        parts.append(f'<rect x="{ox:.1f}" y="13" width="{ov}" height="{ph}" fill="#FDE68A" fill-opacity="0.75" stroke="{AMBER}" stroke-width="0.9"/>')
    parts.append(svg_text(w / 2, 39, "Her örtüşme: 1⁄8 m  •  Her levha: 7⁄8 m", size=6.4, fill=AMBER, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def photo_strip_svg(*, w: float = 195.0, h: float = 46.0) -> str:
    parts = []
    parts.append(f'<rect x="14" y="10" width="66" height="24" rx="2" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.1"/>')
    parts.append(svg_text(47, 22, "Fotoğraf", size=7.2, fill=INDIGO, weight=800))
    parts.append(f'<rect x="80" y="14" width="20" height="16" fill="#FEF3C7" stroke="{AMBER}" stroke-width="0.9" stroke-dasharray="2,2"/>')
    parts.append(svg_text(90, 22, "?", size=7.2, fill=AMBER, weight=800))
    parts.append(f'<rect x="100" y="10" width="66" height="24" rx="2" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.1"/>')
    parts.append(svg_text(133, 22, "Fotoğraf", size=7.2, fill=INDIGO, weight=800))
    parts.append(svg_text(177, 22, "…", size=11, fill=SLATE_MID, weight=800))
    parts.append(svg_text(90, 39, "boşluk", size=6.4, fill=AMBER, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 1) MAT.7.1.1 — Tam Sayılar ve Rasyonel Sayıların Farklı Temsilleri
# ---------------------------------------------------------------------------
def build_m711() -> dict:
    d = ROOT / "m711"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C"]
    assert_key_balance("MAT.7.1.1", keys)

    # Sağlama
    assert -8 * 7 == -56
    assert abs(Fraction(-11, 6)) == Fraction(11, 6)
    assert Fraction(-3, 1) + Fraction(2, 5) == Fraction(-13, 5)
    assert Fraction(28, 18) == Fraction(14, 9)
    assert Fraction(-18, -3) == 6
    assert Fraction(5, 1) * Fraction(2, 6) == Fraction(5, 3)
    assert Fraction(-2, 1) - Fraction(3, 10) == Fraction(-23, 10)
    assert len({Fraction(-15, 12), Fraction(-5, 4), Fraction(10, -8), Fraction(5, 4), Fraction(0, 1)}) == 3
    assert Fraction(-4, 1) + 4 * Fraction(6, 9) == Fraction(-4, 3)
    assert (-30) // 6 == -5 and abs(-5) % 2 == 1

    # SVG'ler
    write_svg(
        d,
        "m711_s5.svg",
        number_line_svg(
            -3, -2, w=205, h=52, axis_y=28, major_step=1, minor_div=5,
            markers=[{"x": -2.6, "label": "P", "color": ROSE, "above": True}],
        ),
    )
    write_svg(
        d,
        "m711_s6.svg",
        number_line_svg(
            -2, 2, w=210, h=56, axis_y=28, major_step=1, minor_div=1,
            major_labels={-2: "-2", -1: "", 0: "0", 1: "", 2: "2"},
            markers=[
                {"x": -14/9, "frac": ("14", "9", "−"), "color": INDIGO, "above": True},
                {"x": 14/9, "label": "?", "color": ROSE, "above": True},
            ],
        ),
    )
    write_svg(
        d,
        "m711_s8.svg",
        number_line_svg(
            0, 2, w=205, h=52, axis_y=28, major_step=2, minor_div=6,
            major_labels={0: "0", 2: "2"},
            markers=[{"x": 5/3, "label": "R", "color": TEAL, "above": True}],
        ),
    )
    write_svg(
        d,
        "m711_s9.svg",
        number_line_svg(
            -3, -1, w=210, h=52, axis_y=28, major_step=1, minor_div=10,
            major_labels={-3: "-3", -2: "-2", -1: "-1"},
            markers=[{"x": -2.3, "label": "?", "color": ROSE, "above": True}],
        ),
    )
    write_svg(
        d,
        "m711_s11.svg",
        number_line_svg(
            -4, 2, w=215, h=52, axis_y=28, major_step=6, minor_div=9,
            major_labels={-4: "-4", 2: "2"},
            markers=[{"x": -4 + 4 * (6/9), "label": "M", "color": ROSE, "above": True}],
        ),
    )

    qr_name = "qr_m711.png"
    build_qr_png(
        d / qr_name, grade=7, week=1, test_no=1,
        topic="Tam Sayılar ve Rasyonel Sayılar", keys=keys, kazanimlar=["MAT.7.1.1"] * 12,
    )

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 57mm } else { 66mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "İşaretli Tam Sayı",
      metin: [Bir geri dönüşüm merkezinde kutuya eklenen ambalajlar pozitif, kutudan alınanlar negatif sayılarla kaydediliyor. Kutudan 13 ambalaj alınıyor.],
      kok: [Bu değişimin kayıt değeri kaçtır?],
      secenekler: (("A", [+13]), ("B", [−13]), ("C", [0]), ("D", [−1])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Çıkış negatifle gösterilir: *−13*. (Mutlak değeri 13'tür.)],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sayı Kümeleri",
      metin: [Bir konserin bilet ekranında satılmamış koltuk sayısı *0* olarak gösteriliyor.],
      kok: [Bu sayının ait olduğu kümelerin tam listesi hangisidir?],
      secenekler: (
        ("A", [Yalnız doğal sayılar]),
        ("B", [Doğal ve tam sayılar]),
        ("C", [Tam ve rasyonel sayılar]),
        ("D", [Doğal, tam ve rasyonel sayılar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [0 bir doğal sayıdır; aynı zamanda tam sayı ve #kesir("0", "1") olarak rasyonel sayıdır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Rasyonel Temsil",
      metin: [Bir ses düzenleme programı −8 birimlik ses değişimini paydası 7 olan kesirle *−8 = #kesir("□", "7")* şeklinde saklıyor.],
      kok: [Pay kısmındaki □ yerine hangi sayı yazılmalıdır?],
      secenekler: (("A", [−56]), ("B", [−15]), ("C", [15]), ("D", [56])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [−8 × 7 = *−56*. Kontrol: #kesir("−56", "7") = −8.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Mutlak Değer",
      metin: [Bir altyazı, konuşmanın başladığı ana göre −#kesir("11", "6") saniye konumunda görünüyor. Negatif işaret erken gösterimi belirtiyor.],
      kok: [Altyazı ile konuşma başlangıcı arasında kaç saniye fark vardır?],
      secenekler: (
        ("A", [−#kesir("11", "6")]),
        ("B", [#kesir("6", "11")]),
        ("C", [#kesir("11", "6")]),
        ("D", [−#kesir("6", "11")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Süre farkı mutlak değerdir: |−#kesir("11", "6")| = *#kesir("11", "6")* sn.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sayı Doğrusu",
      metin: [Bir tiyatro sahnesinin konum çizelgesinde −3 ile −2 arası 5 eş aralığa bölünmüş ve dekorun merkezi *P* noktasıyla gösterilmiştir.],
      gorsel: image("/m711/m711_s5.svg", width: svg_w),
      kok: [P noktasının karşılık geldiği rasyonel sayı kaçtır?],
      secenekler: (
        ("A", [−#kesir("17", "5")]),
        ("B", [−#kesir("14", "5")]),
        ("C", [−#kesir("13", "5")]),
        ("D", [−#kesir("12", "5")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [−3 + #kesir("2", "5") = −#kesir("15", "5") + #kesir("2", "5") = *−#kesir("13", "5")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Simetrik Nokta",
      metin: [Bir kilim deseninde iki motif, merkez çizgisinin (0) farklı taraflarında ve merkeze eşit uzaklıktadır. Soldaki motifin konumu −#kesir("14", "9") birimdir.],
      gorsel: image("/m711/m711_s6.svg", width: svg_w),
      kok: [Sağdaki motifin konumu aşağıdakilerden hangisi olabilir?],
      secenekler: (
        ("A", [#kesir("28", "18")]),
        ("B", [−#kesir("28", "18")]),
        ("C", [#kesir("9", "14")]),
        ("D", [−#kesir("9", "14")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Zıt işaretlisi +#kesir("14", "9") = *#kesir("28", "18")* olur.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Doğal Sayı Koşulu",
      metin: [Bir müze, vitrindeki eser sayısını aşağıdaki hesap sonuçlarından biriyle kaydetmiştir.],
      kok: [Hangisi vitrindeki eser sayısını gösterebilir?],
      secenekler: (
        ("A", [−#kesir("25", "4")]),
        ("B", [−#kesir("32", "4")]),
        ("C", [#kesir("19", "6")]),
        ("D", [#kesir("−18", "−3")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Eser sayısı doğal sayı olmalıdır: #kesir("−18", "−3") = *6*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Eşit Ölçek",
      metin: [İki metrelik fotoğraf makinesi çekim rayı 6 eş aralığa bölünmüş ve makine *R* noktasına sabitlenmiştir.],
      gorsel: image("/m711/m711_s8.svg", width: svg_w),
      kok: [R noktası başlangıçtan (0'dan) kaç metre uzaktadır?],
      secenekler: (
        ("A", [#kesir("5", "6")]),
        ("B", [#kesir("5", "3")]),
        ("C", [#kesir("4", "3")]),
        ("D", [2]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [1 aralık = #kesir("2", "6") = #kesir("1", "3") m. 5 aralık = *#kesir("5", "3")* m.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yön ve Konum",
      metin: [Bir çizim programında −3 ile −1 arası onda birlik parçalara ayrılmıştır. İmleç, *−2* noktasının #kesir("3", "10") birim solundadır.],
      gorsel: image("/m711/m711_s9.svg", width: svg_w),
      kok: [İmlecin koordinatı aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [−#kesir("23", "10")]),
        ("B", [−#kesir("17", "10")]),
        ("C", [#kesir("23", "10")]),
        ("D", [#kesir("17", "10")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Sola gitmek çıkarma demektir: −2 − #kesir("3", "10") = *−#kesir("23", "10")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Denk Kesirler",
      metin: [Bir model trenin aynı ray üzerindeki durak kayıtları: \
        −#kesir("15", "12") ,  −#kesir("5", "4") ,  #kesir("10", "−8") ,  #kesir("5", "4") ,  0],
      kok: [Bu beş kayıt sayı doğrusunda kaç *farklı* noktayı gösterir?],
      secenekler: (("A", [5]), ("B", [4]), ("C", [2]), ("D", [3])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [İlk üçü −#kesir("5", "4")'e eşittir. Diğerleri +#kesir("5", "4") ve 0 → *3* farklı nokta.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ölçek Çıkarımı",
      metin: [Bir rüzgâr tünelindeki ölçüm rayında −4 ile +2 arası 9 eş aralığa bölünmüştür. Sensör −4'ten sonraki 4. işaret olan *M* noktasındadır.],
      gorsel: image("/m711/m711_s11.svg", width: svg_w),
      kok: [Sensörün koordinatı kaçtır?],
      secenekler: (
        ("A", [−#kesir("8", "3")]),
        ("B", [−#kesir("4", "3")]),
        ("C", [−#kesir("2", "3")]),
        ("D", [#kesir("4", "3")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Toplam uzunluk 2 − (−4) = 6. 1 aralık = #kesir("6", "9") = #kesir("2", "3"). \ M = −4 + 4 × #kesir("2", "3") = −4 + #kesir("8", "3") = *−#kesir("4", "3")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Koşul Analizi",
      metin: [Bir yarışmada −30 ceza puanı takım üyelerine eşit dağıtılıyor. Her üyenin puanı *negatif bir tam sayı* ve *mutlak değeri tek sayıdır*.],
      kok: [Takım kaç kişiden oluşabilir?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [6]), ("D", [15])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [3→−10 (çift), 4→−7,5 (tam değil), 15→−2 (çift). \ *6*→−5 (tam sayı ve |−5|=5 tek).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Tam ve Rasyonel Sayılar • MAT.7.1.1",
    keys: keys, qr_path: "/m711/qr_m711.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.1.1",
        "dir": "m711",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Tam Sayılar ve Rasyonel Sayıların Farklı Temsilleri - Yaprak Test 01",
        "outcome": "MAT.7.1.1. Gerçek yaşam ya da matematiksel durumlarda doğal sayı, tam sayı ve rasyonel sayıları yorumlayabilme",
        "studentFile": "7_Sinif_MAT711_Tam_ve_Rasyonel_Sayilar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT711_Tam_ve_Rasyonel_Sayilar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Tam Sayılar ve Rasyonel Sayıların Farklı Temsilleri (MAT.7.1.1) — İşaretli tam sayılar, sayı kümeleri, tam sayıyı rasyonel olarak yazma, mutlak değer, sayı doğrusunda negatif kesir ve eşit aralıklı ölçek yorumlama, denk kesirler ve çok koşullu muhakeme orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "standard",
    }


# ---------------------------------------------------------------------------
# 2) MAT.7.1.2 — Rasyonel Sayıların Ondalık Gösterimleri
# ---------------------------------------------------------------------------
def build_m712() -> dict:
    d = ROOT / "m712"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A"]
    assert_key_balance("MAT.7.1.2", keys)

    # Sağlama
    assert Fraction(17, 25) == Fraction(68, 100)
    assert Fraction(7, 16) == Fraction(4375, 10000)
    assert Fraction(-29, 20) == Fraction(-145, 100)
    assert Fraction(26, 9) == 2 + Fraction(8, 9)
    assert Fraction(13, 22) == Fraction(5, 10) + Fraction(90, 990)
    assert Fraction(31, 12) == Fraction(258, 100) + Fraction(3, 900)
    assert (2300) % 15 == 5
    assert Fraction(21, 28) == Fraction(3, 4)
    assert Fraction(9, 24) == Fraction(3, 8)
    # 5/13 devir kontrolü
    rem, seen = 5, []
    while rem not in seen:
        seen.append(rem)
        rem = (rem * 10) % 13
    assert seen == [5, 11, 6, 8, 2, 7] and rem == 5

    write_svg(d, "m712_s7.svg", digit_boxes_svg(["2", "4", "2", "4", "2", "4"]))
    # Kalan tablosu SVG
    def rem_table_svg(headers, vals, w=205, h=42):
        cw = (w - 16) / len(headers)
        parts = []
        for i, (hd, vl) in enumerate(zip(headers, vals)):
            x = 8 + i * cw
            parts.append(f'<rect x="{x:.1f}" y="6" width="{cw:.1f}" height="14" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="0.8"/>')
            parts.append(f'<rect x="{x:.1f}" y="20" width="{cw:.1f}" height="16" fill="#FFFFFF" stroke="{INDIGO}" stroke-width="0.8"/>')
            parts.append(svg_text(x + cw / 2, 13, hd, size=6.3, fill=INDIGO, weight=800))
            parts.append(svg_text(x + cw / 2, 28, str(vl), size=7.8, fill=ROSE if (i == len(vals)-1 and vl == vals[0]) else SLATE_DARK, weight=800))
        return svg_wrap(w, h, "\n".join(parts))

    write_svg(d, "m712_s5.svg", rem_table_svg(["Baş.", "1. ad.", "2. ad.", "3. ad."], [13, 20, 2, 20], w=175))
    write_svg(d, "m712_s10.svg", rem_table_svg(["Baş.", "1.", "2.", "3.", "4.", "5.", "6."], [5, 11, 6, 8, 2, 7, 5], w=205))

    qr_name = "qr_m712.png"
    build_qr_png(
        d / qr_name, grade=7, week=3, test_no=1,
        topic="Rasyonel Sayıların Ondalık Gösterimleri", keys=keys, kazanimlar=["MAT.7.1.2"] * 12,
    )

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "C", "B", "D", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 56mm } else { 64mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Genişletme",
      metin: [Bir baskı atölyesinde kullanılan etiketlerin #kesir("17", "25")'i mat yüzeylidir.],
      kok: [Mat yüzeyli etiketlerin oranının ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,17]), ("B", [0,425]), ("C", [0,68]), ("D", [1,7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("17", "25") = #kesir("68", "100") = *0,68*. Kontrol: 0,68 × 25 = 17.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Bölme İşlemi",
      metin: [Bir bisiklet yarışında ilk kontrol noktası, parkurun #kesir("7", "16")'sı tamamlandığında geçiliyor.],
      kok: [Bu oran ondalık gösterimle nasıl yazılır?],
      secenekler: (("A", [0,4375]), ("B", [0,475]), ("C", [0,437]), ("D", [0,44])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [7 ÷ 16 = #kesir("4375", "10000") = *0,4375*. Kontrol: 0,4375 × 16 = 7.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Negatif Ondalık",
      metin: [Bir köprüdeki titreşim ölçer, denge konumuna göre −#kesir("29", "20") mm yer değiştirme kaydediyor.],
      kok: [Ekranda gösterilmesi gereken kesin değer hangisidir?],
      secenekler: (("A", [1,45]), ("B", [−0,145]), ("C", [−1,9]), ("D", [−1,45])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [−#kesir("29", "20") = −#kesir("145", "100") = *−1,45*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Tek Basamak Devir",
      metin: [Bir animasyonun 26 saniyelik bölümü, eşit süreli 9 sahneden oluşuyor.],
      kok: [Bir sahnenin saniye cinsinden kesin süresi hangisidir?],
      secenekler: (("A", [2,8]), ("B", [2,#devir[8]]), ("C", [2,08]), ("D", [2,#devir[2]])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [26 ÷ 9 = 2,888... = *2,#devir[8]*. Kalan sürekli 8 olur.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Devir Başlangıcı",
      metin: [Bir dokuma tezgâhında renkli iplik oranı #kesir("13", "22")'dir. Bölme işlemindeki kalanlar tabloda verilmiştir.],
      gorsel: image("/m712/m712_s5.svg", width: svg_w),
      kok: [Oranın doğru ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,5#devir[90]]), ("B", [0,#devir[59]]), ("C", [0,59]), ("D", [0,5#devir[9]])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [130=22·5+20, 200=22·9+2, 20=22·0+20 → *0,5#devir[90]*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Tam Kısım ve Devir",
      metin: [Bir sesli kitabın 31 dakikalık bölümü, eşit süreli 12 kayda ayrılıyor.],
      kok: [Her kaydın dakika cinsinden kesin süresi hangisidir?],
      secenekler: (("A", [2,#devir[583]]), ("B", [2,583]), ("C", [2,58#devir[3]]), ("D", [2,5#devir[83]])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [31 ÷ 12 = 2,58333... = *2,58#devir[3]*. (Sadece 3 devreder.)],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Devir Örüntüsü",
      metin: [Bir lazer kesim cihazının ayar oranı #kesir("8", "33")'tür. Cihaz virgülden sonraki rakamları sırayla okuyor.],
      gorsel: image("/m712/m712_s7.svg", width: svg_w),
      kok: [Virgülden sonraki 17. rakam kaçtır?],
      secenekler: (("A", [4]), ("B", [2]), ("C", [0]), ("D", [6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("8", "33") = #kesir("24", "99") = 0,#devir[24]. 17 tek sıradadır → *2*.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sonlu Gösterim",
      metin: [Bir kozmetik laboratuvarında dört karışımın özüt oranları aşağıda verilmiştir.],
      kok: [Hangisinin ondalık gösterimi *sonludur* (devirsizdir)?],
      secenekler: (
        ("A", [#kesir("11", "14")]),
        ("B", [#kesir("13", "21")]),
        ("C", [#kesir("19", "30")]),
        ("D", [#kesir("21", "28")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("21", "28") = #kesir("3", "4") = 0,75. Diğerleri sadeleşince 3 veya 7 çarpanı kalır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Bölme Kalanı",
      metin: [Bir sergi için 23 metre ışık kablosu 15 eş parçaya ayrılıyor. Bölme işlemi virgülden sonra 2 basamak (23 ÷ 15 = 1,53...) yürütülüyor.],
      kok: [İkinci ondalık rakam bulunduğunda bölme işlemindeki kalan kaçtır?],
      secenekler: (("A", [0]), ("B", [3]), ("C", [8]), ("D", [5])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [2300 = 15 × 153 + *5*. İkinci adımda kalan 5'tir (sonra 3 devreder).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Devir Uzunluğu",
      metin: [Bir ritim uygulamasında #kesir("5", "13") saniyelik aralığın ondalık açılımı hesaplanıyor. Bölme kalanları tabloda verilmiştir.],
      gorsel: image("/m712/m712_s10.svg", width: svg_w),
      kok: [En kısa devir grubu kaç rakamlıdır?],
      secenekler: (("A", [3]), ("B", [6]), ("C", [5]), ("D", [12])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [5 kalanı 6 adım sonra yeniden gelir: 5→11→6→8→2→7→5. Devir *6* rakamlıdır.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Sadeleştirme Analizi",
      metin: [Bir tasarımcı, 24 eş bölmeli şeritten *n* tanesini boyuyor. Boyalı kısmın oranı #kesir("n", "24") sonlu ondalık gösterime sahiptir.],
      kok: [n aşağıdakilerden hangisi olabilir?],
      secenekler: (("A", [2]), ("B", [5]), ("C", [9]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [24 = 3 × 8 olduğu için n, 3'ün katı olmalıdır. #kesir("9", "24") = #kesir("3", "8") = 0,375.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Devir Zorunluluğu",
      metin: [Bir ölçüm yazılımı #kesir("1", "47") değerini hesaplıyor. Bölme sırasında kalan hiçbir zaman 0 olmuyor.],
      kok: [Bir kalan tekrarlanmadan önce *en fazla* kaç farklı kalan görülebilir?],
      secenekler: (("A", [46]), ("B", [47]), ("C", [48]), ("D", [45])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [0 dışındaki mümkün kalanlar 1, 2, ..., 46'dır. Toplam *46* farklı kalan vardır.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Ondalık Gösterimler • MAT.7.1.2",
    keys: keys, qr_path: "/m712/qr_m712.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.1.2",
        "dir": "m712",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Rasyonel Sayıların Ondalık Gösterimleri - Yaprak Test 01",
        "outcome": "MAT.7.1.2. Gerçek yaşam durumlarında rasyonel sayıların ondalık gösterimlerini yansıtabilme",
        "studentFile": "7_Sinif_MAT712_Rasyonel_Ondalik_Gosterim_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT712_Rasyonel_Ondalik_Gosterim_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Rasyonel Sayıların Ondalık Gösterimleri (MAT.7.1.2) — Payda genişletme, bölme işlemiyle sonlu ve devirli ondalık açılım bulma, negatif ondalık gösterim, devir başlangıcı ve uzunluğu, sadeleştirme ile sonluluk koşulu ve kalan tekrarı muhakemesi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "standard",
    }


# ---------------------------------------------------------------------------
# 3) MAT.7.1.3 — Rasyonel Sayılarda Karşılaştırma ve Sıralama
# ---------------------------------------------------------------------------
def build_m713() -> dict:
    d = ROOT / "m713"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D"]
    assert_key_balance("MAT.7.1.3", keys)

    # Sağlama
    assert -5 < Fraction(-17, 4) < -4
    assert Fraction(7, 10) > Fraction(69, 100)
    assert Fraction(-9, 8) < Fraction(-11, 10)
    assert Fraction(5, 13) < Fraction(5, 11) < Fraction(5, 9)
    assert Fraction(3, 5) < Fraction(620, 1000) < Fraction(5, 8)
    assert Fraction(-14, 10) < Fraction(-4, 3) < 0 < Fraction(1, 2)
    assert Fraction(66, 100) < Fraction(2, 3) <= Fraction(2, 3) < Fraction(67, 100)
    assert Fraction(108, 100) < Fraction(13, 12) < Fraction(108, 100) + Fraction(8, 900)
    dists = {
        "A": abs(Fraction(-7, 20)),
        "B": abs(Fraction(1, 3)),
        "C": abs(Fraction(-34, 100)),
        "D": abs(Fraction(36, 100)),
    }
    assert min(dists, key=dists.get) == "B"
    assert [x for x in range(-20, 0) if Fraction(-5, 6) < Fraction(x, 18) < Fraction(-2, 3)] == [-14, -13]
    assert Fraction(11, 15) == Fraction(73, 100) + Fraction(3, 900) < Fraction(735, 1000) < Fraction(74, 100)

    write_svg(
        d,
        "m713_s3.svg",
        number_line_svg(
            -1.2, -1.0, w=205, h=52, axis_y=28, major_step=0.1, minor_div=2,
            major_labels={-1.2: "-1,2", -1.1: "-1,1", -1.0: "-1"},
            markers=[{"x": -1.1, "label": "B", "color": INDIGO, "above": True}],
        ),
    )
    write_svg(
        d,
        "m713_s10.svg",
        number_line_svg(
            -1.0, 0.0, w=210, h=52, axis_y=28, major_step=1.0, minor_div=10,
            major_labels={-1.0: "-1", 0.0: "0"},
            markers=[
                {"x": -0.9, "label": "K", "color": ROSE, "above": True},
                {"x": -0.8, "label": "L", "color": TEAL, "above": True},
                {"x": -0.7, "label": "M", "color": TEAL, "above": True},
                {"x": -0.6, "label": "N", "color": ROSE, "above": True},
            ],
        ),
    )

    qr_name = "qr_m713.png"
    build_qr_png(
        d / qr_name, grade=7, week=5, test_no=1,
        topic="Rasyonel Sayılarda Karşılaştırma", keys=keys, kazanimlar=["MAT.7.1.3"] * 12,
    )

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "D", "A", "C", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 56mm } else { 64mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Ardışık Tam Sayılar",
      metin: [Bir soğuk hava deposunda ölçülen sıcaklık −#kesir("17", "4") °C'dir.],
      kok: [Bu değer hangi iki ardışık tam sayı arasındadır?],
      secenekler: (
        ("A", [−3 ile −2]), ("B", [3 ile 4]), ("C", [4 ile 5]), ("D", [−5 ile −4]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [−#kesir("17", "4") = −4,25 olup *−5 < −4,25 < −4* aralığındadır.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Farklı Gösterim",
      metin: [İki sulama havuzunun doluluk oranları P = #kesir("7", "10") ve R = 0,69 olarak ölçülüyor.],
      kok: [Aşağıdaki karşılaştırmalardan hangisi doğrudur?],
      secenekler: (
        ("A", [P < R]), ("B", [P > R]), ("C", [P = R]), ("D", [P < 0,6]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [P = 0,70 ve R = 0,69 olduğundan *P > R* olur.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Negatif Yön",
      metin: [Bir deniz araştırmasında A sensörü −#kesir("9", "8") m, B sensörü −1,1 m konumundadır.],
      gorsel: image("/m713/m713_s3.svg", width: svg_w),
      kok: [A noktasının sayı doğrusundaki yeri nasıl açıklanır?],
      secenekler: (
        ("A", [B'nin sağında, sıfıra daha yakın]),
        ("B", [B ile aynı noktada]),
        ("C", [B'nin solunda, sıfıra daha uzak]),
        ("D", [B'nin sağında, sıfıra daha uzak]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [A = −1,125 < −1,1 = B. Daha küçük olduğu için *B'nin solunda ve 0'a daha uzak*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eşit Pay",
      metin: [Üç seranın gölgelenen alan oranları K = #kesir("5", "11"), L = #kesir("5", "9") ve M = #kesir("5", "13")'tür.],
      kok: [Küçükten büyüğe doğru sıralama hangisidir?],
      secenekler: (
        ("A", [M < K < L]), ("B", [L < K < M]), ("C", [K < M < L]), ("D", [M < L < K]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Pozitif ve payları eşit kesirlerde paydası büyük olan küçüktür: *M < K < L*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Aralık Değer",
      metin: [Bir elektronik parçanın kalınlığı #kesir("3", "5") mm'den büyük, #kesir("5", "8") mm'den küçük olmalıdır.],
      kok: [Aşağıdaki kalınlıklardan hangisi kabul edilir?],
      secenekler: (
        ("A", [0,600 mm]), ("B", [0,620 mm]), ("C", [0,625 mm]), ("D", [0,630 mm]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [#kesir("3", "5") = 0,600 ve #kesir("5", "8") = 0,625. Ara değer *0,620 mm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Karma Sıralama",
      metin: [Bir harita uygulamasındaki dört noktanın koordinatları: \
        K = −#kesir("4", "3") ,  L = 0 ,  M = #kesir("1", "2") ,  N = −1,4],
      kok: [Sayı doğrusunda soldan sağa doğru diziliş hangisidir?],
      secenekler: (
        ("A", [K – L – M – N]), ("B", [K – N – L – M]), ("C", [N – K – M – L]), ("D", [N – K – L – M]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [−1,4 < −1,#devir[3] < 0 < 0,5 → *N – K – L – M*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eşik Değeri",
      metin: [
        Bir güneş enerjisi sisteminde verim oranı *en az* #kesir("2", "3") olan paneller seçilecektir.
        #v(4pt)
        #table(
          columns: (1fr, 1fr, 1fr, 1fr),
          align: center + horizon,
          inset: 3pt,
          stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*K*], [*L*], [*M*], [*N*],
          [0,66], [0,#devir[6]], [0,67], [#kesir("13", "20")],
        )
      ],
      kok: [Hangi paneller seçilir?],
      secenekler: (
        ("A", [L ve M]), ("B", [Yalnız M]), ("C", [K, L ve M]), ("D", [L, M ve N]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [#kesir("2", "3") = 0,#devir[6]. 0,65 < 0,66 < 0,#devir[6] < 0,67 → *L ve M*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Yakın Değerler",
      metin: [Üç kargo firmasının ücret katsayıları X = 1,08, Y = #kesir("13", "12") ve Z = 1,0#devir[8]'dir.],
      kok: [En düşükten en yükseğe doğru sıralama hangisidir?],
      secenekler: (
        ("A", [Z < Y < X]), ("B", [X < Z < Y]), ("C", [X < Y < Z]), ("D", [Y < X < Z]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [X = 1,0800 < Y = 1,0833... < Z = 1,0888... → *X < Y < Z*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Sıfıra Yakınlık",
      metin: [Bir robot kolunun hedefe (0'a) göre konum hataları dört denemede aşağıda verilmiştir.],
      kok: [Hangi konum hedefe *en yakındır*?],
      secenekler: (
        ("A", [−#kesir("7", "20")]), ("B", [#kesir("1", "3")]), ("C", [−0,34]), ("D", [+0,36]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Mutlak değerler: 0,35 ; *0,#devir[3]* ; 0,34 ; 0,36. En küçük uzaklık #kesir("1", "3").],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Açık Aralık",
      metin: [−1 ile 0 arası 10 eş aralığa bölünmüştür. Bir müzik mikserinin ayarı −#kesir("5", "6") ile −#kesir("2", "3") arasında olmalıdır (sınırlar hariç).],
      gorsel: image("/m713/m713_s10.svg", width: svg_w),
      kok: [Hangi işaretler uygun ayarı gösterir?],
      secenekler: (
        ("A", [K ve L]), ("B", [M ve N]), ("C", [L ve M]), ("D", [K, L ve M]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [−#kesir("5", "6") ≈ −0,833 ve −#kesir("2", "3") ≈ −0,667. K=−0,9, *L=−0,8*, *M=−0,7*, N=−0,6.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eşitsizlikte Tam Sayı",
      metin: [Bir dalış simülatöründe *n* bir tam sayı olmak üzere konum #kesir("n", "18") metreyle gösteriliyor. Güvenli aralık: \
        #align(center)[−#kesir("5", "6") < #kesir("n", "18") < −#kesir("2", "3")]],
      kok: [n kaç farklı tam sayı değeri alabilir?],
      secenekler: (("A", [2]), ("B", [3]), ("C", [4]), ("D", [1])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Paydalar 18 yapılır: −#kesir("15", "18") < #kesir("n", "18") < −#kesir("12", "18"). n ∈ {−14, −13} → *2* değer.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eşitlikli Sıralama",
      metin: [Bir renk analizinde dört numunenin parlaklık oranları: \
        P = #kesir("11", "15") ,  R = 0,74 ,  S = 0,7#devir[3] ,  T = 0,735],
      kok: [Doğru sıralama aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [P < S < T < R]),
        ("B", [S < P < R < T]),
        ("C", [P = S < R < T]),
        ("D", [P = S < T < R]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [#kesir("11", "15") = 0,7333... = S. Ve 0,7333... < 0,735 < 0,740 → *P = S < T < R*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Karşılaştırma ve Sıralama • MAT.7.1.3",
    keys: keys, qr_path: "/m713/qr_m713.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.1.3",
        "dir": "m713",
        "grade": 7,
        "order": 1,
        "title": "7. Sınıf Matematik - Rasyonel Sayılarda Karşılaştırma ve Sıralama - Yaprak Test 01",
        "outcome": "MAT.7.1.3. Rasyonel sayıların karşılaştırma ve sıralama ilişkilerini yorumlayabilme",
        "studentFile": "7_Sinif_MAT713_Rasyonel_Karsilastirma_Siralama_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT713_Rasyonel_Karsilastirma_Siralama_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Rasyonel Sayılarda Karşılaştırma ve Sıralama (MAT.7.1.3) — Ardışık tam sayılar arasında konumlandırma, kesir-ondalık-devirli karşılaştırması, negatif yön ve sıfıra yakınlık yorumu, eşik değer ve açık aralık analizi, eşitlik içeren sıralama orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "standard",
    }


# ---------------------------------------------------------------------------
# 4) MAT.7.1.4 — Rasyonel Sayılarla İşlemler ve Problem Çözme
# ---------------------------------------------------------------------------
def build_m714() -> dict:
    d = ROOT / "m714"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["A", "C", "B", "D", "C", "B", "D", "A", "C", "A", "D", "B"]
    assert_key_balance("MAT.7.1.4", keys)

    # Sağlama
    assert Fraction(7, 12) + Fraction(5, 18) == Fraction(31, 36)
    assert Fraction(19, 8) - Fraction(3, 4) == Fraction(13, 8)
    assert Fraction(9, 14) * Fraction(7, 12) == Fraction(3, 8)
    assert Fraction(27, 10) / Fraction(9, 20) == 6
    assert Fraction(-7, 6) + Fraction(5, 3) == Fraction(1, 2)
    assert Fraction(3, 5) * Fraction(3, 4) == Fraction(9, 20)
    assert (Fraction(29, 6) - Fraction(1, 3)) / Fraction(3, 8) == 12
    assert (Fraction(13, 5) - Fraction(7, 20)) / 5 == Fraction(9, 20)
    assert 6 * Fraction(3, 5) + 5 * Fraction(1, 20) <= Fraction(22, 5)
    assert 7 * Fraction(3, 5) + 6 * Fraction(1, 20) > Fraction(22, 5)
    assert 8 * (Fraction(11, 4) + Fraction(5, 4)) == 32
    assert 7 * Fraction(7, 8) - 6 * Fraction(1, 8) == Fraction(6 * 7 + 1, 8)
    assert int((Fraction(11, 8) * 2) / Fraction(1, 2)) == 5

    def s5_svg() -> str:
        base = number_line_svg(
            -1.5, 1.0, w=214, h=74, axis_y=36, major_step=0.5, minor_div=3,
            major_labels={-1.0: "-1", -0.5: "", 0.0: "0", 0.5: "", 1.0: "1"},
            markers=[
                {"x": -7/6, "color": INDIGO, "above": True},
                {"x": 0.5, "color": ROSE, "above": True, "hollow": True},
            ],
        )
        # Koordinatlar: pad_x=22, span=2.5, width=170 -> sx(v) = 22 + (v + 1.5) * 68
        x_start = 22 + (-7/6 + 1.5) * 68
        x_end = 22 + (0.5 + 1.5) * 68
        extra = (
            # Üstte hareket oku ve etiket
            f'<line x1="{x_start:.1f}" y1="21" x2="{x_end-4:.1f}" y2="21" stroke="{TEAL}" stroke-width="1.6"/>'
            f'<polygon points="{x_end:.1f},21 {x_end-5.5:.1f},18 {x_end-5.5:.1f},24" fill="{TEAL}"/>'
            + svg_text((x_start + x_end) / 2, 11.5, "+5⁄3 m", size=7.2, fill=TEAL, weight=800)
            # Başlangıç noktası etiketi sol altta (-1'e çarpmaz)
            + svg_frac(x_start - 10, 56, "7", "6", sign="−", size=7.0, fill=INDIGO)
            # Bitiş noktası (?) eksenin altında net okunur
            + svg_text(x_end, 53, "?", size=9.0, fill=ROSE, weight=800)
        )
        return base.replace("</svg>", extra + "</svg>")

    write_svg(d, "m714_s5.svg", s5_svg())
    write_svg(d, "m714_s6.svg", area_model_5x4_svg())
    write_svg(d, "m714_s9.svg", photo_strip_svg())
    write_svg(d, "m714_s11.svg", overlap_plates_svg())

    qr_name = "qr_m714.png"
    build_qr_png(
        d / qr_name, grade=7, week=7, test_no=3,
        topic="Rasyonel Sayılarla İşlemler", keys=keys, kazanimlar=["MAT.7.1.4"] * 12,
    )

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("A", "C", "B", "D", "C", "B", "D", "A", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.6pt } else { 8.0pt }
  let svg_w = if is_ogretmen { 55mm } else { 63mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Toplama",
      metin: [Bir kuş bakım merkezinde sabah #kesir("7", "12") kg, akşam #kesir("5", "18") kg yem kullanılıyor.],
      kok: [Toplam kaç kilogram yem kullanılmıştır?],
      secenekler: (
        ("A", [#kesir("31", "36")]), ("B", [#kesir("12", "30")]), ("C", [#kesir("17", "36")]), ("D", [#kesir("12", "36")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [#kesir("21", "36") + #kesir("10", "36") = *#kesir("31", "36")* kg.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çıkarma",
      metin: [Bir kostüm için ayrılan #kesir("19", "8") m kumaşın #kesir("3", "4") metresi yaka yapımında kullanılıyor.],
      kok: [Geriye kaç metre kumaş kalır?],
      secenekler: (
        ("A", [#kesir("16", "8")]), ("B", [#kesir("25", "8")]), ("C", [#kesir("13", "8")]), ("D", [#kesir("16", "4")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("19", "8") − #kesir("6", "8") = *#kesir("13", "8")* m.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Çarpma",
      metin: [Bir arıcı, #kesir("9", "14") kg balmumunun #kesir("7", "12")'sini mum yapımında kullanıyor.],
      kok: [Kullanılan balmumu kaç kilogramdır?],
      secenekler: (
        ("A", [#kesir("9", "14")]), ("B", [#kesir("3", "8")]), ("C", [#kesir("7", "12")]), ("D", [#kesir("54", "49")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("9", "14") × #kesir("7", "12") = #kesir("63", "168") = *#kesir("3", "8")* kg.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Bölme",
      metin: [Bir parfüm atölyesinde #kesir("27", "10") L esans, her biri #kesir("9", "20") L alan şişelere doldurulacaktır.],
      kok: [Tam olarak kaç şişe dolar?],
      secenekler: (
        ("A", [3]), ("B", [#kesir("243", "200")]), ("C", [#kesir("1", "6")]), ("D", [6]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("27", "10") ÷ #kesir("9", "20") = #kesir("27", "10") × #kesir("20", "9") = *6*.],
      islem_alani: 26pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sayı Doğrusu",
      metin: [Bir kazı robotu referans seviyesinin #kesir("7", "6") m altındayken #kesir("5", "3") m yukarı hareket ediyor.],
      gorsel: image("/m714/m714_s5.svg", width: svg_w),
      kok: [Robotun son konumu kaç metredir?],
      secenekler: (
        ("A", [−#kesir("17", "6")]), ("B", [−#kesir("1", "2")]), ("C", [#kesir("1", "2")]), ("D", [#kesir("17", "6")]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [−#kesir("7", "6") + #kesir("10", "6") = #kesir("3", "6") = *#kesir("1", "2")* m.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Alan Modeli",
      metin: [Bir fidanlığın #kesir("3", "5")'i çiçeklere ayrılmıştır. Çiçek alanının #kesir("1", "4")'ünde bakım yapılıyor (taralı kısım).],
      gorsel: image("/m714/m714_s6.svg", width: svg_w),
      kok: [Bakım yapılmayan çiçek alanı fidanlığın kaçta kaçıdır?],
      secenekler: (
        ("A", [#kesir("3", "20")]), ("B", [#kesir("9", "20")]), ("C", [#kesir("12", "20")]), ("D", [#kesir("15", "20")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("3", "5") × #kesir("3", "4") = *#kesir("9", "20")* (12 yeşil kareden 9'u bakım dışı).],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Çok Adımlı",
      metin: [Bir takı atölyesinde #kesir("29", "6") m telin #kesir("1", "3") metresi ayrılıyor. Kalan telin tamamı #kesir("3", "8") metrelik eş parçalara kesiliyor.],
      kok: [Toplam kaç parça tel elde edilir?],
      secenekler: (("A", [13]), ("B", [9]), ("C", [36]), ("D", [12])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Kalan: #kesir("29", "6") − #kesir("2", "6") = #kesir("27", "6") = #kesir("9", "2") m. \ #kesir("9", "2") ÷ #kesir("3", "8") = #kesir("9", "2") × #kesir("8", "3") = *12*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ters İşlem",
      metin: [#kesir("13", "5") kg reçelin bir bölümü 5 özdeş kavanoza eşit paylaştırılıyor. Geriye #kesir("7", "20") kg reçel kalıyor.],
      kok: [Bir kavanozda kaç kilogram reçel vardır?],
      secenekler: (
        ("A", [#kesir("9", "20")]), ("B", [#kesir("13", "25")]), ("C", [#kesir("17", "100")]), ("D", [#kesir("59", "100")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(#kesir("52", "20") − #kesir("7", "20")) ÷ 5 = #kesir("45", "20") ÷ 5 = *#kesir("9", "20")* kg.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "En Fazla Sayı",
      metin: [#kesir("22", "5") metrelik panoya genişliği #kesir("3", "5") m olan fotoğraflar diziliyor. Komşu fotoğraflar arasında #kesir("1", "20") m boşluk vardır (uçlarda yok).],
      gorsel: image("/m714/m714_s9.svg", width: svg_w),
      kok: [Panoya *en fazla* kaç fotoğraf sığar?],
      secenekler: (("A", [5]), ("B", [7]), ("C", [6]), ("D", [8])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [6 foto: 6×#kesir("12", "20")+5×#kesir("1", "20") = #kesir("77", "20") ≤ #kesir("88", "20"). \ 7 foto: #kesir("90", "20") > #kesir("88", "20") → *6*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Strateji",
      metin: [8 çizim setinin her birinde #kesir("11", "4") TL'lik kalem ve #kesir("5", "4") TL'lik silgi vardır. Toplam tutar *8·(#kesir("11", "4") + #kesir("5", "4"))* veya *8·#kesir("11", "4") + 8·#kesir("5", "4")* ile hesaplanıyor.],
      kok: [İki yöntemin ortak sonucu kaç TL'dir?],
      secenekler: (("A", [32]), ("B", [27]), ("C", [22]), ("D", [12])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [I: 8 × #kesir("16", "4") = 8 × 4 = *32*. II: 22 + 10 = *32* TL.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Genelleme",
      metin: [Uzunluğu #kesir("7", "8") m olan çatı levhaları, komşu levhalar #kesir("1", "8") m üst üste gelecek şekilde diziliyor.],
      gorsel: image("/m714/m714_s11.svg", width: svg_w),
      kok: [*n* levhanın kapladığı toplam uzunluğu veren ifade hangisidir?],
      secenekler: (
        ("A", [#kesir("6n", "8")]), ("B", [#kesir("7n", "8")]), ("C", [#kesir("6n+2", "8")]), ("D", [#kesir("6n+1", "8")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [n levhada (n−1) örtüşme olur: #kesir("7n", "8") − #kesir("n−1", "8") = *#kesir("6n+1", "8")*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Karşı Örnek",
      metin: [“Sıvı miktarı 2 katına çıkarsa tamamen dolan kap sayısı da 2 katına çıkar.” deniyor. Başta #kesir("11", "8") L sıvı ve #kesir("1", "2") L'lik kaplar vardır.],
      kok: [Sıvı 2 katına çıkarıldığında *kaç kap tamamen dolar*?],
      secenekler: (("A", [4]), ("B", [5]), ("C", [6]), ("D", [2])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Başta #kesir("11", "8") ÷ #kesir("1", "2") = 2,75 (2 kap). Sonra #kesir("22", "8") ÷ #kesir("1", "2") = 5,5 → *5* tam kap.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "7", tema: "1", test: "3",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Rasyonel İşlemler ve Problem • MAT.7.1.4",
    keys: keys, qr_path: "/m714/qr_m714.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.7.1.4",
        "dir": "m714",
        "grade": 7,
        "order": 3,
        "title": "7. Sınıf Matematik - Rasyonel Sayılarla İşlemler ve Problem Çözme - Yaprak Test 03",
        "outcome": "MAT.7.1.4. Rasyonel sayılar ve işlemler içeren gerçek yaşam problemlerini çözebilme",
        "studentFile": "7_Sinif_MAT714_Rasyonel_Islemler_Problem_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "7_Sinif_MAT714_Rasyonel_Islemler_Problem_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Rasyonel Sayılarla İşlemler ve Problem Çözme (MAT.7.1.4) — Dört işlem, sayı doğrusu ve alan modelleme, çok adımlı kesir problemleri, ters işlemle kontrol, boşluklu yerleşimde en fazla sayı, dağılma özelliği stratejisi, örtüşmeli genelleme ve karşı örnek orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "keys": keys,
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
        "qa_type": "standard",
    }


def build_all() -> list[dict]:
    items = [build_m711(), build_m712(), build_m713(), build_m714()]
    print(f"Paket 1 hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
