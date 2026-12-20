#import "/ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "sorular.typ": keys_g6, sorular_uret

#yaprak_test_sayfalari(
  sinif: "6",
  tema: "1",
  test: "3",
  konu: "UZUNLUK ÖLÇME VE VERİ DAĞILIMLARI",
  alt_konu: "Orta-Üst Düzey • MAT.6.1.8 & MAT.6.5.1",
  keys: keys_g6,
  qr_path: "/w13_ust_g6/qr_w13_ust_g6.png",
  is_ogretmen: false,
  sorular: sorular_uret(is_ogretmen: false),
)
