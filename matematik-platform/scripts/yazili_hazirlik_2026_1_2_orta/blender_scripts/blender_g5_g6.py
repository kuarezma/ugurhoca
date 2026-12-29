#!/usr/bin/env python3
"""5. ve 6. Sınıf 1. Dönem 2. Yazılı (Orta Düzey) — 8 adet Blender 5.3 3B sahnesi."""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import bpy
from mathutils import Vector

from blender_ortak import (
    ASSETS_DIR,
    add_box,
    add_camera,
    add_cylinder_between,
    add_disc,
    add_ground_plate,
    add_ring,
    add_sphere,
    clear_scene,
    hex_rgba,
    make_material,
    project_px,
    render_to,
    set_render_engine,
    setup_studio_lights,
)


def build_g5_s1_cokgenler() -> None:
    """5. Sınıf S1: Beşgen (turuncu) ve altıgen (mavi) çubuk+küre çerçeveler."""
    clear_scene()
    res_x, res_y = 1280, 720
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (11.2, 6.2), 0.22, "#F3E8D5", "#D6C1A0")

    mat_orange = make_material("StickOrange", hex_rgba("#EA580C"), roughness=0.40)
    mat_blue = make_material("StickBlue", hex_rgba("#2563EB"), roughness=0.40)
    mat_cream = make_material("BallCream", hex_rgba("#FFFBEB"), roughness=0.35, specular=0.5)

    def make_poly(cx: float, cy: float, n: int, side_len: float, stick_mat, prefix: str, rot_offset: float) -> None:
        r = side_len / (2.0 * math.sin(math.pi / n))
        pts = [
            Vector((cx + r * math.cos(rot_offset + 2 * math.pi * i / n), cy + r * math.sin(rot_offset + 2 * math.pi * i / n), 0.16))
            for i in range(n)
        ]
        for i in range(n):
            p1, p2 = pts[i], pts[(i + 1) % n]
            add_cylinder_between(p1, p2, 0.095, stick_mat, f"{prefix}_s{i}")
            add_sphere(f"{prefix}_v{i}", tuple(p1), 0.20, mat_cream)

    # Çubuk uzunlukları birebir eşit: 1.55
    make_poly(-2.55, 0.0, 5, 1.55, mat_orange, "Pent", math.pi / 2)
    make_poly(2.55, 0.0, 6, 1.55, mat_blue, "Hex", 0.0)

    setup_studio_lights((0.0, 0.0, 0.3), radius=9.0)
    add_camera((0.0, -7.2, 9.8), (0.0, 0.0, 0.15), lens=38.0)
    render_to("g5_s1_cokgenler_3d_raw.png")


def build_g5_s2_cemberler() -> None:
    """5. Sınıf S2: Kesişen iki çember ve A, B, C üçgeni — analitik C, ölçek çubuğu yok."""
    clear_scene()
    res_x, res_y = 1280, 820
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)

    r1, r2, d = 10.0, 7.0, 13.0
    xc = (d * d + r1 * r1 - r2 * r2) / (2.0 * d)  # 110/13
    yc = math.sqrt(r1 * r1 - xc * xc)            # 40*sqrt(3)/13
    ox = (max(r1, d + r2) + min(-r1, d - r2)) * 0.5
    oy = 0.0

    # Sahneyi makul bir ölçekle çiz (1 cm = 0.28 sahne birimi)
    sc = 0.28
    pA = Vector(((0.0 - ox) * sc, (0.0 - oy) * sc, 0.08))
    pB = Vector(((d - ox) * sc, (0.0 - oy) * sc, 0.08))
    pC = Vector(((xc - ox) * sc, (yc - oy) * sc, 0.08))

    add_ground_plate((0.0, 0.0, 0.0), (10.4, 7.0), 0.18, "#F8FAFC", "#CBD5E1")
    mat_blue = make_material("CircleA", hex_rgba("#2563EB"), roughness=0.35)
    mat_orange = make_material("CircleB", hex_rgba("#EA580C"), roughness=0.35)
    mat_edge = make_material("TriEdge", hex_rgba("#1E293B"), roughness=0.45)
    mat_pt = make_material("PointDot", hex_rgba("#0F172A"), roughness=0.25)

    add_ring("RingA", (pA.x, pA.y, 0.06), r1 * sc, 0.055, mat_blue)
    add_ring("RingB", (pB.x, pB.y, 0.06), r2 * sc, 0.055, mat_orange)
    add_cylinder_between(pA, pB, 0.055, mat_edge, "AB")
    add_cylinder_between(pA, pC, 0.055, mat_edge, "AC")
    add_cylinder_between(pB, pC, 0.055, mat_edge, "BC")
    for name, pt in (("A", pA), ("B", pB), ("C", pC)):
        add_sphere(f"Pt_{name}", (pt.x, pt.y, 0.11), 0.15, mat_pt)

    setup_studio_lights((0.0, 0.0, 0.5), radius=10.0)
    cam = add_camera((0.0, 0.0, 12.0), (0.0, 0.0, 0.0), ortho_scale=10.8)

    items = [
        {"text": "A", "px": project_px(cam, pA + Vector((-0.55, -0.45, 0.15)), res_x, res_y), "color": "#2563EB", "shape": "circle", "radius": 24, "font_size": 30},
        {"text": "B", "px": project_px(cam, pB + Vector((0.55, -0.45, 0.15)), res_x, res_y), "color": "#EA580C", "shape": "circle", "radius": 24, "font_size": 30},
        {"text": "C", "px": project_px(cam, pC + Vector((0.05, 0.62, 0.15)), res_x, res_y), "color": "#0F172A", "shape": "circle", "radius": 24, "font_size": 30},
    ]
    (ASSETS_DIR / "g5_s2_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g5_s2_cemberler_3d_raw.png")


def build_g5_s3_baraj() -> None:
    """5. Sınıf S3: Dekor vinyet — tepeler arasında baraj gövdesi, mavi göl ve kontrol kulübesi."""
    clear_scene()
    set_render_engine(samples=32, res_x=960, res_y=640)
    add_ground_plate((0.0, 0.0, 0.0), (7.6, 5.4), 0.22, "#DCFCE7", "#86EFAC")

    mat_hill = make_material("Hill", hex_rgba("#22C55E"), roughness=0.85)
    mat_hill2 = make_material("Hill2", hex_rgba("#16A34A"), roughness=0.88)
    mat_dam = make_material("Dam", hex_rgba("#CBD5E1"), roughness=0.65)
    mat_dam_top = make_material("DamTop", hex_rgba("#64748B"), roughness=0.70)
    mat_water = make_material("Water", hex_rgba("#0EA5E9"), roughness=0.18, specular=0.65)
    mat_hut = make_material("Hut", hex_rgba("#F8FAFC"), roughness=0.55)
    mat_roof = make_material("Roof", hex_rgba("#0F766E"), roughness=0.45)

    # Göl yüzeyi (barajın arkasında)
    add_box("Lake", (0.0, 1.35, 0.36), (4.6, 2.3, 0.68), mat_water, bevel=0.04)
    # Baraj duvarı
    add_box("DamWall", (0.0, 0.15, 0.56), (4.5, 0.55, 1.12), mat_dam, bevel=0.05)
    add_box("DamCap", (0.0, 0.15, 1.15), (4.7, 0.72, 0.10), mat_dam_top, bevel=0.02)
    # İki yandan vadi tepeleri
    add_box("LeftHill", (-2.75, 0.5, 0.78), (2.0, 3.8, 1.56), mat_hill, bevel=0.35)
    add_box("RightHill", (2.75, 0.5, 0.90), (2.0, 3.8, 1.80), mat_hill2, bevel=0.35)
    # Küçük kontrol kulübesi
    add_box("ControlHut", (2.35, -1.25, 0.38), (1.05, 0.85, 0.76), mat_hut, bevel=0.04)
    add_box("ControlRoof", (2.35, -1.25, 0.82), (1.22, 1.02, 0.16), mat_roof, bevel=0.03)
    # Akan nehir şeridi
    add_box("River", (0.0, -1.25, 0.04), (1.6, 2.3, 0.08), mat_water, bevel=0.02)

    setup_studio_lights((0.0, 0.0, 0.8), radius=8.5)
    add_camera((6.8, -8.8, 6.2), (0.0, 0.2, 0.6), lens=36.0)
    render_to("g5_s3_baraj_3d_raw.png")


def build_g5_s6_pogaca_tepsi() -> None:
    """5. Sınıf S6: Fırın tepsisinde 4×6 = 24 poğaça — yüksek açı, kenar örtmesi yok."""
    clear_scene()
    set_render_engine(samples=36, res_x=1200, res_y=760)
    add_ground_plate((0.0, 0.0, 0.0), (10.2, 6.8), 0.22, "#EAD8BE", "#C9AC82")

    mat_tray = make_material("Tray", hex_rgba("#64748B"), roughness=0.38, metallic=0.65)
    mat_tray_in = make_material("TrayIn", hex_rgba("#475569"), roughness=0.50, metallic=0.55)
    mat_bun = make_material("Bun", hex_rgba("#D97706"), roughness=0.58, specular=0.25)
    mat_sesame = make_material("Sesame", hex_rgba("#FEF3C7"), roughness=0.70)

    # Tepsi tabanı ve çok alçak kenarlar (hiçbir poğaçayı örtmez!)
    add_box("TrayFloor", (0.0, 0.0, 0.06), (7.6, 5.2, 0.10), mat_tray_in, bevel=0.02)
    add_box("TrayRimN", (0.0, 2.60, 0.14), (7.76, 0.14, 0.18), mat_tray, bevel=0.02)
    add_box("TrayRimS", (0.0, -2.60, 0.14), (7.76, 0.14, 0.18), mat_tray, bevel=0.02)
    add_box("TrayRimW", (-3.81, 0.0, 0.14), (0.14, 5.34, 0.18), mat_tray, bevel=0.02)
    add_box("TrayRimE", (3.81, 0.0, 0.14), (0.14, 5.34, 0.18), mat_tray, bevel=0.02)

    rows, cols = 4, 6
    dx, dy = 1.15, 1.12
    x0 = -((cols - 1) * dx) * 0.5
    y0 = -((rows - 1) * dy) * 0.5
    for r in range(rows):
        for c in range(cols):
            cx, cy = x0 + c * dx, y0 + r * dy
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.44, location=(cx, cy, 0.30))
            b = bpy.context.active_object
            b.name = f"Bun_{r}_{c}"
            b.scale = (1.05, 0.94, 0.56)
            bpy.ops.object.shade_smooth()
            b.data.materials.append(mat_bun)
            # Üste 3 küçük susam beneği
            for sx, sy in ((-0.12, 0.08), (0.10, -0.06), (0.02, 0.13)):
                add_sphere(f"S_{r}_{c}_{sx}", (cx + sx, cy + sy, 0.53), 0.032, mat_sesame, segments=8)

    setup_studio_lights((0.0, 0.0, 0.4), radius=9.0)
    add_camera((0.0, -5.8, 10.6), (0.0, 0.0, 0.2), lens=36.0)
    render_to("g5_s6_pogaca_tepsi_3d_raw.png")


def build_g6_s1_onluk_blok() -> None:
    """6. Sınıf S1: 2 büyük plaka (10×10), 4 çubuk (10×1), 7 birim küp = 2,47."""
    clear_scene()
    set_render_engine(samples=36, res_x=1360, res_y=760)
    add_ground_plate((0.0, 0.0, 0.0), (14.2, 6.2), 0.22, "#F4E9D8", "#D7C2A3")

    mat_plate = make_material("PlateBlue", hex_rgba("#2563EB"), roughness=0.40)
    mat_rod = make_material("RodGreen", hex_rgba("#16A34A"), roughness=0.40)
    mat_cube = make_material("CubeAmber", hex_rgba("#F59E0B"), roughness=0.38)
    mat_groove = make_material("Groove", hex_rgba("#1E293B"), roughness=0.75)

    u = 0.34
    gap = 0.03
    # 2 büyük plaka (solda, 10×10 grid çizgileri belirgin!)
    for p_idx, px in enumerate((-4.6, -0.7)):
        add_box(f"Plate_{p_idx}", (px, 0.0, u * 0.5), (10 * u, 10 * u, u), mat_plate, bevel=0.015)
        for i in range(1, 10):
            off = -5 * u + i * u
            add_box(f"PGx_{p_idx}_{i}", (px + off, 0.0, u + 0.008), (0.018, 10 * u, 0.016), mat_groove)
            add_box(f"PGy_{p_idx}_{i}", (px, off, u + 0.008), (10 * u, 0.018, 0.016), mat_groove)

    # 4 çubuk (ortada, her biri 10 birimlik çizgili)
    for r_idx in range(4):
        rx = 2.0 + r_idx * (u + 0.22)
        add_box(f"Rod_{r_idx}", (rx, 0.0, u * 0.5), (u, 10 * u, u), mat_rod, bevel=0.015)
        for i in range(1, 10):
            off = -5 * u + i * u
            add_box(f"RG_{r_idx}_{i}", (rx, off, u + 0.008), (u, 0.018, 0.016), mat_groove)

    # 7 küçük birim küp (sağda, aralıklı ve net sayılabilir: 4 + 3 dizilim)
    cube_coords = [
        (4.85, 0.90), (5.55, 0.90), (6.25, 0.90),
        (4.85, 0.0), (5.55, 0.0),
        (4.85, -0.90), (5.55, -0.90),
    ]
    for c_idx, (cx, cy) in enumerate(cube_coords):
        add_box(f"UnitCube_{c_idx}", (cx, cy, u * 0.5), (u, u, u), mat_cube, bevel=0.02)

    setup_studio_lights((0.6, 0.0, 0.5), radius=11.0)
    add_camera((0.1, -6.4, 12.2), (0.1, 0.0, 0.15), lens=34.0)
    render_to("g6_s1_onluk_blok_3d_raw.png")


def build_g6_s3_borek_tepsi() -> None:
    """6. Sınıf S3: Dekor vinyet — ahşap masada kızarmış börek tepsisi."""
    clear_scene()
    set_render_engine(samples=32, res_x=960, res_y=640)
    add_ground_plate((0.0, 0.0, 0.0), (6.8, 5.2), 0.22, "#EAD7BD", "#C8A981")

    mat_tray = make_material("TrayMetal", hex_rgba("#64748B"), roughness=0.35, metallic=0.7)
    mat_borek = make_material("Borek", hex_rgba("#D97706"), roughness=0.62)
    mat_fold = make_material("BorekFold", hex_rgba("#B45309"), roughness=0.65)
    mat_flag = make_material("Flag", hex_rgba("#EA580C"), roughness=0.50)

    add_box("TableTray", (0.0, 0.0, 0.10), (4.6, 3.2, 0.20), mat_tray, bevel=0.06)
    add_box("BorekBody", (0.0, 0.0, 0.32), (4.1, 2.7, 0.30), mat_borek, bevel=0.10)
    for y in (-0.85, -0.28, 0.28, 0.85):
        add_box(f"Swirl_{y}", (0.0, y, 0.48), (3.85, 0.16, 0.06), mat_fold, bevel=0.03)
    # Arkada minik süs flama direkleri
    add_cylinder_between((-2.7, 2.0, 0.0), (-2.7, 2.0, 2.2), 0.04, mat_tray, "PoleL")
    add_cylinder_between((2.7, 2.0, 0.0), (2.7, 2.0, 2.2), 0.04, mat_tray, "PoleR")
    add_cylinder_between((-2.7, 2.0, 2.0), (2.7, 2.0, 2.0), 0.02, mat_fold, "Rope")
    for i, fx in enumerate((-1.8, -0.9, 0.0, 0.9, 1.8)):
        col = "#EA580C" if i % 2 == 0 else "#F59E0B"
        add_box(f"Flag_{i}", (fx, 2.0, 1.82), (0.42, 0.03, 0.34), make_material(f"FM_{i}", hex_rgba(col)), rot_deg=(0, 0, 0))

    setup_studio_lights((0.0, 0.2, 0.6), radius=7.5)
    add_camera((4.4, -7.2, 5.4), (0.0, 0.35, 0.75), lens=34.0)
    render_to("g6_s3_borek_tepsi_3d_raw.png")


def build_g6_s4_kamp() -> None:
    """6. Sınıf S4: Dekor vinyet — turuncu çadır, mavi rulo uyku tulumu, sıcak kamp feneri."""
    clear_scene()
    set_render_engine(samples=32, res_x=960, res_y=640)
    add_ground_plate((0.0, 0.0, 0.0), (7.6, 5.4), 0.20, "#DCFCE7", "#86EFAC")

    mat_tent = make_material("TentOrange", hex_rgba("#EA580C"), roughness=0.55)
    mat_door = make_material("TentDoor", hex_rgba("#431407"), roughness=0.85)
    mat_bag = make_material("SleepBag", hex_rgba("#2563EB"), roughness=0.58)
    mat_strap = make_material("Strap", hex_rgba("#1E293B"), roughness=0.65)
    mat_metal = make_material("LanternMetal", hex_rgba("#334155"), roughness=0.35, metallic=0.7)
    mat_glow = make_material("Glow", hex_rgba("#FEF08A"), roughness=0.2, emission=hex_rgba("#FDE047"), emission_strength=3.2)
    mat_pine = make_material("Pine", hex_rgba("#15803D"), roughness=0.82)
    mat_trunk = make_material("Trunk", hex_rgba("#78350F"), roughness=0.88)

    # Üçgen çadır (prizma)
    verts = [
        (-2.2, -1.0, 0.0), (0.3, -1.0, 0.0), (0.3, 1.4, 0.0), (-2.2, 1.4, 0.0),
        (-0.95, -1.0, 1.85), (-0.95, 1.4, 1.85),
    ]
    faces = [(0, 1, 4), (2, 3, 5), (0, 4, 5, 3), (1, 2, 5, 4), (0, 3, 2, 1)]
    mesh = bpy.data.meshes.new("TentMesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    tent = bpy.data.objects.new("Tent", mesh)
    bpy.context.collection.objects.link(tent)
    tent.data.materials.append(mat_tent)
    # Kapı açıklığı efekti
    dverts = [(-1.35, -1.02, 0.02), (-0.55, -1.02, 0.02), (-0.95, -1.02, 1.05)]
    dmesh = bpy.data.meshes.new("DoorMesh")
    dmesh.from_pydata(dverts, [], [(0, 1, 2)])
    dmesh.update()
    door = bpy.data.objects.new("Door", dmesh)
    bpy.context.collection.objects.link(door)
    door.data.materials.append(mat_door)

    # Mavi rulo uyku tulumu
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.34, depth=1.35, location=(1.45, -0.35, 0.34), rotation=(0, math.pi / 2, 0.28))
    bag = bpy.context.active_object
    bag.data.materials.append(mat_bag)
    for ox in (-0.32, 0.32):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.355, depth=0.07, location=(1.45 + ox * math.cos(0.28), -0.35 + ox * math.sin(0.28), 0.34), rotation=(0, math.pi / 2, 0.28))
        bpy.context.active_object.data.materials.append(mat_strap)

    # Kamp feneri
    add_disc("LanternBase", (2.35, -0.85, 0.08), 0.28, 0.16, mat_metal)
    add_disc("LanternGlass", (2.35, -0.85, 0.34), 0.20, 0.42, mat_glow)
    add_disc("LanternTop", (2.35, -0.85, 0.60), 0.30, 0.10, mat_metal)

    # İki küçük çam ağacı (arka planda)
    for i, (tx, ty, h) in enumerate(((-2.6, 1.8, 1.8), (2.4, 1.7, 2.2))):
        add_disc(f"Tr_{i}", (tx, ty, 0.28), 0.14, 0.56, mat_trunk, vertices=12)
        bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.68, depth=h, location=(tx, ty, 0.55 + h * 0.5))
        bpy.context.active_object.data.materials.append(mat_pine)

    setup_studio_lights((0.0, 0.0, 0.8), radius=8.5)
    add_camera((5.2, -8.8, 5.4), (0.2, 0.2, 0.65), lens=36.0)
    render_to("g6_s4_kamp_3d_raw.png")


def build_g6_s6_tren_ray() -> None:
    """6. Sınıf S6: Kırmızı, mavi, sarı ray parçaları uç uca (bilinçli ŞEMATİK, cevabı sızdırmaz)."""
    clear_scene()
    set_render_engine(samples=36, res_x=1400, res_y=520)
    add_ground_plate((0.0, 0.0, 0.0), (13.4, 3.8), 0.18, "#F5EFE4", "#D8CCB8")

    mat_tie = make_material("Tie", hex_rgba("#92400E"), roughness=0.78)
    mat_red = make_material("RailRed", hex_rgba("#DC2626"), roughness=0.35)
    mat_blue = make_material("RailBlue", hex_rgba("#2563EB"), roughness=0.35)
    mat_yellow = make_material("RailYellow", hex_rgba("#EAB308"), roughness=0.35)
    mat_loco = make_material("Loco", hex_rgba("#0F172A"), roughness=0.38)
    mat_loco_c = make_material("LocoCab", hex_rgba("#C2410C"), roughness=0.38)

    # Şematik eşit olmayan ama 120:85:64 oranından bilinçli farklı uzunluklar!
    segs = [
        ("Kirmizi", -5.6, 3.9, mat_red),
        ("Mavi", -1.7, 3.7, mat_blue),
        ("Sari", 2.0, 3.6, mat_yellow),
    ]
    for name, x0, length, rmat in segs:
        cx = x0 + length * 0.5
        # Ray traversleri
        n_ties = max(5, int(length * 2.1))
        for i in range(n_ties):
            tx = x0 + 0.25 + i * (length - 0.50) / max(1, n_ties - 1)
            add_box(f"{name}_t{i}", (tx, 0.0, 0.06), (0.18, 1.15, 0.09), mat_tie, bevel=0.015)
        # İki paralel ray şeridi
        for ry in (-0.36, 0.36):
            add_box(f"{name}_r_{ry}", (cx, ry, 0.16), (length - 0.04, 0.14, 0.12), rmat, bevel=0.015)

    # Küçük oyuncak lokomotif (kırmızı parçanın ortasında, uçları kapatmaz!)
    lx = -3.65
    add_box("LocoBase", (lx, 0.0, 0.34), (1.35, 0.68, 0.24), mat_loco, bevel=0.04)
    add_box("LocoBoiler", (lx + 0.20, 0.0, 0.60), (0.82, 0.52, 0.36), mat_loco, bevel=0.08)
    add_box("LocoCab", (lx - 0.36, 0.0, 0.72), (0.48, 0.62, 0.56), mat_loco_c, bevel=0.04)
    add_disc("Chimney", (lx + 0.45, 0.0, 0.88), 0.10, 0.28, mat_loco, vertices=16)

    setup_studio_lights((0.0, 0.0, 0.4), radius=10.5)
    add_camera((0.0, -8.4, 8.6), (0.0, 0.0, 0.25), lens=28.0)
    render_to("g6_s6_tren_ray_3d_raw.png")


def main() -> None:
    build_g5_s1_cokgenler()
    build_g5_s2_cemberler()
    build_g5_s3_baraj()
    build_g5_s6_pogaca_tepsi()
    build_g6_s1_onluk_blok()
    build_g6_s3_borek_tepsi()
    build_g6_s4_kamp()
    build_g6_s6_tren_ray()
    print("G5+G6 Blender sahneleri tamamlandı.")


if __name__ == "__main__":
    main()
