"""Uğur böceği maskotu. Kullanım:
blender --background --factory-startup --python maskot.py -- <çıktı> <genişlik> <örnek> [poz ...]
Ön taraf -Y, yukarı +Z. Bütün pozlar aynı gövdeyi kullanır; poz yalnız POZLAR tablosundan gelir.
"""
import math
import os
import sys
from collections.abc import Callable, Sequence

import bpy
from mathutils import Euler, Matrix, Vector

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT, GENISLIK, ORNEK = ARGS[0], int(ARGS[1]), int(ARGS[2])

LACIVERT, LACIVERT_A = '#24325F', '#33457D'
KIRMIZI, KIRMIZI_K = '#E0202B', '#9F1420'
AMBER, AMBER_K, AMBER_A = '#F59E0B', '#D97706', '#FBBF24'
KREM, YUZ = '#FBE9D0', '#FFCBAE'
BEYAZ, YANAK, DIL = '#FFFFFF', '#FF9A86', '#F4727B'
AGIZ, IRIS, BEBEK = '#5A1220', '#8A4B1C', '#12182E'
MAVI, MAVI_K = '#2563EB', '#1D4ED8'

Nokta = tuple[float, float, float]
_mats: dict = {}


# ---------- malzeme ----------

def lin(h: str) -> tuple:
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1.0,)


def mat(renk: str, puruz: float = 0.36, cila: float = 0.3, sss: float = 0.0, isik: float = 0.0,
        gecirgen: float = 0.0):
    key = (renk, puruz, cila, sss, isik, gecirgen)
    if key not in _mats:
        m = bpy.data.materials.new(renk)
        m.use_nodes = True
        p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        p.inputs['Base Color'].default_value = lin(renk)
        p.inputs['Roughness'].default_value = puruz
        p.inputs['Coat Weight'].default_value = cila
        p.inputs['Coat Roughness'].default_value = 0.08
        if sss:
            p.inputs['Subsurface Weight'].default_value = sss
            p.inputs['Subsurface Radius'].default_value = (0.12, 0.05, 0.03)
            p.inputs['Subsurface Scale'].default_value = 0.6
        if isik:
            p.inputs['Emission Color'].default_value = lin(renk)
            p.inputs['Emission Strength'].default_value = isik
        if gecirgen:
            p.inputs['Alpha'].default_value = 1 - gecirgen
        _mats[key] = m
    return _mats[key]


# ---------- temel biçimler ----------

def bagla(o, ebeveyn=None):
    bpy.context.scene.collection.objects.link(o)
    o.parent = ebeveyn
    return o


def bos(yer: Nokta = (0, 0, 0), aci: Nokta = (0, 0, 0), ebeveyn=None):
    e = bagla(bpy.data.objects.new('bos', None), ebeveyn)
    e.location = yer
    e.rotation_euler = [math.radians(a) for a in aci]
    return e


def orgu(noktalar: list, yuzler: list, m, ebeveyn=None):
    me = bpy.data.meshes.new('orgu')
    me.from_pydata(noktalar, [], yuzler)
    me.validate()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(m)
    return bagla(bpy.data.objects.new('orgu', me), ebeveyn)


def elips(yer: Nokta, r: Nokta, m, ebeveyn=None, aci: Nokta = (0, 0, 0)):
    n, k = 96, 48
    v = [(0, 0, r[2])]
    for i in range(1, k):
        t = math.pi * i / k
        v += [(r[0] * math.sin(t) * math.cos(2 * math.pi * j / n), r[1] * math.sin(t) * math.sin(2 * math.pi * j / n),
               r[2] * math.cos(t)) for j in range(n)]
    v.append((0, 0, -r[2]))
    f = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    for i in range(k - 2):
        a, b = 1 + i * n, 1 + (i + 1) * n
        f += [(a + j, b + j, b + (j + 1) % n, a + (j + 1) % n) for j in range(n)]
    s, b = len(v) - 1, 1 + (k - 2) * n
    f += [(b + j, s, b + (j + 1) % n) for j in range(n)]
    o = orgu(v, f, m, ebeveyn)
    o.location = yer
    o.rotation_euler = [math.radians(a) for a in aci]
    return o


def ped(yuzey: Callable, cizgi: Callable, kalin: float, m, ebeveyn=None, derin: float = 0.05,
        kaldir: float = 0.0, us: float = 4.0):
    """Eğri yüzeye oturan, kenarı yuvarlak kabartma. yuzey(a,b)->(nokta, normal); cizgi(t)->(a,b), t radyan.
    Merkez, çizginin orta noktasıdır."""
    n, k = 160, 26
    kenar = [Vector(cizgi(2 * math.pi * j / n)) for j in range(n)]
    orta = sum(kenar, Vector((0, 0))) / n

    def yer(q: Vector, h: float) -> tuple:
        p, nm = yuzey(q.x, q.y)
        return tuple(p + nm * h)

    v = [yer(orta, kaldir + kalin)]
    for i in range(1, k + 1):
        r = math.sin(math.pi / 2 * i / k)
        h = kaldir + kalin * (1 - r ** us) ** (1 / us)
        v += [yer(orta.lerp(q, r), h) for q in kenar]
    v += [yer(orta.lerp(q, 0.985), -derin) for q in kenar]
    v.append(yer(orta, -derin))
    f = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    for i in range(k):
        a, b = 1 + i * n, 1 + (i + 1) * n
        f += [(a + j, b + j, b + (j + 1) % n, a + (j + 1) % n) for j in range(n)]
    s, b = len(v) - 1, 1 + k * n
    f += [(b + j, s, b + (j + 1) % n) for j in range(n)]
    o = orgu(v, f, m, ebeveyn)
    # yüzey yönü parametre yönüne bağlı; dışa çevrilmezse boolean ters keser
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def elips_yuzey(r: Nokta, yon: Nokta = (0, -1, 0)) -> Callable:
    """Merkezi 0 olan elipsoide, yon doğrultusunda dik izdüşüm; (a,b) = sağ, yukarı."""
    d = Vector(yon).normalized()
    sag = d.cross(Vector((0, 0, 1))).normalized() * -1
    ust = d.cross(sag).normalized()
    if ust.z < 0:
        ust = -ust
    if yon[1] < 0 and sag.x < 0:
        sag = -sag
    s = Vector([1 / x for x in r])
    olc = lambda q: Vector((q.x * s.x, q.y * s.y, q.z * s.z))
    # izdüşüm doğrusu, yon doğrultusundaki yüzey noktasından geçsin
    taban = d / olc(d).length

    def f(a: float, b: float) -> tuple:
        o, dd = olc(taban + sag * a + ust * b), olc(d)
        A, B, C = dd.dot(dd), 2 * o.dot(dd), o.dot(o) - 1
        t = (-B + math.sqrt(max(B * B - 4 * A * C, 0))) / (2 * A)
        p = taban + sag * a + ust * b + d * t
        return p, Vector((p.x * s.x ** 2, p.y * s.y ** 2, p.z * s.z ** 2)).normalized()
    return f


def oval(a: float, b: float, rx: float, ry: float, us: float = 2.0) -> Callable:
    def f(t: float) -> tuple:
        c, s = math.cos(t), math.sin(t)
        return (a + rx * math.copysign(abs(c) ** (2 / us), c), b + ry * math.copysign(abs(s) ** (2 / us), s))
    return f


def hortum(noktalar: Sequence[Nokta], r: Sequence[float] | float, m, ebeveyn=None):
    """Noktalardan geçen yumuşak, uçları yuvarlak hortum; r nokta başına yarıçap olabilir."""
    rs = [r] * len(noktalar) if isinstance(r, (int, float)) else list(r)
    P = [Vector(p) for p in noktalar]
    ara, adim = [], 14
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(adim + (i == len(P) - 2)):
            t = k / adim
            q = 0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                       + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)
            ara.append((q, rs[i] + (rs[i + 1] - rs[i]) * t))
    n, v, f = 40, [], []
    halkalar = []
    bas_t, son_t = (ara[1][0] - ara[0][0]).normalized(), (ara[-1][0] - ara[-2][0]).normalized()
    for k in range(10):  # yuvarlak uç
        a = math.pi / 2 * (1 - k / 10)
        halkalar.append((ara[0][0] - bas_t * ara[0][1] * math.sin(a), max(ara[0][1] * math.cos(a), 1e-4), bas_t))
    for i, (q, rr) in enumerate(ara):
        t = (ara[min(i + 1, len(ara) - 1)][0] - ara[max(i - 1, 0)][0]).normalized()
        halkalar.append((q, rr, t))
    for k in range(1, 11):
        a = math.pi / 2 * k / 10
        halkalar.append((ara[-1][0] + son_t * ara[-1][1] * math.sin(a), max(ara[-1][1] * math.cos(a), 1e-4), son_t))
    u = bas_t.orthogonal().normalized()
    for q, rr, t in halkalar:
        u = (u - t * u.dot(t)).normalized()
        w = t.cross(u)
        v += [tuple(q + (u * math.cos(2 * math.pi * j / n) + w * math.sin(2 * math.pi * j / n)) * rr) for j in range(n)]
    for i in range(len(halkalar) - 1):
        a, b = i * n, (i + 1) * n
        f += [(a + j, a + (j + 1) % n, b + (j + 1) % n, b + j) for j in range(n)]
    return orgu(v, f, m, ebeveyn)


def birlestir(parcalar: list, m, ebeveyn=None, voksel: float = 0.011, yumusat: int = 14):
    """Parçaları tek, eklemsiz yüzeye kaynatır (el gibi organik biçimler)."""
    bpy.context.view_layer.update()
    v, f = [], []
    for o in parcalar:
        b = len(v)
        v += [tuple(o.matrix_world @ p.co) for p in o.data.vertices]
        f += [tuple(b + i for i in p.vertices) for p in o.data.polygons]
        bpy.data.objects.remove(o)
    o = orgu(v, f, m, ebeveyn)
    r = o.modifiers.new('kaynat', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', voksel, True
    s = o.modifiers.new('yumusat', 'SMOOTH')
    s.factor, s.iterations = 0.5, yumusat
    return o


def prizma(noktalar: list, y0: float, y1: float, m, ebeveyn=None):
    """XZ düzlemindeki çokgeni y0..y1 arasında uzatır."""
    n = len(noktalar)
    v = [(x, y0, z) for x, z in noktalar] + [(x, y1, z) for x, z in noktalar]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    f += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = orgu(v, f, m, ebeveyn)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


# ---------- karakter parçaları ----------

KAFA = (1.0, 0.86, 0.85)
GOVDE = (0.68, 0.62, 0.72)
KANAT = (0.90, 0.80, 0.90)


def yuz_cizgisi(t: float) -> tuple:
    """Alnın ortasında hafif uç yapan, yanakları geniş yüz."""
    c, s = math.cos(t), math.sin(t)
    x = 0.765 * math.copysign(abs(c) ** 0.86, c)
    z = (0.575 if s > 0 else 0.55) * math.copysign(abs(s) ** 0.86, s)
    if s > 0:
        z -= 0.10 * math.exp(-(x / 0.17) ** 2)
    return x, z - 0.10


def agiz_cizgisi(gen: float, yuk: float) -> list:
    ust = [(-gen + 2 * gen * k / 24, -0.045 * (1 - (2 * k / 24 - 1) ** 2)) for k in range(25)]
    alt = [(gen * math.cos(a), -yuk * math.sin(a) ** 0.85) for a in (math.pi * k / 40 for k in range(1, 40))]
    return ust + alt


GOZ_Z = -0.065


def goz(yan: int, poz: dict, kafa) -> None:
    ifade = poz.get('goz', 'acik')
    r = (0.222, 0.13, 0.282)
    yuzey = elips_yuzey(KAFA)
    p, _ = yuzey(yan * 0.335, GOZ_Z)
    if ifade in ('uyku', 'mutlu'):
        isaret = -1 if ifade == 'uyku' else 1
        pts = []
        for k in range(13):
            u = -1 + 2 * k / 12
            q, nm = yuzey(yan * 0.335 + 0.17 * u, GOZ_Z - 0.04 + isaret * 0.12 * (1 - u * u))
            pts.append(tuple(q + nm * 0.05))
        hortum(pts, [0.022 + 0.018 * math.sin(math.pi * k / 12) for k in range(13)], mat(BEBEK, 0.3, 0.5), kafa)
        return
    kok = bos(tuple(p + Vector((0, 0.045, 0))), (0, yan * -4, yan * 20), kafa)
    elips((0, 0, 0), r, mat(BEYAZ, 0.12, 1.0, isik=0.06), kok)
    bx, bz = poz.get('bakis', (0.0, 0.0))
    # içe dönük küçük kayma, iki gözün aynı noktaya bakmasını sağlar
    cx, cz = -yan * 0.040 + bx, -0.012 + bz
    y = elips_yuzey(r)
    ped(y, oval(cx, cz, 0.158, 0.192), 0.004, mat(IRIS, 0.4, 0.15), kok, 0.02)
    ped(y, oval(cx, cz - 0.075, 0.115, 0.085), 0.0052, mat('#C9772E', 0.4, 0.15), kok, 0.02)
    ped(y, oval(cx, cz + 0.012, 0.108, 0.138), 0.0068, mat(BEBEK, 0.45, 0.0), kok, 0.02)
    ped(y, oval(cx - 0.055, cz + 0.085, 0.048, 0.058), 0.0095, mat(BEYAZ, 0.2, 0.0, isik=0.9), kok, 0.02)
    ped(y, oval(cx + 0.060, cz - 0.070, 0.021, 0.025), 0.0095, mat(BEYAZ, 0.2, 0.0, isik=0.8), kok, 0.02)
    if poz.get('kapak'):
        # üst göz kapağı: göz elipsinden biraz büyük, üst kısmı örten kabuk
        rk = (r[0] * 1.05, r[1] * 1.12, r[2] * 1.04)
        yk = elips_yuzey(rk)
        alt = poz['kapak']
        def cizgi(t: float) -> tuple:
            c, s = math.cos(t), math.sin(t)
            x = rk[0] * 0.985 * c
            ust = rk[2] * 0.985 * abs(s)
            return (x, ust if s >= 0 else min(alt, rk[2] * 0.985 * abs(s)))
        ped(yk, cizgi, 0.004, mat(YUZ, 0.45, 0.1, 0.2), kok, 0.012)


def kaslar(poz: dict, kafa) -> None:
    yuzey = elips_yuzey(KAFA)
    for yan, (dz, egim) in zip((-1, 1), poz.get('kas', ((0, 0), (0, 0)))):
        pts = []
        for k in range(9):
            u = -1 + 2 * k / 8
            q, nm = yuzey(yan * 0.36 + 0.115 * u, 0.292 + dz + 0.028 * (1 - u * u) + yan * egim * u)
            pts.append(tuple(q + nm * 0.058))
        hortum(pts, [0.017 + 0.013 * math.sin(math.pi * k / 8) for k in range(9)], mat(LACIVERT, 0.4, 0.2), kafa)


def agiz(poz: dict, kafa, kesilecek: list) -> None:
    tur = poz.get('agiz', 'acik')
    yuzey = elips_yuzey(KAFA)
    zc = -0.375
    if tur in ('acik', 'buyuk', 'saskin'):
        gen, yuk = {'acik': (0.17, 0.17), 'buyuk': (0.215, 0.235), 'saskin': (0.075, 0.085)}[tur]
        if tur == 'saskin':
            pts = [(gen * math.cos(a), yuk * math.sin(a)) for a in (2 * math.pi * k / 48 for k in range(48))]
        else:
            pts = agiz_cizgisi(gen, yuk)
        q, _ = yuzey(0, zc)
        kesici = prizma([(x, z + zc) for x, z in pts], q.y - 0.3, q.y + 0.36, mat(AGIZ, 0.5, 0.1), kafa)
        kesici.hide_render = True
        for o in kesilecek:
            b = o.modifiers.new('agiz', 'BOOLEAN')
            b.operation, b.object, b.solver = 'DIFFERENCE', kesici, 'EXACT'
            b.material_mode = 'TRANSFER'
        if tur != 'saskin':
            # yüz aşağı doğru geri çekilir; dil, altındaki yüzeyin arkasında kalmalı
            geri = yuzey(0, zc - yuk * 1.35)[0].y + 0.02
            elips((0, geri + 0.11, zc - yuk * 0.86), (gen * 0.76, 0.11, yuk * 0.56), mat(DIL, 0.35, 0.4, 0.2, 0.35), kafa)
            elips((0, q.y + 0.045, zc - 0.022), (gen * 0.66, 0.04, 0.050), mat(BEYAZ, 0.2, 0.6), kafa)
        return
    gen, kavis, kay = {'gulumse': (0.15, 0.06, 0), 'yamuk': (0.11, 0.02, 0.05), 'uyku': (0.07, 0.03, 0)}[tur]
    pts = []
    for k in range(13):
        u = -1 + 2 * k / 12
        q, nm = yuzey(gen * u + kay, zc - 0.02 - kavis * (1 - u * u) + kay * 0.7 * u)
        pts.append(tuple(q + nm * 0.047))
    hortum(pts, [0.014 + 0.010 * math.sin(math.pi * k / 12) for k in range(13)], mat(AGIZ, 0.4, 0.2), kafa)


def kafa_yap(poz: dict, kok):
    boyun = bos((0, 0, 1.55), poz.get('kafa', (0, 0, 0)), kok)
    kafa = bos((0, -0.10, 0.73), ebeveyn=boyun)
    kure = elips((0, 0, 0), KAFA, mat(LACIVERT, 0.3, 0.55), kafa)
    y = elips_yuzey(KAFA)
    yuz = ped(y, yuz_cizgisi, 0.045, mat(YUZ, 0.45, 0.1, 0.2), kafa, 0.12, us=3.0)
    agiz(poz, kafa, [kure, yuz])
    for yan in (-1, 1):
        goz(yan, poz, kafa)
        ped(y, oval(yan * 0.555, -0.335, 0.105, 0.070), 0.006, mat(YANAK, 0.6, 0.0, 0.0, 0.12), kafa, 0.01, 0.043, us=2.0)
        # antenler
        dik = poz.get('anten', 0.0)
        a, b = Vector((yan * 0.34, -0.10, 0.72)), Vector((yan * (0.66 + dik * 0.3), -0.30, 1.30 - dik * 0.55))
        orta = Vector((yan * 0.40, -0.14, 1.06))
        hortum([tuple(a), tuple(orta), tuple(b)], [0.052, 0.040, 0.034], mat(LACIVERT, 0.3, 0.55), kafa)
        elips(tuple(b + Vector((yan * 0.03, -0.01, 0.03))), (0.125, 0.125, 0.125), mat(AMBER, 0.22, 0.9), kafa)
    kaslar(poz, kafa)
    return kafa


def kabuk(yan: int, poz: dict, kok) -> None:
    """Benekli sert kanat; omuzdan açılır."""
    ac = poz.get('kanat', 9)
    mentese = Vector((yan * 0.10, 0.34, 1.62))
    kol = bos(tuple(mentese), (0, -yan * ac, yan * ac * poz.get('kanat_don', 0.35)), kok)
    merkez = Vector((0, 0.10, 1.02)) - mentese
    g = bos(tuple(merkez), ebeveyn=kol)

    def yuzey(fi: float, te: float) -> tuple:
        # fi: sırt ortasından yana, te: tepeden aşağı (derece)
        f, t = math.radians(fi), math.radians(te)
        n = Vector((yan * math.sin(f) * math.sin(t), math.cos(f) * math.sin(t), math.cos(t)))
        p = Vector((n.x * KANAT[0], n.y * KANAT[1], n.z * KANAT[2]))
        return p, Vector((p.x / KANAT[0] ** 2, p.y / KANAT[1] ** 2, p.z / KANAT[2] ** 2)).normalized()

    ped(yuzey, oval(73, 90, 71.5, 72, 2.7), 0.035, mat(KIRMIZI, 0.2, 1.0), g, 0.045, us=2.6)
    # iç yüz koyu kırmızı astar
    ped(lambda a, b: (lambda q: (q[0], -q[1]))(yuzey(a, b)), oval(73, 90, 68, 69, 2.7), 0.052,
        mat(KIRMIZI_K, 0.45, 0.2), g, -0.03)
    for fi, te, r in ((36, 52, 0.150), (108, 60, 0.140), (34, 100, 0.165), (72, 88, 0.175), (118, 99, 0.155), (66, 130, 0.130)):
        p, _ = yuzey(fi, te)
        ped(elips_yuzey(KANAT, tuple(p)), oval(0, 0, r, r), 0.012, mat(LACIVERT, 0.22, 0.9), g, 0.02, 0.031, us=3.0)


def zar(yan: int, poz: dict, kok) -> None:
    """Sert kanadın altından görünen saydam kanat."""
    if poz.get('kanat', 9) < 15:
        return
    k = bos((yan * 0.22, 0.30, 1.42), (0, yan * 34, yan * 8), kok)
    pts = []
    for i in range(80):
        t = 2 * math.pi * i / 80
        u = (1 - math.cos(t)) / 2
        pts.append((yan * 0.0 + 0.27 * math.sin(t) * u ** 0.55, -1.25 * u))
    prizma(pts, -0.008, 0.008, mat('#BFDBFE', 0.1, 1.0, gecirgen=0.45), k)


def el(yer: Vector, yan: int, m, kok, tur: str, aci: Nokta):
    """Yerel eksen: parmaklar +Z, avuç -Y, başparmak gövdeye doğru."""
    parca = []
    ic = -yan
    if tur == 'acik':
        parca.append(elips((0, 0, 0.05), (0.150, 0.095, 0.150), m))
        for dx, ez, uz in ((-0.130, 20, 0.225), (0.0, 0, 0.27), (0.130, -20, 0.225)):
            a = math.radians(ez)
            b = Vector((dx * 0.75, 0, 0.13))
            s = b + Vector((-math.sin(a), 0, math.cos(a))) * uz
            parca.append(hortum([tuple(b), tuple(b.lerp(s, 0.5)), tuple(s)], [0.078, 0.078, 0.074], m))
        parca.append(hortum([(ic * 0.07, 0, -0.03), (ic * 0.20, -0.02, 0.0), (ic * 0.27, -0.03, 0.09)],
                            [0.072, 0.072, 0.066], m))
    elif tur == 'yumruk':
        # kalemi saran el: kalem yerel Z boyunca, merkezden geçer
        parca.append(elips((-ic * 0.045, 0.075, 0), (0.150, 0.105, 0.165), m))
        for z in (-0.095, 0.0, 0.095):
            parca.append(hortum([(-ic * 0.135, 0.02, z), (-ic * 0.085, -0.115, z), (ic * 0.055, -0.125, z),
                                 (ic * 0.120, -0.045, z)], [0.056, 0.058, 0.056, 0.050], m))
        parca.append(hortum([(ic * 0.03, 0.10, 0.09), (ic * 0.11, 0.03, 0.150), (ic * 0.05, -0.09, 0.180)],
                            [0.055, 0.055, 0.050], m))
    else:  # kapali: yumuşak top el
        parca.append(elips((0, 0, 0.05), (0.145, 0.125, 0.150), m))
        parca.append(hortum([(ic * 0.07, -0.05, 0.02), (ic * 0.13, -0.10, 0.10), (ic * 0.10, -0.11, 0.17)],
                            [0.052, 0.052, 0.048], m))
    parca.append(hortum([(0, 0, -0.06), (0, 0, -0.10)], [0.098, 0.092], m) if tur != 'yumruk'
                 else elips((-ic * 0.06, 0.09, 0), (0.12, 0.09, 0.12), m))
    o = birlestir(parca, m, kok)
    o.location = yer
    o.rotation_euler = [math.radians(a) for a in aci]
    return o


def kalem(yer: Nokta, aci: Nokta, boy: float, kok, r: float = 0.095) -> None:
    """Ucu yukarıda altıgen kalem; yerel Z boyunca, alt ucu yer noktasında."""
    k = bos(yer, aci, kok)

    def boru(z0: float, z1: float, r0: float, r1: float, m, n: int, pah: float = 0.012):
        v = [(r0 * math.cos(2 * math.pi * j / n), r0 * math.sin(2 * math.pi * j / n), z0) for j in range(n)]
        v += [(r1 * math.cos(2 * math.pi * j / n), r1 * math.sin(2 * math.pi * j / n), z1) for j in range(n)]
        f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        f += [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]
        o = orgu(v, f, m, k)
        b = o.modifiers.new('pah', 'BEVEL')
        b.width, b.segments, b.limit_method, b.harden_normals = pah, 5, 'ANGLE', True
        b.angle_limit = math.radians(25)
        return o

    boru(0.0, 0.15, r * 0.98, r * 0.98, mat('#F9A8B4', 0.55, 0.1), 48, 0.03)
    boru(0.14, 0.28, r * 1.05, r * 1.05, mat('#CBD5E1', 0.25, 0.8), 48)
    boru(0.27, boy - 0.30, r * 1.06, r * 1.06, mat(MAVI, 0.25, 0.8), 6, 0.018)
    boru(boy - 0.302, boy - 0.075, r * 0.98, r * 0.30, mat('#F3D3A2', 0.6, 0.0), 48, 0.006)
    boru(boy - 0.076, boy, r * 0.30, 0.004, mat(MAVI_K, 0.35, 0.5), 48, 0.002)


def govde_yap(poz: dict, kok) -> None:
    g = bos((0, 0, 1.05), ebeveyn=kok)
    elips((0, 0, 0), GOVDE, mat(LACIVERT, 0.3, 0.55), g)
    y = elips_yuzey(GOVDE)
    ped(y, oval(0, -0.08, 0.42, 0.47, 2.2), 0.045, mat(KREM, 0.45, 0.1, 0.15), g, 0.06, us=2.4)
    # böcek halkalarını andıran iki ince oluk
    for b, gen in ((0.06, 0.30), (-0.17, 0.31)):
        pts = []
        for i in range(15):
            u = -1 + 2 * i / 14
            q, nm = y(gen * u, b - 0.045 * (1 - u * u))
            pts.append(tuple(q + nm * 0.040))
        hortum(pts, [0.006 + 0.010 * math.sin(math.pi * i / 14) for i in range(15)], mat('#E9C99B', 0.5, 0.1), g)


def bacaklar(poz: dict, kok) -> None:
    for yan, (kx, ky, kz, don) in zip((-1, 1), poz.get('ayak', ((0, 0, 0, 0), (0, 0, 0, 0)))):
        a = Vector((yan * 0.33 + kx, -0.02 + ky, 0.30 + kz))
        hortum([(yan * 0.27, 0, 0.66), tuple(Vector((yan * 0.29, 0, 0.5)).lerp(a, 0.4)), tuple(a)], [0.125, 0.115, 0.110],
               mat(LACIVERT, 0.3, 0.55), kok)
        b = bos((yan * 0.33 + kx, ky, kz), (don, 0, yan * 14), kok)
        # bot: burun, topuk ve bilek tek parça; altta krem taban
        parca = [elips((0, -0.135, 0.165), (0.205, 0.235, 0.140), mat(AMBER)),
                 elips((0, 0.045, 0.170), (0.170, 0.170, 0.150), mat(AMBER)),
                 hortum([(0, 0.02, 0.18), (0, 0.01, 0.31)], [0.150, 0.150], mat(AMBER))]
        birlestir(parca, mat(AMBER, 0.28, 0.7), b, 0.014, 12)
        hortum([(0.152 * math.cos(t), 0.01 + 0.152 * math.sin(t), 0.375) for t in
                (2 * math.pi * k / 24 for k in range(25))], 0.036, mat(KREM, 0.4, 0.3), b)
        n = 64
        pts = [(0.212 * math.copysign(abs(math.cos(t)) ** 0.9, math.cos(t)),
                -0.075 + 0.300 * math.copysign(abs(math.sin(t)) ** 0.9, math.sin(t)))
               for t in (2 * math.pi * k / n for k in range(n))]
        v = [(x, yy, 0.0) for x, yy in pts] + [(x, yy, 0.075) for x, yy in pts]
        f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + \
            [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]
        t = orgu(v, f, mat(KREM, 0.4, 0.3), b)
        bv = t.modifiers.new('pah', 'BEVEL')
        bv.width, bv.segments, bv.limit_method, bv.harden_normals = 0.028, 6, 'ANGLE', True


def kollar(poz: dict, kok) -> None:
    for yan, k in zip((-1, 1), poz['kol']):
        omuz = Vector((yan * 0.40, -0.40, 1.42))
        dirsek, bilek = Vector(k['dirsek']), Vector(k['bilek'])
        hortum([tuple(omuz), tuple(dirsek), tuple(bilek)], [0.115, 0.098, 0.090], mat(LACIVERT, 0.3, 0.55), kok)
        el(Vector(k.get('el_yer', bilek)), yan, mat(KREM, 0.42, 0.15, 0.15), kok, k['el'], k.get('aci', (0, 0, 0)))


def sembol(metin: str, yer: Nokta, boy: float, renk: str, kok, aci: Nokta = (0, 0, 0)) -> None:
    """Kameraya dönük, kabartma işaret (+, ×, ?, Z...)."""
    if metin in '+×÷=':
        # yazı tipindeki kesişen çizgiler pahta bozulduğu için işlemler çubuktan kurulur
        k = bos(yer, aci, kok)
        r, u, m = boy * 0.095, boy * 0.26, mat(renk, 0.25, 0.8)
        cizgiler = {'+': ((-u, 0, u, 0), (0, -u, 0, u)), '÷': ((-u, 0, u, 0),),
                    '×': ((-u * 0.75, -u * 0.75, u * 0.75, u * 0.75), (-u * 0.75, u * 0.75, u * 0.75, -u * 0.75)),
                    '=': ((-u, u * 0.48, u, u * 0.48), (-u, -u * 0.48, u, -u * 0.48))}[metin]
        parca = [hortum([(a, 0, b), (c, 0, e)], r, m, k) for a, b, c, e in cizgiler]
        if metin == '÷':
            parca += [elips((0, 0, i * u * 0.85), (r * 1.12,) * 3, m, k) for i in (-1, 1)]
        for o in parca:
            o.visible_shadow = kok is not None
        return
    e = bpy.data.curves.new('sembol', 'FONT')
    e.body, e.size, e.align_x, e.align_y = metin, boy, 'CENTER', 'CENTER'
    e.font = bpy.data.fonts.load(os.path.expanduser('~/Library/Fonts/Baloo2[wght].ttf'), check_existing=True)
    e.offset, e.extrude, e.bevel_depth, e.bevel_resolution = -boy * 0.010, boy * 0.07, boy * 0.028, 5
    e.materials.append(mat(renk, 0.25, 0.8))
    o = bagla(bpy.data.objects.new('sembol', e), kok)
    o.visible_shadow = kok is not None
    o.location = yer
    o.rotation_euler = [math.radians(x) for x in (90 + aci[0], aci[1], aci[2])]


def kitap(yer: Nokta, aci: Nokta, kok) -> None:
    """Okura doğru açık kitap: kapak bize, sayfalar maskota dönük."""
    k = bos(yer, aci, kok)
    for yan in (-1, 1):
        y = bos((0, 0, 0), (0, 0, yan * 20), k)
        def kutu(x0, x1, y0, y1, z0, z1, m, pah):
            o = prizma([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, m, y)
            b = o.modifiers.new('pah', 'BEVEL')
            b.width, b.segments, b.harden_normals = pah, 5, True
        xs = sorted((yan * 0.01, yan * 0.60))
        kutu(xs[0], xs[1], -0.045, 0.0, -0.40, 0.40, mat(MAVI, 0.3, 0.6), 0.02)
        xs = sorted((yan * 0.02, yan * 0.56))
        kutu(xs[0], xs[1], 0.0, 0.085, -0.365, 0.365, mat('#FDFBF5', 0.6, 0.0), 0.012)
    hortum([(0, -0.02, -0.385), (0, -0.02, 0.385)], 0.040, mat(MAVI_K, 0.3, 0.6), k)
    for yan, m in ((-1, 'π'), (1, '+')):
        y = bos((0, 0, 0), (0, 0, yan * 20), k)
        sembol(m, (yan * 0.31, -0.05, 0.02), 0.46, AMBER_A, y)


def gozluk(kafa) -> None:
    yuzey = elips_yuzey(KAFA)
    for yan in (-1, 1):
        pts = []
        for i in range(49):
            t = 2 * math.pi * i / 48
            q, nm = yuzey(yan * 0.335 + 0.275 * math.cos(t), GOZ_Z + 0.275 * math.sin(t))
            pts.append((q.x, min(q.y, -0.70) - 0.115, q.z))
        hortum(pts, 0.026, mat(AMBER, 0.25, 0.8), kafa)
        q, _ = yuzey(yan * 0.60, GOZ_Z)
        hortum([(yan * 0.605, min(q.y, -0.70) - 0.115, GOZ_Z + 0.03), (yan * 0.85, -0.62, GOZ_Z + 0.06),
                (yan * 0.94, -0.30, GOZ_Z + 0.08)], 0.024, mat(AMBER, 0.25, 0.8), kafa)
    hortum([(-0.065, -0.955, GOZ_Z + 0.03), (0, -0.975, GOZ_Z + 0.055), (0.065, -0.955, GOZ_Z + 0.03)], 0.024,
           mat(AMBER, 0.25, 0.8), kafa)


# kol sırası: (ekranda sol, ekranda sağ)
SELAM_KOL = {'dirsek': (-0.98, -0.66, 1.26), 'bilek': (-1.30, -0.62, 1.70), 'el': 'acik',
             'el_yer': (-1.35, -0.62, 1.82), 'aci': (0, -14, 0)}
KALEM_KOL = {'dirsek': (0.84, -0.72, 1.16), 'bilek': (1.04, -0.86, 1.14), 'el': 'yumruk',
             'el_yer': (1.12, -0.96, 1.15), 'aci': (0, 5, 0)}
SAG_YAN_KOL = {'dirsek': (0.80, -0.62, 1.10), 'bilek': (0.98, -0.66, 0.82), 'el': 'kapali',
               'el_yer': (1.01, -0.66, 0.74), 'aci': (0, 164, 0)}
YAN_KOL = {'dirsek': (-0.80, -0.62, 1.10), 'bilek': (-0.98, -0.66, 0.82), 'el': 'kapali',
           'el_yer': (-1.01, -0.66, 0.74), 'aci': (0, 196, 0)}

POZLAR: dict[str, dict] = {
    'selam': {
        'kafa': (0, 5, 4), 'agiz': 'acik', 'kas': ((0.02, 0), (0.02, 0)),
        'kol': (SELAM_KOL, KALEM_KOL), 'kalem': ((1.02, -0.96, 0.0), (0, 5, 0), 2.05),
    },
    'dusunen': {
        'kafa': (-3, -8, 6), 'bakis': (0.045, 0.075), 'agiz': 'yamuk', 'kas': ((0.0, 0.02), (0.065, 0.0)),
        'kol': ({'dirsek': (-0.86, -0.74, 1.10), 'bilek': (-0.42, -1.00, 1.05), 'el': 'kapali',
                 'el_yer': (-0.30, -1.02, 1.06), 'aci': (0, 80, 0)},
                {'dirsek': (0.80, -0.86, 1.04), 'bilek': (0.27, -1.00, 1.44), 'el': 'kapali',
                 'el_yer': (0.17, -0.97, 1.55), 'aci': (0, -20, 0)}),
        'sembol': (('?', (1.28, -0.2, 3.05), 0.95, AMBER, (0, 12, -17)),),
    },
    'kutlama': {
        'kafa': (-5, 0, 0), 'goz': 'mutlu', 'agiz': 'buyuk', 'kas': ((0.045, 0), (0.045, 0)), 'kanat': 30, 'yukari': 0.42,
        'ayak': ((-0.05, 0.05, 0.02, 24), (0.05, -0.05, 0.12, 14)),
        'kol': ({'dirsek': (-1.02, -0.60, 1.42), 'bilek': (-1.34, -0.52, 1.92), 'el': 'acik',
                 'el_yer': (-1.39, -0.52, 2.04), 'aci': (0, -20, 0)},
                {'dirsek': (1.02, -0.60, 1.42), 'bilek': (1.34, -0.52, 1.92), 'el': 'acik',
                 'el_yer': (1.39, -0.52, 2.04), 'aci': (0, 20, 0)}),
        'sembol': (('+', (-1.50, 0.1, 3.20), 0.80, MAVI, (0, -14, -17)), ('×', (1.45, 0.1, 3.30), 0.80, '#10B981', (0, 10, -17)),
                   ('÷', (-1.60, 0.0, 0.85), 0.66, AMBER, (0, 12, -17)), ('=', (1.62, 0.0, 0.95), 0.66, '#8B5CF6', (0, -12, -17))),
        'hedef': (0, 0, 2.14), 'uzak': 12.2,
    },
    'saskin': {
        'kafa': (0, 11, -3), 'bakis': (-0.02, 0.03), 'agiz': 'saskin', 'uzak': 11.8, 'kas': ((0.075, 0.0), (0.0, 0.03)), 'anten': 0.25,
        'kol': ({'dirsek': (-0.90, -0.72, 1.08), 'bilek': (-1.22, -0.92, 1.30), 'el': 'acik',
                 'el_yer': (-1.31, -0.96, 1.38), 'aci': (38, -52, 0)},
                {'dirsek': (0.90, -0.72, 1.08), 'bilek': (1.22, -0.92, 1.30), 'el': 'acik',
                 'el_yer': (1.31, -0.96, 1.38), 'aci': (38, 52, 0)}),
    },
    'calisan': {
        'kafa': (9, 3, 0), 'bakis': (0.0, -0.075), 'agiz': 'gulumse', 'gozluk': True, 'kas': ((0.03, 0), (0.03, 0)),
        'kol': ({'dirsek': (-0.92, -0.80, 1.00), 'bilek': (-0.74, -1.14, 0.94), 'el': 'yumruk',
                 'el_yer': (-0.62, -1.20, 0.95), 'aci': (0, 0, -30)},
                {'dirsek': (0.92, -0.80, 1.00), 'bilek': (0.74, -1.14, 0.94), 'el': 'yumruk',
                 'el_yer': (0.62, -1.20, 0.95), 'aci': (0, 0, 30)}),
        'kitap': ((0, -1.36, 1.02), (-14, 0, 0)),
    },
    'uyuyan': {
        'kafa': (8, 13, 0), 'goz': 'uyku', 'agiz': 'uyku', 'anten': 1.0, 'kas': ((-0.03, -0.02), (-0.03, -0.02)),
        'kol': ({'dirsek': (-0.82, -0.74, 1.10), 'bilek': (-0.42, -1.00, 1.02), 'el': 'kapali',
                 'el_yer': (-0.28, -1.02, 1.02), 'aci': (0, 84, 0)},
                {'dirsek': (0.82, -0.74, 1.10), 'bilek': (0.42, -1.00, 1.02), 'el': 'kapali',
                 'el_yer': (0.28, -1.04, 1.02), 'aci': (0, -84, 0)}),
        'sembol': (('Z', (-0.95, 0.0, 3.05), 0.46, MAVI, (0, -8, -17)), ('Z', (-1.25, 0.0, 3.42), 0.62, MAVI, (0, 6, -17))),
    },
    'simge': {
        'kafa': (0, 4, 10), 'agiz': 'acik', 'kas': ((0.02, 0), (0.02, 0)), 'kol': (YAN_KOL, SAG_YAN_KOL),
        'hedef': (0, 0, 2.55), 'uzak': 7.0, 'oran': 1.0, 'kamera': -12,
    },
    'sirt': {
        'kafa': (0, -4, 0), 'kamera': 152, 'kol': (SELAM_KOL, SAG_YAN_KOL),
    },
}


# ---------- sahne ----------

def isik(yer: Nokta, hedef: Nokta, guc: float, boyut: float, renk: Nokta = (1, 1, 1), yalniz=None) -> None:
    l = bpy.data.lights.new('isik', 'AREA')
    l.energy, l.size, l.color, l.shape = guc, boyut * 1.13, renk, 'DISK'
    o = bagla(bpy.data.objects.new('isik', l))
    if yalniz:
        o.light_linking.receiver_collection = yalniz
    o.location = yer
    o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()


def sahne_kur(poz: dict) -> None:
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('kamera')
    cam.lens = 85
    co = bagla(bpy.data.objects.new('kamera', cam))
    az, el_ = math.radians(poz.get('kamera', -17)), math.radians(9)
    hedef = Vector(poz.get('hedef', (0.0, 0, 1.78)))
    co.location = hedef + Vector((math.sin(az) * math.cos(el_), -math.cos(az) * math.cos(el_), math.sin(el_))) * poz.get('uzak', 10.8)
    co.rotation_euler = (hedef - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = co

    # kenar ışıkları zemini aydınlatmaz: yoksa gölge öne uzar ve kadrajda kesilir
    karakter = bpy.data.collections.new('karakter')
    for o in [o for o in sc.objects if o.type in {'MESH', 'CURVE', 'FONT'}]:
        karakter.objects.link(o)

    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
    bpy.context.object.is_shadow_catcher = True

    dunya = bpy.data.worlds.new('dunya')
    sc.world = dunya
    dunya.use_nodes = True
    bg = next(n for n in dunya.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.86, 0.91, 1.0, 1)
    bg.inputs['Strength'].default_value = 0.42

    m = (0, 0, 1.6)
    isik((-3.4, -3.9, 9.0), m, 640, 3.2, (1.0, 0.96, 0.90))      # ana ışık
    isik((6.0, -4.5, 2.5), m, 150, 4.0, (0.86, 0.92, 1.0), karakter)       # dolgu
    isik((4.5, 5.0, 5.0), m, 620, 2.4, (0.92, 0.95, 1.0), karakter)        # kenar ışığı: koyu zeminde silueti ayırır
    isik((-5.0, 4.5, 3.5), m, 380, 2.4, (1.0, 0.90, 0.80), karakter)

    sc.render.engine = 'CYCLES'
    try:
        pref = bpy.context.preferences.addons['cycles'].preferences
        pref.compute_device_type = 'METAL'
        pref.get_devices()
        for d in pref.devices:
            d.use = True
        sc.cycles.device = 'GPU'
    except Exception as e:
        print('GPU kullanılamadı:', e)
    sc.cycles.samples = ORNEK
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.exposure = -0.1
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.resolution_x, sc.render.resolution_y = GENISLIK, int(GENISLIK * poz.get('oran', 1.15))


def temizle(yol: str) -> None:
    """Zeminin yaydığı soluk pusu siler, gölgeyi kadraj kenarına varmadan söndürür."""
    import numpy as np
    img = bpy.data.images.load(yol)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    p = px.reshape(h, w, 4)
    golge = (p[..., :3].max(axis=2) < 0.05) & (p[..., 3] < 0.93)
    yy, xx = np.mgrid[0:h, 0:w]
    dolu = p[..., 3] * ~golge > 0.5
    ks = np.where(dolu[:h // 3].any(axis=0))[0]
    mx, gen = (ks.min() + ks.max()) / 2, (ks.max() - ks.min()) / 2 + w * 0.10
    uzak = np.clip(1.35 - np.abs(xx - mx) / gen, 0, 1) * np.clip(yy / (h * 0.05), 0, 1)
    a = np.clip(p[..., 3] - 0.16, 0, None) / 0.84 * 0.75 * np.minimum(uzak * 1.6, 1) * np.clip(np.minimum(xx, w - xx) / (w * 0.10), 0, 1)
    p[..., 3] = np.where(golge, a, p[..., 3])
    img.pixels.foreach_set(px)
    img.file_format, img.filepath_raw = 'PNG', yol
    img.save()


def yap(ad: str) -> None:
    poz = POZLAR[ad]
    kok = bos((0, 0, poz.get('yukari', 0.0)))
    govde_yap(poz, kok)
    kafa = kafa_yap(poz, kok)
    if poz.get('gozluk'):
        gozluk(kafa)
    if 'kitap' in poz:
        kitap(*poz['kitap'], kok)
    for s in poz.get('sembol', ()):
        sembol(*s[:4], None, s[4])
    for yan in (-1, 1):
        kabuk(yan, poz, kok)
        zar(yan, poz, kok)
    bacaklar(poz, kok)
    kollar(poz, kok)
    if 'kalem' in poz:
        kalem(*poz['kalem'], kok)
    sahne_kur(poz)


for ad in (ARGS[3:] or POZLAR):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    yap(ad)
    bpy.context.scene.render.filepath = os.path.join(OUT, f'{ad}.png')
    bpy.ops.render.render(write_still=True)
    temizle(bpy.context.scene.render.filepath)
    if os.environ.get('BLEND'):
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'{ad}.blend'))
