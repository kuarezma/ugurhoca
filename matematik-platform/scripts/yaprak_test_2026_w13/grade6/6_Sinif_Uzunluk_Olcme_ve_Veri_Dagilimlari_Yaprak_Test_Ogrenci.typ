#import "../ugur_yaprak_test_sablonu.typ": *
#import "sorular_6.typ": cevap_anahtari, test_meta, sorular_uretim

#yaprak_test_sayfalari(
  sinif: test_meta.sinif,
  tema: test_meta.tema,
  test: test_meta.test,
  konu: test_meta.konu,
  alt_konu: test_meta.alt_konu,
  keys: cevap_anahtari,
  qr_path: "grade6/qr_grade6.png",
  is_ogretmen: false,
  sorular: sorular_uretim(false),
)
