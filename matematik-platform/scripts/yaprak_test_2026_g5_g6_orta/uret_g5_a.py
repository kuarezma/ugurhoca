#!/usr/bin/env python3
"""G5-A Üretici: MAT.5.3.1, MAT.5.3.2, MAT.5.3.3 (3 Test / 6 PDF / 36 Özgün Soru).
- Açıölçer çizimleri gerçek cos/sin ile tek veri kaynağından üretilir (elle tahmin yok).
- Çerçevesiz, çizgisiz boş beyaz işlem alanı (ugur_yaprak_test_sablonu.typ).
"""
from __future__ import annotations

from collections import Counter
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import protractor_angle_svg, protractor_zoom_svg, rays_angles_svg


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


def grid_points_svg() -> str:
    w, h = 150, 102
    x0, y0, s = 25, 14, 20
    parts = []
    for r in range(5):
        parts.append(f'<line x1="{x0}" y1="{y0+r*s}" x2="{x0+5*s}" y2="{y0+r*s}" stroke="#CBD5E1" stroke-width="0.9"/>')
    for c in range(6):
        parts.append(f'<line x1="{x0+c*s}" y1="{y0}" x2="{x0+c*s}" y2="{y0+4*s}" stroke="#CBD5E1" stroke-width="0.9"/>')
    parts.append(f'<circle cx="{x0}" cy="{y0}" r="3" fill="{INDIGO}"/>')
    parts.append(svg_text(x0 - 8, y0 - 4, "O", size=6.6, fill=INDIGO, weight=800))
    for lbl, c, r, col in [("P", 2, 1, ROSE), ("R", 3, 2, TEAL), ("S", 2, 3, AMBER), ("T", 4, 1, INDIGO)]:
        px, py = x0 + c * s, y0 + r * s
        parts.append(f'<circle cx="{px}" cy="{py}" r="3.2" fill="{col}"/>')
        parts.append(svg_text(px + 7, py - 6, lbl, size=7.2, fill=col, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def ruler_kl_svg() -> str:
    w, h = 200, 56
    parts = ['<rect x="12" y="24" width="176" height="22" rx="2" fill="#FEF3C7" stroke="#B45309" stroke-width="1.0"/>']
    for cm in range(2, 15):
        x = 22 + (cm - 2) * 13.0
        parts.append(f'<line x1="{x:.1f}" y1="24" x2="{x:.1f}" y2="33" stroke="#92400E" stroke-width="0.9"/>')
        parts.append(svg_text(x, 40, str(cm), size=6.4, fill="#78350F", weight=800))
    xk, xl = 22 + 2 * 13.0, 22 + 9 * 13.0
    parts.append(f'<line x1="{xk:.1f}" y1="14" x2="{xl:.1f}" y2="14" stroke="{INDIGO}" stroke-width="2.2"/>')
    for x, lbl in [(xk, "K"), (xl, "L")]:
        parts.append(f'<circle cx="{x:.1f}" cy="14" r="2.8" fill="{ROSE}"/>')
        parts.append(svg_text(x, 6.8, lbl, size=7.0, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def line_points_svg(pts: list[tuple[float, str]], *, left_arrow=False, right_arrow=False, extra: str = "", w=190, h=50) -> str:
    parts = [f'<line x1="18" y1="26" x2="{w-18}" y2="26" stroke="{SLATE_DARK}" stroke-width="1.5"/>']
    if left_arrow:
        parts.append('<polygon points="13,26 20,22.5 20,29.5" fill="#0F172A"/>')
    if right_arrow:
        parts.append(f'<polygon points="{w-13},26 {w-20},22.5 {w-20},29.5" fill="#0F172A"/>')
    if extra:
        parts.append(extra)
    for x, lbl in pts:
        parts.append(f'<circle cx="{x:.1f}" cy="26" r="2.8" fill="{INDIGO}"/>')
        parts.append(svg_text(x, 15, lbl, size=7.4, fill=INDIGO, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def perp_line_svg(pt_lbl="H", above=False) -> str:
    w, h = 165, 76
    parts = [f'<line x1="16" y1="54" x2="{w-16}" y2="54" stroke="{SLATE_DARK}" stroke-width="1.5"/>']
    parts.append('<polygon points="11,54 18,50.5 18,57.5" fill="#0F172A"/>')
    parts.append(f'<polygon points="{w-11},54 {w-18},50.5 {w-18},57.5" fill="#0F172A"/>')
    parts.append(svg_text(w - 18, 63, "d", size=7.2, fill=SLATE_DARK, weight=800))
    if above:
        parts.append(f'<circle cx="82" cy="18" r="2.8" fill="{ROSE}"/>')
        parts.append(svg_text(90, 18, pt_lbl, size=7.2, fill=ROSE, weight=800, anchor="start"))
        parts.append(f'<line x1="82" y1="18" x2="82" y2="54" stroke="{TEAL}" stroke-width="1.1" stroke-dasharray="3,2"/>')
        parts.append(f'<rect x="82" y="46" width="8" height="8" fill="none" stroke="{TEAL}" stroke-width="0.9"/>')
        parts.append(svg_text(90, 63, "Q", size=7.0, fill=TEAL, weight=800))
    else:
        parts.append(f'<circle cx="82" cy="54" r="3.0" fill="{ROSE}"/>')
        parts.append(svg_text(82, 65, pt_lbl, size=7.4, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def circle_pts_svg(r=32, pts=None, title="") -> str:
    w, h = 155, 88
    cx, cy = 72, 46
    parts = []
    if title:
        parts.append(svg_text(w / 2, 8.5, title, size=7.0, fill=INDIGO, weight=800))
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#EEF2FF" fill-opacity="0.45" stroke="{INDIGO}" stroke-width="1.3"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="2.5" fill="{SLATE_DARK}"/>')
    parts.append(svg_text(cx - 6, cy + 7, "O", size=6.8, fill=SLATE_DARK, weight=800))
    for dx, dy, lbl, col in pts or [(r, 0, "N", ROSE)]:
        parts.append(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="2.6" fill="{col}"/>')
        lx = cx + dx + (8 if dx > 0 else (-8 if dx < 0 else 0))
        ly = cy + dy + (-8 if dy < 0 else (8 if dy > 0 else -7))
        parts.append(svg_text(lx, ly, lbl, size=6.8, fill=col, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def two_equal_circles_svg() -> str:
    w, h = 190, 88
    parts = [
        f'<circle cx="68" cy="46" r="34" fill="#EEF2FF" fill-opacity="0.35" stroke="{INDIGO}" stroke-width="1.15"/>',
        f'<circle cx="122" cy="46" r="34" fill="#CCFBF1" fill-opacity="0.35" stroke="{TEAL}" stroke-width="1.15"/>',
    ]
    for x, y, lbl, col, dy in [
        (68, 46, "A", INDIGO, 9), (122, 46, "B", TEAL, 9),
        (95, 25, "K", ROSE, -7), (95, 67, "L", ROSE, 8),
        (95, 46, "M", AMBER, -8), (102, 46, "N", SLATE_DARK, 10),
    ]:
        parts.append(f'<circle cx="{x}" cy="{y}" r="2.3" fill="{col}"/>')
        parts.append(f'<text x="{x:.1f}" y="{y+dy:.1f}" font-family="Quicksand" font-size="6.8" font-weight="800" fill="{col}" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="#FFFFFF" stroke-width="3.0">{lbl}</text>')
    return svg_wrap(w, h, "\n".join(parts))


def build_m531() -> dict:
    d = ROOT / "m531"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "A", "C", "D", "B", "D", "A", "B", "C"]
    assert_key_balance("MAT.5.3.1", keys)
    assert 11 - 4 == 7 and 3 * 3 == 9 and 60 // 10 == 6

    write_svg(d, "m531_s1.svg", grid_points_svg())
    write_svg(d, "m531_s3.svg", ruler_kl_svg())
    write_svg(d, "m531_s4.svg", line_points_svg([(48, "E"), (130, "F")], right_arrow=True, h=46))
    write_svg(d, "m531_s5.svg", protractor_angle_svg(0, 40, w=204, h=106, ray1_lbl="A", ray2_lbl="?", vertex_lbl="V"))
    write_svg(d, "m531_s6.svg", line_points_svg([(32, "M"), (68, "1."), (104, "2."), (140, "3.")], right_arrow=True, h=48,
        extra=f'<text x="50" y="39" font-family="Quicksand" font-size="6.4" font-weight="700" fill="{TEAL}" text-anchor="middle">3 cm</text>'))
    write_svg(d, "m531_s7.svg", perp_line_svg("H", above=False))
    write_svg(d, "m531_s8.svg", circle_pts_svg(30, [(30, 0, "N", ROSE)]))
    write_svg(d, "m531_s9.svg", line_points_svg([(52, "U"), (138, "Y")], left_arrow=True, right_arrow=True, h=46))
    write_svg(d, "m531_s10.svg", perp_line_svg("Z", above=True))
    write_svg(d, "m531_s11.svg", rays_angles_svg([(180, "J"), (90, "L")], w=150, h=74, center_lbl="K", arcs=[(90, 180, "90°", TEAL)]))
    write_svg(d, "m531_s12.svg", perp_line_svg("P (PQ = 6 cm)", above=True))

    build_qr_png(d / "qr_m531.png", grade=5, week=1, test_no=3, topic="Temel Geometrik Çizimler", keys=keys, kazanimlar=["MAT.5.3.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "A", "C", "D", "B", "D", "A", "B", "C")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 42mm } else { 49mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Nokta Konumu",
      metin: [Kareli ağda sol üstteki *O* köşesinden 3 birim sağa, 2 birim aşağı ilerleniyor.],
      gorsel: image("/m531/m531_s1.svg", width: if is_ogretmen { 36mm } else { 43mm }),
      kok: [Hangi nokta işaretlenmelidir?],
      secenekler: (("A", [P]), ("B", [R]), ("C", [S]), ("D", [T])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [O'dan 3 sağ, 2 aşağı → *R* noktası.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Araç Seçimi",
      metin: [Bir köprünün iki sabit ayağı arasındaki düz bağlantı çizilecektir.],
      kok: [Bunun için hangi araç doğrudan kullanılmalıdır?],
      secenekler: (("A", [Pergel]), ("B", [Açıölçer]), ("C", [Nokta]), ("D", [Doğru parçası])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [İki ucu sabit olan düz çizgi *doğru parçasıdır*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Orta Beceri", kazanim_etiketi: "Cetvel Okuma",
      metin: [Sıfır bölümü kırılmış bir cetvelle KL doğru parçası ölçülüyor.],
      gorsel: image("/m531/m531_s3.svg", width: sw),
      kok: [KL doğru parçasının uzunluğu kaç santimetredir?],
      secenekler: (("A", [7]), ("B", [11]), ("C", [15]), ("D", [8])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [11 − 4 = *7 cm*. Kontrol: 4 + 7 = 11.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Orta Beceri", kazanim_etiketi: "Işın Aracı",
      metin: [Bir geometri yazılımında ilk tıklama *başlangıcı*, ikinci tıklama *yönü* belirliyor.],
      gorsel: image("/m531/m531_s4.svg", width: sw),
      kok: [E'den başlayıp F'den geçen ışın için hangi sıra izlenir?],
      secenekler: (("A", [F → E]), ("B", [E → E]), ("C", [E → F]), ("D", [F → F])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Başlangıç E, yön F → *E → F*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Açı Çizimi",
      metin: [VA ışını sağdaki 0° çizgisine hizalanmış, açıölçerin merkezi V'ye konmuştur.],
      gorsel: image("/m531/m531_s5.svg", width: sw),
      kok: [40°'lik açı için ikinci ışın sağ ölçekte hangi işaretten geçmelidir?],
      secenekler: (("A", [40°]), ("B", [50°]), ("C", [130°]), ("D", [140°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Sağdaki 0°'dan başlayarak *40°* işaretinden geçilir.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta-Üst", kazanim_etiketi: "Pergelle Aktarma",
      metin: [Pergel açıklığı *3 cm* olarak sabitlenip M'den ileriye art arda *3 eş adım* işaretleniyor.],
      gorsel: image("/m531/m531_s6.svg", width: sw),
      kok: [Son işaret M noktasından kaç santimetre uzaktadır?],
      secenekler: (("A", [3]), ("B", [6]), ("C", [9]), ("D", [12])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [3 + 3 + 3 = *9 cm*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Kavrama", kazanim_etiketi: "Dikme Aracı",
      metin: [Doğru üzerindeki *H* noktasından geçen bir dikme tek araçla çizilecektir.],
      gorsel: image("/m531/m531_s7.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Bunun için hangi araç en uygundur?],
      secenekler: (("A", [Mezura]), ("B", [Pergel]), ("C", [Düz cetvel]), ("D", [Gönye])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Gönyenin dik köşesi 90° olduğundan *gönye* kullanılır.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Kavrama", kazanim_etiketi: "Çember Çizimi",
      metin: [Pergelle *O* merkezli ve *N*'den geçen bir çember çizilecektir.],
      gorsel: image("/m531/m531_s8.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Pergelin sivri (sabit) ucu nereye konmalıdır?],
      secenekler: (("A", [N'ye]), ("B", [O'ya]), ("C", [ON'nin ortasına]), ("D", [Herhangi bir yere])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Sabit uç daima merkeze (*O'ya*) konur.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Doğru Komutu",
      metin: [Ekrandaki U ve Y noktalarından geçen çizginin iki yönde de sınırsız devam etmesi isteniyor.],
      gorsel: image("/m531/m531_s9.svg", width: sw),
      kok: [Hangi çizim komutu seçilmelidir?],
      secenekler: (("A", [Çokgen]), ("B", [Işın]), ("C", [Doğru parçası]), ("D", [Doğru])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [İki yönde sınırsız uzayan şekil *doğrudur*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Gönye Hizası",
      metin: [Gönyenin bir dik kenarı *d* üzerindedir; diğer dik kenarı *Z*'den henüz geçmemektedir.],
      gorsel: image("/m531/m531_s10.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Dikliği bozmadan hizalama nasıl düzeltilir?],
      secenekler: (
        ("A", [d boyunca kaydırılır]), ("B", [Serbestçe döndürülür]),
        ("C", [Ters çevrilip uzaklaştırılır]), ("D", [Eğik kenardan çizilir]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Dik kenarı *d boyunca kaydırmak* 90°'yi korur.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta Beceri", kazanim_etiketi: "Açı Komutu",
      metin: [Yazılımda açı aracı 3 nokta istiyor ve *ikinci* seçilen nokta açının köşesi oluyor.],
      gorsel: image("/m531/m531_s11.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [JKL açısı hangi tıklama sırasıyla oluşturulur?],
      secenekler: (("A", [K–J–L]), ("B", [J–K–L]), ("C", [J–L–K]), ("D", [K–L–J])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Köşe K ortada olmalı → *J–K–L*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Birleşik Çizim",
      metin: [P'den d'ye dikme inilip ayağı Q olarak adlandırılıyor (PQ = 6 cm). Ardından *P merkezli, Q'dan geçen* çember çiziliyor.],
      gorsel: image("/m531/m531_s12.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Doğru araç sırası ve pergel açıklığı hangisidir?],
      secenekler: (
        ("A", [Cetvel–pergel, 12 cm]), ("B", [Pergel–gönye, 6 cm]),
        ("C", [Gönye–pergel, 6 cm]), ("D", [Gönye–pergel, 3 cm]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Önce *gönyeyle* dikme, sonra *pergelle* yarıçap PQ = *6 cm*.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "3",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Temel Çizim Araçları • MAT.5.3.1",
    keys: keys, qr_path: "/m531/qr_m531.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.1", "dir": "m531", "grade": 5, "order": 3,
        "title": "5. Sınıf Matematik - Temel Geometrik Çizimler ve İnşalar - Yaprak Test 03",
        "outcome": "MAT.5.3.1. Temel geometrik çizimler için matematiksel araç ve teknolojiden yararlanabilme",
        "studentFile": "5_Sinif_MAT531_Temel_Geometrik_Cizimler_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT531_Temel_Geometrik_Cizimler_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Temel Geometrik Çizimler ve İnşalar (MAT.5.3.1) — Nokta, doğru, ışın, doğru parçası, kırık cetvel ölçümü, açıölçer, pergel ve gönye kullanımı ile çok adımlı çizim araç sırası orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m532() -> dict:
    d = ROOT / "m532"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "B", "D", "A", "C", "A", "C", "D", "B"]
    assert_key_balance("MAT.5.3.2", keys)
    assert 4 * 3 // 2 == 6 and 8 + 8 - 13 == 3

    write_svg(d, "m532_s1.svg", line_points_svg([(52, "A"), (138, "B")], left_arrow=True, right_arrow=True, h=46))
    write_svg(d, "m532_s2.svg", line_points_svg([(56, "D"), (138, "C")], left_arrow=True, h=46))
    write_svg(d, "m532_s3.svg", line_points_svg([(28, "E"), (68, "F"), (114, "G"), (160, "H")], h=46))
    write_svg(d, "m532_s4.svg", rays_angles_svg([(15, "A"), (75, "B")], w=165, h=74, arcs=[(15, 75, "60°", TEAL)]))
    write_svg(d, "m532_s5.svg", circle_pts_svg(26, [(13, 0, "K", AMBER), (0, 26, "L", TEAL), (38, 0, "M", ROSE)], title="r = 4 cm"))
    write_svg(d, "m532_s6.svg", line_points_svg([(38, "P"), (92, "R"), (148, "S")], left_arrow=True, right_arrow=True, h=46))
    write_svg(d, "m532_s7.svg", perp_line_svg("T", above=True))
    write_svg(d, "m532_s8.svg", rays_angles_svg([(180, "U"), (45, "Y")], w=155, h=72, center_lbl="V"))
    write_svg(d, "m532_s9.svg", line_points_svg([(24, "B"), (74, "C"), (108, "D"), (162, "F")], h=46))
    write_svg(d, "m532_s10.svg", svg_wrap(175, 70,
        f'<circle cx="52" cy="36" r="24" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.2"/>'
        f'<circle cx="122" cy="36" r="24" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.2"/>'
        + svg_text(52, 36, "O₁", size=7.2, fill=INDIGO, weight=800)
        + svg_text(122, 36, "O₂", size=7.2, fill=TEAL, weight=800)
        + svg_text(87, 36, "→", size=11, fill=ROSE, weight=800)))
    write_svg(d, "m532_s11.svg", line_points_svg([(34, "N"), (92, "O"), (154, "P")], left_arrow=True, right_arrow=True, h=46))
    write_svg(d, "m532_s12.svg", two_equal_circles_svg())

    build_qr_png(d / "qr_m532.png", grade=5, week=2, test_no=1, topic="Geometrik Çizim Özellikleri", keys=keys, kazanimlar=["MAT.5.3.2"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "B", "D", "A", "C", "A", "C", "D", "B")
  let pt = if is_ogretmen { 7.3pt } else { 7.7pt }
  let sw = if is_ogretmen { 42mm } else { 49mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Doğru Özelliği",
      metin: [İncelediğimiz çizgi her iki yönde de sınırsız devam ediyor.],
      gorsel: image("/m532/m532_s1.svg", width: sw),
      kok: [Bu hangi geometrik şekildir?],
      secenekler: (("A", [Nokta]), ("B", [Işın]), ("C", [Doğru]), ("D", [Doğru parçası])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [İki yönde sınırsız uzanan şekil *doğrudur*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Işın Başlangıcı",
      metin: [Bir ışık demeti *C* noktasından çıkıp *D* yönünde sınırsız ilerliyor.],
      gorsel: image("/m532/m532_s2.svg", width: sw),
      kok: [Bu ışının başlangıç noktası hangisidir?],
      secenekler: (("A", [C]), ("B", [D]), ("C", [CD'nin ortası]), ("D", [Ok ucu])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Sabit uç *C*'dir; ok yalnız gidiş yönünü gösterir.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Orta Beceri", kazanim_etiketi: "Parça Sayısı",
      metin: [Aynı doğru üzerindeki *E, F, G, H* noktalarından ikisi uç seçilerek doğru parçaları oluşturuluyor.],
      gorsel: image("/m532/m532_s3.svg", width: sw),
      kok: [Kaç *farklı* doğru parçası oluşur?],
      secenekler: (("A", [3]), ("B", [4]), ("C", [5]), ("D", [6])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [EF, EG, EH, FG, FH, GH → *6* doğru parçası.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Orta Beceri", kazanim_etiketi: "Açı Değişmezliği",
      metin: [Bir açının kolları yönleri değiştirilmeden daha uzun çiziliyor.],
      gorsel: image("/m532/m532_s4.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Bu işlem sonunda hangi sonuç elde edilir?],
      secenekler: (
        ("A", [Açı büyür]), ("B", [Açı değişmez]),
        ("C", [Açı küçülür]), ("D", [Dik açı oluşur]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Kolların uzunluğu ölçüyü etkilemez; *açı değişmez*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Çember Üzeri",
      metin: [Yarıçapı *4 cm* olan çemberde K, L ve M'nin O'ya uzaklıkları sırasıyla *2 cm, 4 cm ve 5,5 cm*'dir.],
      gorsel: image("/m532/m532_s5.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [Hangi nokta *çemberin üzerindedir*?],
      secenekler: (("A", [K]), ("B", [L]), ("C", [M]), ("D", [K ve M])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Merkeze uzaklığı yarıçapa (4 cm) eşit olan yalnız *L*'dir.],
      islem_alani: 8pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta-Üst", kazanim_etiketi: "Ortak Bölüm",
      metin: [Doğru üzerindeki P'den R yönüne ve S'den R yönüne iki ışın çiziliyor.],
      gorsel: image("/m532/m532_s6.svg", width: sw),
      kok: [Bu iki ışının ortak kısmı aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [Yalnız R]), ("B", [PR ışını]), ("C", [PS doğrusu]), ("D", [PS doğru parçası]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [P ile S arasındaki tüm noktalar ve uçlar ortaktır: *PS doğru parçası*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Kavrama", kazanim_etiketi: "Diklik İşareti",
      metin: [İki yolun kesişiminde küçük kare işareti bulunmaktadır.],
      gorsel: image("/m532/m532_s7.svg", width: if is_ogretmen { 38mm } else { 44mm }),
      kok: [Bu işaret hangi geometrik özelliği gösterir?],
      secenekler: (
        ("A", [Diklik]), ("B", [Eşit uzunluk]), ("C", [Aynı yön]), ("D", [Ortak merkez]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Küçük kare işareti 90°'lik *diklik* anlamına gelir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Kavrama", kazanim_etiketi: "Açı Köşesi",
      metin: [İki ışın *V* noktasından başlayarak U ve Y yönlerine uzanıyor.],
      gorsel: image("/m532/m532_s8.svg", width: if is_ogretmen { 36mm } else { 42mm }),
      kok: [UVY açısının köşe noktası hangisidir?],
      secenekler: (("A", [U]), ("B", [Y]), ("C", [V]), ("D", [UY'nin ortası])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Ortak başlangıç noktası (ortadaki harf) *V*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Örtüşen Parça",
      metin: [Aynı doğru üzerinde BC = 5 cm, CD = 3 cm ve DF = 5 cm'dir. BD ve CF parçaları renklendiriliyor.],
      gorsel: image("/m532/m532_s9.svg", width: sw),
      kok: [İki rengin üst üste geldiği uzunluk kaç santimetredir?],
      secenekler: (("A", [3]), ("B", [5]), ("C", [8]), ("D", [13])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Ortak bölüm CD'dir: 8 + 8 − 13 = *3 cm*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Sabit Yarıçap",
      metin: [Pergel açıklığı değiştirilmeden sivri uç O₁'den O₂'ye taşınıp yeni bir çember çiziliyor.],
      gorsel: image("/m532/m532_s10.svg", width: if is_ogretmen { 40mm } else { 46mm }),
      kok: [Yeni çember için aşağıdakilerden hangisi *kesindir*?],
      secenekler: (
        ("A", [Merkezi aynıdır]), ("B", [Yarıçapı artar]),
        ("C", [Yarıçapı aynıdır]), ("D", [Eskiyle mutlaka kesişir]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Pergel açıklığı sabit olduğu için *yarıçapı aynıdır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta Beceri", kazanim_etiketi: "Zıt Işınlar",
      metin: [N, O ve P aynı doğru üzerindedir; O noktası N ile P arasında kaydırılıyor.],
      gorsel: image("/m532/m532_s11.svg", width: sw),
      kok: [ON ve OP ışınlarında hangi özellik korunur?],
      secenekler: (
        ("A", [Uzunlukları eşittir]), ("B", [Başlangıçları ayrılır]),
        ("C", [Dik olurlar]), ("D", [Birlikte doğru oluştururlar]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Ortak başlangıçlı zıt iki ışın daima *bir doğru oluşturur*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "İki Çember",
      metin: [Eş yarıçaplı A ve B merkezli iki çember K ve L'de kesişiyor (M ortada, N yalnız ilk çemberde).],
      gorsel: image("/m532/m532_s12.svg", width: if is_ogretmen { 42mm } else { 48mm }),
      kok: [Hangi noktaların *her iki merkeze* uzaklığı da yarıçap kadardır?],
      secenekler: (("A", [Yalnız M]), ("B", [K ve L]), ("C", [M ve N]), ("D", [K, L ve M])),
      layout_secenek: "2x2", dogru: "B",
      cozum: [İki çemberin ortak noktaları *K ve L*'dir.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "1",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Çizim Özellikleri ve Çıkarım • MAT.5.3.2",
    keys: keys, qr_path: "/m532/qr_m532.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.2", "dir": "m532", "grade": 5, "order": 1,
        "title": "5. Sınıf Matematik - Temel Geometrik Çizim Özellikleri - Yaprak Test 01",
        "outcome": "MAT.5.3.2. Temel geometrik çizimlere dayalı deneyimlerini yansıtabilme",
        "studentFile": "5_Sinif_MAT532_Geometrik_Cizim_Ozellikleri_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT532_Geometrik_Cizim_Ozellikleri_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Temel Geometrik Çizim Özellikleri (MAT.5.3.2) — Doğru, ışın ve doğru parçası özellikleri, parça sayma, açı değişmezliği, çember içi-üzeri-dışı, zıt ışınlar, örtüşen doğru parçaları ve eş çember kesişim çıkarımları orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m533() -> dict:
    d = ROOT / "m533"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "C", "A", "B", "D", "B", "D", "A", "C"]
    assert_key_balance("MAT.5.3.3", keys)

    specs = [
        (1, 0, 35, "A", "B", 35),
        (2, 180, 112, "C", "D", 68),
        (3, 0, 90, "E", "F", 90),
        (4, 0, 125, "G", "H", 125),
        (5, 180, 0, "J", "K", 180),
        (6, 39, 175, "L", "M", 136),
        (7, 0, 78, "N", "P", 78),
        (8, 180, 35, "R", "S", 145),
        (9, 12, 100, "T", "U", 88),
        (10, 0, 116, "V", "Y", 116),
        (11, 54, 117, "Z", "Ç", 63),
        (12, 38, 152, "B", "Ğ", 114),
    ]
    for no, a1, a2, r1, r2, diff in specs:
        assert abs(a2 - a1) == diff
        if no == 10:
            write_svg(d, f"m533_s{no}.svg", protractor_zoom_svg(116, lo=100, hi=130, ray_lbl="Y"))
        elif no == 8:
            write_svg(d, f"m533_s{no}.svg", protractor_angle_svg(a1, a2, w=204, h=106, ray1_lbl=r1, ray2_lbl=r2, vertex_lbl="O", reverse_scale=True))
        else:
            write_svg(d, f"m533_s{no}.svg", protractor_angle_svg(a1, a2, w=204, h=106, ray1_lbl=r1, ray2_lbl=r2, vertex_lbl="O"))

    build_qr_png(d / "qr_m533.png", grade=5, week=3, test_no=2, topic="Açı Ölçme ve İletki", keys=keys, kazanimlar=["MAT.5.3.3"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "C", "A", "B", "D", "B", "D", "A", "C")
  let pt = if is_ogretmen { 7.2pt } else { 7.5pt }
  let sw = if is_ogretmen { 41mm } else { 47mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Sağ Ölçek",
      metin: [OA ışını sağdaki 0° çizgisi üzerindedir.],
      gorsel: image("/m533/m533_s1.svg", width: sw),
      kok: [AOB açısı kaç derecedir?],
      secenekler: (("A", [145°]), ("B", [55°]), ("C", [45°]), ("D", [35°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [35 − 0 = *35°* (dar açı).],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sol Ölçek",
      metin: [OC sola uzanır; OD sağ ölçekte 112° işaretinden geçmektedir.],
      gorsel: image("/m533/m533_s2.svg", width: sw),
      kok: [COD açısı kaç derecedir?],
      secenekler: (("A", [112°]), ("B", [68°]), ("C", [78°]), ("D", [122°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Sol 0°'dan okunur: 180° − 112° = *68°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Orta Beceri", kazanim_etiketi: "Dik Açı",
      metin: [Bir rafın yatay kenarı ile taşıyıcısı arasına iletki konmuştur.],
      gorsel: image("/m533/m533_s3.svg", width: sw),
      kok: [Ölçüm ve açı türü hangisidir?],
      secenekler: (("A", [80° dar]), ("B", [100° geniş]), ("C", [90° dik]), ("D", [180° doğru])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [90° − 0° = *90° dik açı*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Orta Beceri", kazanim_etiketi: "Geniş Açı",
      metin: [Maket kollarından OG sağdaki 0°'a hizalanmıştır; OH 125°'dedir.],
      gorsel: image("/m533/m533_s4.svg", width: sw),
      kok: [GOH açısının ölçüsü ve türü hangisidir?],
      secenekler: (("A", [125° geniş]), ("B", [55° dar]), ("C", [135° geniş]), ("D", [65° dar])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [90° < *125°* < 180° → geniş açı.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Doğru Açı",
      metin: [OJ ve OK kolları aynı doğru üzerinde zıt yönlere bakıyor.],
      gorsel: image("/m533/m533_s5.svg", width: sw),
      kok: [Üst taraftaki açıklık kaç derecedir?],
      secenekler: (("A", [0°]), ("B", [90°]), ("C", [180°]), ("D", [360°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Zıt iki ışının arası yarım dönüş = *180°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta-Üst", kazanim_etiketi: "Döndürme",
      metin: [24° ile 160° arasındaki LOM açısının iki kolu *birlikte 15°* sola döndürülüyor (39° ve 175°).],
      gorsel: image("/m533/m533_s6.svg", width: sw),
      kok: [Son açı kaç derecedir?],
      secenekler: (("A", [136°]), ("B", [151°]), ("C", [121°]), ("D", [175°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Birlikte dönünce açıklık korunur: 175° − 39° = *136°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Kavrama", kazanim_etiketi: "Dar Açı",
      metin: [Kapının açılma miktarı 78° olarak ölçülüyor.],
      gorsel: image("/m533/m533_s7.svg", width: sw),
      kok: [Bu açının türü nedir?],
      secenekler: (("A", [Dik]), ("B", [Dar]), ("C", [Geniş]), ("D", [Doğru])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [78° < 90° olduğu için *dar açıdır*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Kavrama", kazanim_etiketi: "Ters Okuma",
      metin: [OR ışını soldaki 0° ile çakışıyor. Sağdaki iç ölçek yerine soldan başlayan ölçek okunuyor.],
      gorsel: image("/m533/m533_s8.svg", width: sw),
      kok: [ROS açısı kaç derecedir?],
      secenekler: (("A", [35°]), ("B", [55°]), ("C", [135°]), ("D", [145°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [180° − 35° = *145°* (geniş açı).],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Sıfırsız Okuma",
      metin: [İletki kaydığı için ilk kol 12°, ikinci kol 100° işaretindedir.],
      gorsel: image("/m533/m533_s9.svg", width: sw),
      kok: [İki kol arasındaki açı kaç derecedir?],
      secenekler: (("A", [112°]), ("B", [88°]), ("C", [100°]), ("D", [92°])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [100° − 12° = *88°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Hassas Okuma",
      metin: [OV sağ 0°'dadır; OY ise 110° çizgisinden sonra *6. küçük bölmededir* (her bölme 1°).],
      gorsel: image("/m533/m533_s10.svg", width: sw),
      kok: [VOY açısı kaç derecedir?],
      secenekler: (("A", [106°]), ("B", [114°]), ("C", [115°]), ("D", [116°])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [110° + 6° = *116°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta Beceri", kazanim_etiketi: "Dijital Açı",
      metin: [Uygulama iki ışının sağ yataya göre açılarını *54°* ve *117°* olarak veriyor.],
      gorsel: image("/m533/m533_s11.svg", width: sw),
      kok: [Aralarındaki küçük açı kaç derecedir?],
      secenekler: (("A", [63°]), ("B", [71°]), ("C", [117°]), ("D", [171°])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [117° − 54° = *63°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Karma Ölçek",
      metin: [OB sağ uçtan *38°*, OĞ sol uçtan *28°* içeridedir. Ortadaki açıklık boyanmıştır.],
      gorsel: image("/m533/m533_s12.svg", width: sw),
      kok: [Boyanan BOĞ açısı kaç derecedir?],
      secenekler: (("A", [66°]), ("B", [104°]), ("C", [114°]), ("D", [142°])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [180° − (38° + 28°) = 180° − 66° = *114°*.],
      islem_alani: 4pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "3", test: "2",
    konu: "GEOMETRİK ŞEKİLLER",
    alt_konu: "Orta Düzey • Açı Ölçme ve İletki • MAT.5.3.3",
    keys: keys, qr_path: "/m533/qr_m533.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.5.3.3", "dir": "m533", "grade": 5, "order": 2,
        "title": "5. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 02",
        "outcome": "MAT.5.3.3. Açıları ölçmek için matematiksel araç ve teknolojiden yararlanabilme",
        "studentFile": "5_Sinif_MAT533_Aci_Olcme_Iletki_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "5_Sinif_MAT533_Aci_Olcme_Iletki_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Açı Ölçme ve İletki Kullanımı (MAT.5.3.3) — Çift ölçekli gerçek iletki okuma, dar/dik/geniş/doğru açı sınıflandırması, sıfıra hizalanmayan ölçüm, birlikte döndürme ve karma ölçek problemleri orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    items = [build_m531(), build_m532(), build_m533()]
    print(f"G5-A hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
