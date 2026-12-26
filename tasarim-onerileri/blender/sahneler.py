"""Ana sayfa 3B görselleri. Kullanım:
blender --background --factory-startup --python sahneler.py -- <çıktı> <sabit|hareket|hareket-mobil> [sahne ...]
Bütün sahneler aynı ışık ve malzemeyi kullanır (görsel tutarlılık).
Sayılar matematiksel içerikten gelir; elle değiştirirken sahne açıklamalarını koruyun.
"""
import math
import os
import shutil
import subprocess
import sys
import tempfile

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mevcut
import ortak
import sinif5
import sinif6
import sinif7
import sinif8
from ortak import YAN, YUKSEKLIK, _hareketler

ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT, KIP = ARGS[0], ARGS[1]

SURE = 1.6      # animasyon uzunluğu (sn); taslaktaki HAREKET_MS ile aynı
KARE = 32       # animasyon kare sayısı

SAHNELER = {f.__name__: f for f in (
    mevcut.veri6, mevcut.histogram7, mevcut.olasilik8, mevcut.islem5, mevcut.cevre5, mevcut.kesir6,
    mevcut.uzunluk6, mevcut.hacim7, mevcut.veri8, mevcut.cebir8, mevcut.yazili, mevcut.soru, mevcut.oyun,
    *sinif5.SAHNELER, *sinif6.SAHNELER, *sinif7.SAHNELER, *sinif8.SAHNELER)}
IKONLAR = ('yazili', 'soru', 'oyun')
YUKSEKLIK.update({'yazili': 46, 'islem5': 46, 'cevre5': 40, 'kesir6': 50, 'uzunluk6': 64, 'cebir8': 60, 'hacim7': 30})
# cetvel daha önden bakılır: yandan bakış ölçümü kaydırır
YAN.update({'uzunluk6': -10})


# ---------- kamera, ışık, render ----------

def kur(ad):
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    w, h = (480, 420) if ad in IKONLAR else (1200, 960)
    yon = ortak.kamera_yonu(ad)
    rot = (-yon).to_track_quat('-Z', 'Y')
    sag, ust = rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0))
    kose = [o.matrix_world @ Vector(c) for o in sc.objects if o.type in {'MESH', 'FONT', 'CURVE'} for c in o.bound_box]
    xs, ys = [p.dot(sag) for p in kose], [p.dot(ust) for p in kose]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    cam = bpy.data.cameras.new('kamera')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * w / h) * 1.1
    co = bpy.data.objects.new('kamera', cam)
    sc.collection.objects.link(co)
    co.location = sag * cx + ust * cy + yon * 30
    co.rotation_euler = rot.to_euler()
    sc.camera = co

    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.002))
    bpy.context.object.is_shadow_catcher = True

    dunya = bpy.data.worlds.new('dunya')
    sc.world = dunya
    dunya.use_nodes = True
    bg = next(n for n in dunya.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.9, 0.93, 1.0, 1)
    bg.inputs['Strength'].default_value = 0.62

    for yer, guc, boyut in [((-6, -6, 10), 1100, 6), ((8, -3, 4), 260, 5), ((2, 7, 6), 420, 4)]:
        l = bpy.data.lights.new('isik', 'AREA')
        l.energy, l.size = guc, boyut
        lo = bpy.data.objects.new('isik', l)
        sc.collection.objects.link(lo)
        lo.location = yer
        lo.rotation_euler = (-Vector(yer)).to_track_quat('-Z', 'Y').to_euler()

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
    sc.cycles.use_denoising = True
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.exposure = -0.12
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.resolution_x, sc.render.resolution_y = w, h


def temizle(yol, bicim):
    """Gölge zemininin yaydığı soluk pusu siler; temas gölgesi kalır."""
    img = bpy.data.images.load(yol)
    px = np.empty(img.size[0] * img.size[1] * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    p = px.reshape(-1, 4)
    golge = (p[:, :3].max(axis=1) < 0.06) & (p[:, 3] < 0.9)
    taban = 72 / 255
    p[golge, 3] = np.clip(p[golge, 3] - taban, 0, None) / (1 - taban) * 0.8
    img.pixels.foreach_set(px)
    img.file_format = bicim
    img.filepath_raw = yol
    img.save(quality=88)
    bpy.data.images.remove(img)


def sek(u):
    """Yumuşak sekme (yere değince iki küçük zıplama)."""
    n, d = 7.5625, 2.75
    if u < 1 / d:
        return n * u * u
    if u < 2 / d:
        u -= 1.5 / d
        return n * u * u + 0.75
    if u < 2.5 / d:
        u -= 2.25 / d
        return n * u * u + 0.9375
    u -= 2.625 / d
    return n * u * u + 0.984375


def gizle(o, durum):
    o.hide_render = durum
    for c in o.children:
        gizle(c, durum)


SUREKLI = ('don', 'donz', 'teker', 'tasi')


def uygula(t):
    for m in _hareketler:
        o, tur = m['o'], m['tur']
        u = min(max((t - m['g']) / m['s'], 0.0), 1.0)
        yumusak = 1 - (1 - u) ** 3
        gizle(o, tur not in SUREKLI and t < m['g'])
        o.location, o.rotation_euler, o.scale = m['loc'], m['rot'], m['olcek']
        if tur == 'dus':
            o.location.z = m['loc'].z + m['yuk'] * (1 - sek(u))
        elif tur == 'buyu':
            s = max(yumusak, 0.02)
            o.scale.z = s
            o.location.z = m['taban'] + m['boy'] * s / 2
        elif tur == 'gel':
            o.location.x = m['loc'].x + m['dx'] * (1 - yumusak)
            o.location.z = m['loc'].z + m['dz'] * (1 - yumusak)
        elif tur == 'yuvarlan':
            o.location.x = m['loc'].x + m['dx'] * (1 - yumusak)
            o.location.z = m['loc'].z + m['yuk'] * (1 - sek(u))
            # başlangıç farkı tam tur olduğundan zar her zaman doğru yüzle durur
            for e in range(3):
                o.rotation_euler[e] = m['rot'][e] + m['donus'][e] * 2 * math.pi * (1 - yumusak)
        elif tur == 'don':
            o.rotation_euler.z = m['rot'].z + m['tur_sayisi'] * 2 * math.pi * (1 - yumusak)
        elif tur == 'kay':
            o.location = m['loc'] + Vector((m.get('dx', 0), m.get('dy', 0), m.get('dz', 0))) * (1 - yumusak)
        elif tur == 'donz':
            o.rotation_euler.z = m['rot'].z + m['fark'] * (1 - yumusak)
        elif tur == 'tasi':
            o.location = m['bas'].lerp(m['loc'], yumusak)
            o.rotation_euler.z = m['bas_z'] + (m['rot'].z - m['bas_z']) * yumusak
        elif tur == 'takla':
            o.rotation_euler.x = m['rot'].x + m['tur_sayisi'] * 2 * math.pi * (1 - yumusak)
            o.location.z = m['loc'].z + m['yuk'] * math.sin(math.pi * u)
        elif tur == 'teker':
            gidilen = u * u * (3 - 2 * u)
            o.location.x = m['loc'].x - m['yol'] * (1 - gidilen)
            o.rotation_euler.y = m['rot'].y - m['yol'] * (1 - gidilen) / m['r']


for ad in (ARGS[2:] or SAHNELER):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ortak.sifirla(ad)
    SAHNELER[ad]()
    kur(ad)
    sc = bpy.context.scene
    if KIP == 'sabit':
        sc.cycles.samples = 128
        sc.render.image_settings.file_format = 'WEBP'
        sc.render.image_settings.quality = 88
        sc.render.filepath = f'{OUT}/{ad}.webp'
        bpy.ops.render.render(write_still=True)
        temizle(sc.render.filepath, 'WEBP')
    else:
        if ad in IKONLAR:
            continue
        sc.cycles.samples = 40
        sc.render.resolution_x, sc.render.resolution_y = (540, 432) if KIP == 'hareket-mobil' else (720, 576)
        sc.render.image_settings.file_format = 'PNG'
        gecici = tempfile.mkdtemp(prefix=f'{ad}-')
        kareler = []
        for k in range(KARE):
            uygula(SURE * k / (KARE - 1))
            sc.render.filepath = os.path.join(gecici, f'{k:03d}.png')
            bpy.ops.render.render(write_still=True)
            temizle(sc.render.filepath, 'PNG')
            kareler.append(sc.render.filepath)
        komut = ['/opt/homebrew/bin/img2webp', '-loop', '1', '-lossy', '-q', '78', '-d', str(round(1000 * SURE / KARE))]
        subprocess.run(komut + kareler + ['-o', f'{OUT}/{ad}-{KIP}.webp'], check=True, capture_output=True)
        shutil.rmtree(gecici)
    print('TAMAM', ad, flush=True)
