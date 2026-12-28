#!/usr/bin/env python3
"""Blender 5.3.0 (Cycles Metal GPU) — 5-8. sınıf 1. Dönem Genel Online Deneme 1: 19 3B sahne üretici.

Çalıştırma:
  blender -b --factory-startup -P blender_deneme.py
  python3 blender_etiketle.py

Tek sahne testi:
  blender -b --factory-startup -P blender_deneme.py -- g7_q07
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

RES_X, RES_Y = 1280, 760
SAMPLES = 28


# ─────────────────────── ORTAK YARDIMCILAR ───────────────────────
def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render(bg_rgb: tuple[float, float, float] = (0.97, 0.98, 1.0), strength: float = 0.85, samples: int = SAMPLES) -> None:
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        has_gpu = False
        for d in prefs.devices:
            if d.type == "METAL":
                d.use = True
                has_gpu = True
            else:
                d.use = False
        sc.cycles.device = "GPU" if has_gpu else "CPU"
    except Exception:
        sc.cycles.device = "CPU"

    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 4
    sc.cycles.transparent_max_bounces = 4

    sc.render.resolution_x = RES_X
    sc.render.resolution_y = RES_Y
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"

    world = bpy.data.worlds.new("Studio")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*bg_rgb, 1.0)
        bg.inputs["Strength"].default_value = strength

    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0


def hex_rgba(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    def lin(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4
    return (lin(int(h[0:2], 16)), lin(int(h[2:4], 16)), lin(int(h[4:6], 16)), a)


def mat(name: str, hex_col: str, rough: float = 0.45, metal: float = 0.0, alpha: float = 1.0, emission: float = 0.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    rgba = hex_rgba(hex_col, alpha)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission
    return m


def add_light(name: str, loc: tuple[float, float, float], energy: float, size: float, target: tuple[float, float, float], col: tuple[float, float, float] = (1, 1, 1)) -> None:
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = col
    lo = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(lo)
    lo.location = loc
    lo.rotation_euler = (Vector(target) - lo.location).to_track_quat("-Z", "Y").to_euler()


def studio_lights(target=(0, 0, 1.0), scale=1.0) -> None:
    tx, ty, tz = target
    add_light("Key", (tx + 6 * scale, ty - 7 * scale, tz + 8 * scale), 650 * scale * scale, 5 * scale, target, (1.0, 0.98, 0.95))
    add_light("Fill", (tx - 7 * scale, ty - 5 * scale, tz + 5 * scale), 260 * scale * scale, 6 * scale, target, (0.93, 0.96, 1.0))
    add_light("Rim", (tx - 1 * scale, ty + 8 * scale, tz + 6 * scale), 220 * scale * scale, 5 * scale, target, (1.0, 1.0, 1.0))


def add_cam(loc, target, lens=42.0, ortho_scale: float | None = None) -> bpy.types.Object:
    cd = bpy.data.cameras.new("Cam")
    if ortho_scale is not None:
        cd.type = "ORTHO"
        cd.ortho_scale = ortho_scale
    else:
        cd.lens = lens
    co = bpy.data.objects.new("Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = loc
    co.rotation_euler = (Vector(target) - co.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = co
    return co


def px(cam, pt) -> list[float]:
    bpy.context.view_layer.update()
    co = world_to_camera_view(bpy.context.scene, cam, Vector(pt))
    return [round(co.x * RES_X, 1), round((1.0 - co.y) * RES_Y, 1)]


def box(name: str, center, size, material, rot=(0, 0, 0), bevel: float = 0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    if bevel > 0:
        b = o.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
    return o


def cyl(name: str, center, radius: float, depth: float, material, verts: int = 36, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=center, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(material)
    return o


def sph(name: str, center, radius: float, material, segs: int = 28):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=16, radius=radius, location=center)
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    return o


def save_render(qid: str, labels: dict) -> None:
    out_raw = ASSETS / f"{qid}_raw.png"
    lbl_path = ASSETS / f"{qid}_labels.json"
    bpy.context.scene.render.filepath = str(out_raw)
    bpy.ops.render.render(write_still=True)
    lbl_path.write_text(json.dumps(labels, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[3D RAW] {out_raw.name} ({out_raw.stat().st_size // 1024} KB)")


def add_edge_wire(center, size, color_hex="#1E293B", radius=0.025):
    cx, cy, cz = center
    sx, sy, sz = size
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    m = mat("Wire_" + color_hex, color_hex, rough=0.5)
    corners = [
        (cx - hx, cy - hy, cz - hz), (cx + hx, cy - hy, cz - hz),
        (cx + hx, cy + hy, cz - hz), (cx - hx, cy + hy, cz - hz),
        (cx - hx, cy - hy, cz + hz), (cx + hx, cy - hy, cz + hz),
        (cx + hx, cy + hy, cz + hz), (cx - hx, cy + hy, cz + hz),
    ]
    edges = [(0,1),(1,2),(2,3),(3,0),(4,5),(5,6),(6,7),(7,4),(0,4),(1,5),(2,6),(3,7)]
    for i, (a, b) in enumerate(edges):
        va, vb = Vector(corners[a]), Vector(corners[b])
        mid = (va + vb) / 2
        d = vb - va
        o = cyl(f"W_{i}", mid, radius, d.length, m, verts=10)
        o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


# ─────────────────────── 5. SINIF (5 SAHNE) ───────────────────────
def scene_g5_q02():
    # Gözlemevi ve eğik beyaz teleskop (ölçeksiz, açı yayı/kadran YOK)
    clear_scene()
    setup_render((0.06, 0.11, 0.24), strength=0.65)
    m_floor = mat("Floor", "#94A3B8", 0.7)
    m_wall = mat("Wall", "#CBD5E1", 0.6)
    m_dome = mat("Dome", "#64748B", 0.45, metal=0.25)
    m_white = mat("Tube", "#F8FAFC", 0.28, metal=0.1)
    m_dark = mat("Mount", "#334155", 0.35, metal=0.6)
    m_gold = mat("Accent", "#F59E0B", 0.3, metal=0.5)
    m_star = mat("Star", "#FEF08A", 0.2, emission=3.0)

    box("Ground", (0, 0, -0.15), (14, 14, 0.3), m_floor)
    # Arkada yarım kubbe duvarı (temsili gözlemevi)
    cyl("BaseWall", (0, 2.2, 0.9), 3.6, 1.8, m_wall, verts=32)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=3.6, location=(0, 2.2, 1.8))
    dome = bpy.context.active_object
    dome.scale = (1.0, 0.6, 0.75)
    dome.data.materials.append(m_dome)
    # Teleskop ayağı
    cyl("Pier", (0, -0.2, 0.65), 0.36, 1.3, m_dark)
    cyl("Base", (0, -0.2, 0.08), 0.72, 0.16, m_dark)
    # Tripod destekler
    for a in [0, 120, 240]:
        ar = math.radians(a)
        leg = cyl(f"Leg{a}", (math.cos(ar)*0.55, -0.2 + math.sin(ar)*0.55, 0.52), 0.06, 1.3, m_dark)
        leg.rotation_euler = (Vector((0, -0.2, 1.25)) - Vector((math.cos(ar)*0.85, -0.2 + math.sin(ar)*0.85, 0.0))).to_track_quat("Z", "Y").to_euler()
    # Eğik tüp (temsili 38° — 28°+19°=47°'den farklı!)
    tilt = math.radians(38)
    tube_len = 2.9
    tube = cyl("Tube", (0.55, -0.2, 1.65), 0.28, tube_len, m_white)
    tube.rotation_euler = (0, math.pi / 2 - tilt, 0)
    ring1 = cyl("RingFront", (0.55 + math.cos(tilt)*1.25, -0.2, 1.65 + math.sin(tilt)*1.25), 0.31, 0.18, m_gold)
    ring1.rotation_euler = (0, math.pi / 2 - tilt, 0)
    ring2 = cyl("RingBack", (0.55 - math.cos(tilt)*1.25, -0.2, 1.65 - math.sin(tilt)*1.25), 0.30, 0.16, m_dark)
    ring2.rotation_euler = (0, math.pi / 2 - tilt, 0)
    # Yıldızlar
    for idx, (sx, sy, sz) in enumerate([(-3.5, 4.5, 4.8), (-1.8, 4.8, 5.4), (2.4, 4.5, 5.1), (3.8, 4.3, 4.2), (0.6, 5.0, 5.6)]):
        sph(f"Star{idx}", (sx, sy, sz), 0.06, m_star)

    add_light("Moon", (-4, -5, 7), 480, 4.0, (0, 0, 1.4), (0.88, 0.93, 1.0))
    add_light("Warm", (5, -4, 4), 260, 3.0, (0.3, 0, 1.4), (1.0, 0.92, 0.8))
    add_cam((3.8, -6.5, 2.3), (0.3, 0.2, 1.45), lens=38)
    save_render("g5_q02", {"note": "Görsel temsilidir, ölçekli değildir.", "items": []})


def scene_g5_q04():
    # Sekizgen çardak (A-H etiketli, A'da sarı fener; kablo/köşegen YOK!)
    clear_scene()
    setup_render((0.90, 0.95, 1.0), strength=0.95)
    m_grass = mat("Grass", "#65A30D", 0.85)
    m_wood = mat("Wood", "#92400E", 0.62)
    m_deck = mat("Deck", "#B45309", 0.68)
    m_post = mat("Post", "#78350F", 0.55)
    m_lamp = mat("Lamp", "#FACC15", 0.2, emission=4.0)
    m_stone = mat("Stone", "#CBD5E1", 0.75)

    box("Grass", (0, 0, -0.05), (18, 18, 0.1), m_grass)
    # Sekizgen ahşap taban
    r = 2.65
    cyl("Deck", (0, 0, 0.14), r, 0.28, m_deck, verts=8, rot=(0, 0, math.pi / 8))
    # Küçük taş yol
    for i in range(4):
        box(f"Path{i}", (0, -3.3 - i * 0.85, 0.02), (1.1, 0.55, 0.04), m_stone, bevel=0.05)

    cam = add_cam((0.3, -9.2, 7.6), (0, 0.0, 0.85), lens=38)
    items = []
    # Saat yönünde A..H (A ön solda kolay seçilir)
    labels_v = ["A", "B", "C", "D", "E", "F", "G", "H"]
    start_ang = math.radians(-112.5)  # önden sol alt
    for i, lbl in enumerate(labels_v):
        ang = start_ang - i * (2 * math.pi / 8)
        pxw = math.cos(ang) * (r - 0.22)
        pyw = math.sin(ang) * (r - 0.22)
        cyl(f"Post_{lbl}", (pxw, pyw, 1.25), 0.14, 2.0, m_post, verts=12)
        cap_z = 2.35
        if lbl == "A":
            sph("LanternA", (pxw, pyw, cap_z + 0.12), 0.26, m_lamp)
            cap_z += 0.35
        else:
            box(f"Cap_{lbl}", (pxw, pyw, 2.28), (0.32, 0.32, 0.08), m_wood)
        items.append({
            "text": lbl,
            "px": px(cam, (pxw * 1.15, pyw * 1.15, cap_z + 0.34)),
            "bg": "#FACC15" if lbl == "A" else "#FFFFFF",
            "fg": "#78350F" if lbl == "A" else "#1E293B",
            "border": "#CA8A04" if lbl == "A" else "#78350F",
            "kind": "badge",
        })
    # Üst çardak kenar kirişleri (silindirik, kesin köşeden köşeye — köşegen YOK!)
    for i in range(8):
        a1 = start_ang - i * (2 * math.pi / 8)
        a2 = start_ang - ((i + 1) % 8) * (2 * math.pi / 8)
        p1 = Vector((math.cos(a1) * (r - 0.22), math.sin(a1) * (r - 0.22), 2.15))
        p2 = Vector((math.cos(a2) * (r - 0.22), math.sin(a2) * (r - 0.22), 2.15))
        mid = (p1 + p2) / 2
        d = p2 - p1
        beam = cyl(f"Beam_{i}", mid, 0.075, d.length, m_wood, verts=10)
        beam.rotation_euler = d.to_track_quat("Z", "Y").to_euler()

    studio_lights((0, 0, 1.0), 1.3)
    save_render("g5_q04", {"note": "", "items": items})


def scene_g5_q07():
    # Tohum bankası: 1 sandık, 1 bez çuval, 1 zarf, 1 cam kapta tek tohum
    clear_scene()
    setup_render((0.94, 0.96, 0.99), strength=0.95)
    m_table = mat("Table", "#D4A373", 0.55)
    m_floor = mat("Floor", "#E2E8F0", 0.7)
    m_crate = mat("Crate", "#9C6644", 0.65)
    m_sack = mat("Sack", "#E9D8A6", 0.85)
    m_env = mat("Env", "#C28E5C", 0.72)
    m_glass = mat("Glass", "#BAE6FD", 0.08, alpha=0.4)
    m_seed = mat("Seed", "#166534", 0.45)

    box("Floor", (0, 0, -0.05), (16, 16, 0.1), m_floor)
    box("Table", (0, 0, 0.5), (7.8, 3.0, 0.14), m_table, bevel=0.03)
    # 1 Sandık
    box("Crate", (-2.2, 0.1, 1.25), (1.35, 1.15, 1.35), m_crate, bevel=0.03)
    # 1 Bez çuval
    sph("Sack", (-0.35, 0.1, 1.05), 0.52, m_sack).scale = (0.95, 0.85, 1.15)
    cyl("SackTop", (-0.35, 0.1, 1.56), 0.22, 0.22, m_sack)
    # 1 Kahverengi zarf
    box("Envelope", (1.25, 0.05, 0.74), (0.95, 0.09, 0.62), m_env, rot=(math.radians(-18), 0, math.radians(-12)), bevel=0.01)
    # 1 Cam kap ve tek tohum
    cyl("Vial", (2.6, 0.0, 0.86), 0.26, 0.58, m_glass)
    sph("Seed", (2.6, 0.0, 0.72), 0.11, m_seed)

    cam = add_cam((0.2, -8.5, 3.1), (0.1, 0.0, 1.05), lens=40)
    items = [
        {"text": "Sandık: 100 000", "px": px(cam, (-2.2, 0.1, 2.2)), "bg": "#FEF3C7", "fg": "#78350F", "border": "#9C6644", "kind": "pill"},
        {"text": "Çuval: 10 000", "px": px(cam, (-0.35, 0.1, 2.02)), "bg": "#FEFCE8", "fg": "#713F12", "border": "#CA8A04", "kind": "pill"},
        {"text": "Zarf: 100", "px": px(cam, (1.25, 0.05, 1.38)), "bg": "#FFEDD5", "fg": "#7C2D12", "border": "#EA580C", "kind": "pill"},
        {"text": "Tek tohum: 1", "px": px(cam, (2.6, 0.0, 1.48)), "bg": "#DCFCE7", "fg": "#14532D", "border": "#16A34A", "kind": "pill"},
    ]
    studio_lights((0.2, 0, 1.0), 1.1)
    save_render("g5_q07", {"note": "Her türden yalnızca bir örnek gösterilmiştir.", "items": items})


def scene_g5_q08():
    # Bal dolum hattı (bant kadraj dışına uzanır, kapalı koliler — sayılabilir DEĞİL)
    clear_scene()
    setup_render((0.95, 0.97, 0.99), strength=0.95)
    m_floor = mat("Floor", "#E2E8F0", 0.5)
    m_metal = mat("Metal", "#64748B", 0.25, metal=0.8)
    m_belt = mat("Belt", "#1E293B", 0.72)
    m_honey = mat("Honey", "#F59E0B", 0.15)
    m_lid = mat("Lid", "#FDE047", 0.35, metal=0.2)
    m_card = mat("Card", "#D4A373", 0.78)

    box("Floor", (0, 0, -0.05), (20, 16, 0.1), m_floor)
    # Uzun konveyör bant (kadraj dışına çıkar)
    box("Belt", (0, 0, 0.78), (15.0, 1.1, 0.12), m_belt)
    box("Rail1", (0, -0.58, 0.85), (15.0, 0.08, 0.22), m_metal)
    box("Rail2", (0, 0.58, 0.85), (15.0, 0.08, 0.22), m_metal)
    for x in [-4.5, -1.5, 1.5, 4.5]:
        box(f"Leg{x}", (x, 0, 0.36), (0.18, 0.95, 0.72), m_metal)
    # Bal kavanozları (temsili, bant boyunca)
    for i in range(-6, 4):
        jx = i * 0.92
        cyl(f"Jar{i}", (jx, 0.0, 1.16), 0.26, 0.62, m_honey)
        cyl(f"Lid{i}", (jx, 0.0, 1.50), 0.23, 0.10, m_lid)
    # Kapalı karton koliler (arka tarafta)
    for i in range(4):
        box(f"Box{i}", (1.8 + i * 1.15, 2.0, 0.45), (0.95, 0.95, 0.9), m_card, bevel=0.02)
    box("BoxTop", (2.35, 2.0, 1.35), (0.95, 0.95, 0.9), m_card, bevel=0.02)
    # Paslanmaz çelik dolum başlığı (solda)
    box("Filler", (-2.6, 1.2, 1.85), (1.3, 1.0, 2.2), m_metal, bevel=0.04)

    studio_lights((0, 0, 1.2), 1.3)
    add_cam((-1.0, -6.2, 2.75), (0.6, 0.3, 1.1), lens=38)
    save_render("g5_q08", {"note": "Görsel temsilidir.", "items": []})


def scene_g5_q09():
    # Açık hava buz pisti (alçak çapraz perspektif, ölçeksiz, bariyer parçası yok)
    clear_scene()
    setup_render((0.80, 0.88, 0.98), strength=0.9)
    m_snow = mat("Snow", "#F1F5F9", 0.78)
    m_ice = mat("Ice", "#BAE6FD", 0.10, metal=0.1)
    m_white = mat("BarW", "#FFFFFF", 0.4)
    m_red = mat("BarR", "#DC2626", 0.45)
    m_pine = mat("Pine", "#166534", 0.75)
    m_trunk = mat("Trunk", "#78350F", 0.8)
    m_lamp = mat("Lamp", "#FDE68A", 0.2, emission=3.5)

    box("Snow", (0, 0, -0.05), (22, 22, 0.1), m_snow)
    # Dikdörtgen buz pisti
    W, D = 6.2, 3.8
    box("Ice", (0, 0, 0.03), (W, D, 0.06), m_ice)
    # Kesintisiz bariyerler
    for name, c, sz in [
        ("B1", (0, -D/2, 0.32), (W+0.16, 0.16, 0.56)),
        ("B2", (0, D/2, 0.32), (W+0.16, 0.16, 0.56)),
        ("B3", (-W/2, 0, 0.32), (0.16, D+0.16, 0.56)),
        ("B4", (W/2, 0, 0.32), (0.16, D+0.16, 0.56)),
    ]:
        box(name, c, sz, m_white)
    # Üst kırmızı şerit
    for name, c, sz in [
        ("R1", (0, -D/2, 0.60), (W+0.18, 0.18, 0.10)),
        ("R2", (0, D/2, 0.60), (W+0.18, 0.18, 0.10)),
        ("R3", (-W/2, 0, 0.60), (0.18, D+0.18, 0.10)),
        ("R4", (W/2, 0, 0.60), (0.18, D+0.18, 0.10)),
    ]:
        box(name, c, sz, m_red)
    # Köşe lambaları
    for sx in [-W/2 - 0.35, W/2 + 0.35]:
        for sy in [-D/2 - 0.35, D/2 + 0.35]:
            cyl("Pole", (sx, sy, 1.3), 0.06, 2.6, mat("P", "#334155", 0.4, metal=0.6))
            sph("Glow", (sx, sy, 2.68), 0.19, m_lamp)
    # Çam ağaçları
    for tx, ty, sc in [(-4.8, 2.8, 1.0), (-2.2, 3.6, 1.25), (1.8, 3.4, 1.1), (4.6, 2.7, 0.95)]:
        cyl("Tr", (tx, ty, 0.45*sc), 0.14*sc, 0.9*sc, m_trunk)
        bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=0.85*sc, depth=1.9*sc, location=(tx, ty, 1.65*sc))
        bpy.context.active_object.data.materials.append(m_pine)

    studio_lights((0, 0, 0.5), 1.4)
    add_cam((7.8, -9.2, 4.0), (0, 0, 0.7), lens=35)
    save_render("g5_q09", {"note": "Görsel ölçekli değildir.", "items": []})


# ─────────────────────── 6. SINIF (5 SAHNE) ───────────────────────
def scene_g6_q01():
    # Seramik atölyesi: dağınık krem/turkuaz fincan kümesi + istiflenmiş boş tahtalar
    clear_scene()
    setup_render((0.97, 0.95, 0.92), strength=0.9)
    m_table = mat("Table", "#B08968", 0.62)
    m_cream = mat("Cream", "#FEF3C7", 0.22)
    m_teal = mat("Teal", "#0D9488", 0.22)
    m_wall = mat("Wall", "#E2D9CE", 0.85)
    m_plank = mat("Plank", "#DDB892", 0.68)

    box("Table", (0, 0, 0.0), (9.0, 5.2, 0.24), m_table)
    box("Wall", (0, 2.6, 2.0), (12.0, 0.2, 4.2), m_wall)
    # Arkada istiflenmiş kurulmamış raf tahtaları
    for i in range(4):
        box(f"Plank{i}", (0.3, 1.95, 0.2 + i * 0.14), (4.6, 0.72, 0.11), m_plank, rot=(0, 0, math.radians((i % 2) * 3 - 1.5)))
    # Dağınık fincan kümesi (kısmen kadraj kenarına yaklaşır, satır-sütun değil)
    positions = [
        (-2.6, -0.5), (-1.9, 0.2), (-1.3, -0.9), (-0.7, 0.4), (-0.2, -0.3), (0.5, 0.5), (1.1, -0.7), (1.7, 0.1), (2.4, -0.4),
        (-2.1, -1.2), (-0.9, -1.3), (0.2, -1.2), (1.4, -1.4), (-1.5, 0.9), (-0.1, 1.0), (1.0, 0.9), (2.2, 0.7),
    ]
    for i, (fx, fy) in enumerate(positions):
        m = m_teal if i % 2 else m_cream
        cyl(f"Cup{i}", (fx, fy, 0.34), 0.23, 0.44, m, verts=22)

    cam = add_cam((0.4, -5.8, 3.8), (0, 0.1, 0.45), lens=38)
    studio_lights((0, 0, 0.8), 1.1)
    save_render("g6_q01", {"note": "Görsel temsilidir (toplam 48 fincan).", "items": [{"text": "48 fincan", "px": px(cam, (-0.1, 1.8, 1.25)), "bg": "#FFFFFF", "fg": "#0F766E", "border": "#0D9488", "kind": "pill"}]})


def scene_g6_q04():
    # Ahşap çark: 6 eş bölme (turuncu, mor, yeşil x2), ibre TURUNCU dilimin ortasında!
    clear_scene()
    setup_render((0.97, 0.95, 0.90), strength=0.95)
    m_table = mat("Table", "#E5D5C0", 0.65)
    m_wood = mat("Wood", "#B45309", 0.55)
    m_metal = mat("Metal", "#CBD5E1", 0.25, metal=0.8)
    m_brass = mat("Brass", "#EAB308", 0.25, metal=0.85)
    colors = ["#F97316", "#7C3AED", "#16A34A", "#F97316", "#7C3AED", "#16A34A"]
    mats_s = [mat(f"S{i}", c, 0.38) for i, c in enumerate(colors)]

    box("Table", (0, 0, -0.1), (14, 14, 0.2), m_table)
    # Meşe ayak
    box("Base", (0, 0.15, 0.12), (2.2, 1.2, 0.24), m_wood, bevel=0.04)
    cyl("Stand", (0, 0.32, 1.35), 0.12, 2.4, m_wood)

    # 6 eş dilim (üçgen fan dilimleri -> önde dik duruyor, Y = 0 düzlemi)
    r = 1.45
    cz = 2.05
    n_sub = 12
    # Dilim 0 (turuncu) tam üstte ortalı olsun: 60°..120°
    start0 = math.radians(60)
    for s in range(6):
        a0 = start0 + s * math.radians(60)
        verts = [(0.0, 0.0, cz)]
        for k in range(n_sub + 1):
            a = a0 + (k / n_sub) * math.radians(60)
            verts.append((math.cos(a) * r, 0.0, cz + math.sin(a) * r))
        faces = [(0, k + 1, k + 2) for k in range(n_sub)]
        mesh = bpy.data.meshes.new(f"Sec{s}")
        mesh.from_pydata(verts, [], faces)
        obj = bpy.data.objects.new(f"Sec{s}", mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mats_s[s])
        # Kalınlık ver
        sol = obj.modifiers.new("Solid", "SOLIDIFY")
        sol.thickness = 0.16
        sol.offset = 0.0

    # Orta mil + sabit üst pirinç ibre (tam 90° -> turuncu dilimin ORTASI)
    cyl("Hub", (0, -0.12, cz), 0.18, 0.16, m_metal, rot=(math.pi / 2, 0, 0))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.22, depth=0.58, location=(0, -0.18, cz + r + 0.12), rotation=(math.pi, 0, 0))
    ptr = bpy.context.active_object
    ptr.scale = (0.75, 0.35, 1.0)
    ptr.data.materials.append(m_brass)
    # Kapalı not defteri ve kalem (sağ önde)
    box("Notebook", (2.1, -0.8, 0.08), (1.1, 1.4, 0.16), mat("NB", "#1E3A8A", 0.55), rot=(0, 0, math.radians(-18)))
    cyl("Pencil", (1.85, -1.65, 0.05), 0.04, 1.1, mat("Pen", "#FACC15", 0.4), rot=(0, math.pi / 2, math.radians(15)))

    studio_lights((0, 0, 1.7), 1.15)
    add_cam((0.5, -8.8, 2.75), (0.35, 0.0, 2.05), lens=38)
    save_render("g6_q04", {"note": "", "items": []})


def scene_g6_q05():
    # Laboratuvar terazisi: solda mineral, sağda TEK KAT ve ARALIKLI 3 altın + 6 gümüş + 8 bakır ağırlık!
    clear_scene()
    setup_render((0.96, 0.98, 1.0), strength=1.0)
    m_table = mat("Table", "#F1F5F9", 0.55)
    m_brass = mat("Brass", "#CA8A04", 0.25, metal=0.88)
    m_pan = mat("Pan", "#E2E8F0", 0.2, metal=0.9)
    m_min = mat("Mineral", "#475569", 0.72)
    m_gold = mat("GoldW", "#FACC15", 0.22, metal=0.92)
    m_silv = mat("SilvW", "#94A3B8", 0.2, metal=0.92)
    m_copp = mat("CoppW", "#B45309", 0.28, metal=0.88)

    box("Table", (0, 0, -0.05), (16, 16, 0.1), m_table)
    # Terazi gövde + kol + 2 geniş kefe
    box("Base", (0, 0, 0.12), (1.8, 1.1, 0.24), m_brass, bevel=0.04)
    cyl("Pillar", (0, 0, 1.2), 0.11, 2.1, m_brass)
    box("Beam", (0, 0, 2.18), (4.6, 0.12, 0.12), m_brass)
    # Sol ve sağ kefeler (sağ kefe geniş, 17 ağırlık tek kat aralıklı!)
    cyl("PanL", (-2.15, 0, 0.72), 1.05, 0.08, m_pan, verts=40)
    cyl("PanR", (2.15, 0, 0.72), 1.38, 0.08, m_pan, verts=40)
    for sx in [-2.15, 2.15]:
        for a in [0, 120, 240]:
            ar = math.radians(a)
            p1 = Vector((sx, 0, 2.18))
            p2 = Vector((sx + math.cos(ar) * (0.95 if sx < 0 else 1.25), math.sin(ar) * (0.95 if sx < 0 else 1.25), 0.76))
            d = p2 - p1
            rod = cyl("Chain", (p1 + p2) / 2, 0.02, d.length, m_brass, verts=8)
            rod.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    # Sol kefede mineral
    sph("Mineral", (-2.15, 0, 1.18), 0.48, m_min).scale = (1.15, 0.9, 0.85)
    # Sağ kefede TEK KAT ARALIKLI:
    # 3 altın (arka sıra)
    for i in range(3):
        cyl(f"G{i}", (2.15 + (i - 1) * 0.56, 0.56, 0.99), 0.20, 0.44, m_gold)
    # 6 gümüş (orta sıra)
    for i in range(6):
        cyl(f"S{i}", (2.15 + (i - 2.5) * 0.36, 0.0, 0.91), 0.125, 0.28, m_silv)
    # 8 bakır (ön sıra)
    for i in range(8):
        cyl(f"C{i}", (2.15 + (i - 3.5) * 0.24, -0.54, 0.86), 0.078, 0.18, m_copp)

    studio_lights((0.4, 0, 1.1), 1.2)
    add_cam((0.6, -8.8, 4.9), (0.2, 0.0, 1.05), lens=38)
    save_render("g6_q05", {"note": "", "items": []})


def scene_g6_q06():
    # Koyu yeşil kesim matı üzerinde 11 özdeş kesilmemiş ahşap çubuk + 4 boş tepsi
    clear_scene()
    setup_render((0.96, 0.97, 0.99), strength=0.95)
    m_mat = mat("Mat", "#14532D", 0.78)
    m_wood = mat("Rod", "#E9C46A", 0.55)
    m_saw = mat("Saw", "#64748B", 0.3, metal=0.8)
    tray_cols = ["#DC2626", "#2563EB", "#EAB308", "#F8FAFC"]

    box("CutMat", (0, 0, -0.05), (9.0, 5.8, 0.1), m_mat)
    # 11 özdeş çubuk (tek tek aralıklı, kesim izi YOK)
    for i in range(11):
        rx = -3.0 + i * 0.6
        cyl(f"Rod{i}", (rx, -0.95, 0.11), 0.10, 2.2, m_wood, rot=(math.pi / 2, 0, 0))
    # Arkada 4 boş tepsi
    for i, c in enumerate(tray_cols):
        tx = -2.7 + i * 1.8
        m_t = mat(f"Tray{i}", c, 0.35)
        box(f"TrayB{i}", (tx, 1.55, 0.05), (1.35, 1.05, 0.08), m_t)
        box(f"TrayL{i}", (tx - 0.64, 1.55, 0.16), (0.07, 1.05, 0.18), m_t)
        box(f"TrayR{i}", (tx + 0.64, 1.55, 0.16), (0.07, 1.05, 0.18), m_t)
        box(f"TrayF{i}", (tx, 1.06, 0.16), (1.35, 0.07, 0.18), m_t)
        box(f"TrayK{i}", (tx, 2.04, 0.16), (1.35, 0.07, 0.18), m_t)
    # Sağ kenarda kapalı katlanır testere sapı
    box("SawHandle", (3.85, -0.8, 0.12), (0.28, 1.25, 0.16), m_saw, rot=(0, 0, math.radians(8)))

    studio_lights((0, 0, 0.5), 1.3)
    add_cam((0.0, -7.8, 6.4), (0.0, 0.15, 0.1), lens=36)
    save_render("g6_q06", {"note": "11 özdeş çubuk ve 4 boş tepsi", "items": []})


def scene_g6_q09():
    # Model tren yolu: kırmızı 1,2 m (2.4u), mavi 85 cm (1.7u), sarı 450 mm (0.9u) + tamamlanmamış toprak yatak
    clear_scene()
    setup_render((0.92, 0.96, 1.0), strength=0.95)
    m_grass = mat("Grass", "#84CC16", 0.85)
    m_dirt = mat("Dirt", "#A16207", 0.9)
    m_rail = mat("Rail", "#94A3B8", 0.25, metal=0.9)
    m_loco = mat("Loco", "#1E293B", 0.35, metal=0.4)
    m_red = mat("R", "#DC2626", 0.45)
    m_blue = mat("B", "#2563EB", 0.45)
    m_yel = mat("Y", "#EAB308", 0.45)

    box("Grass", (0, 0, -0.05), (22, 14, 0.1), m_grass)
    # Toprak yol yatağı (sağda kadraj dışına devam eder)
    box("Bed", (2.5, 0, 0.04), (16.0, 1.15, 0.08), m_dirt)
    # 3 ray parçası (120 : 85 : 45 => 2.40 : 1.70 : 0.90)
    segs = [(-3.0, 2.40, m_red, "1,2 m"), (-3.0 + 1.20 + 0.85, 1.70, m_blue, "85 cm"), (-3.0 + 1.20 + 1.70 + 0.45, 0.90, m_yel, "450 mm")]
    cam = add_cam((-1.4, -8.2, 4.0), (-1.1, 0.0, 0.35), lens=35)
    items = []
    cur = -3.8
    for length, m_col, label in [(2.40, m_red, "1,2 m"), (1.70, m_blue, "85 cm"), (0.90, m_yel, "450 mm")]:
        mid = cur + length / 2
        n_ties = max(4, int(length * 4))
        for k in range(n_ties):
            tx = cur + (k + 0.5) * (length / n_ties)
            box(f"Tie_{label}_{k}", (tx, 0, 0.11), (0.12, 0.92, 0.06), m_col)
        box(f"Rail1_{label}", (mid, -0.32, 0.16), (length, 0.06, 0.06), m_rail)
        box(f"Rail2_{label}", (mid, 0.32, 0.16), (length, 0.06, 0.06), m_rail)
        items.append({"text": label, "px": px(cam, (mid, -0.62, 0.72)), "bg": "#FFFFFF", "fg": "#0F172A", "border": "#334155", "kind": "pill"})
        cur += length
    # Küçük lokomotif (sol uçta)
    box("LocoBody", (-4.35, 0, 0.55), (1.05, 0.72, 0.68), m_loco, bevel=0.05)
    cyl("LocoStack", (-4.1, 0, 1.02), 0.10, 0.34, m_red)
    # Minyatür ağaçlar
    for tx, ty in [(-3.0, 2.2), (0.5, 2.4), (3.2, 2.0)]:
        cyl("Tr", (tx, ty, 0.35), 0.09, 0.7, mat("T", "#78350F", 0.8))
        sph("Leaf", (tx, ty, 1.05), 0.55, mat("L", "#15803D", 0.75))

    studio_lights((0, 0, 0.6), 1.3)
    save_render("g6_q09", {"note": "", "items": items})


# ─────────────────────── 7. SINIF (5 SAHNE) ───────────────────────
def scene_g7_q01():
    # Obruk dikey kesit (önden ortografik): dron +14, yer 0, tırmanışçı -23, su -38
    clear_scene()
    setup_render((0.88, 0.94, 1.0), strength=0.95)
    # Ölçek: 1 m = 0.09 Blender birimi
    def z(m): return m * 0.09
    m_rock = mat("Rock", "#A87C5B", 0.85)
    m_rock2 = mat("Rock2", "#7C5A41", 0.85)
    m_grass = mat("Grass", "#16A34A", 0.75)
    m_water = mat("Water", "#06B6D4", 0.15)
    m_drone = mat("Drone", "#F97316", 0.3)
    m_helmet = mat("Helm", "#DC2626", 0.35)
    m_rope = mat("Rope", "#FACC15", 0.6)
    m_zero = mat("Zero", "#FFFFFF", 0.3, emission=2.0)

    # Sağ ve sol kaya duvarları (kesit)
    box("WallL", (-2.9, 0.3, z(-21)), (2.6, 1.6, 4.2), m_rock)
    box("WallR", (2.9, 0.3, z(-21)), (2.6, 1.6, 4.2), m_rock)
    box("Back", (0, 1.1, z(-21)), (3.4, 0.4, 4.2), m_rock2)
    # Yer seviyesi çimen
    box("GrassL", (-2.9, 0.3, z(0) + 0.08), (2.7, 1.7, 0.16), m_grass)
    box("GrassR", (2.9, 0.3, z(0) + 0.08), (2.7, 1.7, 0.16), m_grass)
    box("ZeroLine", (0, -0.45, z(0)), (3.3, 0.06, 0.05), m_zero)
    # Su yüzeyi (-38 m)
    box("Water", (0, 0.3, z(-38) - 0.35), (3.4, 1.5, 0.7), m_water)
    # Dron (+14 m)
    box("DroneBody", (0.0, 0.0, z(14)), (0.85, 0.35, 0.22), m_drone, bevel=0.04)
    for rx in [-0.62, 0.62]:
        cyl(f"Rot{rx}", (rx, 0.0, z(14) + 0.16), 0.32, 0.04, mat("R", "#1E293B", 0.4))
    # Halat ve tırmanışçı (-23 m)
    rope_len = z(0) - z(-23)
    cyl("Rope", (-1.15, -0.1, (z(0) + z(-23)) / 2), 0.045, rope_len, m_rope)
    sph("Helm", (-1.15, -0.1, z(-23) + 0.15), 0.20, m_helmet)
    box("Body", (-1.15, -0.1, z(-23) - 0.20), (0.34, 0.22, 0.42), mat("Suit", "#1D4ED8", 0.5))

    cam = add_cam((0.3, -9.0, z(-12)), (0.3, 0.0, z(-12)), ortho_scale=9.8)
    studio_lights((0, 0, -1), 1.4)
    items = [
        {"text": "Dron: +14 m", "px": px(cam, (2.2, -0.4, z(14))), "bg": "#FFEDD5", "fg": "#9A3412", "border": "#F97316", "kind": "pill"},
        {"text": "Yer seviyesi: 0 m", "px": px(cam, (2.2, -0.4, z(0))), "bg": "#DCFCE7", "fg": "#14532D", "border": "#16A34A", "kind": "pill"},
        {"text": "Tırmanışçı: −23 m", "px": px(cam, (2.2, -0.4, z(-23))), "bg": "#FEE2E2", "fg": "#991B1B", "border": "#DC2626", "kind": "pill"},
        {"text": "Su yüzeyi: −38 m", "px": px(cam, (2.2, -0.4, z(-38))), "bg": "#CFFAFE", "fg": "#155E75", "border": "#06B6D4", "kind": "pill"},
    ]
    save_render("g7_q01", {"note": "", "items": items})


def scene_g7_q04():
    # İki özdeş 2 L cam dereceli silindir (önden ortografik): K=1 3/4 L, L=7/8 L
    clear_scene()
    setup_render((0.96, 0.98, 1.0), strength=0.95)
    m_table = mat("Table", "#CBD5E1", 0.55)
    m_glass = mat("Glass", "#E0F2FE", 0.08, alpha=0.28)
    m_liq = mat("Liquid", "#3B82F6", 0.14)
    m_tick = mat("Tick", "#0F172A", 0.4)

    box("Table", (0, 0, -0.1), (12, 8, 0.2), m_table)
    H = 3.2  # 2 L yüksekliği
    cam = add_cam((0, -7.8, 1.75), (0, 0, 1.75), ortho_scale=6.4)
    items = []
    for name, sx, level_l, lbl in [("K", -1.55, 1.75, "K: 1 ¾ L"), ("L", 1.55, 0.875, "L: ⅞ L")]:
        cyl(f"Glass_{name}", (sx, 0, H / 2), 0.72, H, m_glass)
        lh = (level_l / 2.0) * H
        cyl(f"Liq_{name}", (sx, 0, lh / 2 + 0.02), 0.66, lh, m_liq)
        cyl(f"Base_{name}", (sx, 0, 0.04), 0.86, 0.08, mat("B", "#94A3B8", 0.3))
        # 16 eş çizgi (1/8 L aralıklı)
        for t in range(1, 17):
            tz = (t / 16.0) * H
            tw = 0.55 if (t % 8 == 0) else 0.28
            box(f"Tick_{name}_{t}", (sx, -0.73, tz), (tw, 0.02, 0.025 if t % 8 else 0.045), m_tick)
        items.append({"text": lbl, "px": px(cam, (sx, 0, H + 0.38)), "bg": "#DBEAFE", "fg": "#1E3A8A", "border": "#2563EB", "kind": "pill"})
        items.append({"text": "1 L", "px": px(cam, (sx + 1.05, 0, H * 0.5)), "bg": "#FFFFFF", "fg": "#0F172A", "border": "#94A3B8", "kind": "mini"})
        items.append({"text": "2 L", "px": px(cam, (sx + 1.05, 0, H)), "bg": "#FFFFFF", "fg": "#0F172A", "border": "#94A3B8", "kind": "mini"})

    studio_lights((0, 0, 1.8), 1.2)
    save_render("g7_q04", {"note": "", "items": items})


def scene_g7_q06():
    # Müze sergi kaidesi: 60x50x90 cm (bordo kadife), ön yüzde 30x30 cm ekran
    clear_scene()
    setup_render((0.96, 0.96, 0.98), strength=0.95)
    m_floor = mat("Floor", "#E5E7EB", 0.65)
    m_velvet = mat("Velvet", "#881337", 0.72)
    m_screen = mat("Screen", "#1E293B", 0.18, metal=0.2)
    m_frame = mat("Frame", "#CBD5E1", 0.3, metal=0.7)

    # Ölçek: 1 cm = 0.035
    W, D, H = 60 * 0.035, 50 * 0.035, 90 * 0.035
    box("Floor", (0, 0, -0.05), (16, 16, 0.1), m_floor)
    box("Plinth", (0, 0, H / 2), (W, D, H), m_velvet, bevel=0.02)
    # Ön yüzde 30x30 cm bilgi ekranı
    S = 30 * 0.035
    box("ScreenFrame", (0, -D / 2 - 0.02, H / 2), (S + 0.08, 0.04, S + 0.08), m_frame)
    box("Screen", (0, -D / 2 - 0.045, H / 2), (S, 0.02, S), m_screen)

    cam = add_cam((5.6, -7.2, 4.1), (0.0, 0.0, H * 0.45), lens=40)
    studio_lights((0, 0, H * 0.5), 1.2)
    items = [
        {"text": "60 cm", "px": px(cam, (0, -D / 2 - 0.35, -0.05)), "bg": "#FFFFFF", "fg": "#881337", "border": "#881337", "kind": "pill"},
        {"text": "50 cm", "px": px(cam, (W / 2 + 0.45, 0, -0.05)), "bg": "#FFFFFF", "fg": "#881337", "border": "#881337", "kind": "pill"},
        {"text": "90 cm", "px": px(cam, (W / 2 + 0.45, D / 2, H / 2)), "bg": "#FFFFFF", "fg": "#881337", "border": "#881337", "kind": "pill"},
        {"text": "Ekran: 30 cm × 30 cm", "px": px(cam, (-0.15, -D / 2 - 0.2, H / 2 + S / 2 + 0.32)), "bg": "#1E293B", "fg": "#FFFFFF", "border": "#94A3B8", "kind": "pill"},
    ]
    save_render("g7_q06", {"note": "", "items": items})


def scene_g7_q07():
    # Saydam sandık (6 x 4 x 5) + ÖN-SOL-ALT ortak SARI küp -> 13 küpün TAMAMI sıfır oklüzyonla görünür!
    clear_scene()
    setup_render((0.97, 0.98, 1.0), strength=0.95)
    m_floor = mat("Floor", "#F1F5F9", 0.7)
    m_yellow = mat("Yellow", "#FACC15", 0.32)
    m_blue = mat("Blue", "#2563EB", 0.32)

    L, W, H = 6, 4, 5
    box("Floor", (L / 2, W / 2, -0.05), (20, 20, 0.1), m_floor)
    # Saydam sandık sadece ince koyu kenar çerçevesi (cam gölge/kırılma küpleri kapatmasın!)
    add_edge_wire((L / 2, W / 2, H / 2), (L + 0.04, W + 0.04, H + 0.04), "#334155", radius=0.045)

    # Ortak köşe küpü (0, 0, 0) -> SARI (ön-sol-alt köşe!)
    coords = {(0, 0, 0)}
    for x in range(1, L): coords.add((x, 0, 0))
    for y in range(1, W): coords.add((0, y, 0))
    for z in range(1, H): coords.add((0, 0, z))
    for (cx, cy, cz) in coords:
        m = m_yellow if (cx, cy, cz) == (0, 0, 0) else m_blue
        box(f"C_{cx}_{cy}_{cz}", (cx + 0.5, cy + 0.5, cz + 0.5), (0.94, 0.94, 0.94), m, bevel=0.04)

    # Kamera: ön-sağ-üst çapraz -> (0,0,0) en önde, 3 sıranın 13 küpünün TAMAMI görünür!
    cam = add_cam((11.5, -10.5, 9.2), (2.7, 1.8, 2.0), lens=44)
    studio_lights((3, 2, 2.5), 1.6)
    items = [
        {"text": "6 küp", "px": px(cam, (3.2, -0.85, -0.05)), "bg": "#DBEAFE", "fg": "#1E3A8A", "border": "#2563EB", "kind": "pill"},
        {"text": "4 küp", "px": px(cam, (0.5, 3.1, 1.3)), "bg": "#DBEAFE", "fg": "#1E3A8A", "border": "#2563EB", "kind": "pill"},
        {"text": "5 küp", "px": px(cam, (-0.85, 0.2, 3.0)), "bg": "#DBEAFE", "fg": "#1E3A8A", "border": "#2563EB", "kind": "pill"},
    ]
    save_render("g7_q07", {"note": "Sarı küp üç sıranın ortak köşe küpüdür.", "items": items})


def scene_g7_q08():
    # L biçimli birleşik prizma: alt (8x4x3 dm), üst (3x4x5 dm) — ön/arka/sol yüzler kendi düzleminde hizalı!
    clear_scene()
    setup_render((0.97, 0.98, 1.0), strength=0.95)
    m_floor = mat("Floor", "#F1F5F9", 0.7)
    m_low = mat("StoneL", "#94A3B8", 0.65)
    m_up = mat("StoneU", "#475569", 0.62)

    s = 0.55
    box("Floor", (4 * s, 2 * s, -0.05), (20, 20, 0.1), m_floor)
    # Alt: x in [0,8], y in [0,4], z in [0,3]
    box("Lower", (4 * s, 2 * s, 1.5 * s), (8 * s, 4 * s, 3 * s), m_low, bevel=0.02)
    # Üst: x in [0,3], y in [0,4], z in [3,8]
    box("Upper", (1.5 * s, 2 * s, 5.5 * s), (3 * s, 4 * s, 5 * s), m_up, bevel=0.02)

    cam = add_cam((13.5 * s, -14.2 * s, 11.2 * s), (3.8 * s, 2 * s, 3.5 * s), lens=38)
    studio_lights((4 * s, 2 * s, 3 * s), 1.4)
    items = [
        {"text": "8 dm", "px": px(cam, (3.2 * s, -0.9 * s, 0.05 * s)), "bg": "#FFFFFF", "fg": "#0F172A", "border": "#475569", "kind": "pill"},
        {"text": "4 dm", "px": px(cam, (9.4 * s, 2.6 * s, 0.4 * s)), "bg": "#FFFFFF", "fg": "#0F172A", "border": "#475569", "kind": "pill"},
        {"text": "3 dm (alt)", "px": px(cam, (9.3 * s, -0.4 * s, 2.3 * s)), "bg": "#E2E8F0", "fg": "#1E293B", "border": "#475569", "kind": "pill"},
        {"text": "3 dm (üst)", "px": px(cam, (1.5 * s, 1.5 * s, 8.7 * s)), "bg": "#CBD5E1", "fg": "#0F172A", "border": "#334155", "kind": "pill"},
        {"text": "5 dm (üst)", "px": px(cam, (4.3 * s, -0.2 * s, 5.7 * s)), "bg": "#CBD5E1", "fg": "#0F172A", "border": "#334155", "kind": "pill"},
    ]
    save_render("g7_q08", {"note": "", "items": items})


# ─────────────────────── 8. SINIF (4 SAHNE) ───────────────────────
def scene_g8_q02():
    # Depo zemini: 1 mavi bantlı koli (24 cm), 1 turuncu bantlı koli (36 cm)
    clear_scene()
    setup_render((0.96, 0.97, 0.99), strength=0.95)
    m_floor = mat("Floor", "#E5E7EB", 0.68)
    m_card = mat("Card", "#D4A373", 0.72)
    m_blue = mat("TapeB", "#2563EB", 0.42)
    m_org = mat("TapeO", "#F97316", 0.42)

    box("Floor", (0, 0, -0.05), (16, 16, 0.1), m_floor)
    # 1 cm = 0.055
    s = 0.055
    h1, h2 = 24 * s, 36 * s
    bw = 40 * s
    box("BoxB", (-1.55, 0, h1 / 2), (bw, bw, h1), m_card, bevel=0.03)
    box("BandB", (-1.55, 0, h1 * 0.5), (bw + 0.04, bw + 0.04, 0.22), m_blue)
    box("BoxO", (1.55, 0, h2 / 2), (bw, bw, h2), m_card, bevel=0.03)
    box("BandO", (1.55, 0, h2 * 0.5), (bw + 0.04, bw + 0.04, 0.22), m_org)

    cam = add_cam((0.3, -9.8, 3.3), (0, 0, 1.05), lens=40)
    studio_lights((0, 0, 1.2), 1.25)
    items = [
        {"text": "24 cm", "px": px(cam, (-1.55, 0, h1 + 0.42)), "bg": "#DBEAFE", "fg": "#1E3A8A", "border": "#2563EB", "kind": "pill"},
        {"text": "36 cm", "px": px(cam, (1.55, 0, h2 + 0.42)), "bg": "#FFEDD5", "fg": "#9A3412", "border": "#F97316", "kind": "pill"},
    ]
    save_render("g8_q02", {"note": "Her renkten yalnızca bir örnek koli gösterilmiştir.", "items": items})


def scene_g8_q05():
    # Ahşap masada koyu gri stand + yuvaya henüz girmemiş mavi kare metal levha (180 cm²)
    clear_scene()
    setup_render((0.97, 0.97, 0.99), strength=0.95)
    m_table = mat("Table", "#D4A373", 0.58)
    m_stand = mat("Stand", "#334155", 0.45, metal=0.4)
    m_slot = mat("Slot", "#0F172A", 0.7)
    m_plate = mat("Plate", "#2563EB", 0.24, metal=0.72)

    box("Table", (0, 0, -0.05), (16, 14, 0.1), m_table)
    # Stand (önde, yuva üstte)
    box("Stand", (0.5, -1.0, 0.28), (3.4, 0.95, 0.56), m_stand, bevel=0.04)
    box("Slot", (0.5, -1.0, 0.57), (2.5, 0.16, 0.06), m_slot)
    # Kare metal levha (arkada eğik duruyor, yuvaya henüz girmemiş!)
    box("Plate", (-0.45, 0.65, 1.38), (2.4, 0.09, 2.4), m_plate, rot=(math.radians(-6), 0, math.radians(-10)), bevel=0.02)

    cam = add_cam((2.6, -6.2, 2.65), (0.0, 0.0, 1.05), lens=42)
    studio_lights((0, 0, 1.3), 1.2)
    items = [
        {"text": "Alan = 180 cm²", "px": px(cam, (-0.45, 0.52, 1.45)), "bg": "#FFFFFF", "fg": "#1E3A8A", "border": "#1D4ED8", "kind": "pill"},
    ]
    save_render("g8_q05", {"note": "Görsel ölçekli değildir.", "items": items})


def scene_g8_q07():
    # Ahşap raf üzerinde 3 blok: sarı, mavi, sarı — KASITLI ÖLÇEKSİZ görsel oranlar!
    clear_scene()
    setup_render((0.97, 0.98, 1.0), strength=0.95)
    m_shelf = mat("Shelf", "#D4A373", 0.58)
    m_yel = mat("Yel", "#FACC15", 0.35)
    m_blue = mat("Blue", "#2563EB", 0.35)

    box("Shelf", (0, 0, 0.0), (10.5, 2.2, 0.24), m_shelf, bevel=0.03)
    # Kasıtlı yakın/ölçeksiz boyutlar (√12 ≈ 3.46, √75 ≈ 8.66 oranını saklamak için!)
    box("B1", (-2.65, 0, 0.62), (1.75, 1.1, 1.0), m_yel, bevel=0.04)
    box("B2", (0.0, 0, 0.62), (2.15, 1.1, 1.0), m_blue, bevel=0.04)
    box("B3", (2.65, 0, 0.62), (1.75, 1.1, 1.0), m_yel, bevel=0.04)

    cam = add_cam((0.2, -9.8, 2.5), (0, 0, 0.6), lens=40)
    studio_lights((0, 0, 0.9), 1.3)
    items = [
        {"text": "√12 dm", "px": px(cam, (-2.65, -0.58, 0.62)), "bg": "#FFFFFF", "fg": "#713F12", "border": "#CA8A04", "kind": "pill"},
        {"text": "√75 dm", "px": px(cam, (0.0, -0.58, 0.62)), "bg": "#FFFFFF", "fg": "#1E3A8A", "border": "#1D4ED8", "kind": "pill"},
        {"text": "√12 dm", "px": px(cam, (2.65, -0.58, 0.62)), "bg": "#FFFFFF", "fg": "#713F12", "border": "#CA8A04", "kind": "pill"},
        {"text": "√1,44 dm", "px": px(cam, (-1.42, -0.3, 1.55)), "bg": "#FEE2E2", "fg": "#991B1B", "border": "#DC2626", "kind": "mini"},
    ]
    save_render("g8_q07", {"note": "Görsel ölçekli değildir.", "items": items})


def scene_g8_q10():
    # Opak lacivert kutu (üstünde delik, içi karanlık) + sağda masada 4 eş turuncu küp!
    clear_scene()
    setup_render((0.96, 0.97, 0.99), strength=0.95)
    m_table = mat("Table", "#E5E7EB", 0.65)
    m_box = mat("Box", "#1E3A8A", 0.42)
    m_hole = mat("Hole", "#020617", 0.95)
    m_org = mat("Org", "#F97316", 0.30)

    box("Table", (0, 0, -0.05), (16, 14, 0.1), m_table)
    # Opak kutu
    box("OpaqueBox", (-1.5, 0.0, 1.05), (2.4, 2.0, 2.1), m_box, bevel=0.05)
    cyl("HoleRim", (-1.5, 0.0, 2.11), 0.56, 0.05, m_hole, verts=36)
    # Sağda masada yan yana 4 eş turuncu küp (net sayılabilir)
    for i in range(4):
        box(f"Removed_{i}", (1.15 + i * 0.78, -0.35, 0.28), (0.56, 0.56, 0.56), m_org, bevel=0.03)

    studio_lights((0, 0, 1.0), 1.2)
    add_cam((0.4, -9.2, 3.2), (0.6, 0.0, 0.8), lens=38)
    save_render("g8_q10", {"note": "Çıkarılan 4 turuncu küp", "items": []})


SCENES = {
    "g5_q02": scene_g5_q02,
    "g5_q04": scene_g5_q04,
    "g5_q07": scene_g5_q07,
    "g5_q08": scene_g5_q08,
    "g5_q09": scene_g5_q09,
    "g6_q01": scene_g6_q01,
    "g6_q04": scene_g6_q04,
    "g6_q05": scene_g6_q05,
    "g6_q06": scene_g6_q06,
    "g6_q09": scene_g6_q09,
    "g7_q01": scene_g7_q01,
    "g7_q04": scene_g7_q04,
    "g7_q06": scene_g7_q06,
    "g7_q07": scene_g7_q07,
    "g7_q08": scene_g7_q08,
    "g8_q02": scene_g8_q02,
    "g8_q05": scene_g8_q05,
    "g8_q07": scene_g8_q07,
    "g8_q10": scene_g8_q10,
}


def main() -> None:
    targets = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else list(SCENES.keys())
    for qid in targets:
        if qid not in SCENES:
            raise SystemExit(f"Bilinmeyen sahne: {qid}")
        SCENES[qid]()
    print(f"TAMAM: {len(targets)} Blender 3B sahne üretildi.")


if __name__ == "__main__":
    main()
