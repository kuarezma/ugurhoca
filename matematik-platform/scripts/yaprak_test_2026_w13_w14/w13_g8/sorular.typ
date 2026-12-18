#import "../ugur_yaprak_test_sablonu.typ": *

#let test_keys = ("B", "D", "A", "C", "D", "A", "C", "B", "D", "A", "B", "C")

#let soru_listesi(is_ogretmen) = (
  // SAYFA 1: TEMEL / ORTA KAZANIM (1 - 6)
  test_soru(
    1,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir okulun spor kulüplerine kayıtlı öğrenci sayıları; Basketbol 45, Voleybol 60, Masa Tenisi 30 ve Satranç 45 öğrenci şeklindedir. Bu veriler bir daire grafiğine dönüştürülüyor.],
    kok: [Buna göre Voleybol ile Masa Tenisi kulüplerine ait daire dilimlerinin merkez açıları arasındaki fark kaç derecedir?],
    secenekler: (
      ("A", [45°]),
      ("B", [60°]),
      ("C", [75°]),
      ("D", [90°]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Toplam öğrenci sayısı: 45 + 60 + 30 + 45 = 180 öğrencidir. #v(2.5pt)
      2\. 360° ÷ 180 = 2° olduğundan her öğrenci 2° ile gösterilir. #v(2.5pt)
      3\. Voleybol − Masa Tenisi farkı: (60 − 30) × 2° = 30 × 2° = 60° bulunur.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    2,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir fidanlıkta dört gün boyunca satılan toplam fidan sayıları sütun grafiğinde verilmiştir.],
    gorsel: image("w13_s2_sutun_fidan.svg", height: 21mm),
    kok: [Bu veriler daire grafiği ile gösterildiğinde Salı ve Çarşamba günlerine ait daire dilimlerinin merkez açılarının toplamı kaç derece olur?],
    secenekler: (
      ("A", [198°]),
      ("B", [216°]),
      ("C", [234°]),
      ("D", [252°]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Toplam fidan: 36 + 54 + 72 + 18 = 180 fidan → 1 fidan = 2° olur. #v(2.5pt)
      2\. Salı + Çarşamba = 54 + 72 = 126 fidan. #v(2.5pt)
      3\. Merkez açılar toplamı = #kesir([360° × 126], [180], renk: rgb("#14532D")) = 252° bulunur.
    ],
    islem_alani: 20pt,
    metin_punto: 8.4pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    3,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [Bir belediye otobüsünün 1’den 36’ya kadar numaralandırılmış özdeş koltuk kartlarından, numarası 36’nın doğal sayı çarpanı olanlar ayrılıp boş bir kutuya atılıyor.],
    kok: [Kutudan rastgele bir kart çekilmesi deneyinde tüm olası durumların sayısı kaçtır?],
    secenekler: (
      ("A", [9]),
      ("B", [8]),
      ("C", [10]),
      ("D", [12]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. 36’nın doğal sayı çarpanları: 1, 2, 3, 4, 6, 9, 12, 18 ve 36’dır. \
      2\. Kutuda toplam 9 farklı kart bulunduğundan tüm olası durum sayısı 9’dur.
    ],
    islem_alani: 30pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    4,
    seviye: "Kavrama",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [Bir kalemlikte 7 siyah, 11 yeşil ve 9 turuncu özdeş kalem vardır. Kalemlikten bir miktar kalem çıkarıldığında rastgele çekilen bir kalemin turuncu olma olasılığı en fazla, yeşil olma olasılığı ise siyah olma olasılığına eşit oluyor.],
    kok: [Buna göre kalemlikten en az kaç kalem çıkarılmış olabilir?],
    secenekler: (
      ("A", [2]),
      ("B", [3]),
      ("C", [4]),
      ("D", [6]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Siyah (7) artırılmayacağı için yeşil sayısını 7’ye indirmek gerekir: 11 − 7 = 4 yeşil çıkarılır. \
      2\. Kalanlar: 7 siyah, 7 yeşil, 9 turuncu → turuncu en fazla, yeşil ile siyah eşit olur. \
      3\. Toplamda en az 4 kalem çıkarılmalıdır.
    ],
    islem_alani: 26pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    5,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [Bir müzik kursunda 12’den 45’e kadar (12 ve 45 dâhil) numaralandırılmış dolaplardan, numarası hem 2’ye hem de 3’e tam bölünenlerin özdeş anahtarları bir kutuya konuluyor.],
    kok: [Bu kutudan rastgele bir anahtar seçilmesi deneyinde olası durum sayısı kaçtır?],
    secenekler: (
      ("A", [3]),
      ("B", [4]),
      ("C", [5]),
      ("D", [6]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. Hem 2’ye hem 3’e tam bölünen sayılar 6’nın katlarıdır. \
      2\. 12 ile 45 arasındaki 6’nın katları: 12, 18, 24, 30, 36 ve 42 olmak üzere 6 tanedir.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    6,
    seviye: "Uygulama",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [Bir kitaplık rafında özdeş boyutlu 15 roman, 12 öykü ve bir miktar şiir kitabı vardır. Raftan rastgele seçilen bir kitabın şiir kitabı olma olasılığı öykü olma olasılığından daha fazla, roman olma olasılığından ise daha azdır.],
    kok: [Buna göre bu raftaki toplam kitap sayısı aşağıdakilerden hangisi olabilir?],
    secenekler: (
      ("A", [41]),
      ("B", [39]),
      ("C", [42]),
      ("D", [44]),
    ),
    layout_secenek: "1x4",
    dogru: "A",
    cozum: [
      1\. Şiir kitabı sayısı 12’den büyük, 15’ten küçük olmalıdır → 13 veya 14 olabilir. \
      2\. Toplam kitap: 15 + 12 + 13 = 40 veya 15 + 12 + 14 = 41 olur. Seçeneklerde 41 vardır.
    ],
    islem_alani: 28pt,
    is_ogretmen: is_ogretmen,
  ),

  // SAYFA 2: YENİ NESİL BECERİ TEMELLİ SORULAR (7 - 12)
  test_soru(
    7,
    seviye: "Problem",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir tarım serasında dört haftada toplanan domates ve salatalık miktarları (kg) çizgi grafiğinde gösterilmiştir.],
    gorsel: image("w13_s7_cizgi_sera.svg", height: 21mm),
    kok: [Dört haftada toplanan toplam ürün miktarları haftalara göre daire grafiğinde gösterilirse en çok ürün toplanan haftanın merkez açısı en az ürün toplanan haftanın merkez açısından kaç derece fazla olur?],
    secenekler: (
      ("A", [25°]),
      ("B", [30°]),
      ("C", [35°]),
      ("D", [40°]),
    ),
    layout_secenek: "1x4",
    dogru: "C",
    cozum: [
      1\. Haftalık toplamlar: 1.Hft=70, 2.Hft=100, 3.Hft=85, 4.Hft=105 kg (Genel toplam 360 kg). \
      2\. 360 kg = 360° olduğundan 1 kg = 1° olur. En çok 105°, en az 70° → Fark: 105° − 70° = 35°.
    ],
    islem_alani: 18pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    8,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Bir meyve suyu deposunda sabah bulunan toplam 720 L içeceğin dağılımı daire grafiğinde, gün içinde satılan miktarları ise sütun grafiğinde verilmiştir.],
    gorsel: image("w13_s8_ikili_depo.svg", height: 20.5mm),
    kok: [Gün sonunda depoda kalan içecekler yeni bir daire grafiğinde gösterilirse Portakal suyunun merkez açısı kaç derece olur?],
    secenekler: (
      ("A", [120°]),
      ("B", [135°]),
      ("C", [144°]),
      ("D", [150°]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. Başlangıç (720 L → 1°=2 L): Elma=280 L, Portakal=240 L, Vişne=200 L. #v(2pt)
      2\. Kalanlar: Elma=140 L, Portakal=180 L, Vişne=160 L (Toplam 480 L). #v(2pt)
      3\. Portakal açısı = #kesir([360° × 180], [480], renk: rgb("#14532D")) = 135° bulunur.
    ],
    islem_alani: 18pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    9,
    seviye: "Problem",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [Bir sayı oyununda 40 ile 95 arasında (40 ve 95 hariç) bulunan, 5 ile tam bölünebilen ve rakamları birbirinden farklı tüm doğal sayılar özdeş kartlara yazılıp boş bir kutuya atılıyor.],
    kok: [Kutudan rastgele bir kart çekilmesi deneyinde olası durum sayısı kaçtır?],
    secenekler: (
      ("A", [6]),
      ("B", [7]),
      ("C", [8]),
      ("D", [9]),
    ),
    layout_secenek: "1x4",
    dogru: "D",
    cozum: [
      1\. 40 ile 95 arası 5’in katları: 45, 50, 55, 60, 65, 70, 75, 80, 85, 90 (10 sayı). \
      2\. Rakamları aynı olan 55 elendiğinde geriye 9 kart kalır; olası durum sayısı 9’dur.
    ],
    islem_alani: 20pt,
    metin_punto: 8.2pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    10,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.4.1.2",
    metin: [Veri analizinde kullanılan sütun, çizgi ve daire grafiklerinin üstün ve sınırlı yönleri karşılaştırılıyor.],
    kok: [Buna göre aşağıdaki değerlendirmelerden hangisi *yanlıştır*?],
    secenekler: (
      ("A", [Daire grafiği, yalnızca merkez açıları verildiğinde her kategorinin gerçek sayısal değerini doğrudan gösterir.]),
      ("B", [Çizgi grafiği, bir verinin zamana bağlı artış ve azalış eğilimini izlemek için en uygun gösterimdir.]),
      ("C", [Sütun grafiği, farklı kategorilere ait nicelikleri yan yana karşılaştırmak için etkilidir.]),
      ("D", [Toplam veri sayısı bilinen bir daire grafiğindeki her dilim sütun grafiğine dönüştürülebilir.]),
    ),
    layout_secenek: "4x1",
    dogru: "A",
    cozum: [
      1\. Daire grafiği bütün içindeki oransal payı gösterir; toplam veri sayısı bilinmeden yalnızca açılara bakılarak gerçek sayısal değer bulunamaz. \
      2\. Bu nedenle A seçeneğindeki ifade yanlıştır.
    ],
    islem_alani: 18pt,
    metin_punto: 8.0pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    11,
    seviye: "Muhakeme",
    kazanim_etiketi: "M.8.5.1.1",
    metin: [Bir masada üzerinde √18, √24, √32, √45, √50, √72, √75 ve √98 yazılı 8 özdeş kart vardır. Bu kartlardan √2 ile çarpıldığında sonucu bir doğal sayı olanlar seçilip boş bir torbaya atılıyor.],
    kok: [Torbadan rastgele bir kart çekilmesi deneyinde olası durum sayısı kaçtır?],
    secenekler: (
      ("A", [4]),
      ("B", [5]),
      ("C", [6]),
      ("D", [7]),
    ),
    layout_secenek: "1x4",
    dogru: "B",
    cozum: [
      1\. _a_√2 biçiminde yazılabilenler √2 ile çarpılınca doğal sayı olur. \
      2\. √18 = 3√2, √32 = 4√2, √50 = 5√2, √72 = 6√2, √98 = 7√2 → 5 karttır.
    ],
    islem_alani: 20pt,
    metin_punto: 8.1pt,
    is_ogretmen: is_ogretmen,
  ),

  test_soru(
    12,
    seviye: "Analiz",
    kazanim_etiketi: "M.8.5.1.2",
    metin: [Görseldeki K, L, M ve N düzeneklerinde özdeş tüpler bulunmaktadır. Her düzenekten rastgele birer tüp seçildiğinde: \
      I. K düzeneğinde yeşil gelme olasılığı mavi gelme olasılığından daha fazladır. \
      II. L düzeneğinde mavi ve sarı gelme olasılıkları eşittir. \
      III. M düzeneğinde sarı gelme olasılığı mavi ve yeşilin her birinden daha fazladır. \
      IV. N düzeneğinde mavi gelme olasılığı, sarı ve yeşil toplamından daha azdır.],
    gorsel: image("w13_s12_duzenek_tupler.svg", height: 18.5mm),
    kok: [Buna göre yukarıdaki ifadelerden hangileri doğrudur?],
    secenekler: (
      ("A", [I ve II]),
      ("B", [II ve III]),
      ("C", [I, II ve III]),
      ("D", [I, II, III ve IV]),
    ),
    layout_secenek: "2x2",
    dogru: "C",
    cozum: [
      1\. K: 5 yeşil > 4 mavi (I doğru). L: 5 mavi = 5 sarı (II doğru). M: 6 sarı > 3 (III doğru). \
      2\. N: 6 mavi, sarı + yeşil = 4 + 2 = 6 → eşittir, daha az değil (IV yanlış). Doğru: I, II ve III.
    ],
    islem_alani: 18pt,
    metin_punto: 7.9pt,
    is_ogretmen: is_ogretmen,
  ),
)
