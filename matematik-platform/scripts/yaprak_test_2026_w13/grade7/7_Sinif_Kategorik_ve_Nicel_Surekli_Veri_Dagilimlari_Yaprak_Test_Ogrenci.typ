#import "../ugur_yaprak_test_sablonu.typ": *
#import "sorular_7.typ": cevap_anahtari, sorular_listesi

#yaprak_test_sayfalari(
  sinif: "7",
  tema: "6",
  test: "1",
  konu: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
  alt_konu: "Kategorik ve Nicel (Sürekli) Veri Dağılımları • MAT.7.6.1",
  keys: cevap_anahtari,
  qr_path: "grade7/qr_grade7.png",
  is_ogretmen: false,
  sorular: sorular_listesi(is_ogretmen: false),
)
