#!/usr/bin/env python3
"""7. Sınıf 1. Dönem 2. Yazılı (Orta Düzey) — 6 adet Blender 5.3 3B sahnesi."""

from __future__ import annotations

import json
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
    add_wireframe_box,
    clear_scene,
    hex_rgba,
    make_material,
    project_px,
    render_to,
    set_render_engine,
    setup_studio_lights,
)


def build_g7_s1_teleferik() -> None:
    """7. Sınıf S1: Karlı dağ yamacında alt ve üst istasyon, halat ve askılı kırmızı kabin."""
    clear_scene()
    res_x, res_y = 1160, 700
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (13.0, 6.2), 0.20, "#E0F2FE", "#93C5FD")

    mat_rock = make_material("Rock", hex_rgba("#64748B"), roughness=0.88)
    mat_snow = make_material("Snow", hex_rgba("#F8FAFC"), roughness=0.72)
    mat_st = make_material("Station", hex_rgba("#334155"), roughness=0.55)
    mat_roof = make_material("StRoof", hex_rgba("#4338CA"), roughness=0.45)
    mat_cable = make_material("Cable", hex_rgba("#0F172A"), roughness=0.40, metallic=0.6)
    mat_cabin = make_material("Cabin", hex_rgba("#DC2626"), roughness=0.35)
    mat_win = make_material("Win", hex_rgba("#BAE6FD"), roughness=0.15, specular=0.7)

    # Dağ kütlesi (arka planda silüet oluşturur)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=4.8, depth=6.2, location=(1.8, 1.9, 3.1))
    m1 = bpy.context.active_object
    m1.scale = (1.3, 0.72, 1.0)
    m1.data.materials.append(mat_rock)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=2.2, depth=2.8, location=(1.8, 1.9, 4.85))
    s1 = bpy.context.active_object
    s1.scale = (1.3, 0.72, 1.0)
    s1.data.materials.append(mat_snow)

    # Alt ve üst istasyonlar (dağın önünde, net görünür!)
    alt_c = Vector((-4.5, -1.0, 0.55))
    ust_c = Vector((4.2, -1.0, 4.55))
    add_box("AltSt", tuple(alt_c), (1.7, 1.2, 1.1), mat_st, bevel=0.05)
    add_box("AltRoof", (alt_c.x, alt_c.y, alt_c.z + 0.62), (1.9, 1.38, 0.16), mat_roof, bevel=0.03)
    add_box("UstBase", (ust_c.x, ust_c.y, 2.0), (1.5, 1.1, 4.0), mat_rock, bevel=0.08)
    add_box("UstSt", tuple(ust_c), (1.7, 1.2, 1.1), mat_st, bevel=0.05)
    add_box("UstRoof", (ust_c.x, ust_c.y, ust_c.z + 0.62), (1.9, 1.38, 0.16), mat_roof, bevel=0.03)

    # Halat (alt istasyon tepesinden üst istasyon tepesine)
    p0 = Vector((alt_c.x + 0.6, alt_c.y, alt_c.z + 0.95))
    p1 = Vector((ust_c.x - 0.6, ust_c.y, ust_c.z + 0.95))
    add_cylinder_between(p0, p1, 0.045, mat_cable, "Cable")
    add_cylinder_between((alt_c.x + 0.6, alt_c.y, alt_c.z + 0.6), p0, 0.06, mat_cable, "MastL")
    add_cylinder_between((ust_c.x - 0.6, ust_c.y, ust_c.z + 0.6), p1, 0.06, mat_cable, "MastR")

    # Kabin + ASKILIK KOLU (halatla fiziksel bağlantı!)
    t = 0.46
    anchor = p0.lerp(p1, t)
    cab_top = anchor + Vector((0.0, 0.0, -0.58))
    add_cylinder_between(anchor, cab_top, 0.045, mat_cable, "Hanger")
    add_box("CabinBody", (cab_top.x, cab_top.y, cab_top.z - 0.48), (1.05, 0.78, 0.96), mat_cabin, bevel=0.06)
    add_box("CabinWin", (cab_top.x, cab_top.y - 0.40, cab_top.z - 0.34), (0.76, 0.04, 0.40), mat_win, bevel=0.02)

    setup_studio_lights((0.0, 0.0, 2.5), radius=12.0)
    cam = add_camera((0.0, -17.5, 5.0), (0.0, 0.0, 2.5), lens=38.0)

    items = [
        {"text": "Alt istasyon", "px": project_px(cam, alt_c + Vector((0.0, -0.6, -0.88)), res_x, res_y), "color": "#3730A3", "shape": "pill", "font_size": 24},
        {"text": "Üst istasyon", "px": project_px(cam, ust_c + Vector((0.0, -0.6, 1.38)), res_x, res_y), "color": "#3730A3", "shape": "pill", "font_size": 24},
    ]
    (ASSETS_DIR / "g7_s1_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g7_s1_teleferik_3d_raw.png")


def build_g7_s3_birim_kup() -> None:
    """7. Sınıf S3: 6×4×5 şeffaf kutu + 13 adet eş birim küp (arka=6, sol=4, sütun=5)."""
    clear_scene()
    res_x, res_y = 1280, 920
    set_render_engine(samples=40, res_x=res_x, res_y=res_y)

    # Sol XHigh'ın ortografik ışın kontrolünden geçen tam kamera ve yansımasız şeffaf cam!
    en, boy, yuk = 6, 4, 5
    mat_floor = make_material("BoxFloor", hex_rgba("#EEF2FF"), roughness=0.90, specular=0.04)
    mat_grid = make_material("FloorGrid", hex_rgba("#CBD5E1"), roughness=0.90, specular=0.0)
    mat_frame = make_material("Frame", hex_rgba("#1E293B"), roughness=0.55)
    mat_cube_a = make_material("CubeA", hex_rgba("#F59E0B"), roughness=0.45, specular=0.22)
    mat_cube_b = make_material("CubeB", hex_rgba("#6366F1"), roughness=0.45, specular=0.22)
    mat_edge = make_material("CubeEdge", hex_rgba("#0F172A"), roughness=0.65, specular=0.08)

    # Kutu tabanı ve grid çizgileri (saymayı kolaylaştırır)
    add_box("Base", (en * 0.5, boy * 0.5, -0.04), (en, boy, 0.08), mat_floor)
    for x in range(en + 1):
        add_box(f"Gx_{x}", (x, boy * 0.5, 0.005), (0.03, boy, 0.01), mat_grid)
    for y in range(boy + 1):
        add_box(f"Gy_{y}", (en * 0.5, y, 0.005), (en, 0.03, 0.01), mat_grid)

    # İnce tel çerçeve (cam yüzleri tamamen kırılmasız — sadece çok hafif tint önlemi için cam yok, sadece ince kenarlar!)
    add_wireframe_box("BoxFrame", (0.0, 0.0, 0.0), (en, boy, yuk), 0.045, mat_frame)

    def add_unit_cube(x: int, y: int, z: int, mat) -> None:
        cx, cy, cz = x + 0.5, y + 0.5, z + 0.5
        add_box(f"U_{x}_{y}_{z}", (cx, cy, cz), (0.94, 0.94, 0.94), mat, bevel=0.025)
        add_wireframe_box(f"UE_{x}_{y}_{z}", (x + 0.025, y + 0.025, z + 0.025), (0.95, 0.95, 0.95), 0.018, mat_edge)

    arka_sira = [(0, 3, 0), (1, 3, 0), (2, 3, 0), (3, 3, 0), (4, 3, 0), (5, 3, 0)]
    sol_sira = [(0, 0, 0), (0, 1, 0), (0, 2, 0)]
    sag_arka_sutun = [(5, 3, 1), (5, 3, 2), (5, 3, 3), (5, 3, 4)]
    for i, (x, y, z) in enumerate(arka_sira + sol_sira + sag_arka_sutun):
        add_unit_cube(x, y, z, mat_cube_a if (x + y + z) % 2 == 0 else mat_cube_b)

    setup_studio_lights((3.0, 2.0, 2.5), radius=12.0)
    add_camera((14.0, -11.0, 11.0), (3.0, 2.0, 2.5), ortho_scale=12.6)
    render_to("g7_s3_birim_kup_3d_raw.png")


def build_g7_s4_mumlar() -> None:
    """7. Sınıf S4: Yan yana A ve B dikdörtgenler prizması mumlar (B yüksekliği ölçekli değildir!)."""
    clear_scene()
    res_x, res_y = 1280, 760
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (10.6, 5.2), 0.22, "#F3E8D5", "#D6C1A0")

    mat_a = make_material("CandleA", hex_rgba("#A78BFA"), roughness=0.42)
    mat_b = make_material("CandleB", hex_rgba("#FBBF24"), roughness=0.42)
    mat_wick = make_material("Wick", hex_rgba("#1E293B"), roughness=0.80)

    # Bilinçli şematik: A ve B'nin yükseklikleri cetvelle oranlanamasın!
    a_w, a_d, a_h = 2.0, 1.5, 3.3
    b_w, b_d, b_h = 2.4, 1.9, 2.7  # gerçekte 8 cm iken görselde ~12.3 gibi çizildi -> ölçekli değildir!
    ax, bx = -2.4, 2.4
    add_box("CandleA", (ax, 0.0, a_h * 0.5), (a_w, a_d, a_h), mat_a, bevel=0.05)
    add_box("CandleB", (bx, 0.0, b_h * 0.5), (b_w, b_d, b_h), mat_b, bevel=0.05)
    add_cylinder_between((ax, 0.0, a_h), (ax, 0.0, a_h + 0.42), 0.045, mat_wick, "WickA")
    add_cylinder_between((bx, 0.0, b_h), (bx, 0.0, b_h + 0.42), 0.045, mat_wick, "WickB")

    setup_studio_lights((0.0, 0.0, 1.8), radius=10.0)
    cam = add_camera((4.2, -12.2, 6.2), (0.0, 0.0, 1.55), lens=42.0)

    items = [
        {"text": "A", "px": project_px(cam, (ax, -a_d * 0.5 - 0.1, a_h * 0.55), res_x, res_y), "color": "#5B21B6", "shape": "circle", "radius": 26, "font_size": 32},
        {"text": "B", "px": project_px(cam, (bx, -b_d * 0.5 - 0.1, b_h * 0.55), res_x, res_y), "color": "#B45309", "shape": "circle", "radius": 26, "font_size": 32},
        {"text": "8 cm", "px": project_px(cam, (ax, -a_d * 0.5 - 0.1, -0.38), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "6 cm", "px": project_px(cam, (ax + a_w * 0.5 + 0.62, 0.0, 0.05), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "15 cm", "px": project_px(cam, (ax - a_w * 0.5 - 0.80, 0.0, a_h * 0.5), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "10 cm", "px": project_px(cam, (bx, -b_d * 0.5 - 0.1, -0.38), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "9 cm", "px": project_px(cam, (bx + b_w * 0.5 + 0.62, 0.0, 0.05), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "?", "px": project_px(cam, (bx - b_w * 0.5 - 0.55, 0.0, b_h * 0.5), res_x, res_y), "color": "#DC2626", "shape": "circle", "radius": 26, "font_size": 34},
    ]
    (ASSETS_DIR / "g7_s4_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g7_s4_mumlar_3d_raw.png")


def build_g7_s5_yagmur_depo() -> None:
    """7. Sınıf S5: Dekor vinyet — yağmur suyu deposu, yeşil bidonlar ve ölçülü şişe."""
    clear_scene()
    res_x, res_y = 1120, 680
    set_render_engine(samples=34, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (10.2, 5.2), 0.20, "#DCFCE7", "#86EFAC")

    mat_tank = make_material("Tank", hex_rgba("#93C5FD"), roughness=0.35, alpha=0.42)
    mat_water = make_material("Water", hex_rgba("#0284C7"), roughness=0.20, specular=0.6)
    mat_frame = make_material("TFrame", hex_rgba("#334155"), roughness=0.50, metallic=0.5)
    mat_can = make_material("Can", hex_rgba("#16A34A"), roughness=0.42)
    mat_cap = make_material("Cap", hex_rgba("#14532D"), roughness=0.45)
    mat_bottle = make_material("Bottle", hex_rgba("#E0F2FE"), roughness=0.18, alpha=0.72)

    # Depo (yarı saydam + içinde su + musluk)
    add_box("TankWater", (-2.2, 0.0, 0.90), (2.75, 1.85, 1.72), mat_water, bevel=0.04)
    add_box("TankShell", (-2.2, 0.0, 1.15), (2.90, 2.00, 2.30), mat_tank, bevel=0.05)
    add_wireframe_box("TankFrame", (-3.65, -1.0, 0.0), (2.90, 2.00, 2.30), 0.035, mat_frame)
    add_cylinder_between((-0.75, -0.3, 0.35), (-0.42, -0.3, 0.35), 0.08, mat_frame, "Tap")

    # 3 örnek yeşil sulama bidonu (tamamı zeminde z=0!)
    for i, bx in enumerate((0.55, 1.50, 2.45)):
        add_box(f"Can_{i}", (bx, 0.0, 0.62), (0.68, 0.68, 1.24), mat_can, bevel=0.06)
        add_disc(f"Cap_{i}", (bx, 0.0, 1.32), 0.14, 0.16, mat_cap, vertices=16)

    # Ölçülü şeffaf şişe (z=0 taban!)
    add_disc("BottleBody", (3.65, -0.25, 0.45), 0.24, 0.90, mat_bottle, vertices=24)
    add_disc("BottleNeck", (3.65, -0.25, 0.98), 0.10, 0.18, mat_cap, vertices=20)

    setup_studio_lights((0.2, 0.0, 1.2), radius=10.5)
    cam = add_camera((3.2, -9.8, 5.2), (0.2, 0.0, 0.95), lens=46.0)

    items = [
        {"text": "Depo", "px": project_px(cam, (-2.2, 0.0, 2.82), res_x, res_y), "color": "#0369A1", "shape": "pill", "font_size": 28},
        {"text": "Bidon", "px": project_px(cam, (1.50, -0.35, 1.78), res_x, res_y), "color": "#15803D", "shape": "pill", "font_size": 28},
        {"text": "Ölçülü şişe", "px": project_px(cam, (3.65, -0.25, 1.48), res_x, res_y), "color": "#334155", "shape": "pill", "font_size": 26},
    ]
    (ASSETS_DIR / "g7_s5_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g7_s5_yagmur_depo_3d_raw.png")


def build_g7_s6_teraryum() -> None:
    """7. Sınıf S6: Üstü açık 60×30×40 cam teraryum + 27 L toprak torbası."""
    clear_scene()
    res_x, res_y = 1280, 760
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (11.2, 5.4), 0.22, "#F4EBE1", "#D4C2AD")

    mat_glass = make_material("Glass", hex_rgba("#BAE6FD"), roughness=0.25, specular=0.35, alpha=0.24)
    mat_frame = make_material("TFrame", hex_rgba("#0F172A"), roughness=0.55)
    mat_bag = make_material("SoilBag", hex_rgba("#78350F"), roughness=0.72)
    mat_pot = make_material("Pot", hex_rgba("#C2410C"), roughness=0.58)
    mat_leaf = make_material("Leaf", hex_rgba("#16A34A"), roughness=0.65)

    # Teraryum 60:30:40 -> 3.6 : 1.8 : 2.4
    ox, oy, oz = -3.0, -0.9, 0.0
    sx, sy, sz = 3.6, 1.8, 2.4
    # Taban ve 4 yan yüz (ÜST YÜZ AÇIK!)
    add_box("GBot", (ox + sx / 2, oy + sy / 2, 0.03), (sx, sy, 0.06), mat_glass)
    add_box("GFront", (ox + sx / 2, oy, sz / 2), (sx, 0.04, sz), mat_glass)
    add_box("GBack", (ox + sx / 2, oy + sy, sz / 2), (sx, 0.04, sz), mat_glass)
    add_box("GLeft", (ox, oy + sy / 2, sz / 2), (0.04, sy, sz), mat_glass)
    add_box("GRight", (ox + sx, oy + sy / 2, sz / 2), (0.04, sy, sz), mat_glass)
    add_wireframe_box("TFrame", (ox, oy, oz), (sx, sy, sz), 0.035, mat_frame)

    # Sağda toprak torbası
    bag_c = (2.6, 0.0, 1.05)
    add_box("SoilBag", bag_c, (1.65, 0.95, 2.10), mat_bag, bevel=0.18)

    # Solda iki küçük bitki saksısı
    for i, (px, py) in enumerate(((-4.2, 0.45), (-4.2, -0.45))):
        add_disc(f"Pot_{i}", (px, py, 0.28), 0.30, 0.56, mat_pot, vertices=20)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.34, location=(px, py, 0.80))
        bpy.context.active_object.data.materials.append(mat_leaf)

    setup_studio_lights((0.0, 0.0, 1.5), radius=10.5)
    cam = add_camera((4.4, -12.4, 6.4), (-0.2, 0.0, 1.0), lens=40.0)

    items = [
        {"text": "60 cm", "px": project_px(cam, (ox + sx * 0.5, oy - 0.25, -0.40), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "30 cm", "px": project_px(cam, (ox + sx + 0.68, oy + sy * 0.35, -0.20), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "40 cm", "px": project_px(cam, (ox + 0.15, oy - 0.25, sz + 0.42), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "27 L Toprak", "px": project_px(cam, (bag_c[0], -0.55, 1.05), res_x, res_y), "color": "#78350F", "shape": "pill", "font_size": 26},
    ]
    (ASSETS_DIR / "g7_s6_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g7_s6_teraryum_3d_raw.png")


def build_g7_s7_kaide() -> None:
    """7. Sınıf S7: İki prizmalı sergi kaidesi (alt: 10×6×3 dm, üst: 5×4×6 dm)."""
    clear_scene()
    res_x, res_y = 1280, 820
    set_render_engine(samples=36, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (10.4, 7.2), 0.18, "#F8FAFC", "#CBD5E1")

    mat_low = make_material("PlinthLow", hex_rgba("#CBD5E1"), roughness=0.65)
    mat_high = make_material("PlinthHigh", hex_rgba("#FEF3C7"), roughness=0.58)
    mat_edge = make_material("PEdge", hex_rgba("#334155"), roughness=0.60)

    sc = 0.55
    lw, ld, lh = 10 * sc, 6 * sc, 3 * sc
    uw, ud, uh = 5 * sc, 4 * sc, 6 * sc

    add_box("Low", (0.0, 0.0, lh * 0.5), (lw, ld, lh), mat_low, bevel=0.03)
    add_wireframe_box("LowE", (-lw * 0.5, -ld * 0.5, 0.0), (lw, ld, lh), 0.022, mat_edge)
    add_box("High", (0.0, 0.0, lh + uh * 0.5), (uw, ud, uh), mat_high, bevel=0.03)
    add_wireframe_box("HighE", (-uw * 0.5, -ud * 0.5, lh), (uw, ud, uh), 0.022, mat_edge)

    setup_studio_lights((0.0, 0.0, 2.2), radius=11.0)
    cam = add_camera((9.5, -10.2, 8.2), (0.0, 0.0, 2.3), ortho_scale=11.4)

    items = [
        {"text": "10 dm", "px": project_px(cam, (0.0, -ld * 0.5 - 0.1, -0.38), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "6 dm", "px": project_px(cam, (lw * 0.5 + 0.62, 0.0, 0.05), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "3 dm", "px": project_px(cam, (-lw * 0.5 - 0.62, -ld * 0.5, lh * 0.5), res_x, res_y), "color": "#0F172A", "shape": "pill", "font_size": 30},
        {"text": "5 dm", "px": project_px(cam, (0.0, -ud * 0.5, lh + uh + 0.34), res_x, res_y), "color": "#92400E", "shape": "pill", "font_size": 30},
        {"text": "4 dm", "px": project_px(cam, (uw * 0.5 + 0.64, 0.0, lh + uh + 0.12), res_x, res_y), "color": "#92400E", "shape": "pill", "font_size": 30},
        {"text": "6 dm", "px": project_px(cam, (-uw * 0.5 - 0.68, -ud * 0.5, lh + uh * 0.5), res_x, res_y), "color": "#92400E", "shape": "pill", "font_size": 30},
    ]
    (ASSETS_DIR / "g7_s7_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g7_s7_kaide_3d_raw.png")


def main() -> None:
    build_g7_s1_teleferik()
    build_g7_s3_birim_kup()
    build_g7_s4_mumlar()
    build_g7_s5_yagmur_depo()
    build_g7_s6_teraryum()
    build_g7_s7_kaide()
    print("G7 Blender sahneleri tamamlandı.")


if __name__ == "__main__":
    main()
