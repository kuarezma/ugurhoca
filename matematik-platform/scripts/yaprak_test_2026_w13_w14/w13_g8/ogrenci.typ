#import "../ugur_yaprak_test_sablonu.typ": *
#import "sorular.typ": test_keys, soru_listesi

#yaprak_test_sayfalari(
  sinif: "8",
  tema: "4-5",
  test: "2",
  konu: "VERİ ANALİZİ VE OLASI DURUMLAR",
  alt_konu: "Grafik Dönüşümleri (M.8.4.1.2) • Olası Durumlar (M.8.5.1.1 & M.8.5.1.2)",
  keys: test_keys,
  qr_path: "/w13_g8/qr_w13_g8.png",
  is_ogretmen: false,
  sorular: soru_listesi(false),
)
