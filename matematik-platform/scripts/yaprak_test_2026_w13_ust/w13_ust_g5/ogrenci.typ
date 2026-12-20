#import "/ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "/w13_ust_g5/sorular.typ": anahtar_g5, soru_listesi

#yaprak_test_sayfalari(
  sinif: "5",
  tema: "1",
  test: "4",
  konu: "DOĞAL SAYILARLA DÖRT İŞLEM",
  alt_konu: "Orta-Üst Düzey • Problem Çözme • MAT.5.1.2",
  keys: anahtar_g5,
  qr_path: "/w13_ust_g5/qr_w13_ust_g5.png",
  is_ogretmen: false,
  sorular: soru_listesi(is_ogretmen: false),
)
