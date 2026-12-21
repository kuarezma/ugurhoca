#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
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
