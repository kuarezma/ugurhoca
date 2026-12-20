#import "/ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "icerik.typ": test_keys, soru_listesi

#yaprak_test_sayfalari(
  sinif: "6",
  tema: "5",
  test: "2",
  konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
  alt_konu: "Orta-Üst Düzey • Kesikli Veri • MAT.6.5.1",
  keys: test_keys,
  qr_path: "/w14_ust_g6/qr_w14_ust_g6.png",
  is_ogretmen: false,
  sorular: soru_listesi(is_ogretmen: false),
)
