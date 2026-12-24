"""Bütün sahnelerin ortak malzemeleri, biçimleri ve hareket kaydı."""
import math
import os

import bmesh
import bpy
from mathutils import Vector

LACIVERT = '#1B2645'
BEYAZ = '#F7F8FC'
GRI = '#94A3B8'
KIRMIZI = '#DC2626'
MAVI, MAVI_K, MAVI_A, MAVI_AA = '#2563EB', '#1D4ED8', '#60A5FA', '#DBEAFE'
AMBER, AMBER_K, AMBER_KK, AMBER_A, AMBER_AA = '#F59E0B', '#D97706', '#B45309', '#FBBF24', '#FDE68A'
MOR, MOR_K, MOR_O, MOR_A, MOR_AA = '#7C3AED', '#6D28D9', '#8B5CF6', '#A78BFA', '#DDD6FE'
YESIL, YESIL_K, YESIL_A, YESIL_AA = '#059669', '#047857', '#10B981', '#A7F3D0'
# sitenin başlık yazı tipi (Türkçe harfler ve −, →, ⁰ tam); değişken font Regular açıldığı için offset ile kalınlaştırılır
YAZI_TIPI = os.path.expanduser('~/Library/Fonts/Baloo2[wght].ttf')

# kamera yüksekliği (derece); yazılı ve düz yüzeylere daha tepeden bakılır
YUKSEKLIK = {}
# kameranın yana dönüklüğü (derece)
YAN = {}

_mats = {}
_hareketler = []
_aktif = ['']


def sifirla(ad):
    _mats.clear()
    _hareketler.clear()
    _aktif[0] = ad


def lin(h):
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1.0,)


def mat(color, rough=0.32, coat=0.35, alpha=1.0):
    key = (color, rough, coat, alpha)
    if key not in _mats:
        m = bpy.data.materials.new(color)
        m.use_nodes = True
        p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        p.inputs['Base Color'].default_value = lin(color)
        p.inputs['Roughness'].default_value = rough
        p.inputs['Coat Weight'].default_value = coat
        p.inputs['Alpha'].default_value = alpha
        _mats[key] = m
    return _mats[key]


def finish(o, color, bevel=0.0):
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL')
        md.width = bevel
        md.segments = 8
        md.limit_method = 'ANGLE'
        md.harden_normals = True
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.clear()
    o.data.materials.append(mat(color))
    return o


def _bagla(o):
    bpy.context.collection.objects.link(o)
    return o


def box(loc, size, color, bevel=0.08, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, color, bevel)


def sphere(loc, r, color):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=loc)
    return finish(bpy.context.object, color)


def cyl(loc, r, h, color, rot=(0, 0, 0), bevel=0.03, verts=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, color, bevel)


def cone(loc, r1, r2, h, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, color, 0.012)


def halka(loc, buyuk, kucuk, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=buyuk, minor_radius=kucuk, major_segments=96,
                                     minor_segments=24, location=loc, rotation=rot)
    return finish(bpy.context.object, color)


def prizma(noktalar, h, color, loc=(0, 0, 0), bevel=0.03):
    """XY düzlemindeki çokgeni h yüksekliğinde uzatır."""
    bm = bmesh.new()
    yuz = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in noktalar])
    ust = bmesh.ops.extrude_face_region(bm, geom=[yuz])
    bmesh.ops.translate(bm, verts=[v for v in ust['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, h))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('prizma')
    bm.to_mesh(me)
    bm.free()
    o = _bagla(bpy.data.objects.new('prizma', me))
    o.location = loc
    return finish(o, color, bevel)


def sektor(r, a0, a1, h, color, loc=(0, 0, 0), ic=0.0, rotz=0.0):
    """Daire dilimi (ic > 0 ise halka dilimi); açılar radyan."""
    n = max(4, int(abs(a1 - a0) / 0.05))
    acilar = [a0 + (a1 - a0) * k / n for k in range(n + 1)]
    pts = [(r * math.cos(a), r * math.sin(a)) for a in acilar]
    pts += [(ic * math.cos(a), ic * math.sin(a)) for a in reversed(acilar)] if ic else [(0, 0)]
    o = prizma(pts, h, color, loc, 0.014)
    o.rotation_euler.z = rotz
    return o


def yuvarlak(w, h, r, n=8):
    """Köşeleri r yarıçaplı dikdörtgenin noktaları."""
    r = min(r, w / 2, h / 2)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            p = (cx + r * math.cos(a), cy + r * math.sin(a))
            if not pts or math.dist(p, pts[-1]) > 1e-4:
                pts.append(p)
    if math.dist(pts[0], pts[-1]) < 1e-4:
        pts.pop()
    return pts


def cubuk(p1, p2, r, color):
    """İki nokta arasında yuvarlak çubuk."""
    a, b = Vector(p1), Vector(p2)
    yon = b - a
    return cyl(tuple((a + b) / 2), r, yon.length, color,
               rot=yon.to_track_quat('Z', 'Y').to_euler(), bevel=0.0, verts=24)


def ok(p1, p2, r, color):
    """p1'den p2'ye ok (uç p2'de)."""
    a, b = Vector(p1), Vector(p2)
    d = (b - a).normalized()
    boy = r * 5
    govde = cubuk(a, b - d * boy * 0.9, r, color)
    uc = cone(tuple(b - d * boy / 2), r * 2.6, 0.0, boy, color, rot=d.to_track_quat('Z', 'Y').to_euler())
    return group([govde, uc])


def kesikli(p1, p2, r, color, n=6):
    a, b = Vector(p1), Vector(p2)
    return [cubuk(a.lerp(b, k / n), a.lerp(b, (k + 0.55) / n), r, color) for k in range(n)]


def yol(noktalar, r, color):
    """Noktalardan geçen yuvarlak hortum (yay, eğri)."""
    egri = bpy.data.curves.new('yol', 'CURVE')
    egri.dimensions = '3D'
    egri.bevel_depth = r
    egri.bevel_resolution = 6
    egri.use_fill_caps = True
    s = egri.splines.new('POLY')
    s.points.add(len(noktalar) - 1)
    for p, n in zip(s.points, noktalar):
        p.co = (*n, 1)
    o = _bagla(bpy.data.objects.new('yol', egri))
    o.data.materials.append(mat(color))
    return o


def yazi(metin, loc, boy, color, rot=(0, 0, 0)):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.object
    t.data.font = bpy.data.fonts.load(YAZI_TIPI, check_existing=True)
    t.data.body = metin
    t.data.size = boy * 1.12
    t.data.offset = boy * 0.005
    t.data.align_x = 'CENTER'
    t.data.align_y = 'CENTER'
    t.data.extrude = 0.025
    t.data.bevel_depth = 0.008
    # mat yüzey: parlama koyu yazıyı soluklaştırıyor
    t.data.materials.append(mat(color, 0.9, 0.0))
    return t


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = _bagla(bpy.data.objects.new('grup', None))
    for o in objs:
        o.parent = e
    e.location = loc
    e.rotation_euler = rot
    return e


def kamera_yonu(ad):
    az = math.radians(YAN.get(ad, -24))
    el = math.radians(YUKSEKLIK.get(ad, 27))
    return Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))


def levha(metin, loc, boy=0.42, zemin=BEYAZ, renk=LACIVERT):
    """Kameraya dönük etiket. Kendi zemini olduğu için açık ve koyu temada okunur."""
    t = yazi(metin, (0, 0, 0.085), boy, renk)
    bpy.context.view_layer.update()
    k = prizma(yuvarlak(t.dimensions.x + boy, boy * 1.7, boy * 0.45), 0.1, zemin, (0, 0, -0.05), 0.02)
    yon = kamera_yonu(_aktif[0])
    donus = (-yon).to_track_quat('-Z', 'Y').to_euler()
    # zemin düzleminin altında kalan etiket kesilir; kamera ortografik olduğundan
    # bakış doğrultusunda kaydırmak ekrandaki yerini değiştirmeden yukarı alır
    yer = Vector(loc)
    alt = yer.z - boy * 0.85 * math.hypot(yon.x, yon.y) - 0.06
    if alt < 0.02:
        yer += yon * ((0.02 - alt) / yon.z)
    return group([k, t], yer, donus)


def hareket(o, tur, gecikme, sure=0.55, **kw):
    """tur: dus, buyu, gel, yuvarlan, don, belir, kay, donz, tasi, takla, teker, pop."""
    _hareketler.append({'o': o, 'tur': tur, 'g': gecikme, 's': sure,
                        'loc': o.location.copy(), 'rot': o.rotation_euler.copy(),
                        'olcek': o.scale.copy(), **kw})
    return o
