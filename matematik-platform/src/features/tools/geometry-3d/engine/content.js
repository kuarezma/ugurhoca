// Her soru tipi için kağıt-kalem çözüm yöntemi, akılda tutulacak kurallar ve sık yapılan hatalar.
export const METHOD = {
  fold: {
    see: 'Bir küp açınımı ve 4 farklı küp görünümü',
    first: 'Üç çift karşılıklı yüzü işaretle',
    kill: 'Karşılıklı iki yüzü yan yana gösterenleri ele',
    t: 60,
    how: [
      'Karşılıklı yüzleri bul: Aynı sırada bir kare atlayarak duranlar ve Z harfinin iki ucundakiler karşılıklıdır (1, 2, 3 diye numarala).',
      'Şıkları tara: Karşılıklı iki yüz aynı anda görünemez; bunları yan yana gösteren şıkları hemen ele.',
      'Kalan şıklarda ortak köşeye bak: Üç yüzün birleştiği köşe etrafında saat yönünde yüz sırasını açınımla karşılaştır.',
    ],
    fact: [
      'Açınımda dik açı oluşturan iki kenar katlanınca aynı ayrıt üzerinde birleşir; yüz bu köşe etrafında 90° döndürülerek taşınabilir.',
      'Zihninde katlamaya çalışmak yerine bir yüzü 90° döndüre döndüre komşu konuma taşıyabilirsin.',
      '2×2 kare blok (pencere) veya U biçimi içeren şekiller küp oluşturmaz.',
    ],
    trap: 'Sadece desenin varlığına bakıp yönünü kontrol etmemek. Çember, artı ve boş yüz her yönde aynı görünür; yön kontrolü için ok, siyah üçgen veya T şeklini kullan.',
  },
  turn: {
    see: 'Dört şıkta da aynı yüzler var, yalnız desen yönleri farklı',
    first: 'Yönlü bir desen seç; ucunun hangi yüze baktığına bak',
    kill: 'Yanlış kenara komşu olanı ele',
    t: 70,
    how: [
      'Önce 3 çift karşılıklı yüzü işaretleyip elenebilen şıkları ele.',
      'Yönü belirgin bir yüz seç (ok, siyah üçgen, yarım boyalı yüz, T şekli, L köşesi) ve ucunun hangi yüze değdiğini bul.',
      'Şıklarda bu iki yüzün birleştiği ayrıtı incele; desen yönü uyuşmayanları ele.',
    ],
    fact: [
      'Yönlü desenler: ok, siyah üçgen, köşedeki nokta, yarı boyalı yüz, T şekli ve L köşesi.',
      'Köşegen çizgi ve çift paralel çizgi 180° döndürülünce aynı kalır; yalnız yatay/dikey ayrımı yapar.',
      'İki yüz yetmezse üçüncü yüzün saat yönünde mi tersinde mi kaldığına bak.',
    ],
    trap: 'Komşuluk doğru deyip hemen işaretlemek. Bu sorularda dört şıkkın çoğunda komşuluk doğru, sadece desen yönü hatalı olur.',
  },
  patch: {
    see: 'Bir yüzü eksik küp açınımı ve katlanmış hâli',
    first: 'Üç yüzün birleştiği ortak köşeye kırmızı nokta koy',
    kill: 'Kırmızı noktanın yanlış köşeye düştüğü şıkkı ele',
    t: 60,
    how: [
      'Katlanmış küpte üç yüzün birleştiği ortak köşeyi kırmızı noktayla işaretle.',
      'Açınımda bilinen iki yüzde aynı köşeyi bul ve kırmızı nokta koy.',
      'Ortak kenar boyunca eksik yüze geç; kırmızı noktanın eksik yüzün hangi köşesine düştüğünü belirleyip desenin o noktaya göre konumunu eşleştir.',
    ],
    fact: [
      'Küpün bir köşesi açınımda en fazla üç kez görünür; katlanınca tek noktada birleşir.',
      'Eksik yüz bilinen yüzle bitişik değilse önce bilinen yüzü dik açı boyunca 90° döndürerek yanına taşı.',
    ],
    trap: 'Deseni göz kararı döndürmek. Dört şık sadece 90° farkla ayrıldığı için ortak köşe işaretlemeden hata yapmak çok kolaydır.',
  },
  prism: {
    see: 'Bir prizma veya piramit ve 4 açınım seçeneği',
    first: 'Toplam yüz sayısını ve iki tabanın karşı taraflarda olup olmadığını kontrol et',
    kill: 'Yüz sayısı eksik/fazla olan veya iki tabanı aynı tarafa konmuş açınımları ele',
    t: 55,
    how: [
      'Taban çokgeninin kenar sayısını belirle: n-gen prizmada n yanal dikdörtgen + 2 eş taban (n+2 yüz), n-gen piramitte 1 taban + n üçgen yan yüz (n+1 yüz) bulunur.',
      'Prizma açınımlarında iki taban yanal dikdörtgen şeridinin karşılıklı iki tarafında yer almalıdır.',
      'Katlandığında birleşecek kenarların uzunluklarının birbirine eşit olduğunu doğrula.',
    ],
    fact: [
      'Dikdörtgenler prizması ve kare prizma 6 yüzlüdür (4 yanal + 2 taban).',
      'Üçgen prizma 5 yüzlüdür (3 dikdörtgen + 2 üçgen); kare piramit 5 yüzlüdür (1 kare + 4 üçgen).',
      'İki taban yanal şeridin aynı tarafında kalırsa katlanınca üst üste biner ve diğer uç açık kalır.',
    ],
    trap: 'Yalnız yüz sayısına bakıp iki tabanın aynı tarafta kalmasını gözden kaçırmak.',
  },
  round: {
    see: 'Ölçüleri verilen dik dairesel silindir veya koni ve 4 açınım',
    first: 'Silindirde 2πr çevresini, konide r/a = α/360 merkez açısını hesapla',
    kill: 'Yanal uzunluğu 2πr olmayan veya daireleri aynı kenarda olanları ele',
    t: 60,
    how: [
      'Silindirde yanal yüzey dikdörtgendir; uzun kenarı taban çevresine (2·π·r) eşittir ve iki daire karşı kenarlarda yer alır.',
      'Konide yanal yüzey bir daire dilimidir; yarıçapı ana doğru (a), merkez açısı α = 360°·(r/a) formülüyle bulunur.',
      'Ölçüsü tutmayan ve taban konumu hatalı şıkları ele.',
    ],
    fact: [
      'LGS sorularında aksi belirtilmedikçe π = 3 alınır: 2·π·r = 6·r.',
      'Silindirin yanal alanı = 2·π·r·h; koninin yay uzunluğu = 2·π·r.',
      'Konide taban yarıçapı r daima ana doğru a’dan küçüktür (r < a).',
    ],
    trap: 'Silindirde çevre yerine çap (2r) veya yarım çevre (πr) kullanmak; konide r/a yerine a/r oranı almak.',
  },
  paint: {
    see: 'Dışı boyanıp birim küplere ayrılan n×m×k prizma',
    first: 'Köşe (3 yüz), ayrıt (2 yüz), yüz ortası (1 yüz) ve iç çekirdek (0 yüz) ayrımını yap',
    kill: 'Toplam küp sayısıyla veya 8 köşe kuralıyla çelişen şıkları ele',
    t: 65,
    how: [
      '3 yüzü boyalı küpler yalnızca köşelerdedir (n,m,k ≥ 2 ise daima 8 adet).',
      '2 yüzü boyalı küpler köşeler hariç ayrıt ortalarındadır: 4·[(n−2)+(m−2)+(k−2)].',
      '1 yüzü boyalılar 6 yüzün iç kısmında, 0 yüzü boyalılar ise en içteki (n−2)·(m−2)·(k−2) çekirdeğindedir.',
    ],
    fact: [
      '0 + 1 + 2 + 3 yüzü boyalı küp sayılarının toplamı her zaman n·m·k toplam birim küp sayısına eşittir.',
      'Herhangi bir ayrıt uzunluğu 2 birim ise hiç boyanmayan (0 yüz) iç küp yoktur.',
    ],
    trap: 'Ayrıt üzerindeki 2 yüzü boyalı küpleri sayarken köşe küplerini (3 yüzü boyalı) çıkarmayı unutmak.',
  },
  tet: {
    see: 'Dört üçgen açınım; hangisi farklı dörtyüzlüye ait?',
    first: 'Bir yüzü taban seç, diğer üç yüzün hangi kenara bağlandığını oku',
    kill: 'Yanlış kenara bağlanan veya farklı köşeyi gösteren şıkkı ele',
    t: 70,
    how: [
      'Açınımın büyük üçgen mi paralelkenar mı olduğuna bak; birleşen köşe ve ayrıtları işaretle.',
      'Yönlü bir yüzü taban kabul et, diğer üç yüzün bunun hangi kenarlarına komşu olduğunu oku.',
      'Dört şıkkı aynı taban ve aynı yöne hizalayıp desenlerin gösterdiği köşeleri karşılaştır.',
    ],
    fact: [
      'Düzgün dörtyüzlüde karşılıklı yüz yoktur; her yüz diğer üç yüzle komşudur.',
      'Büyük üçgen açınımın üç dış köşesi katlanınca tek bir tepe noktasında birleşir.',
      'Paralelkenar açınımın iki ucundaki kısa eğik kenarlar katlanınca aynı ayrıt olur.',
      'Düzgün dörtyüzlünün yalnızca bu iki tip açınımı vardır.',
    ],
    trap: 'Desenin işaret ettiği köşeyle komşu kenarı karıştırmak.',
  },
  sect: {
    see: 'Dolu bir 3B cisim; düzlem kesiti hangisi olamaz?',
    first: 'Cismin kaç yüzü olduğunu say',
    kill: 'Kesilebilenleri ele, geriye kalanı seç',
    t: 45,
    how: [
      'Önce yüz sayısına bak: n yüzlü bir çokyüzlünün kesiti en fazla n kenarlı olabilir.',
      'Paralel yüzlere dikkat et: Bir düzlem paralel iki yüzü keserse oluşan iki kesit kenarı da paraleldir.',
      'Her şıkkı tek tek nasıl kesebileceğini düşün; kesilebilenleri ele.',
    ],
    fact: [
      'Küpte dik üçgen, geniş açılı üçgen, dik yamuk, düzgün beşgen ve yedigen kesiti oluşmaz.',
      'Silindirde üçgen ve yamuk; konide dikdörtgen, yamuk ve çeşitkenar üçgen kesiti oluşmaz.',
      'Düz yüzlü cisimlerde eğri kenar (daire/elips) kesiti oluşamaz.',
    ],
    trap: 'Beşgen ile düzgün beşgeni karıştırmak. Küpten beşgen kesilebilir ama düzgün beşgen kesilemez.',
  },
  hol: {
    see: 'İçinde boşluk bulunan bir 3B cisim',
    first: 'Dış çerçevenin yatay, düşey veya eğik kesim olup olmadığını tanı',
    kill: 'Dış çerçeve ile iç boşluğu farklı kesim gerektiren şıkkı ele',
    t: 50,
    how: [
      'Tek düzlem hem dışını hem içini aynı anda keser. Önce dış sınırın hangi kesimle oluştuğunu belirle.',
      'Sonra iç boşluğun aynı düzlemle bu şekli verip veremeyeceğini kontrol et.',
      'Düşey kesimde boşluğun nereye açıldığına bak: Üstten açıksa oyuk mutlaka üst kenara ulaşır.',
    ],
    fact: [
      'Dış sınır daire ise eş merkezli iç boşluk da dairedir; dış elips ise iç boşluk da elipstir.',
      'Boydan boya delik düşey kesimde cismi mutlaka iki parçaya böler.',
      'Ters konide tepeden geçen düşey kesim sivri V oyuk, tepeden geçmeyen kesim yay oyuk verir.',
    ],
    trap: 'Dış şekle ve iç deliğe ayrı ayrı bakıp aynı düzlemden gelip gelmediğini kontrol etmemek.',
  },
  view: {
    see: 'Birim küplerden oluşmuş yapı ve bakış yönü oku',
    first: 'Ön yönü belirle, her sütundaki en yüksek katı oku',
    kill: 'Dış silüeti uymayanları, sonra iç çizgisi yanlış olanları ele',
    t: 50,
    how: [
      'Önce yönü sabitle: Soldan görünümün sağ kenarı ön taraftır; üstten görünümün alt kenarı ön taraftır.',
      'Dış çerçeveyi kontrol et: Her sütunda görünen en yüksek birim küp sayısı dış sınırı belirler.',
      'İç çizgilere bak: Komşu iki blok önden-arkadan aynı hizada değilse arada çizgi vardır; düz ise çizgi yoktur.',
    ],
    fact: [
      'Önden ve soldan görünümün yükseklikleri eşittir; önden ve üstten görünümün genişlikleri eşittir.',
      'Soldan görünümün genişliği, üstten görünümün derinliğine (yukarıdan aşağı uzunluğuna) eşittir.',
      'Görünümde yalnız görünen ayrıtlar çizilir; aynı düzlemdeki birleşik yüzlerde iç çizgi çizilmez.',
    ],
    trap: 'Soldan görünümü ters çevirmek. Cismin soluna geçip baktığında sağ eline yakın olan taraf ön yüzdür.',
  },
  top: {
    see: 'Önden ve soldan görünüm veriliyor, üstten görünüm soruluyor',
    first: 'Sütun ve satır yüksekliklerini üstten görünüm kenarlarına yaz',
    kill: 'İstenen yüksekliğe ulaşamayan sütun veya satır içeren şıkkı ele',
    t: 60,
    how: [
      'Önden görünümdeki sütun yüksekliklerini üstten görünümün üst kenarına yaz. Soldan görünümü soldan sağa okuyup üstten görünümün sol kenarına (arkadan öne) yaz.',
      'Dolu olan her kareye, üstündeki ve yanındaki iki sayıdan küçük olanını yaz.',
      'Her sütun ve satırdaki en büyük sayının kenardaki yüksekliğe ulaşıp ulaşmadığını kontrol et.',
    ],
    fact: [
      'Küçük sayı yazma yöntemi bir yapı planının bu görünümleri üretip üretemeyeceğini kesin olarak belirler.',
      'Boş kareye küp konamayacağı için çoğu zaman tek bir boş kare bir sütunun gerekli yüksekliğe ulaşmasını engeller.',
    ],
    trap: 'Soldan görünümün sol-sağ sırasını üstten görünümün arka-ön sırasına ters aktarmak.',
  },
  pack: {
    see: 'Üç parça verilmiş, 3×3×3 küpü tamamlayan dördüncü parça soruluyor',
    first: 'Toplam 27 küpten verilenleri çıkar, eksik küp sayısını bul',
    kill: 'Küp sayısı tutmayan şıkları hemen ele',
    t: 80,
    how: [
      'Önce birim küp say: 3×3×3 küpte 27 birim küp vardır. Verilen 3 parçanın toplamını 27’den çıkarıp şıklardan sayısı tutmayanları ele.',
      'En büyük ve en uzun parçayı yerleştirip kalan boşluğu gözünde canlandır.',
      'Boşluğun en uzun kolunu ve dönüş yönünü belirleyip kalan şıklarla eşleştir.',
    ],
    fact: [
      '3×3×3 küp = 27, 2×2×2 küp = 8, 3×3×2 prizma = 18 birim küp içerir.',
      'Soruda "tamamen gizlenmiş küp yoktur" notu varsa yalnız görünen küpleri saymak yeterlidir.',
    ],
    trap: 'Tüm şıkların küp sayısı aynıyken saymaya zaman harcamak; sayı eşitse doğrudan parça biçimine odaklan.',
  },
  grey: {
    see: 'İki gri küplü bütün yapı iki parçaya ayrılmış; 2. parçadaki gri küp soruluyor',
    first: 'Gri küplü 1. parçayı bütünün içine oturt',
    kill: 'Komşu birim küp sayısı uyuşmayan şıkları ele',
    t: 80,
    how: [
      '1. parçadaki gri küpü soldaki bütündeki gri küple çakıştırarak 1. parçanın yerini sabitle.',
      '1. parçayı bütünden çıkar; geriye kalan 2. parçada ikinci gri küpün yeri hemen ortaya çıkar.',
      'Gri küpün kaç komşusu olduğuna (uçta 1, düz/köşede 2, kavşakta 3+) bakıp 2. parçadaki harflerle eşleştir.',
    ],
    fact: [
      'Uçtaki küpün 1, düz çizgi ortası veya L köşesindeki küpün 2, T/kavşaktaki küpün 3 veya daha fazla komşusu vardır.',
      'Aynı komşu sayısına sahip iki harf varsa hangi yöne döndüğüne bak.',
    ],
    trap: '2. parça genellikle döndürülmüş olarak verilir; soldaki yerini doğrudan aynı yönde aramak hataya yol açar.',
  },
};

export const HOLN = ['tube', 'funnel', 'bowl', 'block'];
export const SOLN = ['cube', 'cyl', 'cone', 'pyr', 'tri', 'tet'];
