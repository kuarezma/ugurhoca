"""İlk tur sahneleri (yılın 11-16. haftaları) ve kart simgeleri."""
from ortak import *


def veri6():
    """Nokta grafiği: sütunlarda 2, 3, 4, 1, 2 (toplam 12)."""
    box((0, 0, 0.14), (6.6, 2.0, 0.28), BEYAZ, 0.12)
    cyl((0, -0.55, 0.36), 0.055, 6.0, LACIVERT, rot=(0, math.pi / 2, 0))
    r = 0.4
    for i, n in enumerate([2, 3, 4, 1, 2]):
        x = (i - 2) * 1.2
        box((x, -0.55, 0.36), (0.09, 0.34, 0.16), LACIVERT, 0.03)
        for k in range(n):
            o = sphere((x, 0.2, 0.28 + r + k * (2 * r + 0.02)), r, '#F59E0B' if i != 2 else '#EA7A0A')
            hareket(o, 'dus', 0.05 + i * 0.09 + k * 0.16, 0.5, yuk=4.0)


def histogram7():
    """Sürekli veri: 5 bitişik sütun (boşluksuz)."""
    box((0, 0, 0.12), (6.0, 2.2, 0.24), BEYAZ, 0.12)
    renk = ['#A78BFA', '#8B5CF6', '#6D28D9', '#8B5CF6', '#A78BFA']
    for i, h in enumerate([1.1, 2.0, 3.1, 2.4, 1.4]):
        o = box(((i - 2) * 1.0, 0.05, 0.24 + h / 2), (0.995, 1.0, h), renk[i], 0.07)
        hareket(o, 'buyu', 0.08 + i * 0.13, 0.7, taban=0.24, boy=h)
    cyl((0, -0.72, 0.3), 0.05, 5.6, LACIVERT, rot=(0, math.pi / 2, 0))


def zar(loc, rot, s=1.7, renk=BEYAZ):
    parcalar = [box((0, 0, 0), (s, s, s), renk, 0.26)]
    u = s * 0.25
    duzen = {
        1: [(0, 0)],
        2: [(-u, -u), (u, u)],
        3: [(-u, -u), (0, 0), (u, u)],
        4: [(-u, -u), (-u, u), (u, -u), (u, u)],
        5: [(-u, -u), (-u, u), (0, 0), (u, -u), (u, u)],
        6: [(-u, -u), (-u, 0), (-u, u), (u, -u), (u, 0), (u, u)],
    }
    # karşılıklı yüzlerin toplamı 7
    yuzler = {1: (2, 1), 6: (2, -1), 2: (0, 1), 5: (0, -1), 3: (1, 1), 4: (1, -1)}
    for sayi, (eksen, yon) in yuzler.items():
        diger = [a for a in range(3) if a != eksen]
        for a, b in duzen[sayi]:
            c = [0.0, 0.0, 0.0]
            c[eksen] = yon * (s / 2 - 0.035)
            c[diger[0]] = a
            c[diger[1]] = b
            p = sphere(tuple(c), s * 0.085, LACIVERT)
            olcek = [1.0, 1.0, 1.0]
            olcek[eksen] = 0.55
            p.scale = olcek
            parcalar.append(p)
    return group(parcalar, loc, rot)


def cark(loc, r=1.7, dilim=8):
    """Eşit 8 dilimli çark: eşit şansa sahip olaylar."""
    renkler = ['#059669', '#A7F3D0']
    for i in range(dilim):
        bm = bmesh.new()
        a0, a1 = [2 * math.pi * k / dilim for k in (i, i + 1)]
        nokta = [(0, 0)] + [(r * math.cos(a0 + (a1 - a0) * t / 12), r * math.sin(a0 + (a1 - a0) * t / 12)) for t in range(13)]
        yuz = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in nokta])
        ust = bmesh.ops.extrude_face_region(bm, geom=[yuz])
        bmesh.ops.translate(bm, verts=[v for v in ust['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, 0.3))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('dilim')
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new('dilim', me)
        bpy.context.collection.objects.link(o)
        o.location = loc
        o.data.materials.append(mat(renkler[i % 2]))
    cyl((loc[0], loc[1], loc[2] + 0.4), 0.24, 0.22, LACIVERT, bevel=0.06)
    ibre = box((0.57, 0, 0), (1.1, 0.14, 0.09), LACIVERT, 0.04)
    g = group([ibre], (loc[0], loc[1], loc[2] + 0.46), (0, 0, -0.5))
    hareket(g, 'don', 0.0, 1.45, tur_sayisi=2)


def olasilik8():
    cark((-1.3, 0.5, 0.0))
    z1 = zar((1.6, -0.3, 0.86), (0, 0, math.radians(14)))
    z2 = zar((1.35, 1.6, 0.86), (math.radians(90), 0, math.radians(10)))
    hareket(z2, 'yuvarlan', 0.05, 1.0, yuk=2.6, dx=1.6, donus=(1, 0, 0))
    hareket(z1, 'yuvarlan', 0.25, 1.05, yuk=3.0, dx=2.2, donus=(0, -1, 0))


def karo(loc, renk, isaret, rotz=0.0):
    p = [box((0, 0, 0), (1.7, 1.7, 0.55), renk, 0.2)]
    z = 0.32
    cubuk = lambda x, y, w, h, a=0.0: box((x, y, z), (w, h, 0.14), BEYAZ, 0.055, rot=(0, 0, a))
    if isaret == '+':
        p += [cubuk(0, 0, 0.95, 0.22), cubuk(0, 0, 0.22, 0.95)]
    elif isaret == '-':
        p += [cubuk(0, 0, 0.95, 0.22)]
    elif isaret == 'x':
        p += [cubuk(0, 0, 1.0, 0.22, math.pi / 4), cubuk(0, 0, 1.0, 0.22, -math.pi / 4)]
    else:
        p += [cubuk(0, 0, 0.95, 0.2), sphere((0, 0.34, z), 0.13, BEYAZ), sphere((0, -0.34, z), 0.13, BEYAZ)]
    return group(p, loc, (0, 0, rotz))


def islem5():
    for i, (loc, renk, isaret, a) in enumerate([
            ((-1.0, 0.95, 0.28), '#2563EB', '+', 0.06), ((0.95, 0.95, 0.62), '#1D4ED8', '-', -0.08),
            ((-1.0, -0.98, 0.62), '#60A5FA', 'x', -0.05), ((0.95, -0.98, 0.28), '#1B2645', '/', 0.09)]):
        hareket(karo(loc, renk, isaret, a), 'dus', 0.05 + i * 0.2, 0.6, yuk=4.5)


def cevre5():
    """5 x 3 birim kare: alan 15, çevre 16 (16 direk)."""
    for j in range(3):
        for i in range(5):
            o = box((i - 2, j - 1, 0.13), (0.96, 0.96, 0.26), '#3B82F6' if (i + j) % 2 == 0 else '#93C5FD', 0.09)
            hareket(o, 'dus', 0.03 + (i + j) * 0.08, 0.45, yuk=3.5)
    direkler = [(-2.5 + k, -1.5) for k in range(5)] + [(2.5, -1.5 + k) for k in range(3)] \
        + [(2.5 - k, 1.5) for k in range(5)] + [(-2.5, 1.5 - k) for k in range(3)]
    for n, (x, y) in enumerate(direkler):
        d = cyl((x, y, 0.45), 0.085, 0.9, LACIVERT)
        t = sphere((x, y, 0.93), 0.12, '#F59E0B')
        x2, y2 = direkler[(n + 1) % len(direkler)]
        ray = box(((x + x2) / 2, (y + y2) / 2, 0.66), (1.0, 0.07, 0.07), LACIVERT, 0.025,
                  rot=(0, 0, math.atan2(y2 - y, x2 - x)))
        for o in (d, t, ray):
            hareket(o, 'belir', 0.75 + n * 0.035, 0.01)


def kesir6():
    """Kesir takımı: aynı uzunlukta 1, 1/2, 1/3, 1/4 şeritleri."""
    renk = ['#B45309', '#D97706', '#F59E0B', '#FBBF24']
    boy = 6.0
    for sira, n in enumerate([1, 2, 3, 4]):
        y = 1.65 - sira * 1.1
        w = boy / n
        for i in range(n):
            x = -boy / 2 + w * (i + 0.5)
            b = box((0, 0, 0), (w - 0.07, 0.95, 0.42), renk[sira], 0.1)
            t = yazi('1' if n == 1 else f'1/{n}', (0, 0, 0.24), 0.52, BEYAZ if sira < 2 else LACIVERT)
            g = group([b, t], (x, y, 0.21))
            hareket(g, 'dus', 0.04 + sira * 0.2 + i * 0.06, 0.5, yuk=3.5)


def uzunluk6():
    """Cetvel 0-10 cm; kalem 0'dan 7'ye (boyu tam 7 cm)."""
    b = 0.72
    x0 = -5 * b
    box((0, 0, 0.09), (10 * b + 0.6, 1.7, 0.18), '#FCD34D', 0.07)
    for i in range(21):
        x = x0 + i * b / 2
        tam = i % 2 == 0
        box((x, -0.85 + (0.22 if tam else 0.14), 0.185), (0.035, 0.44 if tam else 0.28, 0.02), LACIVERT, 0.006)
        if tam:
            yazi(str(i // 2), (x, -0.16, 0.19), 0.34, LACIVERT)
    # 0 ve 7 cm kılavuz çizgileri: ölçüm ilk bakışta okunsun
    for cm in (0, 7):
        box((x0 + cm * b, 0.02, 0.187), (0.045, 0.9, 0.012), '#DC2626', 0.004)
    uc, silgi = 0.6, 0.34
    govde = 7 * b - uc - silgi
    y, z, yatik = 0.3, 0.4, (0, math.pi / 2, 0)
    parcalar = [
        cone((x0 + uc / 2, y, z), 0.0, 0.22, uc, '#E8C9A0', rot=yatik),
        cone((x0 + 0.09, y, z), 0.0, 0.068, 0.19, LACIVERT, rot=yatik),
        cyl((x0 + uc + govde / 2, y, z), 0.22, govde, '#2563EB', rot=yatik, verts=6),
        cyl((x0 + uc + govde + silgi / 2, y, z), 0.235, silgi, '#E5749A', rot=yatik),
    ]
    hareket(group(parcalar), 'gel', 0.2, 0.9, dx=4.5, dz=1.2)


def hacim7():
    """4 x 3 x 2 = 24 birim küp; yanında 1 birim küp."""
    k = 0
    for h in range(2):
        for j in range(3):
            for i in range(4):
                o = box((i - 1.9, j - 1.0, 0.5 + h), (0.96, 0.96, 0.96), '#7C3AED' if h == 0 else '#A78BFA', 0.09)
                hareket(o, 'dus', 0.02 + k * 0.036, 0.42, yuk=3.5)
                k += 1
    tek = box((3.0, -1.4, 0.48), (0.96, 0.96, 0.96), '#F59E0B', 0.09)
    hareket(tek, 'dus', 0.95, 0.5, yuk=3.0)


def veri8():
    """Sütun ve çizgi grafiği: aynı 5 değer."""
    box((0, 0, 0.12), (6.4, 2.4, 0.24), BEYAZ, 0.12)
    noktalar = []
    for i, h in enumerate([1.2, 2.0, 1.6, 2.9, 2.4]):
        x = (i - 2) * 1.2
        o = box((x, 0.3, 0.24 + h / 2), (0.62, 0.62, h), '#10B981' if i % 2 == 0 else '#059669', 0.08)
        hareket(o, 'buyu', 0.05 + i * 0.1, 0.6, taban=0.24, boy=h)
        noktalar.append(Vector((x, -0.45, 0.24 + h + 0.35)))
    for i, p in enumerate(noktalar):
        s = sphere(tuple(p), 0.17, LACIVERT)
        hareket(s, 'belir', 0.7 + i * 0.13, 0.01)
        if i:
            a = noktalar[i - 1]
            yon = p - a
            c = cyl(tuple((a + p) / 2), 0.055, yon.length, LACIVERT, rot=yon.to_track_quat('Z', 'Y').to_euler(), bevel=0.0)
            hareket(c, 'belir', 0.7 + i * 0.13, 0.01)


def cebir8():
    """Cebir karoları: (x+3)(x+2) = x² + 5x + 6."""
    X, b, ara = 2.6, 0.8, 0.06
    ox, oy = -(X + 3 * b) / 2, (X + 2 * b) / 2

    def parca(sol, ust, w, h, renk, etiket, yazirengi, g, boy):
        kutu = box((0, 0, 0), (w - ara, h - ara, 0.34), renk, 0.08)
        t = yazi(etiket, (0, 0, 0.2), boy, yazirengi)
        e = group([kutu, t], (ox + sol + w / 2, oy - ust - h / 2, 0.17))
        hareket(e, 'dus', g, 0.45, yuk=3.5)

    parca(0, 0, X, X, '#047857', 'x²', BEYAZ, 0.05, 0.95)
    for i in range(3):
        parca(X + i * b, 0, b, X, '#10B981', 'x', BEYAZ, 0.3 + i * 0.08, 0.6)
    for j in range(2):
        parca(0, X + j * b, X, b, '#10B981', 'x', BEYAZ, 0.55 + j * 0.08, 0.6)
    for i in range(3):
        for j in range(2):
            parca(X + i * b, X + j * b, b, b, '#A7F3D0', '1', LACIVERT, 0.75 + (i + j) * 0.07, 0.56)


def yazili():
    box((0, 0, 0.12), (2.5, 3.2, 0.24), BEYAZ, 0.07, rot=(0, 0, 0.12))
    for i in range(5):
        y = 0.9 - i * 0.48
        box((-y * 0.12, y, 0.26), (1.5 if i else 1.0, 0.13, 0.04), '#9AA6C4' if i else LACIVERT, 0.018, rot=(0, 0, 0.12))
    a = math.radians(48)
    d = Vector((math.cos(a), math.sin(a), 0))
    m = Vector((0.75, -0.55, 0.48))
    yon = (math.pi / 2, 0, a - math.pi / 2)
    cyl(tuple(m), 0.19, 2.2, '#F59E0B', rot=yon, verts=6)
    cone(tuple(m - d * 1.34), 0.19, 0.0, 0.48, '#E8C9A0', rot=yon)
    cone(tuple(m - d * 1.51), 0.062, 0.0, 0.15, LACIVERT, rot=yon)
    cyl(tuple(m + d * 1.2), 0.2, 0.26, '#E5749A', rot=yon)


def soru():
    box((0, 0, 1.55), (2.9, 0.8, 2.1), '#2563EB', 0.38)
    cone((-0.75, 0, 0.38), 0.0, 0.42, 0.75, '#2563EB')
    t = yazi('?', (0, -0.44, 1.52), 1.85, BEYAZ, rot=(math.pi / 2, 0, 0))
    t.data.extrude = 0.08
    t.data.bevel_depth = 0.025


def oyun():
    renk = ['#2563EB', '#F59E0B', '#7C3AED', '#059669', '#E5749A', BEYAZ]
    for i in range(3):
        for j in range(3):
            for k in range(3):
                box(((i - 1) * 0.74, (j - 1) * 0.74, 0.36 + k * 0.74), (0.7, 0.7, 0.7), renk[(i * 2 + j + k * 3) % 6], 0.11)
