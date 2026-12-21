#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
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
