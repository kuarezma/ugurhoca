"""5. sınıf sahneleri (mavi)."""
from ortak import *

YUKSEKLIK.update({'cizim5': 56, 'aci5': 62, 'cokgen5': 50, 'gosterim5': 52, 'karsilastir5': 50,
                  'veri5': 58, 'dagilma5': 38, 'oncelik5': 20, 'oruntu5': 52, 'algoritma5': 60,
                  'oznel5': 52, 'basamak5': 22})
YAN.update({'cizim5': -12, 'aci5': -10, 'veri5': -14, 'algoritma5': -12, 'oncelik5': -18})
# düzlem geometri yandan bakınca bozuluyor (kare eşkenar dörtgen gibi görünüyor): önden ve tepeden
YAN.update(dict.fromkeys(('cizim5', 'aci5', 'cokgen5'), 0))
YUKSEKLIK.update({'cizim5': 72, 'aci5': 72, 'cokgen5': 62})


def cizim5():
    """Eşkenar üçgen inşası: |AB| yarıçaplı iki yay C'de kesişir."""
    box((0, 0, 0.05), (6.2, 5.0, 0.1), BEYAZ, 0.05)
    d = 2.8
    A, B = Vector((-d / 2, -1.25, 0.12)), Vector((d / 2, -1.25, 0.12))
    C = Vector((0, A.y + d * math.sin(math.pi / 3), 0.12))
    for merkez, a0, a1, bas, ters in ((A, 38, 82, 0.1, False), (B, 98, 142, 0.7, False)):
        adim = 11
        pay = (a1 - a0) / adim
        for k in range(adim):
            b0 = a0 + pay * k
            p = sektor(d + 0.035, math.radians(b0), math.radians(b0 + pay + 0.2), 0.03, MAVI_A,
                       (merkez.x, merkez.y, 0.1), ic=d - 0.035)
            hareket(p, 'belir', bas + (adim - 1 - k if ters else k) * 0.05, 0.01)
    cubuk(A, B, 0.055, LACIVERT)
    for i, p in enumerate((A, B)):
        hareket(cubuk(p, C, 0.055, MAVI), 'belir', 1.25 + i * 0.12, 0.01)
    for ad, p, dx, dy in (('A', A, -0.4, -0.05), ('B', B, 0.4, -0.05), ('C', C, 0.0, 0.45)):
        nokta = sphere(tuple(p), 0.13, MAVI_K)
        harf = yazi(ad, (p.x + dx, p.y + dy, 0.13), 0.46, LACIVERT)
        if ad == 'C':  # C ancak yaylar kesişince belirir
            for o in (nokta, harf):
                hareket(o, 'belir', 1.15, 0.01)
    # pergel: iğne A'da, kalem ucu yarıçapı |AB| olan yayın üzerinde
    tepe = (d / 2, 0, 2.3)
    parcalar = [
        cubuk((0, 0, 0.3), tepe, 0.075, GRI),
        cubuk((d, 0, 0.55), tepe, 0.075, GRI),
        cone((0, 0, 0.17), 0.0, 0.07, 0.3, LACIVERT),
        cyl((d, 0, 0.45), 0.12, 0.45, AMBER, verts=6),
        cone((d, 0, 0.12), 0.015, 0.12, 0.24, '#E8C9A0'),
        sphere(tepe, 0.19, MAVI_K),
        cyl((d / 2, 0, 2.6), 0.09, 0.45, MAVI_K),
    ]
    g = group(parcalar, (A.x, A.y, 0), (0, 0, math.radians(82)))
    hareket(g, 'donz', 0.1, 0.6, fark=math.radians(-44))


def aci5():
    """İletki üzerinde 60° açı."""
    R = 3.0
    pts = [(R * math.cos(math.pi * k / 72), R * math.sin(math.pi * k / 72)) for k in range(73)]
    prizma(pts + [(-R, -0.5), (R, -0.5)], 0.16, BEYAZ)
    for derece in range(0, 181, 10):
        a = math.radians(derece)
        boy = 0.34 if derece % 30 == 0 else 0.2
        r = R - 0.08 - boy / 2
        box((r * math.cos(a), r * math.sin(a), 0.17), (boy, 0.04, 0.02), LACIVERT, 0.006, rot=(0, 0, a))
    for derece in range(0, 181, 30):
        a = math.radians(derece)
        x, y = 2.3 * math.cos(a), 2.3 * math.sin(a) - (0.24 if derece in (0, 180) else 0)
        if derece == 60:
            cyl((x, y, 0.35), 0.27, 0.04, BEYAZ, bevel=0.01)
        yazi(str(derece), (x, y, 0.4 if derece == 60 else 0.18), 0.3, LACIVERT)
    hareket(sektor(1.25, 0, math.radians(60), 0.06, MAVI_A, (0, 0, 0.15)), 'belir', 0.95, 0.01)

    def kol(aci):
        return group([cubuk((0, 0, 0.26), (3.45, 0, 0.26), 0.07, AMBER),
                      cone((3.57, 0, 0.26), 0.17, 0.0, 0.3, AMBER, rot=(0, math.pi / 2, 0))],
                     (0, 0, 0), (0, 0, aci))

    kol(0)
    hareket(kol(math.radians(60)), 'donz', 0.15, 0.85, fark=math.radians(-60))
    sphere((0, 0, 0.26), 0.15, MAVI_K)
    olcu = yazi('60°', (1.6 * math.cos(math.radians(30)), 1.6 * math.sin(math.radians(30)), 0.25), 0.44, MAVI_K)
    hareket(olcu, 'belir', 1.0, 0.01)  # ışın 60°'ye vardığında


def cokgen5():
    """Üçgen, dörtgen, beşgen, altıgen ve çember."""
    def cokgen(n, merkez, r, renk, g, aci0=90):
        pts = [(r * math.cos(math.radians(aci0 + 360 * i / n)), r * math.sin(math.radians(aci0 + 360 * i / n)))
               for i in range(n)]
        parcalar = [prizma(pts, 0.4, renk, bevel=0.06)] + [sphere((x, y, 0.42), 0.13, LACIVERT) for x, y in pts]
        hareket(group(parcalar, (*merkez, 0)), 'dus', g, 0.55, yuk=3.5)

    cokgen(3, (-2.5, 1.15), 1.2, MAVI_A, 0.05)
    cokgen(4, (0, 1.15), 1.15, MAVI, 0.2, 45)
    cokgen(5, (2.5, 1.15), 1.15, MAVI_K, 0.35)
    cokgen(6, (-1.3, -1.35), 1.15, MAVI, 0.5, 0)
    cember = group([halka((0, 0, 0.2), 0.98, 0.15, AMBER), sphere((0, 0, 0.2), 0.13, LACIVERT)], (1.4, -1.35, 0))
    hareket(cember, 'dus', 0.65, 0.55, yuk=3.5)


def basamak5():
    """2 405 316: her çubukta o basamağın rakamı kadar boncuk."""
    box((0, 0, 0.2), (6.8, 1.5, 0.4), BEYAZ, 0.12)
    renk = [AMBER, MAVI_K, MAVI_K, MAVI_K, MAVI_A, MAVI_A, MAVI_A]
    for i, n in enumerate([2, 4, 0, 5, 3, 1, 6]):
        x = (i - 3) * 0.92
        cyl((x, 0.1, 1.55), 0.06, 2.4, GRI, bevel=0.02)
        for k in range(n):
            b = cyl((x, 0.1, 0.56 + k * 0.31), 0.38, 0.28, renk[i], bevel=0.12)
            hareket(b, 'dus', 0.05 + i * 0.07 + k * 0.07, 0.45, yuk=3.0)
    levha('2 405 316', (0, -1.35, -0.05), 0.66)


def gosterim5():
    """100 karenin 25'i boyalı: 1/4 = 0,25 = %25."""
    box((0, 0, 0.08), (5.4, 5.4, 0.16), BEYAZ, 0.1)
    a = 0.5
    for i in range(10):
        for j in range(10):
            boyali = i < 5 and j >= 5
            o = box(((i - 4.5) * a, (j - 4.5) * a, 0.27 if boyali else 0.19),
                    (0.45, 0.45, 0.24 if boyali else 0.08), MAVI if boyali else MAVI_AA, 0.04)
            if boyali:
                hareket(o, 'dus', 0.05 + (i + 9 - j) * 0.1, 0.5, yuk=2.5)
    levha('1/4 = 0,25 = %25', (-0.6, -3.8, 0.3), 0.6)


def karsilastir5():
    """3/4 > 5/8 (6/8 > 5/8)."""
    def pasta(cx, n, dolu, renk, g0):
        for i in range(n):
            a0 = math.pi / 2 + 2 * math.pi * i / n
            a1 = a0 + 2 * math.pi / n
            orta = (a0 + a1) / 2
            o = sektor(1.55, a0, a1, 0.42 if i < dolu else 0.24, renk if i < dolu else MAVI_AA,
                       (cx + 0.04 * math.cos(orta), 0.04 * math.sin(orta), 0))
            if i < dolu:
                hareket(o, 'dus', g0 + i * 0.09, 0.45, yuk=3.0)

    pasta(-2.15, 4, 3, MAVI, 0.05)
    pasta(2.15, 8, 5, MAVI_K, 0.45)
    levha('>', (0, 0, 0.7), 0.85, AMBER, LACIVERT)
    levha('3/4', (-2.15, -2.3, 0.4), 0.62)
    levha('5/8', (2.15, -2.3, 0.4), 0.62)


def veri5():
    """Çetele tablosu: elma 7, portakal 4, üzüm 5."""
    box((0, 0, 0.08), (6.4, 4.5, 0.16), BEYAZ, 0.12)
    x = -2.45
    sphere((x, 1.4, 0.62), 0.46, KIRMIZI)
    cyl((x, 1.4, 1.14), 0.04, 0.26, '#7C4A21')
    yaprak = sphere((x + 0.2, 1.4, 1.17), 0.14, '#16A34A')
    yaprak.scale = (1.4, 0.8, 0.45)
    sphere((x, 0, 0.62), 0.46, '#F97316')
    sphere((x, 0, 1.09), 0.075, '#15803D')
    for dx, dy in ((-0.34, 0.22), (0, 0.27), (0.34, 0.22), (-0.17, -0.07), (0.17, -0.07), (0, -0.36)):
        sphere((x + dx, -1.4 + dy, 0.38), 0.22, MOR)
    cyl((x, -0.96, 0.42), 0.04, 0.3, '#7C4A21', rot=(math.radians(70), 0, 0))
    sira = 0
    for y, n in ((1.4, 7), (0.0, 4), (-1.4, 5)):
        cx = -1.3
        for k in range(n):
            if k % 5 == 4:
                o = cubuk((cx - 1.2, y - 0.3, 0.38), (cx - 0.08, y + 0.3, 0.38), 0.07, AMBER)
                cx += 0.3
            else:
                o = cubuk((cx, y - 0.45, 0.25), (cx, y + 0.45, 0.25), 0.075, MAVI_K)
                cx += 0.3
            hareket(o, 'belir', 0.1 + sira * 0.08, 0.01)
            sira += 1
        yazi(str(n), (2.55, y, 0.18), 0.74, LACIVERT)


def dagilma5():
    """3 × (4 + 2) = 3×4 + 3×2."""
    for j in range(3):
        for i in range(6):
            x = i * 0.8 - 2.35 + (0.35 if i >= 4 else 0)
            o = box((x, (j - 1) * 0.8, 0.36), (0.74, 0.74, 0.72), MAVI if i < 4 else AMBER, 0.08)
            hareket(o, 'dus', 0.03 + (i + j) * 0.07 + (0.35 if i >= 4 else 0), 0.45, yuk=3.0)
    levha('3 × 4', (-1.15, 1.5, 1.2), 0.44)
    levha('3 × 2', (1.95, 1.5, 1.2), 0.44)
    levha('3 × (4 + 2) = 3×4 + 3×2', (-0.9, -3.0, 0.2), 0.48)


def oncelik5():
    """2 + 3 × 4 = 14: önce çarpma."""
    parcalar = [('2', BEYAZ, LACIVERT, False), ('+', MAVI, BEYAZ, False), ('3', BEYAZ, LACIVERT, True),
                ('×', MAVI_K, BEYAZ, True), ('4', BEYAZ, LACIVERT, True), ('=', MAVI, BEYAZ, False),
                ('14', AMBER, LACIVERT, False)]
    box((0, 0, 0.25), (3.15, 1.2, 0.5), MAVI_A, 0.1)
    for i, (metin, zemin, renk, ustte) in enumerate(parcalar):
        g = group([box((0, 0, 0), (0.88, 0.88, 0.88), zemin, 0.14),
                   yazi(metin, (0, -0.465, 0), 0.52, renk, rot=(math.pi / 2, 0, 0))],
                  ((i - 3) * 1.02, 0, 0.97 if ustte else 0.45))
        hareket(g, 'dus', 0.05 + (i * 0.06 if ustte else 0.55 + i * 0.05), 0.5, yuk=3.5)
    levha('önce çarpma', (0, 0, 2.15), 0.44)


def oruntu5():
    """Üçgensel örüntü: 1, 3, 6, 10. Her adımda eklenen sıra turuncu."""
    a = 0.52
    for n, cx in zip(range(1, 5), (-3.1, -1.95, -0.2, 2.15)):
        for k in range(n):
            for i in range(k + 1):
                o = sphere((cx + (i - k / 2) * a, -0.8 + (n - 1 - k) * a * 0.9, 0.25), 0.25,
                           AMBER if k == n - 1 else MAVI)
                hareket(o, 'dus', 0.03 + (n - 1) * 0.28 + (k + i) * 0.04, 0.4, yuk=2.8)
        levha(str(n * (n + 1) // 2), (cx, -1.75, 0.35), 0.5)


def algoritma5():
    """Akış şeması: n = 5 → n × 2 → + 3 → 13."""
    def blok(metin, x, y, bicim, renk, yazi_renk, g):
        if bicim == 'oval':
            pts = yuvarlak(2.0, 0.95, 0.47)
        elif bicim == 'girdi':
            pts = [(-1.12, -0.47), (0.82, -0.47), (1.12, 0.47), (-0.82, 0.47)]
        else:
            pts = yuvarlak(2.0, 0.95, 0.12)
        e = group([prizma(pts, 0.42, renk, bevel=0.05), yazi(metin, (0, 0, 0.45), 0.46, yazi_renk)], (x, y, 0))
        hareket(e, 'dus', g, 0.45, yuk=3.0)

    blok('Başla', -2.75, 1.1, 'oval', MAVI_K, BEYAZ, 0.02)
    blok('n = 5', 0, 1.1, 'girdi', MAVI_AA, LACIVERT, 0.2)
    blok('n × 2', 2.75, 1.1, 'islem', MAVI, BEYAZ, 0.38)
    blok('+ 3', 2.75, -1.1, 'islem', MAVI, BEYAZ, 0.56)
    blok('yaz: 13', 0, -1.1, 'girdi', MAVI_AA, LACIVERT, 0.74)
    blok('Bitir', -2.75, -1.1, 'oval', MAVI_K, BEYAZ, 0.92)
    for i, (p, q) in enumerate((((-1.65, 1.1), (-1.13, 1.1)), ((1.1, 1.1), (1.64, 1.1)),
                                ((2.75, 0.55), (2.75, -0.55)), ((1.64, -1.1), (1.1, -1.1)),
                                ((-1.13, -1.1), (-1.65, -1.1)))):
        hareket(ok((*p, 0.22), (*q, 0.22), 0.07, AMBER), 'belir', 0.45 + i * 0.18, 0.01)


def oznel5():
    """9 mavi, 2 turuncu top: maviyi çekmek çok olası, turuncuyu çekmek az olası."""
    box((0, 0, 0.08), (5.2, 3.4, 0.16), BEYAZ, 0.08)
    for x, y, w, h in ((0, 1.66, 5.2, 0.14), (0, -1.66, 5.2, 0.14), (2.56, 0, 0.14, 3.4), (-2.56, 0, 0.14, 3.4)):
        box((x, y, 0.34), (w, h, 0.56), MAVI_A, 0.05)
    mavi = [(-1.9, 0.8), (-1.0, 1.0), (-0.1, 0.85), (-1.5, 0.0), (-0.6, 0.15), (0.3, 0.1),
            (-1.9, -0.8), (-0.9, -0.75), (0.1, -0.7)]
    for i, (x, y) in enumerate(mavi):
        hareket(sphere((x, y, 0.55), 0.39, MAVI), 'dus', 0.03 + i * 0.08, 0.5, yuk=3.5)
    for i, (x, y) in enumerate(((1.55, 0.5), (1.75, -0.55))):
        hareket(sphere((x, y, 0.55), 0.39, AMBER), 'dus', 0.8 + i * 0.12, 0.5, yuk=3.5)
    levha('çok olası', (-0.9, -2.4, 0.4), 0.5, MAVI, BEYAZ)
    levha('az olası', (1.65, -2.4, 0.4), 0.5, AMBER, LACIVERT)


SAHNELER = (cizim5, aci5, cokgen5, basamak5, gosterim5, karsilastir5, veri5, dagilma5, oncelik5,
            oruntu5, algoritma5, oznel5)
