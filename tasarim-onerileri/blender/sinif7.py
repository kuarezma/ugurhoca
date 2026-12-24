"""7. sınıf sahneleri (mor)."""
from mevcut import zar
from ortak import *
from sinif6 import kefe_kupu, terazi

YUKSEKLIK.update({'tamsayi7': 34, 'rasyonel7': 50, 'sirala7': 30, 'islem7': 50, 'yansima7': 40,
                  'yardimci7': 62, 'oran7': 45, 'oranti7': 40, 'teorik7': 56, 'karo7': 56,
                  'denge7': 20, 'ispat7': 46, 'daire7': 64, 'yamuk7': 58})
YAN.update({'tamsayi7': -14, 'sirala7': -14, 'yardimci7': -10, 'karo7': -12, 'denge7': -6,
            'daire7': -8, 'yamuk7': -12, 'yansima7': -18})
# düzlem geometri yandan bakınca bozuluyor (kare eşkenar dörtgen gibi görünüyor): önden ve tepeden
YAN.update(dict.fromkeys(('yardimci7', 'yamuk7'), 0))
YUKSEKLIK.update({'yardimci7': 70, 'yamuk7': 68})


def sayi_dogrusu(lo, hi, birim, alt_bolme=1):
    """Beyaz zemin üstünde sayı doğrusu; değer → x dönüşümünü döndürür."""
    def x(v):
        return (v - (lo + hi) / 2) * birim

    box((0, -0.15, 0.06), ((hi - lo) * birim + 1.1, 1.7, 0.12), BEYAZ, 0.06)
    cubuk((x(lo) - 0.4, 0, 0.19), (x(hi) + 0.4, 0, 0.19), 0.06, LACIVERT)
    for n in range((hi - lo) * alt_bolme + 1):
        v = lo + n / alt_bolme
        tam = n % alt_bolme == 0
        box((x(v), 0, 0.19), (0.05, 0.46 if tam else 0.26, 0.06), LACIVERT, 0.01)
        if tam:
            # rakamlar kameraya doğru dikleştirilir; yatık hâlde okunmuyor
            yazi(str(int(v)).replace('-', '−'), (x(v), -0.6, 0.3), 0.4, LACIVERT, rot=(math.radians(48), 0, 0))
    return x


def isaret(x, renk, g):
    p = group([cone((0, 0, 0.3), 0.02, 0.22, 0.5, renk), sphere((0, 0, 0.64), 0.25, renk)], (x, 0, 0.2))
    hareket(p, 'dus', g, 0.5, yuk=3.0)


def yay_dik(x1, x2, yukseklik, color, z=0.2, r=0.055):
    """Sayı doğrusu üstünde x1'den x2'ye sıçrama yayı."""
    orta, yari = (x1 + x2) / 2, (x2 - x1) / 2
    pts = [(orta - yari * math.cos(math.pi * k / 24), 0, z + yukseklik * math.sin(math.pi * k / 24))
           for k in range(25)]
    return yol(pts, r, color)


def tamsayi7():
    """−3 + 5 = 2."""
    x = sayi_dogrusu(-5, 5, 0.64)
    isaret(x(-3), MOR, 0.02)
    for k in range(5):
        hareket(yay_dik(x(-3 + k), x(-2 + k), 0.55, AMBER), 'belir', 0.45 + k * 0.17, 0.01)
    isaret(x(2), AMBER, 1.0)
    levha('−3 + 5 = 2', (0, 0.3, 2.15), 0.56)


def rasyonel7():
    """8 eş parçanın 3'ü: 3/8 = 0,375."""
    cyl((0, 0.3, 0.08), 2.1, 0.16, BEYAZ, bevel=0.05)
    for i in range(8):
        a0 = math.pi / 2 - (i + 1) * math.pi / 4
        orta = a0 + math.pi / 8
        dolu = i < 3
        o = sektor(1.9, a0, a0 + math.pi / 4, 0.46 if dolu else 0.24, MOR if dolu else MOR_AA,
                   (0.035 * math.cos(orta), 0.3 + 0.035 * math.sin(orta), 0.16))
        if dolu:
            hareket(o, 'dus', 0.1 + i * 0.22, 0.55, yuk=3.0)
    levha('3/8 = 0,375', (-1.0, -2.8, 0.3), 0.64)


def sirala7():
    """−3/2 < −3/4 < 1/2."""
    x = sayi_dogrusu(-2, 1, 1.9, alt_bolme=4)
    for v, ad, renk, g in ((-1.5, '−3/2', MOR_K, 0.05), (-0.75, '−3/4', MOR_A, 0.45), (0.5, '1/2', AMBER, 0.85)):
        isaret(x(v), renk, g)
        levha(ad, (x(v), 0, 1.55), 0.44)
    levha('−3/2 < −3/4 < 1/2', (-0.6, -2.7, 0.2), 0.5)


def islem7():
    """1/2 + 1/3 = 3/6 + 2/6 = 5/6."""
    def serit(x0, w, renk, metin, g):
        e = group([box((0, 0, 0), (w - 0.06, 0.9, 0.4), renk, 0.08), yazi(metin, (0, 0, 0.23), 0.46, BEYAZ)],
                  (x0 + w / 2, 1.5, 0.2))
        hareket(e, 'dus', g, 0.5, yuk=3.0)

    serit(-3.0, 3.0, MOR, '1/2', 0.05)
    serit(0.6, 2.0, AMBER_K, '1/3', 0.25)
    box((0, -0.3, 0.06), (6.3, 1.2, 0.12), BEYAZ, 0.06)
    for i in range(6):
        dolu = i < 5
        kal = 0.34 if dolu else 0.06
        renk = MOR if i < 3 else (AMBER_K if i < 5 else MOR_AA)
        e = group([box((0, 0, 0), (0.92, 0.88, kal), renk, 0.03),
                   yazi('1/6', (0, 0, kal / 2 + 0.01), 0.34, BEYAZ if dolu else LACIVERT)],
                  (-2.5 + i, -0.3, 0.12 + kal / 2))
        if dolu:
            hareket(e, 'kay', 0.65 + i * 0.1, 0.5, dy=1.8, dz=1.3)
    levha('1/2 + 1/3 = 5/6', (0, -2.1, 0.4), 0.6)


def yansima7():
    """Simetri doğrusuna göre yansıma: her noktanın görüntüsü eşit uzaklıkta."""
    box((0, 0, 0.06), (7.4, 4.6, 0.12), BEYAZ, 0.08)
    for i in range(-3, 4):
        box((i, 0, 0.125), (0.025, 4.4, 0.01), MOR_AA, 0.0)
    for j in (-1.5, -0.5, 0.5, 1.5):
        box((0, j, 0.125), (7.2, 0.025, 0.01), MOR_AA, 0.0)
    for k, (x, y) in enumerate(((-2.5, -1), (-1.5, -1), (-2.5, 0), (-2.5, 1))):
        hareket(box((x, y, 0.57), (0.9, 0.9, 0.9), MOR, 0.12), 'dus', 0.02 + k * 0.1, 0.45, yuk=3.0)
        goruntu = box((-x, y, 0.57), (0.9, 0.9, 0.9), MOR_A, 0.12)
        hareket(goruntu, 'kay', 0.65 + k * 0.1, 0.55, dx=x)
    ayna = box((0, 0, 0.95), (0.06, 4.5, 1.65), MAVI_A, 0.02)
    ayna.data.materials.clear()
    ayna.data.materials.append(mat(MAVI_A, 0.05, 0.6, 0.3))
    cubuk((0, -2.25, 1.8), (0, 2.25, 1.8), 0.045, MAVI)
    for s in (-1, 1):
        ok((0, -1.95, 0.22), (s * 0.98, -1.95, 0.22), 0.045, AMBER_K)
    levha('eşit uzaklık', (-1.0, -3.2, 0.2), 0.48)


def yardimci7():
    """A köşesinden yükseklik, açıortay ve kenarortay (ayaklar hesaplanır)."""
    A, B, C = Vector((1.4, 2.2, 0)), Vector((-3.2, -1.3, 0)), Vector((2.2, -1.3, 0))
    H = Vector((A.x, B.y, 0))
    c, b = (A - B).length, (A - C).length
    D = B + (C - B) * (c / (b + c))
    M = (B + C) / 2
    prizma([(B.x, B.y), (C.x, C.y), (A.x, A.y)], 0.2, MOR_AA)
    z = Vector((0, 0, 0.23))
    for p, q in ((A, B), (B, C), (C, A)):
        cubuk(p + z, q + z, 0.07, MOR_K)
    for p in (A, B, C):
        sphere(tuple(p + z), 0.12, MOR_K)
    for P, renk, g in ((H, MAVI, 0.1), (D, AMBER, 0.55), (M, YESIL, 1.0)):
        hareket(cubuk(A + z, P + z, 0.06, renk), 'belir', g, 0.01)
        hareket(sphere(tuple(P + z), 0.13, renk), 'belir', g, 0.01)
    cubuk((H.x + 0.3, H.y, 0.27), (H.x + 0.3, H.y + 0.3, 0.27), 0.03, LACIVERT)
    cubuk((H.x + 0.3, H.y + 0.3, 0.27), (H.x, H.y + 0.3, 0.27), 0.03, LACIVERT)
    for x in ((B.x + M.x) / 2, (M.x + C.x) / 2):
        cubuk((x, B.y - 0.17, 0.3), (x, B.y + 0.17, 0.3), 0.035, KIRMIZI)
    for ad, p, dx, dy in (('A', A, 0.05, 0.45), ('B', B, -0.45, 0.0), ('C', C, 0.45, 0.0)):
        levha(ad, (p.x + dx, p.y + dy, 0.35), 0.4)
    levha('kenarortay', (-2.45, -2.35, 0.3), 0.42, YESIL, BEYAZ)
    levha('açıortay', (0.0, -2.35, 0.3), 0.42, AMBER, LACIVERT)
    levha('yükseklik', (2.25, -2.35, 0.3), 0.42, MAVI, BEYAZ)


def oran7():
    """2 : 3 = 4 : 6."""
    a, ara = 0.56, 0.4
    for satir, (y, m, t) in enumerate(((0.85, 2, 3), (-0.55, 4, 6))):
        genislik = (m + t - 1) * a + ara
        for i in range(m + t):
            x = -genislik / 2 + i * a + (ara if i >= m else 0)
            o = box((x, y, 0.25), (0.5, 0.5, 0.5), MOR if i < m else AMBER, 0.1)
            hareket(o, 'dus', 0.04 + satir * 0.45 + i * 0.06, 0.45, yuk=3.0)
    levha('2 : 3', (0, 1.85, 0.6), 0.52)
    levha('4 : 6 = 2 : 3', (0, -1.75, 0.35), 0.52)


def oranti7():
    """1 kutu → 3 top, 2 kutu → 6 top, 3 kutu → 9 top."""
    def kutu(x, y, g):
        parca = [box((0, 0, 0.06), (1.75, 0.8, 0.12), MOR, 0.04), box((0, 0.37, 0.25), (1.75, 0.08, 0.4), MOR, 0.03),
                 box((0, -0.37, 0.17), (1.75, 0.08, 0.24), MOR, 0.03),
                 box((-0.84, 0, 0.25), (0.08, 0.8, 0.4), MOR, 0.03), box((0.84, 0, 0.25), (0.08, 0.8, 0.4), MOR, 0.03)]
        parca += [sphere((i * 0.51, 0, 0.38), 0.245, AMBER) for i in (-1, 0, 1)]
        hareket(group(parca, (x, y, 0)), 'dus', g, 0.5, yuk=3.5)

    for k, x in ((1, -2.3), (2, 0.0), (3, 2.3)):
        for s in range(k):
            kutu(x, -0.6 + s * 0.98, 0.04 + (k - 1) * 0.28 + s * 0.12)
        levha(f'{k} → {3 * k}', (x, -1.8, 0.35), 0.48)


def teorik7():
    """Zarda çift sayı: 2, 4, 6 → 6 eş olasılıklı yüzün 3'ü."""
    q = math.pi / 2
    ustte = {1: (0, 0, 0), 2: (0, -q, 0), 3: (q, 0, 0), 4: (-q, 0, 0), 5: (0, q, 0), 6: (math.pi, 0, 0)}
    for i, n in enumerate(range(1, 7)):
        x, y = (i % 3 - 1) * 1.95, 0.95 if i < 3 else -0.95
        z = zar((x, y, 0.64), ustte[n], 1.25, MOR_A if n % 2 == 0 else BEYAZ)
        hareket(z, 'yuvarlan', 0.03 + i * 0.08, 0.85, yuk=2.5, dx=1.2, donus=(0, -1, 0))
    levha('çift gelme olasılığı: 3/6', (-1.2, -3.1, 0.2), 0.5)


def karo7():
    """Cebir karoları: (2x + 1) + (x + 2) = 3x + 3."""
    box((0, 0.2, 0.06), (6.7, 3.0, 0.12), BEYAZ, 0.08)
    X, b = 2.2, 0.72

    def karo(x, y, w, h, renk, metin, yazi_renk, g):
        e = group([box((0, 0, 0), (w - 0.06, h - 0.06, 0.34), renk, 0.08), yazi(metin, (0, 0, 0.2), 0.46, yazi_renk)],
                  (x, y, 0.29))
        hareket(e, 'dus', g, 0.45, yuk=3.0)

    alt = 0.2 - (X - b) / 2
    for i, x in enumerate((-2.84, -2.12)):
        karo(x, 0.2, b, X, MOR, 'x', BEYAZ, 0.04 + i * 0.12)
    karo(-1.4, alt, b, b, MOR_AA, '1', LACIVERT, 0.3)
    karo(0.62, 0.2, b, X, MOR, 'x', BEYAZ, 0.6)
    for i, x in enumerate((1.34, 2.06)):
        karo(x, alt, b, b, MOR_AA, '1', LACIVERT, 0.75 + i * 0.12)
    yazi('+', (-0.4, 0.2, 0.13), 1.0, MOR_K)
    levha('(2x + 1) + (x + 2) = 3x + 3', (0, -2.1, 0.4), 0.5)


def denge7():
    """x + 2 > 5 (sol kefe ağır)."""
    def sol(ux, z):
        kefe_kupu('x', ux - 0.5, z, 0.76, MOR, BEYAZ, 0.05)
        kefe_kupu('1', ux + 0.22, z, 0.48, MOR_AA, LACIVERT, 0.2)
        kefe_kupu('1', ux + 0.75, z, 0.48, MOR_AA, LACIVERT, 0.3)

    def sag(ux, z):
        for i in range(5):
            x = ux + (i - 1) * 0.51 if i < 3 else ux + (i - 3.5) * 0.51
            kefe_kupu('1', x, z + (0.49 if i >= 3 else 0), 0.48, MOR_AA, LACIVERT, 0.45 + i * 0.1)

    terazi(sol, sag, 0.15, MOR_K)
    levha('x + 2 > 5', (0, -1.7, 0.35), 0.62)


def ispat7():
    """1 + 3 + 5 + 7 = 4²: ilk tek sayıların toplamı kare eder."""
    renk = [AMBER, MOR_K, MOR_A, MOR]
    for i in range(4):
        for j in range(4):
            k = max(i, j)
            o = box(((i - 1.5) * 0.9, (j - 1.5) * 0.9, 0.4), (0.84, 0.84, 0.8), renk[k], 0.1)
            hareket(o, 'dus', 0.04 + k * 0.36, 0.45, yuk=3.5)
    levha('1 + 3 + 5 + 7 = 4²', (-1.3, -3.6, 0.3), 0.58)


def daire7():
    """16 dilim yeniden dizilince taban π·r, yükseklik r olan paralelkenara yaklaşır."""
    r, n = 1.5, 16
    a = 2 * math.pi / n
    w = 2 * r * math.sin(a / 2)
    merkez, x0, alt = (-3.35, 0.0), -1.2, -r / 2
    for k in range(n):
        renk = MOR if k % 2 == 0 else MOR_AA
        ilk = k * a + a / 2
        sektor(r, -a / 2, a / 2, 0.3, renk, (*merkez, 0), rotz=ilk)
        i = k // 2
        if k % 2 == 0:
            hedef, son = (x0 + w * i + w / 2, alt + r * math.cos(a / 2), 0), -math.pi / 2
        else:
            hedef, son = (x0 + w * (i + 1), alt, 0), math.pi / 2
        kopya = sektor(r, -a / 2, a / 2, 0.3, renk, hedef, rotz=son)
        bas_z = son + ((ilk - son + math.pi) % (2 * math.pi) - math.pi)
        hareket(kopya, 'tasi', 0.15 + k * 0.045, 0.6, bas=Vector((*merkez, 0.5)), bas_z=bas_z)
    levha('π × r', (x0 + 4.25 * w, alt - 0.65, 0.3), 0.5)
    levha('r', (x0 + 9.0 * w + 0.15, 0, 0.3), 0.5)
    levha('alan = π × r²', (0, 1.85, 0.5), 0.55)


def yamuk7():
    """İki eş yamuk, tabanı a + c ve yüksekliği h olan paralelkenar oluşturur."""
    k = 1.15

    def P(x, y):
        return ((x - 2.6) * k, (y - 1.0) * k)

    ilk = [P(0, 0), P(3, 0), P(2.2, 2), P(0.7, 2)]
    prizma(ilk, 0.36, MOR)
    # sağ yan kenarın orta noktası başlangıç noktasındadır: 180° döndürmek eşini verir
    es = prizma([(-x, -y) for x, y in ilk], 0.36, MOR_A)
    hareket(es, 'tasi', 0.35, 0.95, bas=Vector((0, 0, 0.55)), bas_z=math.pi)
    cubuk((*P(0.7, 0), 0.39), (*P(0.7, 2), 0.39), 0.035, BEYAZ)
    yazi('h', (*P(0.97, 1.0), 0.39), 0.5, BEYAZ)
    for ad, x, y, g in (('a', 1.5, -0.38, 0), ('c', 1.45, 2.38, 0), ('c', 3.75, -0.38, 1.3), ('a', 3.7, 2.38, 1.3)):
        o = levha(ad, (*P(x, y), 0.3), 0.46)
        if g:
            hareket(o, 'belir', g, 0.01)
    levha('alan = (a + c) × h ÷ 2', (*P(2.6, -1.4), 0.4), 0.5)


SAHNELER = (tamsayi7, rasyonel7, sirala7, islem7, yansima7, yardimci7, oran7, oranti7, teorik7,
            karo7, denge7, ispat7, daire7, yamuk7)
