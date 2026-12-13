#import "../ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "sorular_5.typ": cevap_anahtari_5, sorular_getir

#yaprak_test_sayfalari(
  sinif: "5",
  tema: "1",
  test: "2",
  konu: "SAYILAR VE NİCELİKLER",
  alt_konu: "Doğal Sayılarla Dört İşlem İçeren Problem Çözme • MAT.5.1.2",
  keys: cevap_anahtari_5,
  qr_path: "grade5/qr_grade5.png",
  is_ogretmen: false,
  sorular: sorular_getir(is_ogretmen: false),
)
