"""6. sınıf sahneleri (turuncu)."""
from ortak import *

YUKSEKLIK.update({'carpan6': 48, 'bolunme6': 20, 'deneysel6': 36, 'ondalik6': 55, 'bolme6': 52,
                  'paralel6': 64, 'ucgen6': 66, 'dortgen6': 58, 'denge6': 20, 'oruntu6': 62,
                  'makine6': 22, 'birim6': 46, 'alan6': 56, 'cember6': 20})
YAN.update({'denge6': -6, 'paralel6': -10, 'ucgen6': -8, 'oruntu6': -10, 'alan6': -14, 'cember6': -8,
            'makine6': -18, 'bolunme6': -18})
# düzlem geometri yandan bakınca bozuluyor (kare eşkenar dörtgen gibi görünüyor): önden ve tepeden
YAN.update(dict.fromkeys(('paralel6', 'ucgen6', 'dortgen6', 'alan6'), 0))
YUKSEKLIK.update({'paralel6': 72, 'ucgen6': 70, 'dortgen6': 70, 'alan6': 66})


def carpan6():
    """12'nin çarpan çiftleri: 1×12, 2×6, 3×4 (her dizilişte 12 küp)."""
    a = 0.47

    def dizi(sat, sut, cx, cy, renk, g0):
        for i in range(sut):
            for j in range(sat):
                o = box((cx + (i - (sut - 1) / 2) * a, cy + (j - (sat - 1) / 2) * a, 0.22),
                        (0.43, 0.43, 0.43), renk, 0.06)
                hareket(o, 'dus', g0 + (i + j) * 0.045, 0.42, yuk=3.0)

    dizi(1, 12, 0, 1.6, AMBER_K, 0.03)
    dizi(2, 6, -1.4, -0.1, AMBER, 0.35)
    dizi(3, 4, 1.8, -0.1, AMBER_A, 0.6)
    levha('1 × 12', (0, 2.5, 0.8), 0.44)
    levha('2 × 6', (-1.4, -1.35, 0.35), 0.44)
    levha('3 × 4', (1.8, -1.35, 0.35), 0.44)


def bolunme6():
    """432: rakamlar toplamı 9, o hâlde 3'e ve 9'a bölünür."""
    box((0, 0.5, 0.12), (4.6, 1.5, 0.24), BEYAZ, 0.1)
    for i, rakam in enumerate('432'):
        g = group([box((0, 0, 0), (1.15, 0.8, 1.45), AMBER_K, 0.16),
                   yazi(rakam, (0, -0.425, 0), 1.0, BEYAZ, rot=(math.pi / 2, 0, 0))],
                  ((i - 1) * 1.4, 0.5, 0.97))
        hareket(g, 'dus', 0.05 + i * 0.15, 0.5, yuk=3.5)
    hareket(levha('4 + 3 + 2 = 9', (0, -0.9, -0.06), 0.52), 'belir', 0.8, 0.01)
    for i, metin in enumerate(('3 ile bölünür', '9 ile bölünür')):
        x, y = ((-1.93, -1.58), (0.83, -2.48))[i]  # ekranda aynı yükseklik
        p = levha(metin, (x, y, -0.45), 0.4, AMBER_A, LACIVERT)
        hareket(p, 'belir', 1.05 + i * 0.2, 0.01)


def _para(harf, loc):
    return group([cyl((0, 0, 0), 0.72, 0.2, AMBER_A, bevel=0.07),
                  cyl((0, 0, 0.105), 0.56, 0.02, AMBER, bevel=0.004),
                  yazi(harf, (0, 0, 0.135), 0.7, LACIVERT, rot=(0, 0, math.radians(-24)))], loc)


def deneysel6():
    """10 atışta 6 tura, 4 yazı: turanın deneysel olasılığı 6/10."""
    for sutun, (harf, n, x) in enumerate((('T', 6, -1.45), ('Y', 4, 0.35))):
        for k in range(n):
            hareket(_para(harf, (x, 0, 0.11 + k * 0.23)), 'dus', 0.04 + sutun * 0.12 + k * 0.1, 0.4, yuk=3.5)
    havada = _para('T', (2.35, -0.3, 1.9))
    havada.rotation_euler = (math.radians(52), math.radians(22), 0)
    hareket(havada, 'takla', 0.15, 1.3, tur_sayisi=3, yuk=1.1)
    # paraların önünü kapatmayacak kadar aşağıda (paralar sayılabilmeli)
    levha('Tura 6', (-2.4, -1.69, 0.35), 0.48)
    levha('Yazı 4', (-0.57, -2.51, 0.35), 0.48)
    levha('tura olasılığı: 6/10', (-2.04, -3.36, 0.3), 0.46, AMBER_A, LACIVERT)


def ondalik6():
    """2,35 = 2 bütün + 3 onda birlik + 5 yüzde birlik."""
    a = 0.2

    def kup(x, y, z, renk):
        return box((x, y, z), (a * 0.9, a * 0.9, a), renk, 0.016)

    for p, cx in enumerate((-2.3, -0.1)):
        g = group([kup((i - 4.5) * a, (j - 4.5) * a, 0, AMBER) for i in range(10) for j in range(10)],
                  (cx, 0.55, a / 2))
        hareket(g, 'dus', 0.05 + p * 0.2, 0.55, yuk=3.0)
    for k in range(3):
        g = group([kup(0, (j - 4.5) * a, 0, AMBER_K) for j in range(10)], (1.55 + k * 0.36, 0.55, a / 2))
        hareket(g, 'dus', 0.5 + k * 0.12, 0.45, yuk=3.0)
    for k in range(5):
        hareket(kup(3.1, -0.3 + k * 0.38, a / 2, MAVI), 'dus', 0.85 + k * 0.08, 0.4, yuk=3.0)
    levha('2', (-1.2, -1.0, 0.3), 0.5)
    levha('0,3', (1.9, -1.0, 0.3), 0.46)
    levha('0,05', (3.15, -1.0, 0.3), 0.42)
    levha('2 + 0,3 + 0,05 = 2,35', (0.2, -3.0, 0.4), 0.52)


def bolme6():
    """3 pizza 4 kişiye: herkes her pizzadan 1 çeyrek alır (3 ÷ 4 = 3/4)."""
    kisi = [AMBER, MAVI, MOR, YESIL]
    for p, cx in enumerate((-2.75, 0.0, 2.75)):
        cyl((cx, 0.5, 0.06), 1.33, 0.12, BEYAZ, bevel=0.04)
        for k in range(4):
            a0 = k * math.pi / 2
            orta = a0 + math.pi / 4
            o = sektor(1.12, a0, a0 + math.pi / 2, 0.3, kisi[k],
                       (cx + 0.08 * math.cos(orta), 0.5 + 0.08 * math.sin(orta), 0.12))
            hareket(o, 'dus', 0.05 + k * 0.24 + p * 0.07, 0.45, yuk=3.0)
    levha('3 ÷ 4 = 3/4', (0, -1.75, 0.45), 0.66)


def paralel6():
    """d1 // d2, kesen 60°: dar açılar 60°, geniş açılar 120°."""
    box((0, 0, 0.05), (6.6, 5.0, 0.1), BEYAZ, 0.08)
    t = math.radians(60)
    h = 1.1
    for s, (x, y) in enumerate(((h / math.tan(t), h), (-h / math.tan(t), -h))):
        cubuk((-3.0, y, 0.17), (3.0, y, 0.17), 0.065, LACIVERT)
        yazi('d₁' if s == 0 else 'd₂', (2.85, y + 0.34, 0.12), 0.4, LACIVERT)
        for k, (a0, a1, renk, r) in enumerate(((0, 60, AMBER, 0.75), (60, 180, MAVI, 0.52),
                                               (180, 240, AMBER, 0.75), (240, 360, MAVI, 0.52))):
            o = sektor(r, math.radians(a0 + 1.5), math.radians(a1 - 1.5), 0.045, renk, (x, y, 0.1))
            hareket(o, 'belir', 0.6 + s * 0.4 + k * 0.08, 0.01)
    boy = 2.25 / math.sin(t)
    d = Vector((math.cos(t), math.sin(t), 0))
    yukari = Vector((0, 0, 0.24))
    hareket(cubuk(yukari - d * boy, yukari + d * boy, 0.065, AMBER_KK), 'kay', 0.02, 0.6, dz=3.0)
    x1 = h / math.tan(t)
    yazi('60°', (x1 + 1.12, h + 0.55, 0.12), 0.42, LACIVERT)
    yazi('120°', (x1 - 0.62, h + 0.72, 0.12), 0.42, LACIVERT)


def ucgen6():
    """Açıları 50°, 60°, 70° olan üçgen; üç köşe yan yana 180° eder."""
    A, B = (-2.0, 0.1), (2.0, 0.1)
    ac = 4 * math.sin(math.radians(60)) / math.sin(math.radians(70))
    C = (A[0] + ac * math.cos(math.radians(50)), A[1] + ac * math.sin(math.radians(50)))
    prizma([A, B, C], 0.2, AMBER_AA)
    box((0, -2.15, 0.04), (5.0, 1.9, 0.08), BEYAZ, 0.04)
    O = (0.0, -2.6)
    cubuk((-2.2, O[1], 0.14), (2.2, O[1], 0.14), 0.05, LACIVERT)
    # (köşe, üstteki başlangıç açısı, genişlik, renk, alttaki başlangıç açısı)
    for i, (P, a0, gen, renk, alt) in enumerate(((A, 0, 50, MAVI, 130), (B, 120, 60, YESIL, 0),
                                                  (C, 230, 70, MOR, 60))):
        sektor(0.8, 0, math.radians(gen), 0.27, renk, (*P, 0), rotz=math.radians(a0))
        orta = math.radians(a0 + gen / 2)
        yazi(f'{gen}°', (P[0] + 1.22 * math.cos(orta), P[1] + 1.22 * math.sin(orta), 0.22), 0.38, LACIVERT)
        kopya = sektor(1.25, 0, math.radians(gen), 0.16, renk, (*O, 0.08), rotz=math.radians(alt))
        hareket(kopya, 'tasi', 0.25 + i * 0.25, 0.7, bas=Vector((*P, 0.3)), bas_z=math.radians(a0))
    levha('50° + 60° + 70° = 180°', (0, -3.65, 0.4), 0.5)


def dortgen6():
    """Paralelkenarda köşegenler ortalar; dikdörtgende eşit, eşkenar dörtgende diktir."""
    def sekil(pts, merkez, g, dik=False):
        parca = [prizma(pts, 0.25, AMBER_AA)]
        parca += [cubuk((*pts[i], 0.27), (*pts[(i + 1) % 4], 0.27), 0.06, AMBER_KK) for i in range(4)]
        parca += [sphere((*p, 0.27), 0.09, AMBER_KK) for p in pts]
        parca += [cubuk((*pts[0], 0.29), (*pts[2], 0.29), 0.045, MAVI),
                  cubuk((*pts[1], 0.29), (*pts[3], 0.29), 0.045, MAVI)]
        orta = ((pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2)
        parca.append(sphere((*orta, 0.31), 0.12, KIRMIZI))
        if dik:
            parca += [cubuk((0.26, 0, 0.31), (0.26, 0.26, 0.31), 0.028, LACIVERT),
                      cubuk((0.26, 0.26, 0.31), (0, 0.26, 0.31), 0.028, LACIVERT)]
        hareket(group(parca, (*merkez, 0)), 'dus', g, 0.55, yuk=3.5)

    sekil([(-1.75, -0.85), (0.85, -0.85), (1.75, 0.85), (-0.85, 0.85)], (-1.95, 1.15), 0.05)
    sekil([(-1.3, -0.85), (1.3, -0.85), (1.3, 0.85), (-1.3, 0.85)], (2.2, 1.15), 0.35)
    sekil([(-2.0, 0), (0, -1.2), (2.0, 0), (0, 1.2)], (0.2, -1.35), 0.65, dik=True)


def terazi(sol, sag, egim, renk):
    """İki kefeli terazi. egim > 0 ise sol kefe aşağıdadır (daha ağır)."""
    cyl((0, 0, 0.12), 1.0, 0.24, renk, bevel=0.08)
    cyl((0, 0, 1.45), 0.13, 2.6, renk, bevel=0.03)
    H, L = 2.75, 2.65
    uclar = [(-L * math.cos(egim), 0, H - L * math.sin(egim)), (L * math.cos(egim), 0, H + L * math.sin(egim))]
    cubuk(uclar[0], uclar[1], 0.1, renk)
    sphere((0, 0, H), 0.23, GRI)
    for (ux, _, uz), icerik in zip(uclar, (sol, sag)):
        z = uz - 1.8
        cyl((ux, 0, z), 1.28, 0.14, BEYAZ, bevel=0.05)
        for dx, dy in ((-1.15, 0), (1.15, 0), (0, 1.15)):
            cubuk((ux, 0, uz), (ux + dx, dy, z + 0.07), 0.022, GRI)
        sphere((ux, 0, uz), 0.13, renk)
        icerik(ux, z + 0.07)


def kefe_kupu(metin, x, z, boy, renk, yazi_renk, g):
    e = group([box((0, 0, 0), (boy, boy, boy), renk, boy * 0.14),
               yazi(metin, (0, -boy / 2 - 0.015, 0), boy * 0.62, yazi_renk, rot=(math.pi / 2, 0, 0))],
              (x, 0, z + boy / 2))
    hareket(e, 'dus', g, 0.45, yuk=2.6)


def denge6():
    """2x + 1 = 7 (terazi dengede, x = 3)."""
    def sol(ux, z):
        kefe_kupu('x', ux - 0.6, z, 0.74, AMBER_K, BEYAZ, 0.05)
        kefe_kupu('x', ux + 0.18, z, 0.74, AMBER_K, BEYAZ, 0.17)
        kefe_kupu('1', ux + 0.82, z, 0.46, AMBER_AA, LACIVERT, 0.29)

    def sag(ux, z):
        for i in range(7):
            x = ux + (i - 1.5) * 0.49 if i < 4 else ux + (i - 5) * 0.49
            kefe_kupu('1', x, z + (0.47 if i >= 4 else 0), 0.46, AMBER_AA, LACIVERT, 0.4 + i * 0.1)

    terazi(sol, sag, 0.0, AMBER_KK)
    levha('2x + 1 = 7', (0, -1.7, 0.35), 0.62)


def _kibrit(p, q):
    a, b = Vector(p), Vector(q)
    d = (b - a).normalized()
    return group([cubuk(a + d * 0.07, b - d * 0.07, 0.062, '#D9A066'), sphere(tuple(b - d * 0.11), 0.1, KIRMIZI)])


def oruntu6():
    """Kibritten yan yana kareler: 4, 7, 10 çubuk (3n + 1)."""
    box((0, 0, 0.05), (6.4, 4.6, 0.1), BEYAZ, 0.08)
    for n, (x0, y0) in ((1, (-2.75, 0.6)), (2, (-0.45, 0.6)), (3, (-1.65, -1.6))):
        kenarlar = ([((i, 0), (i + 1, 0)) for i in range(n)] + [((i, 1), (i + 1, 1)) for i in range(n)]
                    + [((i, 0), (i, 1)) for i in range(n + 1)])
        for s, (p, q) in enumerate(kenarlar):
            m = _kibrit((x0 + p[0] * 1.05, y0 + p[1] * 1.05, 0.19), (x0 + q[0] * 1.05, y0 + q[1] * 1.05, 0.19))
            hareket(m, 'dus', 0.03 + (n - 1) * 0.32 + s * 0.035, 0.35, yuk=2.5)
        levha(str(len(kenarlar)), (x0 + n * 1.05 + 0.6, y0 + 0.52, 0.4), 0.55, AMBER, LACIVERT)
    levha('n. şekil: 3n + 1 çubuk', (0, -3.05, 0.4), 0.5)


def makine6():
    """İşlem makinesi: x = 4 girer, 3x + 2 = 14 çıkar."""
    box((0, 0, 0.17), (7.4, 1.5, 0.34), BEYAZ, 0.1)
    for i in range(14):
        cyl((-3.45 + i * 0.53, 0, 0.36), 0.17, 1.3, GRI, rot=(math.pi / 2, 0, 0), bevel=0.02)
    box((0, 0, 1.55), (2.4, 1.85, 2.4), AMBER, 0.3)
    cone((0, 0, 3.02), 0.42, 0.85, 0.6, AMBER_K)
    box((0, -0.93, 1.6), (2.0, 0.06, 0.95), BEYAZ, 0.03)
    yazi('×3 + 2', (0, -0.975, 1.6), 0.54, LACIVERT, rot=(math.pi / 2, 0, 0))
    for metin, x, renk, g in (('4', -2.55, BEYAZ, 0.02), ('14', 2.55, AMBER_A, 0.75)):
        e = group([box((0, 0, 0), (0.95, 0.95, 0.95), renk, 0.15),
                   yazi(metin, (0, -0.49, 0), 0.55, LACIVERT, rot=(math.pi / 2, 0, 0))], (x, 0, 1.0))
        hareket(e, 'kay', g, 0.65, dx=-1.55)
    levha('x = 4', (-2.55, 0, 2.3), 0.46)
    hareket(levha('3x + 2 = 14', (2.6, 0, 2.3), 0.46), 'belir', 1.3, 0.01)


def birim6():
    """1 dm² = 10 cm × 10 cm = 100 cm²."""
    a = 0.43
    for i in range(10):
        for j in range(10):
            ilk = (i, j) == (0, 0)
            renk = KIRMIZI if ilk else (AMBER if (i + j) % 2 == 0 else AMBER_AA)
            o = box(((i - 4.5) * a, (j - 4.5) * a, 0.3 if ilk else 0.15), (0.4, 0.4, 0.6 if ilk else 0.3), renk, 0.04)
            hareket(o, 'dus', 0.02 + j * 0.095 + i * 0.012, 0.4, yuk=2.5)
    levha('10 cm', (0, -2.85, 0.35), 0.46)
    levha('10 cm', (-3.05, 0, 0.35), 0.46)
    levha('100 cm² = 1 dm²', (0.4, 2.95, 0.85), 0.52)


def alan6():
    """Paralelkenar (taban 5, yükseklik 3) üçgeni taşınınca 5×3 dikdörtgen olur."""
    k = 0.95

    def P(x, y):
        return ((x - 3.25) * k, (y - 1.5) * k)

    prizma([P(1.5, 0), P(5, 0), P(6.5, 3), P(1.5, 3)], 0.36, AMBER_A)
    # üçgen kayarken gövdeyle aynı düzleme gelirse yüzeyler siyah çıkıyor: kıl payı önde ve üstte
    ucgen = prizma([P(0, 0), P(1.5, 0), P(1.5, 3)], 0.36, AMBER_K, loc=(5 * k, -0.006, 0.012))
    hareket(ucgen, 'kay', 0.3, 0.95, dx=-5 * k)
    for p, q in ((P(0, 0), P(1.5, 3)), (P(0, 0), P(1.5, 0))):
        kesikli((*p, 0.06), (*q, 0.06), 0.045, AMBER, 7)
    cizgiler = [((x, 0), (x, 3)) for x in (2.5, 3.5, 4.5, 5.5)] + [((1.5, y), (6.5, y)) for y in (1, 2)]
    for p, q in cizgiler:
        hareket(cubuk((*P(*p), 0.37), (*P(*q), 0.37), 0.018, BEYAZ), 'belir', 1.3, 0.01)
    levha('taban = 5', (*P(4.0, -0.7), 0.3), 0.46)
    # yükseklik ölçü çizgisi
    for p, q in (((-0.5, 0), (-0.5, 3)), ((-0.75, 0), (-0.25, 0)), ((-0.75, 3), (-0.25, 3))):
        cubuk((*P(*p), 0.2), (*P(*q), 0.2), 0.035, LACIVERT)
    levha('yükseklik = 3', (*P(-2.15, 1.5), 0.3), 0.46)


def cember6():
    """Çember bir tur dönünce aldığı yol π × çap (3 çaptan biraz fazla)."""
    d = 1.6
    r = d / 2
    L = math.pi * d
    x0 = -L / 2
    bas = 0.0
    for uz, renk, etiket in ((d, AMBER, 'd'), (d, AMBER_A, 'd'), (d, AMBER, 'd'), (L - 3 * d, KIRMIZI, '')):
        box((x0 + bas + uz / 2, 0, 0.12), (uz - 0.015, 0.8, 0.24), renk, 0.02)
        if etiket:
            levha(etiket, (x0 + bas + uz / 2, -0.95, 0.2), 0.42)
        bas += uz
    levha('≈ 0,14 d', (x0 + L + 0.45, -0.95, 0.2), 0.36, KIRMIZI, BEYAZ)

    def teker(x, renk):
        p = [halka((0, 0, 0), r - 0.09, 0.09, renk, rot=(math.pi / 2, 0, 0))]
        p += [cubuk((0, 0, 0), ((r - 0.12) * math.cos(a), 0, (r - 0.12) * math.sin(a)), 0.035, renk)
              for a in (math.pi / 4 * i for i in range(8))]
        p += [sphere((0, 0, 0), 0.13, renk), sphere((0, 0, -r + 0.1), 0.11, KIRMIZI)]
        return group(p, (x, 0, 0.24 + r))

    teker(x0, AMBER_AA)
    hareket(teker(x0 + L, AMBER_KK), 'teker', 0.1, 1.3, yol=L, r=r)
    levha('çevre = π × d', (0, 0, 2.55), 0.55)


SAHNELER = (carpan6, bolunme6, deneysel6, ondalik6, bolme6, paralel6, ucgen6, dortgen6, denge6,
            oruntu6, makine6, birim6, alan6, cember6)
