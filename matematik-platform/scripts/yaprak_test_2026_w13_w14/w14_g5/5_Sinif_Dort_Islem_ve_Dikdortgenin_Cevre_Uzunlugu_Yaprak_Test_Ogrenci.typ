#import "../ugur_yaprak_test_sablonu.typ": yaprak_test_sayfalari
#import "sorular_5.typ": cevap_anahtari_5, sorular_getir

#yaprak_test_sayfalari(
  sinif: "5",
  tema: "1-4",
  test: "1",
  konu: "DOĞAL SAYILAR VE DİKDÖRTGENİN ÇEVRESİ",
  alt_konu: "Dört İşlem Problemleri (MAT.5.1.2) • Dikdörtgenin Çevre Uzunluğu (MAT.5.4.1)",
  keys: cevap_anahtari_5,
  qr_path: "w14_g5/qr_w14_g5.png",
  is_ogretmen: false,
  sorular: sorular_getir(is_ogretmen: false),
)
