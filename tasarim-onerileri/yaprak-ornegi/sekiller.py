"""Yaprak testi şekilleri: siyah-beyaz, çizgili, baskıya uygun.
Kullanım: blender --background --factory-startup --python sekiller.py -- <çıktı-klasörü>
Şekiller de cevap anahtarı da aşağıdaki sayılardan üretilir; sayı değişirse ikisi birlikte değişir.
"""
import json
import math
import sys

import bpy
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1]

# Soru 1: önden arkaya sıralar; her sayı o sütundaki küp adedi
YAPI = [[1, 1, 2, 2],
        [1, 2, 2, 3],
        [2, 3, 3, 3]]
PRIZMA = (4, 3, 3)
# Soru 2: kutunun uzunluğu, genişliği, yüksekliği (cm)
KUTU = (6, 4, 2)
# Soru 3: kabın ölçüleri, su yüksekliği (cm), eklenen su (cm³)
KAP = (8, 5, 6)
SU, EK = 3, 40

YAZI_TIPI = '/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf'
_mats = {}


def ton(deger):
    """Gölgesiz düz gri (baskıda aynen çıkar)."""
    if deger not in _mats:
        m = bpy.data.materials.new(f'ton{deger}')
        m.use_nodes = True
        agac = m.node_tree
        agac.nodes.clear()
        isik = agac.nodes.new('ShaderNodeEmission')
        dogrusal = deger / 12.92 if deger <= 0.04045 else ((deger + 0.055) / 1.055) ** 2.4
        isik.inputs['Color'].default_value = (dogrusal, dogrusal, dogrusal, 1)
        cikis = agac.nodes.new('ShaderNodeOutputMaterial')
        agac.links.new(isik.outputs[0], cikis.inputs['Surface'])
        _mats[deger] = m
    return _mats[deger]


def ag(noktalar, yuzler, tonlar):
    me = bpy.data.meshes.new('ag')
    me.from_pydata(noktalar, [], yuzler)
    for i, t in enumerate(tonlar):
        me.materials.append(ton(t))
        me.polygons[i].material_index = i
    o = bpy.data.objects.new('ag', me)
    bpy.context.collection.objects.link(o)
    return o


def kutu(x0, y0, z0, dx, dy, dz, ust=0.97, on=0.82, yan=0.66):
    p = [(x0 + i * dx, y0 + j * dy, z0 + k * dz) for k in (0, 1) for j in (0, 1) for i in (0, 1)]
    yuzler = [(4, 5, 7, 6), (0, 1, 5, 4), (0, 4, 6, 2), (1, 3, 7, 5), (2, 6, 7, 3), (0, 2, 3, 1)]
    return ag(p, yuzler, [ust, on, yan, yan, on, yan])


def dortgen(p, t):
    return ag(p, [(0, 1, 2, 3)], [t])


def cizgi(a, b, r=0.028):
    a, b = Vector(a), Vector(b)
    yon = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=yon.length, location=(a + b) / 2,
                                        rotation=yon.to_track_quat('Z', 'Y').to_euler())
    o = bpy.context.object
    o.data.materials.append(ton(0.0))
    return o


def kesikli(a, b, n=9):
    a, b = Vector(a), Vector(b)
    for k in range(n):
        cizgi(a.lerp(b, k / n), a.lerp(b, (k + 0.55) / n), 0.022)


def yazi(metin, loc, boy, donus):
    bpy.ops.object.text_add(location=loc, rotation=donus)
    t = bpy.context.object
    t.data.font = bpy.data.fonts.load(YAZI_TIPI, check_existing=True)
    t.data.body = metin
    t.data.size = boy
    t.data.align_x = 'CENTER'
    t.data.align_y = 'CENTER'
    t.data.materials.append(ton(0.0))


def yon_vektoru(az, el):
    az, el = math.radians(az), math.radians(el)
    return Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))


def donus(az, el):
    return (-yon_vektoru(az, el)).to_track_quat('-Z', 'Y').to_euler()


def cek(ad, az, el, genislik=1400, serbest=True):
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    yon = yon_vektoru(az, el)
    rot = (-yon).to_track_quat('-Z', 'Y')
    sag, ust = rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0))
    kose = [o.matrix_world @ Vector(c) for o in sc.objects if o.type in {'MESH', 'FONT'} for c in o.bound_box]
    xs, ys = [p.dot(sag) for p in kose], [p.dot(ust) for p in kose]
    gen, yuk = max(xs) - min(xs), max(ys) - min(ys)
    cam = bpy.data.cameras.new('kamera')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(gen, yuk) * 1.04
    co = bpy.data.objects.new('kamera', cam)
    sc.collection.objects.link(co)
    co.location = sag * (max(xs) + min(xs)) / 2 + ust * (max(ys) + min(ys)) / 2 + yon * 40
    co.rotation_euler = rot.to_euler()
    sc.camera = co
    olcek = genislik / max(gen, yuk)
    sc.render.resolution_x, sc.render.resolution_y = round(gen * olcek), round(yuk * olcek)
    cam.ortho_scale = max(gen, yuk) * 1.0 + 0.3
    sc.render.resolution_x += round(0.3 * olcek)
    sc.render.resolution_y += round(0.3 * olcek)

    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 24
    sc.view_settings.view_transform = 'Standard'
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.use_freestyle = serbest
    sc.render.line_thickness = 4.6
    fs = sc.view_layers[0].freestyle_settings
    fs.crease_angle = math.radians(134)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new('cizgi')
    ls.select_silhouette = ls.select_crease = ls.select_border = True
    ls.linestyle = ls.linestyle or bpy.data.linestyles.new('siyah')
    ls.linestyle.color = (0, 0, 0)
    ls.linestyle.thickness = 1.0
    sc.render.filepath = f'{OUT}/{ad}.png'
    bpy.ops.render.render(write_still=True)


def soru1():
    dolu = {(x, y, z) for y, sira in enumerate(YAPI) for x, n in enumerate(sira) for z in range(n)}
    # yalnız dışta kalan yüzler çizilir: iç yüzler çizgilerde kopukluk yapar
    yuzler = [((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)], 0.97),
              ((0, -1, 0), [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)], 0.82),
              ((-1, 0, 0), [(0, 1, 0), (0, 0, 0), (0, 0, 1), (0, 1, 1)], 0.66)]
    kenarlar = set()
    for x, y, z in sorted(dolu):
        for (dx, dy, dz), koseler, t in yuzler:
            if (x + dx, y + dy, z + dz) not in dolu:
                p = [(x + i, y + j, z + k) for i, j, k in koseler]
                dortgen(p, t)
                kenarlar |= {tuple(sorted((p[n], p[(n + 1) % 4]))) for n in range(4)}
    # çizgiler geometri olarak çizilir: Freestyle küp köşelerinde kopukluk bırakıyor
    for a, b in sorted(kenarlar):
        cizgi(a, b, 0.012)
        for uc in (a, b):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=uc, segments=12, ring_count=6)
            bpy.context.object.data.materials.append(ton(0.0))
    cek('soru1', -32, 32, serbest=False)


def soru2():
    g, d, h = KUTU
    t, f = math.radians(9), math.radians(16)  # yan yüzlerin ve kapağın açılma açısı
    c, s = math.cos(t) * h, math.sin(t) * h
    x, y = g / 2, d / 2
    dortgen([(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)], 0.97)
    dortgen([(-x, -y - c, s), (x, -y - c, s), (x, -y, 0), (-x, -y, 0)], 0.84)
    dortgen([(-x, y, 0), (x, y, 0), (x, y + c, s), (-x, y + c, s)], 0.84)
    dortgen([(-x - c, -y, s), (-x, -y, 0), (-x, y, 0), (-x - c, y, s)], 0.72)
    dortgen([(x, -y, 0), (x + c, -y, s), (x + c, y, s), (x, y, 0)], 0.72)
    lc, ls_ = math.cos(f) * d, math.sin(f) * d
    dortgen([(-x, y + c, s), (x, y + c, s), (x, y + c + lc, s + ls_), (-x, y + c + lc, s + ls_)], 0.91)
    bak = donus(-10, 80)
    yazi(f'{g} cm', (0, -y - c - 0.75, s - 0.2), 0.86, bak)
    yazi(f'{d} cm', (-x - c - 1.15, 0, s), 0.86, bak)
    yazi(f'{h} cm', (x + 1.15, -y - c / 2 - 0.35, s / 2), 0.86, bak)
    cek('soru2', -10, 80)


def soru3():
    g, d, h = KAP
    kutu(0.0, 0.0, 0.0, g, d, SU, ust=0.86, on=0.78, yan=0.68)
    k = [Vector((i * g, j * d, m * h)) for m in (0, 1) for j in (0, 1) for i in (0, 1)]
    for a, b in ((0, 1), (0, 2), (4, 5), (4, 6), (5, 7), (6, 7), (0, 4), (1, 5), (2, 6)):
        cizgi(k[a], k[b], 0.038)
    for a, b in ((3, 1), (3, 2), (3, 7)):
        va, vb = k[a].copy(), k[b].copy()
        if a == 3 and b == 7:
            va.z = SU
        elif va.z == 0 and vb.z == 0:
            continue  # suyun altında kalan kenarlar görünmez
        kesikli(va, vb, 6)
    bak = donus(-26, 26)
    yazi(f'{g} cm', (g / 2, -0.15, -0.75), 0.7, bak)
    yazi(f'{d} cm', (-1.25, d / 2, -0.45), 0.7, bak)
    # su yüksekliği ölçü çizgisi
    cizgi((g + 0.45, 0, 0), (g + 0.45, 0, SU), 0.022)
    for z in (0, SU):
        cizgi((g + 0.22, 0, z), (g + 0.68, 0, z), 0.022)
    yazi(f'{SU} cm', (g + 1.55, 0, SU / 2), 0.7, bak)
    # kap yüksekliği ölçü çizgisi
    cizgi((g + 2.7, 0, 0), (g + 2.7, 0, h), 0.022)
    for z in (0, h):
        cizgi((g + 2.47, 0, z), (g + 2.93, 0, z), 0.022)
    yazi(f'{h} cm', (g + 3.8, 0, h / 2), 0.7, bak)
    cek('soru3', -26, 26)


for soru in (soru1, soru2, soru3):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    soru()
    print('TAMAM', soru.__name__, flush=True)

toplam = sum(map(sum, YAPI))
dolu = PRIZMA[0] * PRIZMA[1] * PRIZMA[2]
g, d, h = KUTU
alan = 2 * (g * d + g * h + d * h)
yukselme = SU + EK / (KAP[0] * KAP[1])
cevap = {
    'soru1': {'prizma': list(PRIZMA), 'mevcut': toplam, 'dogru': dolu - toplam,
              'secenek': sorted({dolu - toplam, dolu - toplam - 2, dolu - toplam + 2, toplam})},
    'soru2': {'dogru': alan, 'secenek': sorted({alan, alan // 2, g * d * h, alan + 8})},
    'soru3': {'ek': EK, 'dogru': yukselme, 'secenek': sorted({yukselme, yukselme - 0.5, yukselme + 1, yukselme + 2})},
}
for c in cevap.values():
    c['harf'] = 'ABCD'[c['secenek'].index(c['dogru'])]
with open(f'{OUT}/cevap.json', 'w') as dosya:
    json.dump(cevap, dosya, ensure_ascii=False, indent=1)
print(json.dumps(cevap, ensure_ascii=False))
