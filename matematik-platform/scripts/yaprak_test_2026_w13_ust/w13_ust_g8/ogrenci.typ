#import "/ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "sorular.typ": cevap_anahtari, soru_listesi

#yaprak_test_sayfalari(
  sinif: "8",
  tema: "4",
  test: "3",
  konu: "GRAFİK DÖNÜŞÜMLERİ VE OLASILIK",
  alt_konu: "Orta-Üst Düzey • M.8.4.1.2, M.8.5.1.1 & M.8.5.1.2",
  keys: cevap_anahtari,
  qr_path: "/w13_ust_g8/qr_w13_ust_g8.png",
  is_ogretmen: false,
  sorular: soru_listesi(is_ogretmen: false),
)
