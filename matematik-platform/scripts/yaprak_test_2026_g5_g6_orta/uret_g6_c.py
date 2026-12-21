#!/usr/bin/env python3
"""G6-C Üretici: MAT.6.1.7, MAT.6.1.8, MAT.6.5.1 (3 Test / 6 PDF / 36 Özgün Soru)."""
from __future__ import annotations

from collections import Counter
from fractions import Fraction
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import bar_chart_svg, dot_plot_svg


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


def stem_leaf_svg() -> str:
    w, h = 155, 72
    rows = [("2", "4  7  7"), ("3", "0  6"), ("4", "1  3")]
    parts = [
        svg_text(w / 2, 9.5, "Anahtar: 2 | 4 = 24", size=6.6, fill=INDIGO, weight=800),
        f'<line x1="56" y1="18" x2="56" y2="63" stroke="{INDIGO}" stroke-width="1.3"/>',
    ]
    for i, (k, v) in enumerate(rows):
        y = 26 + i * 14.5
        parts.append(svg_text(42, y, k, size=8.0, fill=INDIGO, weight=800))
        parts.append(svg_text(68, y, v, size=8.0, fill=SLATE_DARK, weight=700, anchor="start"))
    return svg_wrap(w, h, "\n".join(parts))


def ruler_mm_svg() -> str:
    w, h = 200, 52
    parts = ['<rect x="12" y="22" width="176" height="22" rx="2" fill="#FEF3C7" stroke="#B45309" stroke-width="1.0"/>']
    for cm in range(2, 11):
        x = 22 + (cm - 2) * 19.5
        parts.append(f'<line x1="{x:.1f}" y1="22" x2="{x:.1f}" y2="30" stroke="#92400E" stroke-width="0.9"/>')
        parts.append(svg_text(x, 37, str(cm), size=6.4, fill="#78350F", weight=800))
    x1 = 22 + 0.3 * 19.5
    x2 = 22 + 7.1 * 19.5
    parts.append(f'<line x1="{x1:.1f}" y1="13" x2="{x2:.1f}" y2="13" stroke="{INDIGO}" stroke-width="2.4"/>')
    parts.append(svg_text(x1, 6.5, "2,3", size=6.4, fill=ROSE, weight=800))
    parts.append(svg_text(x2, 6.5, "9,1", size=6.4, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def overlap_wood_svg() -> str:
    w, h = 200, 48
    return svg_wrap(w, h,
        f'<rect x="14" y="14" width="90" height="16" fill="#DBEAFE" stroke="{INDIGO}" stroke-width="1.0"/>'
        f'<rect x="82" y="14" width="102" height="16" fill="#CCFBF1" fill-opacity="0.78" stroke="{TEAL}" stroke-width="1.0"/>'
        f'<rect x="82" y="14" width="22" height="16" fill="#FDE68A" fill-opacity="0.75" stroke="{AMBER}" stroke-width="1.0"/>'
        + svg_text(48, 22, "1,45 m", size=6.8, fill=INDIGO, weight=800)
        + svg_text(142, 22, "16 dm", size=6.8, fill=TEAL, weight=800)
        + svg_text(93, 39, "Ortak: 25 cm", size=6.4, fill=AMBER, weight=800))


def build_m617() -> dict:
    d = ROOT / "m617"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "A", "D", "B", "C", "D", "B", "C", "A"]
    assert_key_balance("MAT.6.1.7", keys)

    assert Fraction(1, 2) + Fraction(35, 100) == Fraction(85, 100)
    assert 84 - 84 // 4 == 63
    assert Fraction(36, 10) / Fraction(3, 10) == 12
    assert Fraction(7, 9) - Fraction(2, 9) == Fraction(5, 9)
    assert Fraction(3750, 100) * Fraction(24, 10) == 90 and 100 - 90 == 10
    assert 150 - 60 - 45 == 45
    assert Fraction(18, 10) / Fraction(3, 5) * Fraction(2, 5) == Fraction(12, 10)
    assert 225 - (240 - 36 + 16) == 5
    assert int((Fraction(525, 100) - Fraction(60, 100)) / Fraction(3, 4)) == 6
    assert Fraction(143, 220) == Fraction(65, 100)
    assert 320 * Fraction(65, 100) * Fraction(3, 8) == 78
    assert 3 * 24 + 2 * Fraction(75, 10) == 87 and 3 * 24 + 3 * Fraction(75, 10) == Fraction(945, 10)

    build_qr_png(d / "qr_m617.png", grade=6, week=10, test_no=2, topic="Kesir Ondalık Yüzde Problemleri", keys=keys, kazanimlar=["MAT.6.1.7"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "A", "D", "B", "C", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Gösterim Toplama",
      metin: [Bir kaba *#kesir("1", "2") L* elma suyu ve *0,35 L* üzüm suyu dökülüyor.],
      kok: [Oluşan karışım kaç litredir?],
      secenekler: (("A", [0,15]), ("B", [0,85]), ("C", [0,40]), ("D", [0,70])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [0,50 + 0,35 = *0,85 L*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Yüzdeden Kalan",
      metin: [*84 koltuklu* bir salonda koltukların *%25*'i boştur.],
      kok: [Salonda kaç koltuk *doludur*?],
      secenekler: (("A", [21]), ("B", [59]), ("C", [42]), ("D", [63])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Boş: 84 ÷ 4 = 21. Dolu: 84 − 21 = *63* koltuk.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Ondalık Bölme",
      metin: [*3,6 L* limonata, *0,3 L*'lik bardaklara tamamen doldurulacaktır.],
      kok: [Toplam kaç bardak tamamen dolar?],
      secenekler: (("A", [12]), ("B", [1,08]), ("C", [3,3]), ("D", [120])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3,6 ÷ 0,3 = 36 ÷ 3 = *12* bardak.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kesir Çıkarma",
      metin: [Bir deponun *#kesir("7", "9")*'u doludur. Kapasitesinin *#kesir("2", "9")*'u kadar su kullanılıyor.],
      kok: [Deponun kaçta kaçı dolu kalır?],
      secenekler: (
        ("A", [#kesir("2", "9")]), ("B", [#kesir("4", "9")]), ("C", [#kesir("5", "9")]), ("D", [1]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("7", "9") − #kesir("2", "9") = *#kesir("5", "9")*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Alışveriş",
      metin: [Kilogramı *37,50 TL* olan armuttan *2,4 kg* alınıp *100 TL* ödeniyor.],
      kok: [Alınacak para üstü kaç TL'dir?],
      secenekler: (("A", [10]), ("B", [90]), ("C", [25]), ("D", [62,50])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [37,50 × 2,4 = 90 TL. Para üstü: 100 − 90 = *10 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Yüzde ve Kesir",
      metin: [*150 taşın* *%40*'ı mavi, *#kesir("3", "10")*'u sarı, kalanı yeşildir.],
      kok: [Toplam kaç yeşil taş vardır?],
      secenekler: (("A", [60]), ("B", [105]), ("C", [90]), ("D", [45])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Mavi 60, sarı 45. Yeşil: 150 − 105 = *45* taş.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Parçadan Bütüne",
      metin: [Bir sulama kabının *#kesir("3", "5")*'inde *1,8 L* su bulunmaktadır.],
      kok: [Kabın *tam dolması* için kaç litre daha su gerekir?],
      secenekler: (("A", [1,08]), ("B", [1,2]), ("C", [3]), ("D", [0,6])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [1 parça = 1,8 ÷ 3 = 0,6 L. Kalan 2 parça = *1,2 L*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "İndirim Kıyaslama",
      metin: [Aynı çanta 1. mağazada *240 TL* üzerinden *%15 indirimli* ve *16 TL kargoludur*. 2. mağazada kargo dâhil *225 TL*'dir.],
      kok: [1. mağaza kaç TL *daha ucuzdur*?],
      secenekler: (("A", [16]), ("B", [21]), ("C", [5]), ("D", [36])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [240 − 36 + 16 = 220 TL. Fark: 225 − 220 = *5 TL*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Tam Parça",
      metin: [*5,25 m* kurdelenin *0,60 m*'si ayrılıyor. Kalanından *#kesir("3", "4") m*'lik parçalar kesiliyor.],
      kok: [En fazla kaç *tam* parça elde edilir?],
      secenekler: (("A", [7]), ("B", [6,2]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4,65 ÷ 0,75 = 6,2 → *6* tam parça.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yüzde Bulma",
      metin: [*2,2 kg* hamurun *1,43 kg*'ı kurabiye yapımında kullanılıyor.],
      kok: [Hamurun *yüzde kaçı* kullanılmıştır?],
      secenekler: (("A", [%35]), ("B", [%65]), ("C", [%77]), ("D", [%6,5])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [143 ÷ 220 = 0,65 = *%65*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Ardışık Dağıtım",
      metin: [*320 kitabın* ilk gün *%35*'i, ikinci gün kalanların *#kesir("5", "8")*'i dağıtılıyor.],
      kok: [Son durumda kaç kitap kalır?],
      secenekler: (("A", [8]), ("B", [130]), ("C", [78]), ("D", [208])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [1. gün sonrası: 320 − 112 = 208. 2. gün sonrası: 208 × #kesir("3", "8") = *78*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Kampanya Bütçesi",
      metin: [Rozetin tanesi *7,50 TL*'dir. Her tam *dörtlü gruba %20 indirim* uygulanır; kalanlar tam fiyatlıdır. Bütçe *91,50 TL*'dir.],
      kok: [En fazla kaç rozet alınabilir?],
      secenekler: (("A", [14]), ("B", [12]), ("C", [15]), ("D", [16])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 dörtlü = 30 × 0,8 = 24 TL. 3 dörtlü + 2 tekli = 72 + 15 = 87 TL → *14* rozet.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "2",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Kesir, Ondalık ve Yüzde • MAT.6.1.7",
    keys: keys, qr_path: "/m617/qr_m617.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.7", "dir": "m617", "grade": 6, "order": 2,
        "title": "6. Sınıf Matematik - Kesir, Ondalık ve Yüzde Problemleri - Yaprak Test 02",
        "outcome": "MAT.6.1.7. Gerçek yaşam durumlarında karşılaşılan kesir, ondalık ve yüzde gösterimleri ile ilgili dört işlem gerektiren problemleri çözebilme",
        "studentFile": "6_Sinif_MAT617_Kesir_Ondalik_Yuzde_Problem_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT617_Kesir_Ondalik_Yuzde_Problem_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Kesir, Ondalık ve Yüzde Problemleri (MAT.6.1.7) — Farklı gösterimleri toplama, ondalık bölme, alışveriş ve para üstü, parçadan bütüne, indirim ve kargo kıyaslama, tam parça, yüzde bulma, ardışık dağıtım ve kampanya bütçesi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m618() -> dict:
    d = ROOT / "m618"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "B", "C", "A", "D", "C", "A", "D", "B"]
    assert_key_balance("MAT.6.1.8", keys)

    assert round((9.1 - 2.3) * 10) == 68
    assert max(812, 820, 815, 818) == 820
    assert 145 + 160 - 25 == 280
    assert 3040 - 1900 - 570 == 570
    assert (780 - 40) // 85 == 8
    assert 135 // 15 + 1 == 10
    assert 8 * 310 + 7 * 3 == 2501
    assert 500 - round(360 * 0.65) - 260 == 6

    write_svg(d, "m618_s3.svg", ruler_mm_svg())
    write_svg(d, "m618_s6.svg", overlap_wood_svg())

    build_qr_png(d / "qr_m618.png", grade=6, week=12, test_no=4, topic="Uzunluk Ölçme Birimleri", keys=keys, kazanimlar=["MAT.6.1.8"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "B", "C", "A", "D", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }
  let sw = if is_ogretmen { 48mm } else { 55mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Uygun Birim",
      metin: [Kalınlığı *1 cm ile 2 cm* arasında olan bir kitap için ölçüm sonucu *18* olarak yazılmıştır.],
      kok: [Kullanılan ölçü birimi aşağıdakilerden hangisidir?],
      secenekler: (("A", [km]), ("B", [m]), ("C", [mm]), ("D", [dm])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [18 *mm* = 1,8 cm (1 ile 2 cm arasında).],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "hm → m",
      metin: [Bir yürüyüş parkurunun uzunluğu *6,7 hm*'dir.],
      kok: [Bu parkur kaç metredir?],
      secenekler: (("A", [670]), ("B", [67]), ("C", [6700]), ("D", [0,67])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [1 hm = 100 m → 6,7 × 100 = *670 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Cetvel Okuma",
      metin: [Bir kalemin uçları cetvelde *2,3 cm* ve *9,1 cm* çizgilerine denk gelmektedir.],
      gorsel: image("/m618/m618_s3.svg", width: sw),
      kok: [Kalemin uzunluğu kaç *milimetredir*?],
      secenekler: (("A", [6,8]), ("B", [91]), ("C", [114]), ("D", [68])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [9,1 − 2,3 = 6,8 cm = *68 mm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eş Değer Ölçü",
      metin: [Bir kumaş rulosunda *430 cm* kumaş bulunmaktadır.],
      kok: [Aşağıdaki etiketlerden hangisi aynı uzunluğu gösterir?],
      secenekler: (
        ("A", [4,3 dam]), ("B", [43 dm]), ("C", [430 mm]), ("D", [0,043 km]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [430 cm ÷ 10 = *43 dm*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Karşılaştırma",
      metin: [Dört bisiklet rotasının uzunlukları farklı birimlerle aşağıda verilmiştir.],
      kok: [En uzun rota hangisidir?],
      secenekler: (
        ("A", [0,812 km]), ("B", [82 dam]), ("C", [8,15 hm]), ("D", [818 m]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Metreye çevrilirse: 812, *820*, 815, 818 → en uzun *82 dam*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Örtüşen Çıta",
      metin: [*1,45 m* ve *16 dm* uzunluğundaki iki çıta, *25 cm* üst üste gelecek biçimde birleştiriliyor.],
      gorsel: image("/m618/m618_s6.svg", width: sw),
      kok: [Birleşik uzunluk kaç santimetredir?],
      secenekler: (("A", [305]), ("B", [330]), ("C", [280]), ("D", [120])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [145 + 160 − 25 = *280 cm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Kalan Yol",
      metin: [*3,04 km*'lik yolun önce *19 hm*'si, ardından *57 dam*'si yürünüyor.],
      kok: [Geriye kaç metre yol kalır?],
      secenekler: (("A", [570]), ("B", [1140]), ("C", [1710]), ("D", [2470])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3040 − 1900 − 570 = *570 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Boşluklu Raf",
      metin: [*78 cm* rafın sağ ve solunda *2'şer cm* boşluk bırakılıyor. Kutuların genişliği *85 mm*'dir.],
      kok: [Yan yana en fazla kaç kutu sığar?],
      secenekler: (("A", [9]), ("B", [10]), ("C", [7]), ("D", [8])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Kullanılabilir: 74 cm = 740 mm. 740 ÷ 85 ≈ 8,7 → *8* kutu.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ölçüt Sınırı",
      metin: [Bir makine *0,056 m*'den *kalın* paketleri geri çeviriyor.],
      kok: [Aşağıdaki paketlerden hangisi geri çevrilir?],
      secenekler: (
        ("A", [54 mm]), ("B", [5,6 cm]), ("C", [0,57 dm]), ("D", [0,05 m]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Sınır 56 mm. A=54, B=56, *C=57 mm > 56*, D=50 mm.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Aralık ve İşaret",
      metin: [*1,35 hm* uzunluğundaki düz yolun iki ucuna ve aralarına *15 m* aralıklarla işaret konuluyor.],
      kok: [Toplam kaç işaret gerekir?],
      secenekler: (("A", [10]), ("B", [9]), ("C", [8]), ("D", [11])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [135 ÷ 15 = 9 aralık. İki uç dâhil: 9 + 1 = *10* işaret.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Kesim Kaybı",
      metin: [Bir tahta *8 eş parçaya* ayrılıyor. Her parça *31 cm* olacak ve her kesimde *3 mm* kayıp yaşanacaktır.],
      kok: [Başlangıçtaki tahta *en az* kaç milimetre olmalıdır?],
      secenekler: (("A", [2480]), ("B", [2483]), ("C", [2504]), ("D", [2501])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [8 parça için *7* kesim: 8×310 + 7×3 = 2480 + 21 = *2501 mm*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Adım ve Hedef",
      metin: [Gidiş *360 adım* (her adım *65 cm*), dönüş *2,6 hm* ve toplam hedef *0,5 km*'dir.],
      kok: [Hedefe ulaşmak için kaç metre daha yürünmelidir?],
      secenekler: (("A", [26]), ("B", [6]), ("C", [240]), ("D", [266])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Gidiş 234 m, dönüş 260 m. 500 − 234 − 260 = *6 m*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Uzunluk Ölçme • MAT.6.1.8",
    keys: keys, qr_path: "/m618/qr_m618.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.8", "dir": "m618", "grade": 6, "order": 4,
        "title": "6. Sınıf Matematik - Uzunluk Ölçme Birimleri - Yaprak Test 04",
        "outcome": "MAT.6.1.8. Karşılaştığı günlük hayat ya da matematiksel durumlarda standart uzunluk ölçme birimlerini değerlendirebilme",
        "studentFile": "6_Sinif_MAT618_Uzunluk_Olcme_Birimleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT618_Uzunluk_Olcme_Birimleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Standart Uzunluk Ölçme Birimleri (MAT.6.1.8) — Uygun birim seçimi, km–hm–dam–m–dm–cm–mm dönüşümleri, cetvel okuma, örtüşen çıta, boşluklu raf yerleşimi, işaret-aralık ayrımı, kesim kaybı ve adım hedefi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m651() -> dict:
    d = ROOT / "m651"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "A", "C", "D", "A", "C", "B", "A", "D", "B", "C"]
    assert_key_balance("MAT.6.5.1", keys)

    assert 53 - 14 - 22 == 17
    assert sum(1 for x in [0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4] if x >= 2) == 7
    assert 43 - 24 == 19
    assert (32 + 38 + 41 + 49) // 4 == 40
    assert (52 + 55) / 2 == 53.5
    assert 5 * 26 - (20 + 23 + 25 + 30) == 32
    assert sorted([20, 23, 25, 30, 32])[2] == 25
    assert sorted([60, 64, 66, 68, 72])[2] - sorted([27, 60, 64, 66, 68])[2] == 2 and 72 - 60 == 12

    write_svg(d, "m651_s5.svg", dot_plot_svg([0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4], title="Tamamlanan Yapboz Sayısı"))
    write_svg(d, "m651_s6.svg", stem_leaf_svg())
    write_svg(d, "m651_s7.svg", bar_chart_svg(["1. Gün", "2. Gün", "3. Gün", "4. Gün"], [32, 38, 41, 49], title="Günlük Oyuncak Üretimi", y_max=60))
    write_svg(d, "m651_s10.svg", bar_chart_svg(["Drama", "Koro", "Dans", "Ritim"], [27, 24, 30, 25], title="Toplam Oy (Uygunluk Tablosu ile)", y_max=36, color="#0F766E"))

    build_qr_png(d / "qr_m651.png", grade=6, week=14, test_no=3, topic="Kategorik ve Kesikli Veri", keys=keys, kazanimlar=["MAT.6.5.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "A", "C", "D", "A", "C", "B", "A", "D", "B", "C")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 45mm } else { 53mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Araştırma Sorusu",
      metin: [Bir araştırmacı 6. sınıf öğrencilerinin kitap tercihlerini incelemek istemektedir.],
      kok: [Aşağıdaki sorulardan hangisi *kategorik* veri toplar?],
      secenekler: (
        ("A", [Haftada kaç kitap okursunuz?]), ("B", [Kitaplığınızda kaç kitap var?]),
        ("C", [Bu ay kaç kitap aldınız?]), ("D", [En sevdiğiniz kitap türü hangisidir?]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Tür adları sözel kategoridir → *En sevdiğiniz kitap türü hangisidir?*],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Tarafsız Anket",
      metin: [Öğrencilerin *geçen haftaki* bisiklet kullanım günleri araştırılmaktadır.],
      kok: [En uygun anket sorusu hangisidir?],
      secenekler: (
        ("A", [Bisiklet sürmek harika değil mi?]), ("B", [Geçen hafta kaç gün bisiklet sürdünüz?]),
        ("C", [Bisiklet ve pateni seviyor musunuz?]), ("D", [Sık sık bisiklet sürer misiniz?]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Yönlendirmesiz, net zaman aralıklı ve sayılabilir: *B*.],
      islem_alani: 16pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Veri Türü",
      metin: [Bir turnuvada oyuncuların *forma numaraları* ve attıkları *gol sayıları* kaydediliyor.],
      kok: [Bu iki bilginin veri türleri sırasıyla hangisidir?],
      secenekler: (
        ("A", [Kategorik – kesikli]), ("B", [Kesikli – kategorik]),
        ("C", [İkisi de kesikli]), ("D", [İkisi de kategorik]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Forma numarası kimlik etiketidir (*kategorik*); gol sayısı sayımdır (*kesikli*).],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Eksik Sıklık",
      metin: [*53 katılımcının* her biri yalnız bir etkinlik seçmiştir: Satranç *14*, Resim *?*, Müzik *22*.],
      kok: [Resim etkinliğini kaç kişi seçmiştir?],
      secenekler: (("A", [14]), ("B", [22]), ("C", [17]), ("D", [36])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [53 − (14 + 22) = *17* kişi.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Nokta Grafiği",
      metin: [Her nokta bir çocuğu göstermek üzere tamamlanan yapboz sayıları verilmiştir.],
      gorsel: image("/m651/m651_s5.svg", width: sw),
      kok: [*En az 2 yapboz* tamamlayan kaç çocuk vardır?],
      secenekler: (("A", [4]), ("B", [3]), ("C", [6]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [4 + 2 + 1 = *7* çocuk.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kök-Yaprak",
      metin: [Kök-yaprak gösteriminde 7 günde üretilen oyuncak sayıları yer almaktadır.],
      gorsel: image("/m651/m651_s6.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Bu verilerin *açıklığı* kaçtır?],
      secenekler: (("A", [19]), ("B", [43]), ("C", [2]), ("D", [7])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [En büyük 43, en küçük 24 → 43 − 24 = *19*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Ortalama",
      metin: [Bir atölyenin 4 günlük oyuncak üretimi sütun grafiğinde verilmiştir.],
      gorsel: image("/m651/m651_s7.svg", width: sw),
      kok: [Günlük ortalama üretim kaç oyuncaktır?],
      secenekler: (("A", [39,5]), ("B", [80]), ("C", [40]), ("D", [160])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [(32 + 38 + 41 + 49) ÷ 4 = 160 ÷ 4 = *40*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Ortanca",
      metin: [Altı grubun topladığı kozalak sayıları: *59, 46, 61, 48, 55, 52*.],
      kok: [Bu veri grubunun *ortancası* kaçtır?],
      secenekler: (("A", [52]), ("B", [53,5]), ("C", [54,5]), ("D", [55])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Sıralı: 46, 48, *52, 55*, 59, 61. (52+55)÷2 = *53,5*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Tepe Değer",
      metin: [
        Doğru cevap sayıları ve sıklıkları:
        #v(3pt)
        #table(
          columns: (1fr, 1fr, 1fr, 1fr, 1fr),
          align: center + horizon, inset: 2.5pt, stroke: 0.6pt + rgb("#94A3B8"),
          fill: (c, r) => if r == 0 { rgb("#EEF2FF") } else { white },
          [*Puan*], [10], [11], [12], [13],
          [*Sıklık*], [3], [8], [5], [2],
        )
      ],
      kok: [Bu veri grubunun *tepe değeri (modu)* kaçtır?],
      secenekler: (("A", [11]), ("B", [8]), ("C", [12]), ("D", [13])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [En yüksek sıklık 8'dir; karşılık gelen veri *11*'dir.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Grafikle Karar",
      metin: [Oturum oyları: Drama (23–4), Koro (14–10), Dans (9–21), Ritim (12–13). *Her oturumda en az 10 oy* alanlardan toplamı en yüksek olan seçilecektir.],
      gorsel: image("/m651/m651_s10.svg", width: if is_ogretmen { 44mm } else { 51mm }),
      kok: [Hangi etkinlik seçilir?],
      secenekler: (("A", [Drama]), ("B", [Koro]), ("C", [Dans]), ("D", [Ritim])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Drama ve Dans elenir. Koro = 24, *Ritim = 25* → *Ritim*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Veri",
      metin: [5 günlük bilet satış ortalaması *26*'dır. İlk 4 gün *20, 23, 25 ve 30* bilet satılmıştır.],
      kok: [Son günün satışı ve 5 günün ortancası sırasıyla kaçtır?],
      secenekler: (
        ("A", [32 – 26]), ("B", [32 – 25]), ("C", [26 – 25]), ("D", [32 – 27,5]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [130 − 98 = *32*. Sıralı: 20, 23, *25*, 30, 32 → *32 – 25*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Hatalı Veri",
      metin: [İzleyici sayıları *27, 60, 64, 66, 68* kaydedilmiş; ilk değerin aslında *72* olduğu anlaşılmıştır.],
      kok: [Düzeltmeyle *ortanca artış miktarı* ve *yeni açıklık* sırasıyla kaçtır?],
      secenekler: (
        ("A", [0 – 41]), ("B", [0 – 12]), ("C", [2 – 12]), ("D", [2 – 45]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Eski ortanca 64. Yeni: 60, 64, *66*, 68, 72 → artış *2*, açıklık 72−60 = *12*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "5", test: "3",
    konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
    alt_konu: "Orta Düzey • Kategorik ve Kesikli Veri • MAT.6.5.1",
    keys: keys, qr_path: "/m651/qr_m651.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.5.1", "dir": "m651", "grade": 6, "order": 3,
        "title": "6. Sınıf Matematik - Kategorik ve Nicel (Kesikli) Veri Dağılımları - Yaprak Test 03",
        "outcome": "MAT.6.5.1. Kategorik veya nicel (kesikli) veri ile çalışabilme ve veriye dayalı karar verebilme",
        "studentFile": "6_Sinif_MAT651_Kategorik_Kesikli_Veri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT651_Kategorik_Kesikli_Veri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Kategorik ve Nicel (Kesikli) Veri Dağılımları (MAT.6.5.1) — Araştırma sorusu, tarafsız anket, veri türü, eksik sıklık, nokta grafiği, kök-yaprak ve açıklık, ortalama/ortanca/tepe değer, sütun grafiğiyle karar ve hatalı veri düzeltme orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    items = [build_m617(), build_m618(), build_m651()]
    print(f"G6-C hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
