#import "/ugur_yaprak_test_sablonu.typ": kesir, tam_kesir, test_soru, yaprak_test_sayfalari

#let build_doc(is_ogretmen: false) = {
  let keys = ("C", "A", "D", "B", "D", "B", "C", "A", "B", "C", "A", "D")
  let pt = if is_ogretmen { 7.5pt } else { 7.9pt }

  let sorular = (
    test_soru(1, seviye: "Kavrama", kazanim_etiketi: "Bölük Tanıma",
      metin: [Bir dijital sayaç *48 306 715* değerini göstermektedir.],
      gorsel: image("/m511/m511_s1.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Bu sayının milyonlar bölüğündeki sayı kaçtır?],
      secenekler: (("A", [715]), ("B", [306]), ("C", [48]), ("D", [483])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [Bölükler 48 | 306 | 715 → milyonlar bölüğü *48*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(2, seviye: "Kavrama", kazanim_etiketi: "Yazılışa Geçiş",
      metin: [“*Dokuz milyar kırk iki milyon altı bin on üç*” sayısı okunuyor.],
      kok: [Bu sayının doğru yazılışı hangisidir?],
      secenekler: (
        ("A", [9 042 006 013]), ("B", [9 420 006 013]),
        ("C", [9 042 060 013]), ("D", [9 042 006 130]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [9 | 042 | 006 | 013 → *9 042 006 013*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(3, seviye: "Kavrama", kazanim_etiketi: "Basamak Adı",
      metin: [Bir arşiv kodu *724 018 960 532* olarak kaydedilmiştir.],
      kok: [On milyonlar basamağında hangi rakam vardır?],
      secenekler: (("A", [8]), ("B", [0]), ("C", [4]), ("D", [1])),
      layout_secenek: "4x1", dogru: "D",
      cozum: [Milyonlar bölüğü 018 → on milyonlar basamağı *1*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(4, seviye: "Kavrama", kazanim_etiketi: "Basamak Değeri",
      metin: [*81 405 072* sayısındaki *4* rakamı işaretlenmiştir.],
      kok: [İşaretli rakamın basamak değeri kaçtır?],
      secenekler: (
        ("A", [4]), ("B", [400 000]), ("C", [40 000]), ("D", [4 000 000]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [4 yüz binler basamağındadır → *400 000*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(5, seviye: "Orta Beceri", kazanim_etiketi: "Sıfır Bölüğü",
      metin: [*603 000 219 005* sayısı sesli olarak okunacaktır.],
      kok: [Okunuş sırasında aşağıdaki sözcüklerden hangisi *kullanılmaz*?],
      secenekler: (("A", [Milyar]), ("B", [Bin]), ("C", [Beş]), ("D", [Milyon])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Milyonlar bölüğü 000 olduğu için *Milyon* sözcüğü okunmaz.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(6, seviye: "Orta Beceri", kazanim_etiketi: "Çözümleme",
      metin: [Kartlarda *350 000 000*, *600 000*, *8 000* ve *40* değerleri yazmaktadır.],
      kok: [Bu dört kartın toplamı hangi sayıdır?],
      secenekler: (
        ("A", [350 680 040]), ("B", [350 608 040]),
        ("C", [350 608 400]), ("D", [356 008 040]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [350 000 000 + 608 000 + 40 = *350 608 040*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(7, seviye: "Orta Beceri", kazanim_etiketi: "Aynı Rakam",
      metin: [*5 052 700 000* sayısındaki iki *5* rakamı karşılaştırılıyor.],
      kok: [Soldaki 5'in basamak değeri, sağdakinin kaç katıdır?],
      secenekler: (("A", [10]), ("B", [50]), ("C", [100]), ("D", [1 000])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [5 000 000 000 ÷ 50 000 000 = *100* kat.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(8, seviye: "Orta Beceri", kazanim_etiketi: "Bölük Ekleme",
      metin: [*286 093* sayısının sağına *004* bölüğü eklenerek yeni bir sayı oluşturuluyor.],
      kok: [*9* rakamının yeni basamak değeri kaçtır?],
      secenekler: (("A", [90 000]), ("B", [900]), ("C", [9 000]), ("D", [900 000])),
      layout_secenek: "2x2", dogru: "A",
      cozum: [Yeni sayı 286 093 004 → 9 on binlerde = *90 000*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(9, seviye: "Orta Beceri", kazanim_etiketi: "Hatalı Kayıt",
      metin: [Beklenen sayı “614 milyon 850 bin 26” iken ekrana *614 085 026* yazılıyor.],
      kok: [Hangi bölük nasıl düzeltilmelidir?],
      secenekler: (
        ("A", [614 → 641]), ("B", [085 → 850]), ("C", [026 → 260]), ("D", [085 → 805]),
      ),
      layout_secenek: "2x2", dogru: "B",
      cozum: [Doğru sayı 614 850 026 → *085 → 850*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(10, seviye: "Orta Beceri", kazanim_etiketi: "Bölük Değişimi",
      metin: [*405 027 860 319* sayısında milyonlar ve binler bölükleri yer değiştiriyor.],
      kok: [Yeni sayının *on milyonlar* basamağındaki rakam kaçtır?],
      secenekler: (("A", [2]), ("B", [8]), ("C", [6]), ("D", [7])),
      layout_secenek: "4x1", dogru: "C",
      cozum: [405 860 027 319 → 860'ın ortasındaki rakam *6*.],
      islem_alani: 24pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(11, seviye: "Orta-Üst", kazanim_etiketi: "Bölük Sıralama",
      metin: [Dört kartın tamamı birer kez yan yana dizilerek dört bölüklü sayılar yapılıyor.],
      gorsel: image("/m511/m511_s11.svg", width: if is_ogretmen { 48mm } else { 55mm }),
      kok: [Oluşturulabilen *ikinci en büyük* sayı hangisidir?],
      secenekler: (
        ("A", [800 080 000 008]), ("B", [800 080 008 000]),
        ("C", [800 008 080 000]), ("D", [800 008 000 080]),
      ),
      layout_secenek: "2x2", dogru: "A",
      cozum: [En büyük B'dir. Son iki bölük yer değiştirince *800 080 000 008*.],
      islem_alani: 14pt, metin_punto: pt, is_ogretmen: is_ogretmen),

    test_soru(12, seviye: "Orta-Üst", kazanim_etiketi: "Eksik Rakam",
      metin: [*12 4□6 07△ 305* sayısının rakamları toplamı *38* ve milyonlar bölüğü *450'den büyüktür*.],
      kok: [□ ve △ sırasıyla kaçtır?],
      secenekler: (("A", [4 ve 6]), ("B", [7 ve 4]), ("C", [8 ve 3]), ("D", [6 ve 4])),
      layout_secenek: "2x2", dogru: "D",
      cozum: [Bilinen toplam 28 → □ + △ = 10. 4□6 > 450 ⇒ *□ = 6, △ = 4*.],
      islem_alani: 22pt, metin_punto: pt, is_ogretmen: is_ogretmen),
  )

  yaprak_test_sayfalari(
    sinif: "5", tema: "1", test: "1",
    konu: "SAYILAR VE NİCELİKLER (1)",
    alt_konu: "Orta Düzey • Çok Basamaklı Sayılar • MAT.5.1.1",
    keys: keys, qr_path: "/m511/qr_m511.png",
    is_ogretmen: is_ogretmen, sorular: sorular,
  )
}
