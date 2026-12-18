#import "../ugur_yaprak_test_sablonu.typ": *
#import "sorular_w14_g7.typ": cevap_anahtari, sorular_listesi

#yaprak_test_sayfalari(
  sinif: "7",
  tema: "6",
  test: "3",
  konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
  alt_konu: "Sürekli Veri Analizi, OMS ve Karar Verme • MAT.7.6.1",
  keys: cevap_anahtari,
  qr_path: "w14_g7/qr_w14_g7.png",
  is_ogretmen: false,
  sorular: sorular_listesi(is_ogretmen: false),
)
