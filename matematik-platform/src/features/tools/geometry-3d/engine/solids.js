// Düzlem kesiti soruları için katı cisimler: oluşabilen kesitler (gerçek düzlemle) ve oluşamayanlar (gerekçesiyle).
// Tüm cisimler y ∈ [0, 2] aralığında, eksenleri orijinde yer alır.
import { HULL } from './geo.js';

const arc = (cx, cy, rx, ry, a, b, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  });
const R = (w, h, cx = 0, cy = 0) => [
  [cx - w / 2, cy - h / 2],
  [cx + w / 2, cy - h / 2],
  [cx + w / 2, cy + h / 2],
  [cx - w / 2, cy + h / 2],
];
const reg = (n, r, o = 90) =>
  Array.from({ length: n }, (_, i) => [
    r * Math.cos(((o + (i * 360) / n) * Math.PI) / 180),
    r * Math.sin(((o + (i * 360) / n) * Math.PI) / 180),
  ]);

export const SOL = {
  cube: {
    n: 'Küp',
    f: 6,
    out: HULL.cube(),
    rule: 'Ara kesitin her kenarı cismin bir yüzü üzerinde yer alır. Küpün 6 yüzü olduğundan kesit en fazla 6 kenarlı olabilir.',
    can: [
      { n: 'Eşkenar Üçgen', pl: { n: [1, 1, 1], d: 2.6 }, how: 'Bir köşeyi üç ayrıttan eşit uzunlukta eğik keserek elde edilir.' },
      { n: 'İkizkenar Dar Açılı Üçgen', pl: { n: [1, 0.55, 1], d: 2.3 }, how: 'Bir köşeyi iki ayrıttan eşit, üçüncüsünden daha uzun keserek elde edilir.' },
      { n: 'Kare', pl: { n: [0, 1, 0], d: 1 }, how: 'Tabana paralel yatay bir kesimle elde edilir.' },
      { n: 'Dikdörtgen', pl: { n: [1, 1, 0], d: 1 }, how: 'Üstteki ve alttaki karşılıklı iki ayrıttan geçen eğik kesimle elde edilir.' },
      { n: 'Paralelkenar', pl: { n: [0.3, 1, 0.62], d: 1 }, how: 'Dört düşey ayrıtı farklı eğimlerle keserek elde edilir.' },
      { n: 'Eşkenar Dörtgen', pl: { n: [0.5, 1, 0.5], d: 1 }, how: 'Dört düşey ayrıtı iki yönde eşit eğimle keserek elde edilir.' },
      { n: 'İkizkenar Yamuk', pl: { n: [1, 0.55, 1], d: 1.35 }, how: 'Üst ve alt yüzden biri uzun biri kısa iki paralel kenar keserek elde edilir.' },
      { n: 'Beşgen', pl: { n: [1, 0.9, 0.6], d: 1.55 }, how: 'Köşe kesimini içeri doğru ilerletip beşinci yüze değdirerek elde edilir.' },
      { n: 'Düzgün Altıgen', pl: { n: [1, 1, 1], d: 1 }, how: 'Altı ayrıtın orta noktasından geçen düzlemle keserek elde edilir.' },
    ],
    cant: [
      { n: 'Dik Üçgen', g: [[[[-1, -0.7], [1, -0.7], [-1, 0.75]]]], why: 'Küpün bir köşesinden kesilen her üçgenin üç açısı da 90°’den küçüktür; dik açı oluşamaz.' },
      { n: 'Geniş Açılı Üçgen', g: [[[[-1.15, -0.45], [1.15, -0.45], [-0.35, 0.5]]]], why: 'Küpün köşesinden kesilen her üçgen dar açılıdır; geniş açı oluşamaz.' },
      { n: 'Dik Yamuk', g: [[[[-0.9, -0.7], [0.95, -0.7], [0.2, 0.7], [-0.9, 0.7]]]], why: 'Yan kenar tabana dik olduğunda kesim düzlemi bir ayrıta paralel olur ve kesit zorunlu olarak dikdörtgen çıkar.' },
      { n: 'Düzgün Beşgen', g: [[reg(5, 0.95)]], why: '5 yüzü kesen düzlem en az iki çift paralel yüzü keser; bu da paralel kenarlar oluşturur. Düzgün beşgende paralel kenar yoktur.' },
    ],
  },
  cyl: {
    n: 'Dik Dairesel Silindir',
    f: 3,
    out: HULL.cyl(1, 0, 2),
    rule: 'Silindirin yanal yüzeyinden kesilebilen tüm doğru parçaları düşey ve birbirine paraleldir.',
    can: [
      { n: 'Daire', pl: { n: [0, 1, 0], d: 1 }, how: 'Tabana paralel yatay kesimle elde edilir.' },
      { n: 'Elips', pl: { n: [0.55, 1, 0], d: 1 }, how: 'Alt ve üst tabana değmeden eğik keserek elde edilir.' },
      { n: 'Dikdörtgen', pl: { n: [1, 0, 0], d: 0.35 }, how: 'Tabana dik düşey kesimle elde edilir.' },
      { n: 'Kesik Elips', pl: { n: [1, 1, 0], d: 2.1 }, how: 'Eğik kesim üst tabana ulaştığında elipsin bir ucu düz kesilir.' },
      { n: 'İki Ucu Düz Davul Şekli', pl: { n: [2.2, 1, 0], d: 1 }, how: 'Daha dik bir eğik kesim hem üst hem alt tabanı keser; iki paralel doğru arasında iki yay oluşur.' },
    ],
    cant: [
      { n: 'İkizkenar Üçgen', g: [[[[-0.9, -0.75], [0.9, -0.75], [0, 0.85]]]], why: 'Yanal yüzeyden çıkan doğrular birbirine paraleldir; iki yan kenar bir köşede birleşemez.' },
      { n: 'İkizkenar Yamuk', g: [[[[-1, -0.65], [1, -0.65], [0.55, 0.65], [-0.55, 0.65]]]], why: 'Yanal yüzeyden çıkan doğru kenarlar paralel olduğu için içeri doğru daralamaz.' },
    ],
  },
  cone: {
    n: 'Dik Dairesel Koni',
    f: 2,
    out: HULL.cone(1.1, 2.2),
    rule: 'Koninin yanal yüzeyindeki tüm doğrular tepe noktasından geçer. Düz yan kenar elde etmek için kesim düzlemi tepeden geçmelidir.',
    can: [
      { n: 'Daire', pl: { n: [0, 1, 0], d: 0.8 }, how: 'Tabana paralel yatay kesimle elde edilir.' },
      { n: 'Elips', pl: { n: [0.5, 1, 0], d: 0.95 }, how: 'Tabana değmeden eğik keserek elde edilir.' },
      { n: 'İkizkenar Üçgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Tepe noktasından geçen düşey kesimle elde edilir.' },
      { n: 'Parabolik Kemer', pl: { n: [1, 0, 0], d: 0.38 }, how: 'Tepeden geçmeyen düşey kesimde yan kenarlar eğri yaya dönüşür.' },
    ],
    cant: [
      { n: 'Dikdörtgen', g: [[R(1.9, 1.2)]], why: 'Yanal yüzeydeki doğrular tepede kesişir; birbirine paralel olamaz.' },
      { n: 'İkizkenar Yamuk', g: [[[[-1, -0.65], [1, -0.65], [0.5, 0.65], [-0.5, 0.65]]]], why: 'Düz yan kenarlar için düzlem tepeden geçmelidir; o zaman da kesit yalnızca üçgen olur.' },
      { n: 'Çeşitkenar Üçgen', g: [[[[-1.1, -0.7], [0.95, -0.7], [-0.5, 0.8]]]], why: 'Tepeden geçen kesimin iki yan kenarı da koninin ana doğrusu olduğundan mutlaka eşit uzunluktadır.' },
    ],
  },
  pyr: {
    n: 'Düzgün Kare Piramit',
    f: 5,
    out: HULL.pyr(),
    rule: 'Ara kesitin her kenarı bir yüze oturur. Kare piramidin 5 yüzü olduğundan kesit en fazla 5 kenarlı olabilir.',
    can: [
      { n: 'Kare', pl: { n: [0, 1, 0], d: 0.75 }, how: 'Tabana paralel yatay kesimle elde edilir.' },
      { n: 'İkizkenar Dar Açılı Üçgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Tepe noktasından geçen düşey kesimle elde edilir.' },
      { n: 'İkizkenar Yamuk', pl: { n: [1, 0, 0], d: 0.42 }, how: 'Tepeden geçmeyen düşey kesimle üstte kısa bir kenar daha oluşur.' },
      { n: 'Beşgen', pl: { n: [1, 1.05, 0.75], d: 0.62 }, how: 'Tabana ve dört yan yüzün tamamına değen eğik kesimle elde edilir.' },
    ],
    cant: [
      { n: 'Altıgen', g: [[reg(6, 0.9, 0)]], why: 'Piramidin toplam 5 yüzü vardır; en fazla 5 kenarlı kesit oluşabilir.' },
      { n: 'Daire', g: [[arc(0, 0, 0.85, 0.85, 0, 360, 60).slice(0, -1)]], why: 'Tüm yüzleri düzlemsel olduğu için eğri kenar kesilemez.' },
    ],
  },
  tri: {
    n: 'Düzgün Üçgen Prizma',
    f: 5,
    out: HULL.tri(),
    rule: 'Ara kesitin her kenarı bir yüzde yer alır. Üçgen prizmanın 5 yüzü olduğundan kesit en fazla 5 kenarlı olabilir.',
    can: [
      { n: 'Eşkenar Üçgen', pl: { n: [0, 1, 0], d: 1 }, how: 'Tabana paralel yatay kesimle elde edilir.' },
      { n: 'Dikdörtgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Tabana dik düşey kesimle elde edilir.' },
      { n: 'İkizkenar Yamuk', pl: { n: [0, 0.8, 1], d: 0.95 }, how: 'Üst tabandan alt tabana doğru eğik keserek biri kısa biri uzun iki paralel kenar elde edilir.' },
      { n: 'Beşgen', pl: { n: [-1, 1, 1], d: 0.9 }, how: 'Hem alt-üst tabanı hem üç yan yüzü birden kesen eğik kesimle elde edilir.' },
    ],
    cant: [
      { n: 'Altıgen', g: [[reg(6, 0.9, 0)]], why: 'Toplam 5 yüzü olduğu için en fazla 5 kenarlı kesit çıkabilir.' },
      { n: 'Elips', g: [[arc(0, 0, 1.15, 0.7, 0, 360, 60).slice(0, -1)]], why: 'Tüm yüzleri düz olduğu için eğri kenar oluşamaz.' },
    ],
  },
  tet: {
    n: 'Düzgün Dörtyüzlü',
    f: 4,
    out: HULL.tet(),
    rule: 'Ara kesitin her kenarı bir yüzde yer alır. Dörtyüzlünün yalnız 4 yüzü olduğundan kesit en fazla 4 kenarlı olabilir.',
    can: [
      { n: 'Eşkenar Üçgen', pl: { n: [0, 1, 0], d: 0.55 }, how: 'Tabana paralel yatay kesimle elde edilir.' },
      { n: 'Kare', pl: { n: [0, 1.25 * Math.SQRT2, 1.25], d: 0, mid: 1 }, how: 'Aykırı iki ayrıta paralel düzlemle tam ortadan kesilince kare oluşur.' },
      { n: 'Dikdörtgen', pl: { n: [0, 1.25 * Math.SQRT2, 1.25], d: 0, mid: 0.62 }, how: 'Aykırı iki ayrıta paralel ama ortadan kaydırılmış kesim dikdörtgen verir.' },
      { n: 'İkizkenar Yamuk', pl: { n: [0, 0.35, 1], d: 0.33 }, how: 'Bir yan yüzden tabana doğru eğik keserek paralel iki kenar oluşturulur.' },
    ],
    cant: [
      { n: 'Beşgen', g: [[reg(5, 0.92)]], why: 'Yalnız 4 yüzü vardır; en fazla 4 kenarlı kesit oluşabilir.' },
      { n: 'Altıgen', g: [[reg(6, 0.9, 0)]], why: 'Yalnız 4 yüzü vardır; en fazla 4 kenarlı kesit oluşabilir.' },
    ],
  },
};

{
  // Düzgün dörtyüzlünün kare kesit düzlemini aykırı ayrıtlar arası orta düzlem olarak hesapla
  const p = [0, 1, 2].map((i) => [
    1.25 * Math.sin((i * 2 * Math.PI) / 3),
    0,
    1.25 * Math.cos((i * 2 * Math.PI) / 3),
  ]);
  const A = [0, 1.25 * Math.SQRT2, 0];
  const a = A.map((v, i) => v - p[0][i]);
  const b = p[2].map((v, i) => v - p[1][i]);
  const n = [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const D = (q) => n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
  for (const c of SOL.tet.can) {
    if (c.pl.mid) {
      const k = c.pl.mid / 2;
      c.pl = { n, d: D(p[0]) * (1 - k) + D(p[1]) * k };
    }
  }
}

const ringG = (o, i, dx = 0) => [
  [
    arc(0, 0, o[0], o[1], 0, 360, 64).slice(0, -1),
    arc(dx, 0, i[0], i[1], 0, 360, 64).slice(0, -1),
  ],
];
const notch = (w, h, pts) => [
  [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], ...pts, [-w / 2, h / 2]]],
];

export const HOL = {
  tube: {
    n: 'İçi Boydan Boya Delik Silindir',
    out: HULL.cyl(1, 0, 2),
    cut: HULL.cyl(0.55, -0.2, 2.2),
    rule: 'Tek bir düzlem hem dış yüzeyi hem iç boşluğu aynı anda keser. Dış sınır ile iç delik aynı kesim açısının sonucu olmalıdır.',
    can: [
      { n: 'Daire Halkası', pl: { n: [0, 1, 0], d: 1 }, how: 'Yatay kesimde hem dış sınır hem iç boşluk eş merkezli daire olur.' },
      { n: 'Elips Halkası', pl: { n: [0.55, 1, 0], d: 1 }, how: 'Eğik kesimde hem dış sınır hem iç delik birlikte elipse dönüşür.' },
      { n: 'İki Eş Dikdörtgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Boşluktan geçen düşey kesim cismi iki eş dikdörtgene böler.' },
      { n: 'Tek Dikdörtgen', pl: { n: [1, 0, 0], d: 0.75 }, how: 'Boşluğa değmeden kenardan yapılan düşey kesim tek dikdörtgen verir.' },
    ],
    cant: [
      { n: 'Elips Dışında Daire Boşluk', g: ringG([1.2, 0.95], [0.5, 0.5]), why: 'Dış sınır elips ise düzlem eğiktir; bu durumda iç delik de mutlaka elips olur.' },
      { n: 'Ortası Kapalı Kare Delikli Dikdörtgen', g: [[R(1.9, 1.7), R(0.8, 0.8)]], why: 'Delik baştan sona açık olduğu için düşey kesimde boşluk alt ve üst kenara kadar uzanır.' },
      { n: 'Farklı Genişlikte İki Dikdörtgen', g: [[R(0.75, 1.7, -0.6)], [R(0.32, 1.7, 0.75)]], why: 'Silindir simetrik olduğundan boşluktan geçen düşey kesimde iki parça daima eşit genişliktedir.' },
    ],
  },
  funnel: {
    n: 'Ters Koni Oyulmuş Silindir',
    out: HULL.cyl(1, 0, 2),
    cut: HULL.icone(0.78, 2, 0.6),
    rule: 'Koni boşluğunun ağzı üst tabanda, tepesi orta eksendedir. Yatay kesimde daireye, düşey kesimde üstteki oyuğa bakılır.',
    can: [
      { n: 'Daire Halkası', pl: { n: [0, 1, 0], d: 1.6 }, how: 'Koni tepesinin üstünden yatay kesilince halka oluşur.' },
      { n: 'Dolu Daire', pl: { n: [0, 1, 0], d: 0.35 }, how: 'Koni tepesinin altından yatay kesilince boşluğa değmez ve dolu daire çıkar.' },
      { n: 'Üçgen Oyuklu Dikdörtgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Koni tepesinden geçen düşey kesimde üst kenarda sivri V oyuk oluşur.' },
      { n: 'Yay Oyuklu Dikdörtgen', pl: { n: [1, 0, 0], d: 0.3 }, how: 'Tepeden kaydırılmış düşey kesimde üstteki oyuğun kenarları eğri yaya dönüşür.' },
    ],
    cant: [
      { n: 'İçinde Kapalı Üçgen Delikli Dikdörtgen', g: [[R(1.9, 1.8), [[-0.5, 0.45], [0.5, 0.45], [0, -0.5]]]], why: 'Koni ağzı üst tabana açık olduğundan düşey kesimde oyuk mutlaka üst kenara açılır.' },
      { n: 'Yana Kayık Sivri Oyuk', g: notch(1.9, 1.8, [[0.25, 0.9], [-0.45, -0.35], [-0.75, 0.9]]), why: 'Düz kenarlı sivri oyuk için kesim tepeden geçmelidir; o zaman tepe noktası mutlaka tam ortadadır.' },
      { n: 'Merkezi Kayık Halka', g: ringG([1, 1], [0.45, 0.45], 0.3), why: 'Yatay kesimde dış daire ve iç boşluk aynı eksende olduğu için eş merkezlidir.' },
    ],
  },
  bowl: {
    n: 'Yarım Küre Oyulmuş Silindir',
    out: HULL.cyl(1, 0, 2),
    cut: HULL.bowl(0.75, 2),
    rule: 'Küre hangi açıyla kesilirse kesilsin daire verir. Düşey kesimde üstteki oyuk her zaman yarım daire yayıdır.',
    can: [
      { n: 'Daire Halkası', pl: { n: [0, 1, 0], d: 1.7 }, how: 'Yarım küreden geçen yatay kesim daire halkası oluşturur.' },
      { n: 'Yarım Daire Oyuklu Dikdörtgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Merkezden geçen düşey kesimde büyük yarım daire oyuk oluşur.' },
      { n: 'Küçük Yarım Daire Oyuklu Dikdörtgen', pl: { n: [1, 0, 0], d: 0.52 }, how: 'Merkezden uzaklaşan düşey kesimde oyuk yine yarım dairedir ama küçülür.' },
      { n: 'Tek Dikdörtgen', pl: { n: [1, 0, 0], d: 0.85 }, how: 'Yarım kürenin dışından yapılan düşey kesim tam dikdörtgen verir.' },
    ],
    cant: [
      { n: 'Sivri Üçgen Oyuklu Dikdörtgen', g: notch(1.9, 1.8, [[0.6, 0.9], [0, -0.25], [-0.6, 0.9]]), why: 'Küre yüzeyinden düz kenar kesilemez; oyuk mutlaka dairesel yay olur.' },
      { n: 'İçinde Kapalı Daire Delikli Dikdörtgen', g: [[R(1.9, 1.8), arc(0, 0.1, 0.45, 0.45, 0, 360, 48).slice(0, -1)]], why: 'Yarım küre üst tabana açık olduğundan düşey kesimde oyuk üst kenara ulaşır.' },
      { n: 'Merkezi Kayık Halka', g: ringG([1, 1], [0.45, 0.45], 0.3), why: 'Yatay kesimde dış sınır ve iç boşluk aynı eksendedir, eş merkezli olmalıdır.' },
    ],
  },
  block: {
    n: 'İçi Silindir Delikli Küp',
    out: HULL.cube(),
    cut: HULL.cyl(0.6, -0.2, 2.2),
    rule: 'Tek kesim hem dış küpü hem iç silindiri etkiler. Delik daire ise düzlem yataydır; delik elips ise düzlem eğiktir.',
    can: [
      { n: 'Daire Delikli Kare', pl: { n: [0, 1, 0], d: 1 }, how: 'Yatay kesimde dış çerçeve kare, iç boşluk tam daire olur.' },
      { n: 'Elips Delikli Dikdörtgen', pl: { n: [0.6, 1, 0], d: 1 }, how: 'Eğik kesimde dış çerçeve dikdörtgene, iç delik elipse uzar.' },
      { n: 'İki Eş Dikdörtgen', pl: { n: [1, 0, 0], d: 0 }, how: 'Delikten geçen düşey kesim küpü iki eş dikdörtgene ayırır.' },
      { n: 'Tek Kare', pl: { n: [1, 0, 0], d: 0.8 }, how: 'Deliğin yanından geçen düşey kesim dolu kare verir.' },
    ],
    cant: [
      { n: 'Daire Delikli Dikdörtgen', g: [[R(2.5, 1.6), arc(0, 0, 0.5, 0.5, 0, 360, 48).slice(0, -1)]], why: 'Deliğin daire olması kesimin yatay olduğunu gösterir; yatay kesimde küpün dışı dikdörtgen değil kare olur.' },
      { n: 'Köşeye Kayık Daire Delikli Kare', g: [[R(1.9, 1.9), arc(0.35, 0.3, 0.48, 0.48, 0, 360, 48).slice(0, -1)]], why: 'Yatay kesimde silindir deliğin merkezi karenin tam ortasında bulunur.' },
    ],
  },
};
