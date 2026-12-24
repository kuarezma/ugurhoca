"""8. sınıf sahneleri (yeşil)."""
from ortak import *
from sinif7 import sayi_dogrusu, yay_dik

YUKSEKLIK.update({'ebob8': 30, 'uslu8': 24, 'koklu8': 54, 'dogru8': 60, 'esitsizlik8': 36,
                  'pisagor8': 68, 'benzer8': 60, 'donusum8': 58, 'cisim8': 52})
YAN.update({'ebob8': -12, 'dogru8': -12, 'esitsizlik8': -14, 'pisagor8': -6, 'benzer8': -10,
            'donusum8': -14, 'cisim8': -16})
# düzlem geometri yandan bakınca bozuluyor (kare eşkenar dörtgen gibi görünüyor): önden ve tepeden
YAN.update(dict.fromkeys(('koklu8', 'dogru8', 'pisagor8', 'benzer8', 'donusum8'), 0))
YUKSEKLIK.update({'koklu8': 68, 'dogru8': 70, 'pisagor8': 76, 'benzer8': 70, 'donusum8': 68})


def ebob8():
    """EKOK(4, 6) = 12: 4'lük ve 6'lık adımlar ilk kez 12'de buluşur."""
    x = sayi_dogrusu(0, 12, 0.54)
    for i in range(3):
        hareket(yay_dik(x(4 * i), x(4 * i + 4), 0.8, YESIL_A, r=0.07), 'belir', 0.1 + i * 0.22, 0.01)
    for i in range(2):
        hareket(yay_dik(x(6 * i), x(6 * i + 6), 1.65, AMBER, r=0.07), 'belir', 0.75 + i * 0.25, 0.01)
    bayrak = group([cyl((0, 0, 0.75), 0.045, 1.5, YESIL_K), box((0.32, 0, 1.3), (0.6, 0.05, 0.4), KIRMIZI, 0.02)],
                   (x(12), 0.02, 0.15))
    hareket(bayrak, 'dus', 1.15, 0.35, yuk=2.0)
    levha('EKOK(4, 6) = 12', (-0.55, -2.75, 0.2), 0.56)


def uslu8():
    """2⁰, 2¹, 2², 2³ = 1, 2, 4, 8 küp."""
    renk = [YESIL_AA, YESIL_A, YESIL, YESIL_K]
    for k, (n, metin) in enumerate(((1, '2⁰ = 1'), (2, '2¹ = 2'), (4, '2² = 4'), (8, '2³ = 8'))):
        x = (k - 1.5) * 1.55
        for j in range(n):
            o = box((x, 0, 0.26 + j * 0.53), (0.82, 0.82, 0.5), renk[k], 0.08)
            # sekmeli düşüşte küpler iç içe giriyor (siyah yüzey): yumuşak iniş
            hareket(o, 'gel', 0.04 + k * 0.22 + j * 0.055, 0.4, dx=0.0, dz=3.0)
        levha(metin, (x, -1.2, 0.35), 0.38)


def koklu8():
    """Alanı 16 olan karenin kenarı √16 = 4; alanı 2 olan karenin kenarı √2."""
    a = 0.7
    for i in range(4):
        for j in range(4):
            o = box((-2.15 + (i - 1.5) * a, 0.2 + (j - 1.5) * a, 0.15), (a - 0.05, a - 0.05, 0.3),
                    YESIL_A if (i + j) % 2 == 0 else YESIL, 0.06)
            hareket(o, 'dus', 0.03 + (i + j) * 0.08, 0.4, yuk=2.8)
    cx, cy, b = 1.9, 0.2, 1.15
    for i in (-0.5, 0.5):
        for j in (-0.5, 0.5):
            box((cx + i * b, cy + j * b, 0.1), (b - 0.04, b - 0.04, 0.2), YESIL_AA, 0.04)
    egik = prizma([(b, 0), (0, b), (-b, 0), (0, -b)], 0.16, YESIL_K, loc=(cx, cy, 0.2))
    hareket(egik, 'dus', 0.8, 0.6, yuk=2.8)
    levha('√16 = 4', (-2.15, -1.9, 0.35), 0.55)
    levha('alan 2, kenar √2', (1.9, -1.9, 0.35), 0.44)


def _izgara(x0, x1, y0, y1, u, merkez, renk=YESIL_AA):
    """Birim ızgaralı beyaz zemin; (x, y) → sahne koordinatı dönüşümünü döndürür."""
    def W(x, y):
        return ((x - merkez[0]) * u, (y - merkez[1]) * u)

    orta = W((x0 + x1) / 2, (y0 + y1) / 2)
    box((*orta, 0.05), ((x1 - x0) * u + 0.4, (y1 - y0) * u + 0.4, 0.1), BEYAZ, 0.08)
    for i in range(x0, x1 + 1):
        box((*W(i, (y0 + y1) / 2), 0.105), (0.022, (y1 - y0) * u, 0.01), renk, 0.0)
    for j in range(y0, y1 + 1):
        box((*W((x0 + x1) / 2, j), 0.105), ((x1 - x0) * u, 0.022, 0.01), renk, 0.0)
    return W


def dogru8():
    """y = 2x − 1 (eğim 2: 1 sağa, 2 yukarı)."""
    W = _izgara(-3, 4, -3, 5, 0.62, (0.5, 1.0))
    ok((*W(-3.2, 0), 0.16), (*W(4.3, 0), 0.16), 0.045, LACIVERT)
    ok((*W(0, -3.2), 0.16), (*W(0, 5.4), 0.16), 0.045, LACIVERT)
    yazi('x', (*W(4.0, -0.55), 0.13), 0.4, LACIVERT)
    yazi('y', (*W(-0.5, 5.0), 0.13), 0.4, LACIVERT)
    for x in range(-1, 3):
        nokta = sphere((*W(x, 2 * x - 1), 0.24), 0.15, AMBER)
        hareket(nokta, 'dus', 0.05 + (x + 1) * 0.15, 0.45, yuk=2.8)
    hareket(cubuk((*W(-1.1, -3.2), 0.22), (*W(3.0, 5.0), 0.22), 0.065, YESIL_K), 'belir', 0.8, 0.01)
    for p, q in (((1, 1), (2, 1)), ((2, 1), (2, 3))):
        hareket(cubuk((*W(*p), 0.2), (*W(*q), 0.2), 0.04, AMBER_K), 'belir', 1.1, 0.01)
    for metin, x, y in (('1', 1.5, 0.55), ('2', 2.45, 2.0)):
        hareket(yazi(metin, (*W(x, y), 0.13), 0.42, AMBER_KK), 'belir', 1.1, 0.01)
    levha('y = 2x − 1', (*W(2.9, -1.9), 0.55), 0.52, YESIL_K, BEYAZ)


def esitsizlik8():
    """x > 2 (2 dahil değil: içi boş nokta)."""
    x = sayi_dogrusu(-1, 6, 0.88)
    bas, son = x(2) + 0.24, x(6) + 0.2
    parca = 8
    for k in range(parca):
        a = bas + (son - bas) * k / parca
        o = cubuk((a, 0, 0.32), (a + (son - bas) / parca + 0.01, 0, 0.32), 0.12, YESIL_A)
        hareket(o, 'belir', 0.45 + k * 0.1, 0.01)
    uc = cone((son + 0.22, 0, 0.32), 0.3, 0.0, 0.46, YESIL_A, rot=(0, math.pi / 2, 0))
    hareket(uc, 'belir', 1.3, 0.01)
    nokta = group([cyl((0, 0, 0), 0.22, 0.2, BEYAZ, bevel=0.02), halka((0, 0, 0.08), 0.24, 0.085, YESIL_K)],
                  (x(2), 0, 0.24))
    hareket(nokta, 'dus', 0.05, 0.45, yuk=2.5)
    levha('x > 2', (x(4), 0, 1.4), 0.66)


def pisagor8():
    """3-4-5 dik üçgeni: 9 + 16 = 25 birim kare."""
    s = 0.55

    def W(x, y):
        return ((x - 2.0) * s, (y - 1.5) * s)

    def karo(x, y, aci, renk, g):
        o = box((*W(x, y), 0.15), (s * 0.91, s * 0.91, 0.3), renk, 0.05, rot=(0, 0, aci))
        hareket(o, 'dus', g, 0.4, yuk=2.5)

    for i in range(3):
        for j in range(3):
            karo(-i - 0.5, j + 0.5, 0, YESIL_AA, 0.03 + (i + j) * 0.05)
    for i in range(4):
        for j in range(4):
            karo(i + 0.5, -j - 0.5, 0, YESIL_A, 0.3 + (i + j) * 0.045)
    u, n = Vector((-0.8, 0.6)), Vector((0.6, 0.8))
    for i in range(5):
        for j in range(5):
            p = Vector((4, 0)) + u * (i + 0.5) + n * (j + 0.5)
            karo(p.x, p.y, math.atan2(u.y, u.x), YESIL_K if (i + j) % 2 == 0 else YESIL, 0.75 + (i + j) * 0.045)
    prizma([W(0, 0), W(4, 0), W(0, 3)], 0.36, AMBER)
    cubuk((*W(0.5, 0), 0.39), (*W(0.5, 0.5), 0.39), 0.03, LACIVERT)
    cubuk((*W(0.5, 0.5), 0.39), (*W(0, 0.5), 0.39), 0.03, LACIVERT)
    orta = Vector((4, 0)) + (u + n) * 2.5
    # sayılar karelerin dışında durur; içeride birim kareleri saymayı engelliyor
    dis = orta + n * 3.5
    levha('9', (*W(-4.1, 1.5), 0.3), 0.56)
    levha('16', (*W(2.0, -5.1), 0.3), 0.56)
    levha('25', (*W(dis.x, dis.y), 0.3), 0.56)
    levha('9 + 16 = 25', (*W(-1.5, 5.9), 0.6), 0.56, AMBER, LACIVERT)


def benzer8():
    """Kenarları 3-4-5 ve 1,5-2-2,5 olan benzer üçgenler (oran 1/2)."""
    def ucgen(o, w, h, renk):
        x, y = o
        parca = [prizma([(x, y), (x + w, y), (x, y + h)], 0.36, renk, bevel=0.04),
                 cubuk((x + 0.26, y, 0.39), (x + 0.26, y + 0.26, 0.39), 0.028, LACIVERT),
                 cubuk((x + 0.26, y + 0.26, 0.39), (x, y + 0.26, 0.39), 0.028, LACIVERT)]
        # eş açılar aynı renkte
        parca.append(sektor(0.5, math.pi - math.atan2(h, w), math.pi, 0.39, AMBER, (x + w, y, 0)))
        parca.append(sektor(0.36, -math.pi / 2, -math.pi / 2 + math.atan2(w, h), 0.39, KIRMIZI, (x, y + h, 0)))
        return group(parca)

    hareket(ucgen((-3.7, -1.3), 2.0, 1.5, YESIL_AA), 'dus', 0.1, 0.55, yuk=3.0)
    hareket(ucgen((-0.55, -1.3), 4.0, 3.0, YESIL_A), 'dus', 0.55, 0.6, yuk=3.0)
    for metin, x, y in (('2', -2.7, -1.75), ('1,5', -4.2, -0.55), ('2,5', -2.3, -0.02),
                        ('4', 1.45, -1.75), ('3', -0.95, 0.2), ('5', 1.8, 0.65)):
        levha(metin, (x, y, 0.3), 0.42)
    levha('benzerlik oranı 1/2', (-0.2, -2.85, 0.35), 0.5, YESIL_K, BEYAZ)


def donusum8():
    """Öteleme: 4 birim sağa, 2 birim yukarı."""
    u = 0.66
    W = _izgara(-1, 7, -1, 6, u, (3.0, 2.5))
    sekil = [(0, 0), (1, 0), (1, 2), (2, 2), (2, 3), (0, 3)]
    prizma([W(x, y) for x, y in sekil], 0.24, YESIL_AA, loc=(0, 0, 0.1))
    goruntu = prizma([W(x + 4, y + 2) for x, y in sekil], 0.34, YESIL, loc=(0, 0, 0.1))
    hareket(goruntu, 'kay', 0.25, 0.95, dx=-4 * u, dy=-2 * u)
    hareket(ok((*W(2, 3), 0.52), (*W(6, 5), 0.52), 0.06, AMBER), 'belir', 1.25, 0.01)
    levha('4 sağa, 2 yukarı', (*W(3.0, -2.8), 0.4), 0.52)


def cisim8():
    """Silindir ve açınımı: dikdörtgenin uzun kenarı taban çevresi 2πr."""
    r, h = 0.75, 2.0
    L = 2 * math.pi * r
    govde = cyl((-3.3, 0, h / 2), r, h, YESIL, bevel=0.05)
    hareket(govde, 'buyu', 0.05, 0.7, taban=0.0, boy=h)
    x0 = -1.8
    parca = [box((x0 + L / 2, 0, 0.08), (L, h, 0.16), YESIL_AA, 0.02),
             cyl((x0 + L / 2, h / 2 + r, 0.08), r, 0.16, YESIL_A, bevel=0.02),
             cyl((x0 + L / 2, -h / 2 - r, 0.08), r, 0.16, YESIL_A, bevel=0.02)]
    for i, o in enumerate(parca):
        hareket(o, 'dus', 0.55 + i * 0.22, 0.5, yuk=2.8)
    for y in (h / 2 + r, -h / 2 - r):
        cubuk((x0 + L / 2, y, 0.18), (x0 + L / 2 + r, y, 0.18), 0.028, LACIVERT)
        yazi('r', (x0 + L / 2 + r / 2, y + 0.24, 0.17), 0.36, LACIVERT)
    levha('2πr', (x0 + L / 2, 0, 0.55), 0.55)
    levha('h', (x0 + L + 0.45, 0, 0.3), 0.5)
    levha('alan = 2πr² + 2πr·h', (-0.4, -3.3, 0.35), 0.5)


SAHNELER = (ebob8, uslu8, koklu8, dogru8, esitsizlik8, pisagor8, benzer8, donusum8, cisim8)
