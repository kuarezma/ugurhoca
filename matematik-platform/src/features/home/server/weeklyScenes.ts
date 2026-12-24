// Haftalık konu -> kısa ad, 3B sahne ve yaprak test başlıkları.
// Anahtar, weeklyCurriculumData.json içindeki `topic` metnidir.
// Sahne dosyaları: public/images/konular/<scene>.webp ve <scene>-hareket.webp
import type { PlanGrade } from '@/features/home/weekly-plan-types';

export type WeeklyScene = {
  short: string;
  scene: string;
  alt: string;
  worksheetTitles: readonly string[];
};

export const weeklyScenes: Record<PlanGrade, Record<string, WeeklyScene>> = {
  5: {
    'Temel Geometrik Çizimler ve İnşalar': {
      short: 'Geometrik çizimler',
      scene: 'cizim5',
      alt: 'Pergelle eşkenar üçgen inşası',
      worksheetTitles: ['Temel Geometrik Çizimler ve İnşalar'],
    },
    'Açı Ölçme': {
      short: 'Açı ölçme',
      scene: 'aci5',
      alt: 'İletki üzerinde altmış derecelik açı',
      worksheetTitles: ['Açı Ölçme ve İletki Kullanımı'],
    },
    'Çokgenler ve Çember': {
      short: 'Çokgenler ve çember',
      scene: 'cokgen5',
      alt: 'Üçgen, dörtgen, beşgen, altıgen ve çember',
      worksheetTitles: ['Çokgenler ve Çember'],
    },
    'Çok Basamaklı Sayıları Okuma ve Yazma': {
      short: 'Büyük sayılar',
      scene: 'basamak5',
      alt: 'İki milyon dört yüz beş bin üç yüz on altıyı gösteren sayı boncukları',
      worksheetTitles: ['Çok Basamaklı Doğal Sayılar'],
    },
    'Basamak Değerlerini Çözümleme': {
      short: 'Basamak değeri',
      scene: 'basamak5',
      alt: 'İki milyon dört yüz beş bin üç yüz on altıyı gösteren sayı boncukları',
      worksheetTitles: ['Çok Basamaklı Doğal Sayılar'],
    },
    'Doğal Sayılarla Dört İşlem İçeren Problem Çözme': {
      short: 'Problem çözme',
      scene: 'islem5',
      alt: 'Toplama, çıkarma, çarpma ve bölme işareti taşıyan dört karo',
      worksheetTitles: ['Doğal Sayılarla Dört İşlem Problemleri'],
    },
    'Dikdörtgenin Çevre Uzunluğu ve Alanı': {
      short: 'Çevre ve alan',
      scene: 'cevre5',
      alt: 'Beşe üç birim karelik dikdörtgen ve çevresini saran çit',
      worksheetTitles: [
        'Dört İşlem Problemleri ve Dikdörtgenin Çevre Uzunluğu',
      ],
    },
    'Kesirlerin Farklı Gösterimleri': {
      short: 'Kesir gösterimleri',
      scene: 'gosterim5',
      alt: 'Yüzlük karede dörtte bir',
      worksheetTitles: [],
    },
    'Kesirlerin Karşılaştırılması': {
      short: 'Kesir karşılaştırma',
      scene: 'karsilastir5',
      alt: 'Dörtte üç, sekizde beşten büyüktür',
      worksheetTitles: ['Kesirlerin Karşılaştırılması'],
    },
    'Kategorik Veri Dağılımları': {
      short: 'Kategorik veri',
      scene: 'veri5',
      alt: 'Meyvelerin çetele tablosu',
      worksheetTitles: ['Kategorik Veri Dağılımları'],
    },
    'Değişme-Birleşme ve Dağılma Özellikleri': {
      short: 'İşlem özellikleri',
      scene: 'dagilma5',
      alt: 'Küplerle dağılma özelliği',
      worksheetTitles: ['Değişme-Birleşme ve Dağılma Özellikleri'],
    },
    'İşlem Önceliği': {
      short: 'İşlem önceliği',
      scene: 'oncelik5',
      alt: 'İki artı üç çarpı dört işleminde önce çarpma',
      worksheetTitles: [],
    },
    Örüntüler: {
      short: 'Örüntüler',
      scene: 'oruntu5',
      alt: 'Toplardan üçgensel sayı örüntüsü',
      worksheetTitles: ['Örüntüler'],
    },
    'Temel Aritmetik İşlemler ve Algoritma': {
      short: 'Algoritma',
      scene: 'algoritma5',
      alt: 'Akış şeması',
      worksheetTitles: [],
    },
    'Öznel Olasılık': {
      short: 'Olasılık',
      scene: 'oznel5',
      alt: 'Kutuda dokuz mavi ve iki turuncu top',
      worksheetTitles: [],
    },
  },
  6: {
    'Bir Doğal Sayının Çarpanları ve Katları': {
      short: 'Çarpanlar ve katlar',
      scene: 'carpan6',
      alt: 'On iki küpün üç farklı dikdörtgen dizilişi',
      worksheetTitles: [
        'Çarpanlar ve Katlar',
        'Bir Doğal Sayının Çarpanları ve Katları',
      ],
    },
    'Bölünebilme Kriterleri': {
      short: 'Bölünebilme',
      scene: 'bolunme6',
      alt: 'Dört yüz otuz iki sayısının rakamları toplamı',
      worksheetTitles: ['Bölünebilme Kriterleri'],
    },
    'Deneysel Olasılık': {
      short: 'Deneysel olasılık',
      scene: 'deneysel6',
      alt: 'On para atışının sonuçları',
      worksheetTitles: ['Deneysel Olasılık ve Tahmin'],
    },
    'Ondalık Gösterimleri Çözümleme': {
      short: 'Ondalık gösterim',
      scene: 'ondalik6',
      alt: 'Onluk taban bloklarıyla iki tam yüzde otuz beş',
      worksheetTitles: ['Ondalık Gösterimlerin Basamak Değerleri'],
    },
    'Kesir-Bölme İlişkisi': {
      short: 'Kesir ve bölme',
      scene: 'bolme6',
      alt: 'Üç pizzanın dört kişiye paylaştırılması',
      worksheetTitles: ['Kesir ve Bölme İşlemi İlişkisi'],
    },
    'Kesirlerle Dört İşlem İçeren Problem Çözme': {
      short: 'Kesir problemleri',
      scene: 'kesir6',
      alt: 'Bütün, yarım, üçte bir ve dörtte bir kesir şeritleri',
      worksheetTitles: ['Kesir, Ondalık ve Yüzde Problemleri'],
    },
    'Uzunluk Ölçme': {
      short: 'Uzunluk ölçme',
      scene: 'uzunluk6',
      alt: 'Cetvel üzerinde yedi santimetrelik kalem',
      worksheetTitles: [
        'Uzunluk Ölçme Birimleri',
        // 13. hafta için hazırlanan birleşik testler (numaraları 1-3)
        'Uzunluk Ölçme ve Kesikli Veri Dağılımları',
      ],
    },
    'Kategorik ve Nicel (Kesikli) Veri Dağılımları': {
      short: 'Veri dağılımları',
      scene: 'veri6',
      alt: 'Toplardan yapılmış nokta grafiği',
      worksheetTitles: ['Kategorik ve Nicel (Kesikli) Veri Dağılımları'],
    },
    'İki Paralel Doğrunun Bir Kesenle Oluşturduğu Açılar': {
      short: 'Paralel ve kesen',
      scene: 'paralel6',
      alt: 'İki paralel doğruyu kesen doğrunun açıları',
      worksheetTitles: [],
    },
    'Üçgenin Açıları': {
      short: 'Üçgenin açıları',
      scene: 'ucgen6',
      alt: 'Üçgenin üç açısı yan yana doğru açı oluşturur',
      worksheetTitles: [],
    },
    'Dörtgenlerin Kenar, Açı ve Köşegen Özellikleri': {
      short: 'Dörtgenler',
      scene: 'dortgen6',
      alt: 'Paralelkenar, dikdörtgen ve eşkenar dörtgenin köşegenleri',
      worksheetTitles: ['Dörtgenlerin Açı ve Kenar Özellikleri'],
    },
    'Bilinmeyen Nicelikler': {
      short: 'Bilinmeyenler',
      scene: 'denge6',
      alt: 'İki x artı bir eşittir yedi terazisi',
      worksheetTitles: [],
    },
    Örüntü: {
      short: 'Örüntü',
      scene: 'oruntu6',
      alt: 'Kibrit çöplerinden kare örüntüsü',
      worksheetTitles: [],
    },
    'Cebirsel İfadeler ve Algoritma': {
      short: 'Cebirsel ifadeler',
      scene: 'makine6',
      alt: 'Dört sayısını on dörde çeviren işlem makinesi',
      worksheetTitles: [],
    },
    'Uzunluk ve Alan Ölçme Birimleri Arasındaki İlişki': {
      short: 'Ölçme birimleri',
      scene: 'birim6',
      alt: 'Yüz santimetrekarelik bir desimetrekare',
      worksheetTitles: [],
    },
    'Paralelkenar ve Üçgenin Alanı': {
      short: 'Paralelkenarda alan',
      scene: 'alan6',
      alt: 'Paralelkenarın dikdörtgene dönüşmesi',
      worksheetTitles: [],
    },
    'Çemberin ve Çapın Uzunlukları Arasındaki İlişki': {
      short: 'Çember ve çap',
      scene: 'cember6',
      alt: 'Bir tur dönen çemberin aldığı yol',
      worksheetTitles: [],
    },
  },
  7: {
    'Tam Sayılar': {
      short: 'Tam sayılar',
      scene: 'tamsayi7',
      alt: 'Sayı doğrusunda eksi üçten ikiye beş adım',
      worksheetTitles: ['Tam Sayılar ve Rasyonel Sayıların Farklı Temsilleri'],
    },
    'Rasyonel Sayılar ve Farklı Temsilleri': {
      short: 'Rasyonel sayılar',
      scene: 'rasyonel7',
      alt: 'Sekiz eş parçanın üçü',
      worksheetTitles: ['Rasyonel Sayıların Ondalık Gösterimleri'],
    },
    'Rasyonel Sayılarda Karşılaştırma ve Sıralama': {
      short: 'Sıralama',
      scene: 'sirala7',
      alt: 'Sayı doğrusunda üç rasyonel sayı',
      worksheetTitles: ['Rasyonel Sayılarda Karşılaştırma ve Sıralama'],
    },
    'Rasyonel Sayılarla İşlemler ve Problem Çözme': {
      short: 'Rasyonel işlemler',
      scene: 'islem7',
      alt: 'Kesir şeritleriyle yarım artı üçte bir',
      worksheetTitles: ['Rasyonel Sayılarla İşlemler ve Problem Çözme'],
    },
    'Dikdörtgenler Prizmasının Hacmi ve Yüzey Alanı': {
      short: 'Hacim ve yüzey alanı',
      scene: 'hacim7',
      alt: 'Yirmi dört birim küpten oluşan dikdörtgenler prizması',
      worksheetTitles: ['Dikdörtgenler Prizmasının Yüzey Alanı ve Hacmi'],
    },
    'Kategorik ve Nicel (Sürekli) Veri Dağılımları': {
      short: 'Veri dağılımları',
      scene: 'histogram7',
      alt: 'Sütunları bitişik histogram',
      worksheetTitles: ['Kategorik ve Nicel (Sürekli) Veri Dağılımları'],
    },
    'Yansıma Dönüşümü': {
      short: 'Yansıma',
      scene: 'yansima7',
      alt: 'Bir şeklin aynaya göre yansıması',
      worksheetTitles: [],
    },
    'Üçgenlerde Kenarortay, Açıortay ve Yükseklik': {
      short: 'Üçgende doğrular',
      scene: 'yardimci7',
      alt: 'Üçgende kenarortay, açıortay ve yükseklik',
      worksheetTitles: [],
    },
    Oran: {
      short: 'Oran',
      scene: 'oran7',
      alt: 'İkiye üç oranında küpler',
      worksheetTitles: ['Oran ve Orantı'],
    },
    'Doğru Orantılı Durumlara İlişkin Problem Çözme': {
      short: 'Doğru orantı',
      scene: 'oranti7',
      alt: 'Bir, iki ve üç kutuda üç, altı ve dokuz top',
      worksheetTitles: ['Oran ve Orantı'],
    },
    'Teorik Olasılık': {
      short: 'Teorik olasılık',
      scene: 'teorik7',
      alt: 'Altı yüzü ayrı ayrı gösteren zarlar',
      worksheetTitles: [],
    },
    'Cebirsel İfadelerle İşlemler': {
      short: 'Cebirsel işlemler',
      scene: 'karo7',
      alt: 'Cebir karolarıyla toplama',
      worksheetTitles: [],
    },
    'Denklem ve Eşitsizlikler': {
      short: 'Denklem, eşitsizlik',
      scene: 'denge7',
      alt: 'x artı iki büyüktür beş terazisi',
      worksheetTitles: [],
    },
    İspat: {
      short: 'İspat',
      scene: 'ispat7',
      alt: 'Ardışık tek sayıların toplamının kare oluşturması',
      worksheetTitles: [],
    },
    'Cebirsel İfadelerle İşlemler ve Algoritma': {
      short: 'Cebir ve algoritma',
      scene: 'karo7',
      alt: 'Cebir karolarıyla toplama',
      worksheetTitles: [],
    },
    'Daire ve Daire Diliminin Alanı': {
      short: 'Daire alanı',
      scene: 'daire7',
      alt: 'Daire dilimlerinin paralelkenara dizilişi',
      worksheetTitles: ['Çember ve Daire'],
    },
    'Eşkenar Dörtgen ve Yamuk': {
      short: 'Yamukta alan',
      scene: 'yamuk7',
      alt: 'İki eş yamuktan paralelkenar',
      worksheetTitles: [],
    },
  },
  8: {
    'Çarpanlar ve Katlar': {
      short: 'Çarpanlar ve katlar',
      scene: 'ebob8',
      alt: 'Sayı doğrusunda dört ve altının ortak katı',
      worksheetTitles: [
        'Çarpanlar ve Katlar (Pozitif Tam Sayı Çarpanları)',
        'Çarpanlar ve Katlar (EBOB-EKOK ve Aralarında Asal 40 Soru)',
      ],
    },
    'Üslü İfadeler': {
      short: 'Üslü ifadeler',
      scene: 'uslu8',
      alt: 'İkinin kuvvetleri kadar küp',
      worksheetTitles: ['Üslü İfadeler ve Bilimsel Gösterim'],
    },
    'Kareköklü İfadeler': {
      short: 'Kareköklü ifadeler',
      scene: 'koklu8',
      alt: 'Kare alanı ile kenar uzunluğu',
      worksheetTitles: [
        'Kareköklü İfadeler (Tam Kare Sayılar ve Karekök Tahmini)',
      ],
    },
    'Veri Analizi': {
      short: 'Veri analizi',
      scene: 'veri8',
      alt: 'Sütun ve çizgi grafiği',
      worksheetTitles: ['Veri Analizi (Çizgi ve Sütun Grafikleri)'],
    },
    'Basit Olayların Olma Olasılığı': {
      short: 'Olasılık',
      scene: 'olasilik8',
      alt: 'Sekiz eşit dilimli çark ve iki zar',
      worksheetTitles: ['Eşit Şansa Sahip Olaylar ve Olasılık Değeri'],
    },
    'Cebirsel İfadeler ve Özdeşlikler': {
      short: 'Cebirsel ifadeler',
      scene: 'cebir8',
      alt: 'x kare, beş x ve altı birimlik cebir karoları',
      worksheetTitles: ['Cebirsel İfadeler'],
    },
    'Doğrusal Denklemler': {
      short: 'Doğrusal denklemler',
      scene: 'dogru8',
      alt: 'Koordinat düzleminde y eşittir iki x eksi bir doğrusu',
      worksheetTitles: ['Doğrusal Denklemler'],
    },
    Eşitsizlikler: {
      short: 'Eşitsizlikler',
      scene: 'esitsizlik8',
      alt: 'Sayı doğrusunda x büyüktür iki',
      worksheetTitles: [],
    },
    Üçgenler: {
      short: 'Üçgenler',
      scene: 'pisagor8',
      alt: 'Üç dört beş üçgeninde Pisagor kareleri',
      worksheetTitles: ['Üçgenler (Pisagor Bağıntısı)'],
    },
    'Eşlik ve Benzerlik': {
      short: 'Eşlik ve benzerlik',
      scene: 'benzer8',
      alt: 'Biri diğerinin iki katı benzer iki üçgen',
      worksheetTitles: ['Eşlik ve Benzerlik'],
    },
    'Dönüşüm Geometrisi': {
      short: 'Dönüşüm geometrisi',
      scene: 'donusum8',
      alt: 'Bir şeklin ötelenmesi',
      worksheetTitles: [],
    },
    'Geometrik Cisimler': {
      short: 'Geometrik cisimler',
      scene: 'cisim8',
      alt: 'Silindir ve açınımı',
      worksheetTitles: ['Geometrik Cisimler'],
    },
  },
};
