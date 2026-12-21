#!/usr/bin/env python3
"""G6-B Üretici: MAT.6.6.1, MAT.6.1.5, MAT.6.1.6 (3 Test / 6 PDF / 36 Özgün Soru)."""
from __future__ import annotations

from collections import Counter
from fractions import Fraction
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from qr_uret import build_qr_png
from svg_ortak import AMBER, INDIGO, INDIGO_LIGHT, ROSE, SLATE_DARK, SLATE_MID, TEAL, svg_text, svg_wrap
from svg_g5_g6 import bar_chart_svg, spinner_svg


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
    return (
        '#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari\n'
        '#let devir(d) = box(stroke: (top: 0.78pt + rgb("#0F172A")), inset: (top: 1.55pt, x: 0.45pt), baseline: 0%)[#d]\n\n'
    )


def write_wrappers(folder: Path) -> None:
    (folder / "ogrenci.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: false)\n', encoding="utf-8")
    (folder / "ogretmen.typ").write_text('#import "icerik.typ": build_doc\n#build_doc(is_ogretmen: true)\n', encoding="utf-8")


def build_m661() -> dict:
    d = ROOT / "m661"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["B", "D", "A", "C", "C", "A", "D", "B", "A", "C", "B", "D"]
    assert_key_balance("MAT.6.6.1", keys)

    assert Fraction(21, 37) == 1 - Fraction(16, 37)
    assert 45 * 5 // 9 == 25
    assert Fraction(15, 24) > Fraction(19, 32)
    assert Fraction(5 + 17, 12 + 38) == Fraction(11, 25)
    assert Fraction(14, 35) == Fraction(2, 5) and 20 * 2 // 5 == 8
    assert 23 * 3 == 69
    assert Fraction(21, 64 - 8) == Fraction(3, 8)
    assert 33 - 27 == 6 and Fraction(33, 66) == Fraction(1, 2)
    assert abs(Fraction(13, 26) - Fraction(12, 25)) > abs(Fraction(121, 251) - Fraction(120, 250))

    write_svg(d, "m661_s1.svg", spinner_svg([("★", 11, "#FDE68A"), ("Diğer", 17, "#E2E8F0")], title="28 çevirmede 11 ★"))
    write_svg(d, "m661_s4.svg", bar_chart_svg(["10", "50", "200", "500"], [70, 48, 46, 46.2], title="Deneme Sayısına Göre %", y_max=82, color="#818CF8"))
    write_svg(d, "m661_s10.svg", svg_wrap(195, 62,
        f'<rect x="12" y="10" width="80" height="40" rx="4" fill="#EEF2FF" stroke="{INDIGO}" stroke-width="1.1"/>'
        + svg_text(52, 22, "P serisi", size=7.2, fill=INDIGO, weight=800)
        + svg_text(52, 37, "%52 · %49 · %51", size=7.2, fill=SLATE_DARK, weight=700)
        + f'<rect x="103" y="10" width="80" height="40" rx="4" fill="#CCFBF1" stroke="{TEAL}" stroke-width="1.1"/>'
        + svg_text(143, 22, "R serisi", size=7.2, fill=TEAL, weight=800)
        + svg_text(143, 37, "%44 · %56 · %50", size=7.2, fill=SLATE_DARK, weight=700)))

    build_qr_png(d / "qr_m661.png", grade=6, week=4, test_no=2, topic="Deneysel Olasılık Tahmini", keys=keys, kazanimlar=["MAT.6.6.1"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("B", "D", "A", "C", "C", "A", "D", "B", "A", "C", "B", "D")
  let pt = if is_ogretmen { 7.4pt } else { 7.8pt }
  let sw = if is_ogretmen { 44mm } else { 52mm }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Göreli Sıklık",
      metin: [Bir çark *28 kez* çevrilmiş ve *11 kez* yıldız (★) gelmiştir.],
      gorsel: image("/m661/m661_s1.svg", width: if is_ogretmen { 30mm } else { 35mm }),
      kok: [Yıldız gelme olasılığının gözleme dayalı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("11", "17")]), ("B", [#kesir("11", "28")]), ("C", [#kesir("17", "28")]), ("D", [#kesir("1", "11")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Göreli sıklık = İstenen ÷ Toplam = *#kesir("11", "28")*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Tümleyen Olay",
      metin: [Geri konularak çekilen taşlardan *8*'i sarı, *13*'ü mor ve *16*'sı mavidir.],
      kok: [Bir sonraki çekişte *mavi gelmeme* olasılığı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("16", "37")]), ("B", [#kesir("13", "37")]), ("C", [#kesir("8", "21")]), ("D", [#kesir("21", "37")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Toplam 37. Mavi olmayan: 8 + 13 = 21 → *#kesir("21", "37")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Sıklık Hesabı",
      metin: [Bir robotun *45 atışındaki* isabet göreli sıklığı *#kesir("5", "9")*'dur.],
      kok: [Bu robot toplam kaç atışta isabet sağlamıştır?],
      secenekler: (("A", [25]), ("B", [20]), ("C", [9]), ("D", [40])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [45 ÷ 9 × 5 = 5 × 5 = *25* isabet.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Kararlılaşma",
      metin: [10, 50, 200 ve 500 denemedeki başarı yüzdeleri grafikte verilmiştir.],
      gorsel: image("/m661/m661_s4.svg", width: sw),
      kok: [Deneme sayısı arttıkça hangi yorum desteklenir?],
      secenekler: (
        ("A", [Başarı kesinleşir]), ("B", [Oran hep azalır]),
        ("C", [Son oranlar yakınlaşır]), ("D", [Oran %50 olmalıdır]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [Son fark yalnız 0,2 puandır → *son oranlar birbirine yakınlaşır*.],
      islem_alani: 10pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Farklı Örneklem",
      metin: [1. düzenek *24 atışta 15*, 2. düzenek *32 atışta 19* isabet sağlamıştır.],
      kok: [Hangi düzeneğin deneysel başarı oranı daha yüksektir?],
      secenekler: (
        ("A", [İkinci]), ("B", [Eşit]), ("C", [Birinci]), ("D", [Belirlenemez]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [#kesir("15", "24") = #kesir("60", "96") > #kesir("57", "96") = #kesir("19", "32") → *Birinci*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Veri Birleştirme",
      metin: [Aynı makine ilk *12 denemede 5*, sonraki *38 denemede 17* üçgen üretmiştir.],
      kok: [Tüm deneylere göre üçgen çıkma tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("11", "25")]), ("B", [#kesir("5", "12")]), ("C", [#kesir("17", "38")]), ("D", [#kesir("11", "19")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [(5+17) ÷ (12+38) = #kesir("22", "50") = *#kesir("11", "25")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Oranı Koruma",
      metin: [*35 denemede 14 kez* zil çalmıştır. Ardından *20 deneme* daha yapılacaktır.],
      kok: [Göreli sıklığın değişmemesi için zil *kaç kez daha* çalmalıdır?],
      secenekler: (("A", [6]), ("B", [10]), ("C", [14]), ("D", [8])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("14", "35") = #kesir("2", "5"). 20 × #kesir("2", "5") = *8* kez. (Kontrol: #kesir("22", "55") = #kesir("2", "5").)],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Gelecek Tahmini",
      metin: [Aynı koşullarda *80 tohumun 23'ü* ilk gün filizlenmiştir.],
      kok: [240 tohumda *yaklaşık kaçının* ilk gün filizlenmesi beklenir?],
      secenekler: (("A", [57]), ("B", [69]), ("C", [80]), ("D", [171])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [240 = 3 × 80 → 23 × 3 = *69* tohum.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Geçerli Gözlem",
      metin: [*64 ölçümün 8'i hatalıdır*. Geçerli ölçümlerin *21'inde* alarm oluşmuştur.],
      kok: [Geçerli ölçümlere göre alarm olasılığı tahmini kaçtır?],
      secenekler: (
        ("A", [#kesir("3", "8")]), ("B", [#kesir("21", "64")]), ("C", [#kesir("5", "8")]), ("D", [#kesir("8", "64")]),
      ),
      layout_secenek: "4x1", dogru: "A",
      cozum: [Geçerli = 64 − 8 = 56. #kesir("21", "56") = *#kesir("3", "8")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Dalgalanma",
      metin: [İki serinin üç kontrol noktasındaki başarı yüzdeleri verilmiştir.],
      gorsel: image("/m661/m661_s10.svg", width: sw),
      kok: [Hangi seri *daha az* dalgalanmıştır?],
      secenekler: (("A", [R]), ("B", [Eşit]), ("C", [P]), ("D", [Belirlenemez])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [P açıklığı: 52−49 = 3 puan. R açıklığı: 56−44 = 12 puan → *P*.],
      islem_alani: 12pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Hedef Sıklık",
      metin: [Bir oyun makinesinde *60 denemenin 27'sinde* ödül çıkmıştır. Sonraki denemelerin tamamında ödül çıkacaktır.],
      kok: [Ödül göreli sıklığının *#kesir("1", "2")* olması için kaç ek deneme gerekir?],
      secenekler: (("A", [3]), ("B", [6]), ("C", [9]), ("D", [12])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [Ödülsüz = 60−27 = 33. Eşitlenmek için 33 ödül gerekir: 33−27 = *6*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Örneklem Etkisi",
      metin: [K'de 25 denemede 12, L'de 250 denemede 120 başarı vardır. İkisine de *1 başarılı deneme* ekleniyor.],
      kok: [Hangi grubun göreli sıklığı *daha az* değişir?],
      secenekler: (
        ("A", [K]), ("B", [Eşit]), ("C", [İkisi de değişmez]), ("D", [L]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Başta ikisi %48. K→%50, L→≈%48,21 → Büyük örneklem (*L*) daha az etkilenir.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "6", test: "2",
    konu: "VERİDEN OLASILIĞA",
    alt_konu: "Orta Düzey • Deneysel Olasılık • MAT.6.6.1",
    keys: keys, qr_path: "/m661/qr_m661.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.6.1", "dir": "m661", "grade": 6, "order": 2,
        "title": "6. Sınıf Matematik - Deneysel Olasılık ve Tahmin - Yaprak Test 02",
        "outcome": "MAT.6.6.1. Bir olayın olasılığını gözleme dayalı tahmin edebilme",
        "studentFile": "6_Sinif_MAT661_Deneysel_Olasilik_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT661_Deneysel_Olasilik_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Deneysel Olasılık ve Gözleme Dayalı Tahmin (MAT.6.6.1) — Göreli sıklık, tümleyen olay, kararlılaşma, farklı örneklem kıyaslama, veri birleştirme, geçerli gözlem ve örneklem büyüklüğü etkisi orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m615() -> dict:
    d = ROOT / "m615"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["C", "A", "D", "B", "A", "D", "B", "C", "D", "B", "C", "A"]
    assert_key_balance("MAT.6.1.5", keys)

    assert Fraction(700, 1000) / Fraction(7, 1000) == 100
    assert Fraction(1750 - 1705, 1000) == Fraction(45, 1000)
    assert Fraction(8300 + 170 + 6, 1000) == Fraction(8476, 1000)
    assert Fraction(900 - 863, 1000) == Fraction(37, 1000)
    assert Fraction(5924 - 5294, 1000) == Fraction(63, 100)
    assert 1100 + 240 + 15 == 1355

    build_qr_png(d / "qr_m615.png", grade=6, week=5, test_no=1, topic="Ondalık Basamak ve Çözümleme", keys=keys, kazanimlar=["MAT.6.1.5"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "A", "D", "B", "C", "D", "B", "C", "A")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Yüzde Birler",
      metin: [Bir paketin kütlesi *6,482 kg*'dır.],
      kok: [8 rakamının basamak değeri kaç kilogramdır?],
      secenekler: (
        ("A", [#kesir("8", "10")]), ("B", [#kesir("8", "1000")]), ("C", [#kesir("8", "100")]), ("D", [8]),
      ),
      layout_secenek: "4x1", dogru: "C",
      cozum: [8 yüzde birler basamağındadır → *#kesir("8", "100")* kg.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Sıfırın İşlevi",
      metin: [Bir kapta *3 tam litre* ve *#kesir("9", "1000") litre* sıvı vardır.],
      kok: [Kaptaki toplam sıvı miktarı ondalık olarak kaç litredir?],
      secenekler: (("A", [3,009]), ("B", [3,09]), ("C", [3,9]), ("D", [3,0009])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [3 + 0,009 = *3,009* L.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Çözümleme",
      metin: [Bir kumaş topunda *12,35 m* kumaş bulunmaktadır.],
      kok: [Doğru çözümleme aşağıdakilerden hangisidir?],
      secenekler: (
        ("A", [12 + #kesir("3", "100") + #kesir("5", "10")]),
        ("B", [12 + #kesir("35", "1000")]),
        ("C", [12 + #kesir("3", "10") + #kesir("5", "1000")]),
        ("D", [12 + #kesir("3", "10") + #kesir("5", "100")]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [12 + 0,3 + 0,05 = *12 + #kesir("3", "10") + #kesir("5", "100")*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Basamak Katı",
      metin: [Bisiklet sayacı *7,727 km* göstermektedir.],
      kok: [Onda birlerdeki 7'nin değeri, binde birlerdeki 7'nin kaç katıdır?],
      secenekler: (("A", [10]), ("B", [100]), ("C", [1000]), ("D", [7])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("7", "10") = #kesir("700", "1000") → 700 ÷ 7 = *100* kat.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Eşdeğer Kesir",
      metin: [Bir malzeme *2 kg*, *#kesir("4", "10") kg* ve *#kesir("6", "1000") kg*'lık parçalardan oluşuyor.],
      kok: [Toplamın paydası 1000 olan kesir gösterimi hangisidir?],
      secenekler: (
        ("A", [#kesir("2406", "1000")]), ("B", [#kesir("2460", "1000")]),
        ("C", [#kesir("2046", "1000")]), ("D", [#kesir("246", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [(2000 + 400 + 6) binde bir = *#kesir("2406", "1000")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Hassasiyet Farkı",
      metin: [İki koşu süresi *1,75 sn* ve *1,705 sn* olarak ölçülmüştür.],
      kok: [İki süre arasındaki fark kaç saniyedir?],
      secenekler: (
        ("A", [#kesir("5", "1000")]), ("B", [#kesir("45", "100")]),
        ("C", [#kesir("55", "1000")]), ("D", [#kesir("45", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "D",
      cozum: [1,750 − 1,705 = 0,045 = *#kesir("45", "1000")* sn.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Kesir Toplamı",
      metin: [Uzunlukları *8,3 m*, *#kesir("17", "100") m* ve *#kesir("6", "1000") m* olan üç boru uç uca ekleniyor.],
      kok: [Toplam uzunluk kaç metredir?],
      secenekler: (("A", [8,376]), ("B", [8,476]), ("C", [8,323]), ("D", [8,976])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [8,300 + 0,170 + 0,006 = *8,476 m*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Tamamlama",
      metin: [Bir haznede *0,863 L* su vardır. Hedef miktar *#kesir("9", "10") L*'dir.],
      kok: [Hedefe ulaşmak için kaç litre daha su gerekir?],
      secenekler: (
        ("A", [#kesir("37", "100")]), ("B", [#kesir("47", "1000")]),
        ("C", [#kesir("37", "1000")]), ("D", [#kesir("137", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "C",
      cozum: [0,900 − 0,863 = 0,037 = *#kesir("37", "1000")* L.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Yeniden Gruplama",
      metin: [*9,052 m* ip; 9 tam m, *#kesir("4", "100") m* ve bir miktar binde bir olarak ayrılıyor.],
      kok: [Geriye kaç *binde bir* metre kalır?],
      secenekler: (("A", [2]), ("B", [8]), ("C", [48]), ("D", [12])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [52 binde bir − 40 binde bir = *12* binde bir.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Yer Değiştirme",
      metin: [*5,294* sayısı yerine onda ve yüzde birler rakamları yer değiştirilerek okunuyor.],
      kok: [Okunan değer gerçek değere göre ne kadar *artar*?],
      secenekler: (
        ("A", [#kesir("7", "100")]), ("B", [#kesir("63", "100")]),
        ("C", [#kesir("63", "1000")]), ("D", [#kesir("7", "10")]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [5,924 − 5,294 = 0,630 = *#kesir("63", "100")*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Rakam",
      metin: [Silik etiket *14,□3□ kg*'dır. Silinen iki rakamın toplamı *9*'dur ve kütle *14 + #kesir("42", "100")* ile *14 + #kesir("45", "100")* arasındadır.],
      kok: [Doğru etiket değeri aşağıdakilerden hangisidir?],
      secenekler: (("A", [14,534]), ("B", [14,433]), ("C", [14,435]), ("D", [14,336])),
      layout_secenek: "2x2", dogru: "C",
      cozum: [14,420 < *14,435* < 14,450 ve 4 + 5 = 9.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eldeli Çözümleme",
      metin: [Bir karışım *#kesir("11", "10") L*, *#kesir("24", "100") L* ve *#kesir("15", "1000") L* sıvıdan hazırlanıyor.],
      kok: [Toplamdaki *iki 5 rakamının* basamak değerleri toplamı kaç litredir?],
      secenekler: (
        ("A", [#kesir("55", "1000")]), ("B", [#kesir("55", "100")]),
        ("C", [#kesir("10", "1000")]), ("D", [#kesir("505", "1000")]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [1,100 + 0,240 + 0,015 = 1,355. Değerleri: 0,05 + 0,005 = *#kesir("55", "1000")*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Ondalık Çözümleme • MAT.6.1.5",
    keys: keys, qr_path: "/m615/qr_m615.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.5", "dir": "m615", "grade": 6, "order": 1,
        "title": "6. Sınıf Matematik - Ondalık Gösterimlerin Basamak Değerleri - Yaprak Test 01",
        "outcome": "MAT.6.1.5. Gerçek yaşam durumlarında ondalık gösterimlerin basamak değerlerini kesirlerden yararlanarak yorumlayabilme",
        "studentFile": "6_Sinif_MAT615_Ondalik_Basamak_Cozumleme_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT615_Ondalik_Basamak_Cozumleme_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Ondalık Gösterimlerin Basamak Değerleri ve Çözümleme (MAT.6.1.5) — Onda/yüzde/binde birler, yer tutucu sıfır, çözümleme, basamak katı, kesir toplamı, yeniden gruplama, eksik rakam ve eldeli çözümleme orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_m616() -> dict:
    d = ROOT / "m616"
    d.mkdir(parents=True, exist_ok=True)
    keys = ["D", "B", "C", "A", "B", "C", "A", "D", "C", "A", "D", "B"]
    assert_key_balance("MAT.6.1.6", keys)

    assert Fraction(3, 8) == Fraction(375, 1000)
    assert Fraction(6, 15) == Fraction(2, 5)
    assert "571428"[23 % 6 - 1] == "2"
    assert Fraction(11, 22) == Fraction(1, 2)
    assert 148 + 37 == 185 and Fraction(5, 27) == Fraction(185, 999)

    write_svg(d, "m616_s9.svg", svg_wrap(190, 42,
        "".join(
            f'<rect x="{12 + i*28}" y="8" width="24" height="24" rx="3" fill="{INDIGO_LIGHT}" stroke="{INDIGO}" stroke-width="1.0"/>'
            + svg_text(24 + i * 28, 20, ch, size=9.0, fill=SLATE_DARK, weight=800)
            for i, ch in enumerate("571428")
        )))

    build_qr_png(d / "qr_m616.png", grade=6, week=6, test_no=4, topic="Kesir ve Bölme İlişkisi", keys=keys, kazanimlar=["MAT.6.1.6"] * 12)

    typ = make_typ_header() + r'''#let build_doc(is_ogretmen: false) = {
  let keys = ("D", "B", "C", "A", "B", "C", "A", "D", "C", "A", "D", "B")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Eşit Paylaşım",
      metin: [7 eş pide 4 kişiye eşit olarak paylaştırılıyor.],
      kok: [Bir kişinin alacağı payı veren işlem hangisidir?],
      secenekler: (("A", [4 ÷ 7]), ("B", [7 × 4]), ("C", [7 − 4]), ("D", [7 ÷ 4])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("7", "4") = *7 ÷ 4* = 1,75 pide.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Bölmeden Kesre",
      metin: [*13 m* kurdele 5 eş parçaya ayrılıyor.],
      kok: [Bir parçanın uzunluğunu hangi kesir gösterir?],
      secenekler: (
        ("A", [#kesir("5", "13")]), ("B", [#kesir("13", "5")]), ("C", [#kesir("8", "5")]), ("D", [#kesir("13", "8")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [13 ÷ 5 = *#kesir("13", "5")* = 2,6 m.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Sonlu Ondalık",
      metin: [8 eş bölmeli çikolatanın *#kesir("3", "8")*'i kullanılmıştır.],
      kok: [Kullanılan kısmın ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,38]), ("B", [0,325]), ("C", [0,375]), ("D", [0,83])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [#kesir("3", "8") = #kesir("375", "1000") = *0,375*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Devir Kavramı",
      metin: [*2 ÷ 3* işleminde her adımda kalan sürekli *2* oluyor.],
      kok: [Bölümün kesin ondalık gösterimi hangisidir?],
      secenekler: (("A", [0,#devir[6]]), ("B", [0,6]), ("C", [0,66]), ("D", [0,#devir[3]])),
      layout_secenek: "4x1", dogru: "A",
      cozum: [20 ÷ 3 = 6 kalan 2 → 6 sürekli devreder: *0,#devir[6]*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Devir Örüntüsü",
      metin: [#kesir("3", "11") = 0,#devir[27] ve #kesir("6", "11") = 0,#devir[54] olarak bulunuyor.],
      kok: [Aynı örüntüye göre *#kesir("9", "11")* kesrinin gösterimi hangisidir?],
      secenekler: (("A", [0,#devir[72]]), ("B", [0,#devir[81]]), ("C", [0,81]), ("D", [0,#devir[99]])),
      layout_secenek: "4x1", dogru: "B",
      cozum: [27 × 3 = 81 → *0,#devir[81]*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Devir Başlangıcı",
      metin: [*5 ÷ 6* işleminde virgülden sonra önce 8, ardından sürekli *3* yazılıyor.],
      kok: [Doğru devirli gösterim hangisidir?],
      secenekler: (("A", [0,#devir[83]]), ("B", [0,83]), ("C", [0,8#devir[3]]), ("D", [0,#devir[38]])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Yalnız 3 tekrar eder → *0,8#devir[3]*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Genişletme",
      metin: [*17 ÷ 20* işlemi, böleni 100 olacak biçimde dönüştürülüyor.],
      kok: [Sonucu aynı olan eş değer bölme işlemi hangisidir?],
      secenekler: (("A", [85 ÷ 100]), ("B", [17 ÷ 100]), ("C", [170 ÷ 100]), ("D", [34 ÷ 100])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Her iki sayı 5 ile çarpılır: 17×5 = 85, 20×5 = 100 → *85 ÷ 100*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Sonluluk",
      metin: [Paydası 15 olan dört kesrin ondalık gösterimleri inceleniyor.],
      kok: [Hangisinin bölme işlemi *sonlanır* (devirsizdir)?],
      secenekler: (
        ("A", [#kesir("2", "15")]), ("B", [#kesir("4", "15")]), ("C", [#kesir("7", "15")]), ("D", [#kesir("6", "15")]),
      ),
      layout_secenek: "4x1", dogru: "D",
      cozum: [#kesir("6", "15") = #kesir("2", "5") = *0,4* (sonlu).],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Devir Döngüsü",
      metin: [*4 ÷ 7 = 0,#devir[571428]* olarak bulunuyor.],
      gorsel: image("/m616/m616_s9.svg", width: if is_ogretmen { 45mm } else { 52mm }),
      kok: [Virgülden sonraki *23. rakam* kaçtır?],
      secenekler: (("A", [8]), ("B", [4]), ("C", [2]), ("D", [7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [23 = 3 × 6 + 5 → döngünün 5. rakamı *2*'dir.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Kesin Aralık",
      metin: [*11 ÷ 12* işleminin sonucu *0,91#devir[6]* olarak bulunuyor.],
      kok: [Bu değer hangi iki ondalık sayı *arasındadır*?],
      secenekler: (
        ("A", [0,916 – 0,917]), ("B", [0,910 – 0,911]),
        ("C", [0,917 – 0,918]), ("D", [0,919 – 0,920]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [0,916 < 0,91666... < 0,917 → *0,916 – 0,917*.],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Örüntü Genelleme",
      metin: [#kesir("1", "27") = 0,#devir[037], #kesir("2", "27") = 0,#devir[074] ve #kesir("4", "27") = 0,#devir[148] veriliyor.],
      kok: [Örüntüye göre *#kesir("5", "27")* aşağıdakilerden hangisidir?],
      secenekler: (("A", [0,#devir[158]]), ("B", [0,185]), ("C", [0,#devir[195]]), ("D", [0,#devir[185]])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [148 + 37 = 185 → *0,#devir[185]*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Varsayım Sınama",
      metin: [“Paydası 22 ve payı 22'den küçük pozitif tam sayı olan *tüm* kesirler devirlidir.” iddiası inceleniyor.],
      kok: [Aşağıdaki kesirlerden hangisi bu iddiayı *çürütür*?],
      secenekler: (
        ("A", [#kesir("4", "22")]), ("B", [#kesir("11", "22")]), ("C", [#kesir("7", "22")]), ("D", [#kesir("10", "22")]),
      ),
      layout_secenek: "4x1", dogru: "B",
      cozum: [#kesir("11", "22") = #kesir("1", "2") = *0,5* (sonlu)!],
      islem_alani: 20pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "6", tema: "1", test: "4",
    konu: "SAYILAR VE NİCELİKLER (2)",
    alt_konu: "Orta Düzey • Kesir–Bölme İlişkisi • MAT.6.1.6",
    keys: keys, qr_path: "/m616/qr_m616.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
'''
    (d / "icerik.typ").write_text(typ, encoding="utf-8")
    write_wrappers(d)
    return {
        "code": "MAT.6.1.6", "dir": "m616", "grade": 6, "order": 4,
        "title": "6. Sınıf Matematik - Kesir ve Bölme İşlemi İlişkisi - Yaprak Test 04",
        "outcome": "MAT.6.1.6. Kesir ve bölme işlemi arasındaki ilişkiye yönelik tümevarımsal akıl yürütebilme",
        "studentFile": "6_Sinif_MAT616_Kesir_Bolme_Iliskisi_Orta_Yaprak_Test_Ogrenci.pdf",
        "teacherFile": "6_Sinif_MAT616_Kesir_Bolme_Iliskisi_Orta_Yaprak_Test_Ogretmen_Cozumlu.pdf",
        "cleanDescription": "Kesir ve Bölme İşlemi İlişkisi (MAT.6.1.6) — Eşit paylaşım, sonlu/devirli ondalık örüntüleri, devir başlangıcı ve döngüsü, genişletme, sadeleşme ile sonluluk, tümevarımsal genelleme ve varsayım sınama orta düzey yaprak testi (12 Özgün Soru • Çözümlü & Optik Kodlamalı).",
        "answerKeyText": ", ".join(f"{i+1}-{k}" for i, k in enumerate(keys)),
    }


def build_all() -> list[dict]:
    items = [build_m661(), build_m615(), build_m616()]
    print(f"G6-B hazır: {[x['code'] for x in items]}")
    return items


if __name__ == "__main__":
    build_all()
