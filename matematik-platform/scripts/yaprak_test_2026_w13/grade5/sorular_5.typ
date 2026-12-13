#import "../ugur_yaprak_test_sablonu.typ": test_soru

#let cevap_anahtari_5 = ("C", "B", "D", "A", "B", "D", "C", "A", "D", "B", "A", "C")

#let sorular_getir(is_ogretmen: false) = (
  // S1 — Kavrama (C)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir planetaryumda (uzay evi) hafta içi düzenlenen seansları $2.480$ kişi, hafta sonu düzenlenen seansları ise $3.670$ kişi izlemiştir. Tüm izleyicilerden $1.890$ kişi ayrıca teleskop gözlem atölyesine katılmıştır.],
    kok: [Buna göre teleskop gözlem atölyesine katılmayan izleyici sayısı kaçtır?],
    secenekler: (
      ("A", [$3.260$]),
      ("B", [$4.160$]),
      ("C", [$4.260$]),
      ("D", [$4.360$]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. Toplam izleyici: $2.480 + 3.670 = 6.150$ kişi. \
      2\. Atölyeye katılmayan: $6.150 - 1.890 = 4.260$ kişi.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S2 — Kavrama (B)
  test_soru(
    2,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir zeytinyağı kooperatifinde sıkılan yağlar $18$ litrelik özdeş tenekelere dolduruluyor. Dolum sonunda $24$ teneke tam doluyor ve geriye bir tenekenin alabileceği en fazla miktarda zeytinyağı artıyor.],
    kok: [Buna göre başlangıçtaki toplam zeytinyağı miktarı kaç litredir?],
    secenekler: (
      ("A", [$432$]),
      ("B", [$449$]),
      ("C", [$450$]),
      ("D", [$455$]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Kalanlı bölmede kalan, bölenden küçük olmalıdır; en büyük kalan $18 - 1 = 17$ L'dir. \
      2\. Toplam yağ: $18 times 24 + 17 = 432 + 17 = 449$ L.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S3 — Kavrama, SVG (D)
  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Doğal kaynak suyu dolum tesisinde $2.400$ L su bulunan ana tanktan önce $650$ L su restoran siparişine ayrılıyor. Kalan su her biri $25$ L alan özdeş kolilere dolduruluyor.],
    gorsel: image("g5_s3_siseleme.svg", height: 20mm),
    kok: [Şemaya göre bu işlem sonunda toplam kaç koli tam dolar?],
    secenekler: (
      ("A", [$64$]),
      ("B", [$68$]),
      ("C", [$72$]),
      ("D", [$70$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Kalan su: $2.400 - 650 = 1.750$ L. \
      2\. Tam dolan koli: $1.750 div 25 = 70$ koli.
    ],
    islem_alani: 20pt,
    is_ogretmen: is_ogretmen
  ),

  // S4 — Uygulama (A)
  test_soru(
    4,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir kültür merkezinin konferans salonunda alt katta her birinde $24$ koltuk bulunan $16$ sıra, balkonda ise her birinde $18$ koltuk bulunan $8$ sıra vardır. Düzenlenen bir söyleşi için $465$ bilet satılmıştır.],
    kok: [Söyleşi sırasında salonda kaç koltuk boş kalır?],
    secenekler: (
      ("A", [$63$]),
      ("B", [$73$]),
      ("C", [$81$]),
      ("D", [$93$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Alt kat: $16 times 24 = 384$, balkon: $8 times 18 = 144$ koltuk. \
      2\. Toplam kapasite: $384 + 144 = 528$; boş koltuk: $528 - 465 = 63$.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S5 — Uygulama (B)
  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir kütüphane için $24.630$ TL'ye etkileşimli ekran ve $18.480$ TL'ye dizüstü bilgisayar alınıyor. Görevli toplam tutarı, her iki fiyatı da en yakın yüzlüğe yuvarlayarak tahmin ediyor.],
    kok: [Buna göre tahmini toplam tutar, gerçek toplam tutardan kaç TL eksiktir?],
    secenekler: (
      ("A", [$20$]),
      ("B", [$10$]),
      ("C", [$50$]),
      ("D", [$90$]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Gerçek toplam: $24.630 + 18.480 = 43.110$ TL. \
      2\. Yüzlüğe yuvarlama: $24.600 + 18.500 = 43.100$ TL. \
      3\. Fark: $43.110 - 43.100 = 10$ TL eksiktir.
    ],
    islem_alani: 32pt,
    is_ogretmen: is_ogretmen
  ),

  // S6 — Uygulama (D)
  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir doğal sayıyı $25$ ile zihinden çarpmak isteyen Ece, sayıyı önce $100$ ile çarpıp ardından bulduğu sonucu $4$'e bölüyor. Ece birinci adımın sonunda $3.600$ sayısını elde ediyor.],
    kok: [Buna göre Ece'nin yaptığı çarpma işleminin sonucu ve başlangıçtaki sayısı sırasıyla nedir?],
    secenekler: (
      ("A", [$36$ ve $900$]),
      ("B", [$90$ ve $360$]),
      ("C", [$800$ ve $32$]),
      ("D", [$900$ ve $36$]),
    ),
    layout_secenek: "2x2",
    dogru: "D",
    cozum: [
      1\. Başlangıçtaki sayı: $3.600 div 100 = 36$. \
      2\. İşlemin sonucu: $3.600 div 4 = 900$. Sırasıyla $900$ ve $36$.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen
  ),

  // S7 — Problem, SVG (C)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Toplam $412$ koltuk kapasiteli Yüksek Hızlı Tren (YHT) Ankara'dan $285$ yolcuyla hareket edip Eskişehir ve Bilecik'te duruyor.],
    gorsel: image("g5_s7_hizli_tren.svg", height: 20.5mm),
    kok: [Şemadaki yolcu hareketlerine göre tren İstanbul'a vardığında kaç boş koltuk kalır?],
    secenekler: (
      ("A", [$82$]),
      ("B", [$88$]),
      ("C", [$92$]),
      ("D", [$102$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Eskişehir çıkışı: $285 - 68 + 94 = 311$ yolcu. \
      2\. Bilecik çıkışı: $311 - 47 + 56 = 320$ yolcu. \
      3\. Boş koltuk: $412 - 320 = 92$.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S8 — Problem (A)
  test_soru(
    8,
    seviye: "Problem",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir doğa kulübünün $15$ gönüllüsü eşit sayıda fidan dikmeyi planlamıştır. Dikim günü aralarına $3$ gönüllü daha katılınca tüm fidanlar $18$ gönüllüye eşit paylaştırılmış ve kişi başı düşen fidan sayısı $8$ azalmıştır.],
    kok: [Buna göre dikilecek toplam fidan sayısı kaçtır?],
    secenekler: (
      ("A", [$720$]),
      ("B", [$600$]),
      ("C", [$640$]),
      ("D", [$840$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. İlk $15$ gönüllü $8$'er fidan verince yeni $3$ gönüllüye toplam $15 times 8 = 120$ fidan düşer. \
      2\. Son durumda kişi başı: $120 div 3 = 40$ fidan. Toplam: $18 times 40 = 720$.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen
  ),

  // S9 — Muhakeme, SVG (D)
  test_soru(
    9,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Bir kargo merkezindeki iki dijital tartının üzerinde özdeş lacivert koliler ve özdeş turuncu kutular bulunmaktadır.],
    gorsel: image("g5_s9_kargo_terazi.svg", height: 20.5mm),
    kok: [Tartı ekranlarına göre $1$ adet turuncu kutunun kütlesi kaç kilogramdır?],
    secenekler: (
      ("A", [$8$]),
      ("B", [$16$]),
      ("C", [$6$]),
      ("D", [$4$]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. İki tartı farkı: $2$ lacivert koli $= 56 - 24 = 32$ kg, yani $1$ lacivert koli $= 16$ kg. \
      2\. 2. tartıdan: $2$ turuncu kutu $= 24 - 16 = 8$ kg; $1$ turuncu kutu $= 8 div 2 = 4$ kg.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S10 — Muhakeme (B)
  test_soru(
    10,
    seviye: "Muhakeme",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Rakam tuşlarından $3$ tuşu bozuk olan ve her basıldığında ekrana $8$ yazan bir hesap makinesinde $34 times 26$ işlemini yapmak isteyen Can, hatayı fark etmeden işlemi tamamlıyor.],
    kok: [Can'ın ekranda gördüğü sonuç, gerçek sonuçtan kaç fazladır?],
    secenekler: (
      ("A", [$1.200$]),
      ("B", [$1.300$]),
      ("C", [$1.350$]),
      ("D", [$1.500$]),
    ),
    layout_secenek: "2x2",
    dogru: "B",
    cozum: [
      1\. Gerçek işlem: $34 times 26 = 884$. \
      2\. Hatalı işlem: $84 times 26 = 2.184$. \
      3\. Fark: $2.184 - 884 = 1.300$.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen
  ),

  // S11 — Analiz, SVG (A)
  test_soru(
    11,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [Defne, $540$ sayfalık bilim kurgu romanını aşağıdaki üç dönemlik okuma planına göre bitirmek istiyor.],
    gorsel: image("g5_s11_okuma_kampi.svg", height: 19.5mm),
    kok: [Defne'nin kitabı planladığı gibi bitirebilmesi için 3. dönemde günde kaç sayfa okuması gerekir?],
    secenekler: (
      ("A", [$56$]),
      ("B", [$52$]),
      ("C", [$60$]),
      ("D", [$64$]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. 1. dönem: $5 times 36 = 180$ syf; 2. dönem: $4 times (36 + 12) = 192$ syf. \
      2\. Kalan: $540 - (180 + 192) = 168$ syf; günde $168 div 3 = 56$ syf.
    ],
    islem_alani: 18pt,
    is_ogretmen: is_ogretmen
  ),

  // S12 — Analiz (C)
  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "MAT.5.1.2",
    metin: [$480$ m uzunluğundaki düz bir yürüyüş yolunun her iki kenarına, başlangıç ve bitiş noktalarına da gelmek şartıyla $16$ m aralıklarla aydınlatma direği dikiliyor. Aynı kenardaki ardışık her iki direk arasına $2$'şer bank yerleştiriliyor.],
    kok: [Yürüyüş yoluna yerleştirilen toplam direk ve toplam bank sayısının toplamı kaçtır?],
    secenekler: (
      ("A", [$91$]),
      ("B", [$180$]),
      ("C", [$182$]),
      ("D", [$184$]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Bir kenardaki aralık: $480 div 16 = 30$; direk: $30 + 1 = 31$ (iki kenar: $62$). \
      2\. İki kenardaki bank: $2 times (30 times 2) = 120$. Toplam: $62 + 120 = 182$.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen
  ),
)
