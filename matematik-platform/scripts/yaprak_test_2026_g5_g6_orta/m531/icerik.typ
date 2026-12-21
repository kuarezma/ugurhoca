#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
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
