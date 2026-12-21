#!/usr/bin/env python3
"""G5-B Üretici: MAT.5.3.4, MAT.5.3.5, MAT.5.3.6 (3 Test / 6 PDF / 36 Özgün Soru)."""
from __future__ import annotations

from collections import Counter
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import polygon_svg, rays_angles_svg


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


def reg_poly(n: int, r: float = 34.0, start_deg: float = -90.0) -> list[tuple[float, float]]:
    return [(r * math.cos(math.radians(start_deg + i * 360.0 / n)), r * math.sin(math.radians(start_deg + i * 360.0 / n))) for i in range(n)]


def parallel_lines_svg(with_transversal: bool = False, w=175, h=64) -> str:
    parts = [
        f'<line x1="18" y1="20" x2="{w-18}" y2="20" stroke="{INDIGO}" stroke-width="1.5"/>',
        f'<line x1="18" y1="44" x2="{w-18}" y2="44" stroke="{TEAL}" stroke-width="1.5"/>',
    ]
    if with_transversal:
        parts.append(f'<line x1="64" y1="6" x2="112" y2="58" stroke="{ROSE}" stroke-width="1.5"/>')
        parts.append(svg_text(119, 52, "68°", size=6.6, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def four_line_configs_svg() -> str:
    w, h = 210, 56
    parts = []
    # A: 3 paralel
    for dy in (16, 28, 40):
        parts.append(f'<line x1="10" y1="{dy}" x2="46" y2="{dy}" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(svg_text(28, 49, "I", size=6.6, fill=SLATE_DARK, weight=800))
    # B: 2 paralel + 1 kesen (2 nokta)
    parts.append(f'<line x1="60" y1="20" x2="98" y2="20" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(f'<line x1="60" y1="36" x2="98" y2="36" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(f'<line x1="68" y1="10" x2="90" y2="44" stroke="{ROSE}" stroke-width="1.2"/>')
    parts.append(svg_text(79, 49, "II", size=6.6, fill=SLATE_DARK, weight=800))
    # C: Tek merkez (1 nokta)
    parts.append(f'<line x1="112" y1="28" x2="148" y2="28" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(f'<line x1="116" y1="12" x2="144" y2="42" stroke="{TEAL}" stroke-width="1.2"/>')
    parts.append(f'<line x1="144" y1="12" x2="116" y2="42" stroke="{ROSE}" stroke-width="1.2"/>')
    parts.append(svg_text(130, 49, "III", size=6.6, fill=SLATE_DARK, weight=800))
    # D: Üçgen (3 nokta)
    parts.append(f'<line x1="162" y1="36" x2="200" y2="36" stroke="{INDIGO}" stroke-width="1.2"/>')
    parts.append(f'<line x1="164" y1="40" x2="184" y2="10" stroke="{TEAL}" stroke-width="1.2"/>')
    parts.append(f'<line x1="198" y1="40" x2="178" y2="10" stroke="{ROSE}" stroke-width="1.2"/>')
    parts.append(svg_text(181, 49, "IV", size=6.6, fill=SLATE_DARK, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def build_m534() -> dict:
    d = ROOT / "m534"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "C", "B"]
    assert_key_balance("MAT.5.3.4", keys)
    assert 90 - 29 == 61 and 180 - 117 == 63 and 2 * (180 - 128) == 104 and (180 - 104) - 41 == 35

    write_svg(d, "m534_s1.svg", parallel_lines_svg(False))
    write_svg(d, "m534_s3.svg", rays_angles_svg([(0, ""), (47, "")], double_lines=True, arcs=[(0, 47, "47°", ROSE), (180, 227, "?", TEAL)], w=165, h=76))
    write_svg(d, "m534_s4.svg", rays_angles_svg([(0, "A"), (37, "B"), (104, "C"), (180, "D")], arcs=[(0, 37, "boyalı", ROSE)], w=175, h=76))
    write_svg(d, "m534_s5.svg", rays_angles_svg([(0, ""), (29, ""), (90, "")], arcs=[(0, 29, "29°", ROSE), (29, 90, "?", TEAL)], w=160, h=76))
    write_svg(d, "m534_s6.svg", rays_angles_svg([(0, ""), (117, ""), (180, "")], arcs=[(0, 117, "?", TEAL), (117, 180, "63°?", ROSE)] if False else [(117, 180, "?", TEAL), (0, 117, "117°", ROSE)], w=175, h=76))
    write_svg(d, "m534_s7.svg", parallel_lines_svg(True))
    write_svg(d, "m534_s8.svg", rays_angles_svg([(0, ""), (52, ""), (131, "")], double_lines=True, w=155, h=74))
    write_svg(d, "m534_s10.svg", rays_angles_svg([(0, ""), (52, "")], double_lines=True, arcs=[(52, 180, "128°", INDIGO), (0, 52, "?", ROSE), (180, 232, "?", ROSE)], w=170, h=78))
    write_svg(d, "m534_s11.svg", rays_angles_svg([(0, ""), (41, ""), (104, ""), (180, "")], arcs=[(0, 41, "41°", INDIGO), (41, 104, "63°", TEAL), (104, 180, "?", ROSE)], w=180, h=78))
    write_svg(d, "m534_s12.svg", four_line_configs_svg())

    build_qr_png(d / "qr_m534.png", grade=5, week=4, test_no=1, topic="İki ve Üç Doğru Durumları", keys=keys, kazanimlar=["MAT.5.3.4"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "D", "C", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 42mm } else { 49mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Paralellik",
      metin: [Tren raylarının iki doğrusal izi düzlem boyunca her iki yönde uzatılıyor.],
      gorsel: image("/m534/m534_s1.svg", width: sw),
      kok: [Bu iki doğrunun birbirine göre durumu nedir?],
      secenekler: (("A", [Kesişen]), ("B", [Paralel]), ("C", [Çakışık]), ("D", [Dik])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Aralıkları sabit, ortak noktaları yoktur → *paralel*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çakışıklık",
      metin: [Aynı doğru üzerindeki P, R ve S noktaları kullanılarak *PR ve RS doğruları* farklı renklerle çiziliyor.],
      kok: [Bu iki doğrunun kaç ortak noktası vardır?],
      secenekler: (("A", [0]), ("B", [1]), ("C", [2]), ("D", [Sonsuz])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Üç nokta doğrudaş olduğundan doğrular çakışır → *sonsuz* ortak nokta.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Ters Açı",
      metin: [İki doğru kesişmektedir. Bir açıklık *47°* ölçülüyor.],
      gorsel: image("/m534/m534_s3.svg", width: if is_ogretmen { 39mm } else { 46mm }),
      kok: [Karşısındaki ters açı kaç derecedir?],
      secenekler: (("A", [47°]), ("B", [43°]), ("C", [133°]), ("D", [94°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ters açıların ölçüleri eşittir: *47°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Komşu Açı",
      metin: [Ortak O başlangıçlı OA, OB, OC ve OD ışınlarından *∠AOB* boyalıdır.],
      gorsel: image("/m534/m534_s4.svg", width: sw),
      kok: [Aşağıdakilerden hangisi ∠AOB açısına *komşudur*?],
      secenekler: (("A", [∠AOC]), ("B", [∠COD]), ("C", [∠BOC]), ("D", [∠AOD])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [OB ışını ortak, iç bölgeleri ayrık olan açı *∠BOC*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Tümler Açı",
      metin: [90° dik köşeli bir rafı destek çubuğu iki açıya ayırıyor; küçük açı *29°*'dir.],
      gorsel: image("/m534/m534_s5.svg", width: if is_ogretmen { 39mm } else { 45mm }),
      kok: [Büyük açı kaç derecedir?],
      secenekler: (("A", [151°]), ("B", [58°]), ("C", [61°]), ("D", [71°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [90° − 29° = *61°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Bütünler Açı",
      metin: [Açılır köprünün kolu yatay doğruyla bir tarafta *117°*'lik açı oluşturuyor.],
      gorsel: image("/m534/m534_s6.svg", width: sw),
      kok: [Diğer taraftaki komşu bütünler açı kaç derecedir?],
      secenekler: (("A", [63°]), ("B", [73°]), ("C", [27°]), ("D", [117°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [180° − 117° = *63°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Düzlem Bölgesi",
      metin: [İki paralel doğruyu üçüncü bir doğru kesiyor.],
      gorsel: image("/m534/m534_s7.svg", width: sw),
      kok: [Bu üç doğru düzlemi toplam kaç bölgeye ayırır?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Paraleller 3 şerit yapar; kesen her birini ikiye böler → *6* bölge.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Kesişen Doğrular",
      metin: [Üç doğru aynı merkezden geçmektedir. Bu doğrulardan *biri siliniyor*.],
      gorsel: image("/m534/m534_s8.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Merkez etrafındaki açı bölgesi sayısı nasıl değişir?],
      secenekler: (
        ("A", [1 azalır]), ("B", [2 azalır]), ("C", [3 azalır]), ("D", [Değişmez]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [3 doğru 6 bölge, 2 doğru 4 bölge oluşturur → *2 azalır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Üç Doğru",
      metin: [Üç farklı doğrusal yolun *her çifti* ayrı bir noktada kesişmektedir.],
      kok: [Kesişim noktası ve kapalı üçgensel bölge sayıları sırasıyla kaçtır?],
      secenekler: (("A", [3 ve 1]), ("B", [3 ve 3]), ("C", [2 ve 1]), ("D", [1 ve 3])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Üçgen kenar doğruları *3* noktada kesişir ve *1* kapalı üçgen oluşturur.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Ters ve Bütünler",
      metin: [Kesişen iki doğrunun oluşturduğu geniş açı *128°*'dir. İki dar bölgeye çiçek ekilecektir.],
      gorsel: image("/m534/m534_s10.svg", width: if is_ogretmen { 40mm } else { 47mm }),
      kok: [İki dar açının ölçüleri toplamı kaç derecedir?],
      secenekler: (("A", [52°]), ("B", [64°]), ("C", [128°]), ("D", [104°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Bir dar açı = 180° − 128° = 52°. İki dar açı = 52° + 52° = *104°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Üçlü Açı",
      metin: [Doğru açı (180°) üzerindeki üç komşu açıdan ikisi *41°* ve *63°*'dir.],
      gorsel: image("/m534/m534_s11.svg", width: sw),
      kok: [En büyük ve en küçük açı arasındaki fark kaç derecedir?],
      secenekler: (("A", [22°]), ("B", [28°]), ("C", [35°]), ("D", [76°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [3. açı = 180° − (41°+63°) = 76°. Fark = 76° − 41° = *35°*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Ters Çıkarım",
      metin: [Düzlemde üç farklı doğru *tam 2 farklı noktada* kesişmektedir.],
      gorsel: image("/m534/m534_s12.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Hangi düzenek bu bilgiye uygundur?],
      secenekler: (("A", [I]), ("B", [II]), ("C", [III]), ("D", [IV])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Kesişim sayıları: I→0, *II→2*, III→1, IV→3.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "1",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • İki ve Üç Doğru Açıları • MAT.5.3.4",
    keys: keys, qr_path: "/m534/qr_m534.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.4", "dir": "m534", "grade": 5, "order": 1,
        "title": "5. Sınıf Matematik - İki ve Üç Doğrunun Durumları ve Açılar - Yaprak Test 01",
        "outcome": "MAT.5.3.4. Düzlemde iki veya üç doğrunun birbirine göre durumuna bağlı olarak oluşabilecek açılara dair çıkarım yapabilme",
        "studentFile": "5_Sinif_MAT534_Dogrular_ve_Acilar_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT534_Dogrular_ve_Acilar_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "İki ve Üç Doğrunun Durumları ve Açılar (MAT.5.3.4) — Paralel/kesişen/çakışık doğrular, ters/komşu/tümler/bütünler açılar, düzlem bölgeleri ve üç doğrunun kesişim sayıları orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m535() -> dict:
    d = ROOT / "m535"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "D", "C", "B", "A", "C", "B", "A", "D"]
    assert_key_balance("MAT.5.3.5", keys)

    write_svg(d, "m535_s1.svg", polygon_svg([(0, 3), (5, 3), (5, 0), (0, 0)], labels=["A", "B", "C", "D"], closed=False, h=70))
    write_svg(d, "m535_s3.svg", polygon_svg(reg_poly(6, 30, 0), labels=["E", "F", "G", "H", "J", "K"], h=74))
    write_svg(d, "m535_s4.svg", polygon_svg(reg_poly(5, 30, -90), labels=["P", "R", "S", "T", "U"], h=74))
    write_svg(d, "m535_s6.svg", polygon_svg([(0, 4), (3, 4), (7, 4), (7, 0), (0, 0)], labels=["A", "B", "C", "D", "E"], h=70))
    write_svg(d, "m535_s7.svg", polygon_svg(reg_poly(8, 32, -90), labels=["A", "B", "C", "D", "E", "F", "G", "H"], diagonals=[(0, 2), (0, 3), (0, 4), (0, 6)], h=78))
    write_svg(d, "m535_s9.svg", svg_wrap(175, 76,
        f'<polygon points="28,58 92,58 92,20 28,20" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.3"/>'
        f'<polygon points="92,58 148,38 92,20" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.3"/>'
        f'<line x1="92" y1="20" x2="92" y2="58" stroke="{ROSE}" stroke-width="2.2"/>'
        + svg_text(22, 62, "A", size=6.8) + svg_text(92, 66, "B", size=6.8)
        + svg_text(92, 12, "C", size=6.8) + svg_text(22, 14, "D", size=6.8) + svg_text(155, 38, "E", size=6.8)))
    write_svg(d, "m535_s10.svg", polygon_svg(reg_poly(7, 30, -90), labels=["A", "B", "C", "D", "E", "F", "G"], diagonals=[(0, 3)], h=76))
    write_svg(d, "m535_s12.svg", polygon_svg(reg_poly(5, 30, -90), labels=["K", "N", "L", "P", "M"], h=76))

    build_qr_png(d / "qr_m535.png", grade=5, week=5, test_no=2, topic="Çokgenler ve Temel Elemanlar", keys=keys, kazanimlar=["MAT.5.3.5"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "C", "B", "A", "C", "B", "A", "D")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 39mm } else { 46mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Kapalı Şekil",
      metin: [AB, BC ve CD parçalarıyla çizilen tel çerçevenin bir kenarı eksiktir.],
      gorsel: image("/m535/m535_s1.svg", width: sw),
      kok: [Hangi doğru parçası eklenirse dörtgen tamamlanır?],
      secenekler: (("A", [AC]), ("B", [BD]), ("C", [DA]), ("D", [BC])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Açık uçlar D ve A'dır; kapanma için *DA* eklenir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Çokgen Tanımı",
      metin: [Bir tasarımcı yalnız *çokgen* biçimli etiketleri ayıracaktır.],
      kok: [Aşağıdakilerden hangisi bir çokgendir?],
      secenekler: (("A", [Üçgen]), ("B", [Açık zikzak]), ("C", [Yarım daire]), ("D", [Çember])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Çokgen kapalıdır ve yalnız doğru parçalarından oluşur: *Üçgen*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Köşe",
      metin: [EFGHJK altıgeninde EF ve FG kenarlarının birleştiği yere vida takılacaktır.],
      gorsel: image("/m535/m535_s3.svg", width: sw),
      kok: [Vida hangi köşeye takılır?],
      secenekler: (("A", [E]), ("B", [G]), ("C", [H]), ("D", [F])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [EF ile FG kenarlarının ortak ucu *F* köşesidir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Adlandırma",
      metin: [Kalem P'den başlayıp saat yönünün tersinde tüm kenarları bir kez izliyor.],
      gorsel: image("/m535/m535_s4.svg", width: sw),
      kok: [Bu beşgenin doğru adlandırması hangisidir?],
      secenekler: (("A", [PSRTU]), ("B", [PUTSR]), ("C", [PRTSU]), ("D", [PTUSR])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Ardışık köşeler sırayla izlenmelidir: *PUTSR*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "İç Açı",
      metin: [KLMNP beşgeninde KL kenarı L'den Q'ya uzatılıyor. L köşesinin *iç bölgesine* süs konacaktır.],
      kok: [Hangi açı beşgenin iç açısıdır?],
      secenekler: (("A", [∠QLM]), ("B", [∠LKM]), ("C", [∠KML]), ("D", [∠KLM])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Köşe L, komşu kenarlar LK ve LM → iç açı *∠KLM*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Kenar Sayma",
      metin: [Çerçevenin alt kenarı üzerine *B* işareti konmuştur (A, B ve C aynı doğru üzerindedir).],
      gorsel: image("/m535/m535_s6.svg", width: sw),
      kok: [Bu çerçeve gerçekte kaç kenarlı bir çokgendir?],
      secenekler: (("A", [3]), ("B", [5]), ("C", [4]), ("D", [6])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [B'de yön değişmez; AC tek kenardır → *4* kenarlıdır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Eksik Köşegen",
      metin: [Sekizgende A köşesinden çizilen köşegenler *AC, AD, AE ve AG*'dir; biri unutulmuştur.],
      gorsel: image("/m535/m535_s7.svg", width: sw),
      kok: [Unutulan köşegen aşağıdakilerden hangisidir?],
      secenekler: (("A", [AB]), ("B", [AF]), ("C", [AH]), ("D", [BH])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [A'nın komşuları B ve H'dir; eksik hedef F → *AF*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Uzantı Kesişimi",
      metin: [KLMN yamuğunun KN ve LM kenarları uzatıldığında dışarıda *T* noktasında buluşuyor.],
      kok: [Hangisi asıl yamuğun köşesi *değildir*?],
      secenekler: (("A", [T]), ("B", [K]), ("C", [M]), ("D", [N])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Kapalı sınır KLMN'dir; *T* uzantıların kesişimidir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Ortak Kenar",
      metin: [ABCD dörtgeni ile BEC üçgeni şeklindeki iki bahçe ortak çitle ayrılıyor.],
      gorsel: image("/m535/m535_s9.svg", width: sw),
      kok: [Ortak çit hangi doğru parçasıdır?],
      secenekler: (("A", [AB]), ("B", [CE]), ("C", [BC]), ("D", [CD])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Her iki kapalı şeklin sınırında da *BC* bulunur.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Köşegenle Kesim",
      metin: [ABCDEFG yedigeni *AD* köşegeni boyunca kesilerek iki parçaya ayrılıyor.],
      gorsel: image("/m535/m535_s10.svg", width: sw),
      kok: [Hangi iki çokgen elde edilir?],
      secenekler: (
        ("A", [Üçgen–altıgen]), ("B", [Dörtgen–beşgen]),
        ("C", [İki dörtgen]), ("D", [Üçgen–beşgen]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [ABCD (*dörtgen*) ve ADEFG (*beşgen*).],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Beşgen Kurma",
      metin: [A(1,1)→B(5,1)→C(5,4)→D(3,4) kırık çizgisine bir nokta eklenip A'ya dönülecektir: \ P(1,3), R(1,4), S(3,1), T(5,2).],
      kok: [Hangi nokta *kesişmesiz gerçek bir beşgen* oluşturur?],
      secenekler: (("A", [P]), ("B", [R]), ("C", [S]), ("D", [T])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [R doğrudaş (dörtgen), S ve T kenar üzerindedir; *P* beş gerçek köşe yapar.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Köşegen Çifti",
      metin: [Bir beşgenin ardışık köşeleri *K, N, L, P, M* sırasındadır.],
      gorsel: image("/m535/m535_s12.svg", width: sw),
      kok: [Hangi seçenekteki *her iki* doğru parçası da köşegendir?],
      secenekler: (
        ("A", [KN – LP]), ("B", [NM – MK]), ("C", [KP – PM]), ("D", [KL – NP]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [K–L ve N–P ardışık olmayan köşelerdir: *KL – NP*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "2",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çokgenler ve Elemanları • MAT.5.3.5",
    keys: keys, qr_path: "/m535/qr_m535.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.5", "dir": "m535", "grade": 5, "order": 2,
        "title": "5. Sınıf Matematik - Çokgenler ve Çember - Yaprak Test 02",
        "outcome": "MAT.5.3.5. Çokgenleri düzlemde ardışık olarak kesişen doğruların oluşturduğu kapalı şekiller olarak yorumlayabilme",
        "studentFile": "5_Sinif_MAT535_Cokgenler_Elemanlari_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT535_Cokgenler_Elemanlari_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Çokgenler ve Temel Elemanlar (MAT.5.3.5) — Açık/kapalı şekil ayrımı, köşe/kenar/köşegen/iç açı, ardışık adlandırma, doğrudaş noktada kenar sayma ve köşegenle ayırma orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m536() -> dict:
    d = ROOT / "m536"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "C", "B", "A", "B", "D", "A", "C", "D", "A", "C", "B"]
    assert_key_balance("MAT.5.3.6", keys)
    assert 180 - 46 - 69 == 65 and 360 - 90 - 90 - 112 == 68 and 84 // 3 - 84 // 4 == 7
    assert (180 - 74) // 2 + (180 - 66) // 2 == 110

    write_svg(d, "m536_s1.svg", polygon_svg([(0, 2.5), (3.6, 2.5), (1.8, 0)], labels=["", "", ""], edge_labels={(0, 1): "10 cm", (1, 2): "7 cm", (2, 0): "7 cm"}, h=70))
    write_svg(d, "m536_s3.svg", polygon_svg([(0, 3), (9, 3), (7, 0), (2, 0)], labels=["A", "B", "C", "D"], h=68, fill="#CCFBF1", stroke=TEAL))
    write_svg(d, "m536_s5.svg", polygon_svg([(0, 3), (4.5, 3), (1.8, 0)], labels=["D (46°)", "E (69°)", "F (?)"], h=74))
    write_svg(d, "m536_s6.svg", polygon_svg([(0, 3), (5.5, 3), (4.2, 0), (0, 0)], labels=["K (90°)", "L (?)", "M (112°)", "N (90°)"], h=74, fill="#FEF3C7", stroke=AMBER))
    write_svg(d, "m536_s7.svg", polygon_svg([(0, 1.5), (2.2, 0), (4.4, 1.5), (2.2, 3)], labels=["64°", "116°", "64°", "116°"], h=72, fill="#FFE4E6", stroke=ROSE))
    write_svg(d, "m536_s10.svg", polygon_svg([(0, 3), (4, 3), (2, 0)], labels=["R (54°)", "S (54°)", "T (?)"], h=74))
    write_svg(d, "m536_s11.svg", polygon_svg([(0, 0), (4, 0), (4, 4), (2, 4), (0, 2)], diagonals=[(0, 2), (0, 3), (1, 3), (1, 4), (2, 4)], h=74, title="Kesim sonrası: beşgen"))
    write_svg(d, "m536_s12.svg", polygon_svg([(0, 2), (2.4, 0), (4.8, 2), (2.4, 4.2)], labels=["A", "B (74°)", "C", "D (66°)"], diagonals=[(0, 2)], h=78))

    build_qr_png(d / "qr_m536.png", grade=5, week=6, test_no=3, topic="Çokgenlerin Özellikleri", keys=keys, kazanimlar=["MAT.5.3.6"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "C", "B", "A", "B", "D", "A", "C", "D", "A", "C", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 39mm } else { 46mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Kenar Türü",
      metin: [Bir çadırın ön yüzünün kenarları 7 cm, 7 cm ve 10 cm'dir.],
      gorsel: image("/m536/m536_s1.svg", width: sw),
      kok: [Bu üçgen kenarlarına göre hangisidir?],
      secenekler: (("A", [Eşkenar]), ("B", [Çeşitkenar]), ("C", [Dik açılı]), ("D", [İkizkenar])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Yalnız iki kenarı eşit olduğundan *ikizkenar*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Açı Türü",
      metin: [Gönye biçimindeki üçgenin iç açıları *32°, 58° ve 90°*'dir.],
      kok: [Bu üçgen açılarına göre hangi üçgendir?],
      secenekler: (("A", [Dar açılı]), ("B", [Geniş açılı]), ("C", [Dik açılı]), ("D", [Eşkenar])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Bir açısı 90° olduğundan *dik açılı* üçgendir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Dörtgen Türü",
      metin: [Bir saksının ön yüzünde *yalnız bir çift* karşılıklı kenar (AB ∥ CD) paraleldir.],
      gorsel: image("/m536/m536_s3.svg", width: sw),
      kok: [Bu dörtgenin özel adı nedir?],
      secenekler: (("A", [Kare]), ("B", [Yamuk]), ("C", [Dikdörtgen]), ("D", [Eşkenar dörtgen])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Yalnız bir çift kenarı paralel olan dörtgen *yamuktur*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Düzgün Çokgen",
      metin: [Bir rozetin *bütün kenarları ve bütün iç açıları* eşit olmalıdır.],
      kok: [Aşağıdaki şekillerden hangisi uygundur?],
      secenekler: (
        ("A", [Kare (5×5)]), ("B", [Dikdörtgen (3×8)]),
        ("C", [Eşkenar dörtgen (70°–110°)]), ("D", [Çeşitkenar üçgen (4–6–8)]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Hem tüm kenarları hem tüm açıları eşit olan *kare* düzgündür.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Üçgen Açısı",
      metin: [Üçgen bayrağın D açısı *46°*, E açısı *69°*'dir.],
      gorsel: image("/m536/m536_s5.svg", width: sw),
      kok: [Eksik olan F açısı kaç derecedir?],
      secenekler: (("A", [55°]), ("B", [65°]), ("C", [75°]), ("D", [115°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [180° − (46° + 69°) = 180° − 115° = *65°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Dörtgen Açısı",
      metin: [Dik yamuk şeklindeki çerçevenin K ve N açıları *90°*, M açısı *112°*'dir.],
      gorsel: image("/m536/m536_s6.svg", width: sw),
      kok: [L açısı kaç derecedir?],
      secenekler: (("A", [78°]), ("B", [112°]), ("C", [56°]), ("D", [68°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [360° − (90° + 90° + 112°) = *68°*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Karşı Örnek",
      metin: [“Bütün kenarları eşit olan her dörtgen düzgündür.” görüşü, kenarları 9 cm olan eşkenar dörtgenle inceleniyor.],
      gorsel: image("/m536/m536_s7.svg", width: sw),
      kok: [Bu görüşü hangi gözlem çürütür?],
      secenekler: (
        ("A", [Açıların farklılığı]), ("B", [Dört köşesi olması]),
        ("C", [Kenarların eşitliği]), ("D", [İki köşegeni olması]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [64° ≠ 116° olduğu için düzgünlük bozulur (*açıların farklılığı*).],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Köşegenler",
      metin: [12×5 dikdörtgenin iki köşegeni 13'er cm, karenin iki köşegeni 10'ar cm ölçülüyor.],
      kok: [Her ikisinde de ortak gözlenen özellik hangisidir?],
      secenekler: (
        ("A", [Köşegenler diktir]), ("B", [Bütün kenarlar eşittir]),
        ("C", [Köşegenleri kendi içinde eşittir]), ("D", [Köşegenler 13 cm'dir]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [İkisinde de *köşegen uzunlukları kendi içinde eşittir*.],
      islem_alani: 18pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Eş Çevre",
      metin: [*84 cm* uzunluğundaki tel önce eşkenar üçgen, sonra kare biçimine getiriliyor.],
      kok: [Yeni şeklin bir kenarı kaç santimetre kısalır?],
      secenekler: (("A", [4]), ("B", [6]), ("C", [9]), ("D", [7])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [84÷3 = 28 cm, 84÷4 = 21 cm. Fark = *7 cm*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Sınıflandırma",
      metin: [İkizkenar RST üçgeninde taban açıları *54°*'şerdir (RT = ST).],
      gorsel: image("/m536/m536_s10.svg", width: sw),
      kok: [Bu üçgenin hem kenarlarına hem açılarına göre türü nedir?],
      secenekler: (
        ("A", [İkizkenar – dar]), ("B", [İkizkenar – geniş]),
        ("C", [Eşkenar – dar]), ("D", [Çeşitkenar – dik]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Tepe açısı = 180° − 108° = 72° (dar) → *İkizkenar – dar*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Köşegen Artışı",
      metin: [Bir kare kartonun tek köşesi düz kesilerek dışbükey *beşgen* elde ediliyor.],
      gorsel: image("/m536/m536_s11.svg", width: sw),
      kok: [Toplam köşegen sayısı kaç *artar*?],
      secenekler: (("A", [1]), ("B", [2]), ("C", [3]), ("D", [5])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Karede 2, beşgende 5 köşegen vardır. Artış = 5 − 2 = *3*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Birleşik Şekil",
      metin: [Ortak AC tabanlı ABC (AB=BC, ∠B=74°) ve ADC (AD=DC, ∠D=66°) ikizkenar üçgenleri birleştiriliyor.],
      gorsel: image("/m536/m536_s12.svg", width: sw),
      kok: [Uçurtmanın ∠BAD açısı kaç derecedir?],
      secenekler: (("A", [106°]), ("B", [110°]), ("C", [114°]), ("D", [140°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [∠BAC = (180°−74°)÷2 = 53°. ∠CAD = (180°−66°)÷2 = 57°. \ Toplam = *110°*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "3",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çokgen Özellikleri • MAT.5.3.6",
    keys: keys, qr_path: "/m536/qr_m536.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.6", "dir": "m536", "grade": 5, "order": 3,
        "title": "5. Sınıf Matematik - Çokgenlerin Kenar, Açı ve Köşegen Özellikleri - Yaprak Test 03",
        "outcome": "MAT.5.3.6. Çokgenlerin özellikleri ile ilgili edindiği deneyimleri yansıtabilme",
        "studentFile": "5_Sinif_MAT536_Cokgen_Ozellikleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT536_Cokgen_Ozellikleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Çokgenlerin Özellikleri (MAT.5.3.6) — Kenar ve açısına göre üçgenler, özel dörtgenler, düzgün çokgenler, üçgen/dörtgen eksik açı, karşı örnek, köşegen karşılaştırması, eş çevre ve birleşik ikizkenar şekil orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    items = [build_m534(), build_m535(), build_m536()]
    print(f"G5-B hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
