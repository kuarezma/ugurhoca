#!/usr/bin/env python3
"""8. Sınıf 1. Dönem 2. Yazılı (Orta Düzey) — 8 adet Blender 5.3 3B sahnesi."""

from __future__ import annotations

import json
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import bpy

from blender_ortak import (
    ASSETS_DIR,
    add_box,
    add_camera,
    add_cylinder_between,
    add_disc,
    add_ground_plate,
    add_sphere,
    clear_scene,
    hex_rgba,
    make_material,
    project_px,
    render_to,
    set_render_engine,
    setup_studio_lights,
)


def build_g8_s1_tabela() -> None:
    """8. Sınıf S1: Fırın cephesinde dikdörtgen ahşap tabela (5√6 dm × 2√3 dm)."""
    clear_scene()
    res_x, res_y = 1120, 560
    set_render_engine(samples=34, res_x=res_x, res_y=res_y)

    mat_wall = make_material("Wall", hex_rgba("#F1F5F9"), roughness=0.92)
    mat_frame = make_material("Frame", hex_rgba("#78350F"), roughness=0.58)
    mat_wood = make_material("Wood", hex_rgba("#FDE68A"), roughness=0.52)
    mat_chain = make_material("Chain", hex_rgba("#334155"), roughness=0.35, metallic=0.75)

    add_box("Wall", (0.0, 0.35, 0.0), (10.5, 0.3, 5.2), mat_wall)
    # Askı zincirleri
    add_cylinder_between((-2.5, 0.0, 1.05), (-2.5, 0.0, 2.2), 0.045, mat_chain, "ChainL")
    add_cylinder_between((2.5, 0.0, 1.05), (2.5, 0.0, 2.2), 0.045, mat_chain, "ChainR")
    # Çerçeve + tabela
    add_box("SignFrame", (0.0, 0.0, 0.0), (6.8, 0.28, 2.2), mat_frame, bevel=0.06)
    add_box("SignFace", (0.0, -0.06, 0.0), (6.3, 0.22, 1.75), mat_wood, bevel=0.03)

    setup_studio_lights((0.0, -1.0, 0.3), radius=9.0)
    cam = add_camera((0.0, -11.8, 0.2), (0.0, 0.0, -0.1), lens=40.0)

    items = [
        {"text": "5√6 dm", "px": project_px(cam, (0.0, -0.2, -1.65), res_x, res_y), "color": "#065F46", "shape": "pill", "font_size": 30},
        {"text": "2√3 dm", "px": project_px(cam, (4.30, -0.2, 0.0), res_x, res_y), "color": "#065F46", "shape": "pill", "font_size": 30},
    ]
    (ASSETS_DIR / "g8_s1_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g8_s1_tabela_3d_raw.png")


def build_g8_s2_citalar() -> None:
    """8. Sınıf S2: 3 ahşap çıta — ÖLÇEKSİZ ve başlangıçları hizalanmamış (ipucu vermez!)."""
    clear_scene()
    res_x, res_y = 1120, 560
    set_render_engine(samples=32, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (9.8, 4.8), 0.20, "#F3E8D5", "#D6C1A0")

    mat_w1 = make_material("W1", hex_rgba("#D97706"), roughness=0.58)
    mat_w2 = make_material("W2", hex_rgba("#B45309"), roughness=0.58)
    mat_w3 = make_material("W3", hex_rgba("#92400E"), roughness=0.58)

    # Bilinçli ölçek dışı & kaydırılmış başlangıçlar!
    bars = [
        ("B1", -0.3, 1.25, 5.2, mat_w1, "√108 dm"),
        ("B2", 0.5, 0.0, 4.6, mat_w2, "√75 dm"),
        ("B3", -0.6, -1.25, 4.2, mat_w3, "√27 dm"),
    ]
    items = []
    for name, cx, cy, ln, mat, lbl in bars:
        add_box(name, (cx, cy, 0.16), (ln, 0.52, 0.28), mat, bevel=0.04)

    setup_studio_lights((0.0, 0.0, 0.3), radius=9.0)
    cam = add_camera((0.0, -5.2, 6.8), (0.0, 0.0, 0.15), lens=44.0)

    for name, cx, cy, ln, mat, lbl in bars:
        items.append({"text": lbl, "px": project_px(cam, (cx, cy, 0.42), res_x, res_y), "color": "#065F46", "shape": "pill", "font_size": 32})
    (ASSETS_DIR / "g8_s2_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g8_s2_citalar_3d_raw.png")


def build_g8_s3_masa_ortu() -> None:
    """8. Sınıf S3: Dekor vinyet — kare masa üzerinde ortalanmış, dört kenardan sarkan kare örtü."""
    clear_scene()
    set_render_engine(samples=32, res_x=960, res_y=640)
    add_ground_plate((0.0, 0.0, 0.0), (6.6, 6.2), 0.16, "#F1F5F9", "#CBD5E1")

    mat_wood = make_material("TableWood", hex_rgba("#92400E"), roughness=0.58)
    mat_cloth = make_material("Cloth", hex_rgba("#10B981"), roughness=0.72)
    mat_hem = make_material("Hem", hex_rgba("#047857"), roughness=0.75)

    # 4 bacak
    for lx in (-1.2, 1.2):
        for ly in (-1.2, 1.2):
            add_box(f"Leg_{lx}_{ly}", (lx, ly, 0.9), (0.18, 0.18, 1.8), mat_wood, bevel=0.02)
    # Masa tablası
    add_box("TableTop", (0.0, 0.0, 1.86), (2.9, 2.9, 0.16), mat_wood, bevel=0.03)
    # Örtü üst yüz + sarkan 4 etek (genel hoş oran!)
    add_box("ClothTop", (0.0, 0.0, 1.97), (3.02, 3.02, 0.06), mat_cloth, bevel=0.02)
    drop = 0.56
    for name, c, sz in (
        ("DrapeS", (0.0, -1.52, 1.97 - drop * 0.5), (3.02, 0.05, drop)),
        ("DrapeN", (0.0, 1.52, 1.97 - drop * 0.5), (3.02, 0.05, drop)),
        ("DrapeW", (-1.52, 0.0, 1.97 - drop * 0.5), (0.05, 3.02, drop)),
        ("DrapeE", (1.52, 0.0, 1.97 - drop * 0.5), (0.05, 3.02, drop)),
    ):
        add_box(name, c, sz, mat_cloth, bevel=0.02)
    # Kenar şeridi
    for name, c, sz in (
        ("HemS", (0.0, -1.53, 1.97 - drop + 0.03), (3.04, 0.06, 0.06)),
        ("HemE", (1.53, 0.0, 1.97 - drop + 0.03), (0.06, 3.04, 0.06)),
    ):
        add_box(name, c, sz, mat_hem)

    setup_studio_lights((0.0, 0.0, 1.4), radius=9.0)
    add_camera((5.6, -7.2, 5.2), (0.0, 0.0, 1.15), lens=38.0)
    render_to("g8_s3_masa_ortu_3d_raw.png")


def build_g8_s6_sera_saksilar() -> None:
    """8. Sınıf S6: Dekor vinyet — rafta lavanta, menekşe, sardunya ve kaktüs saksıları."""
    clear_scene()
    set_render_engine(samples=32, res_x=960, res_y=560)
    add_ground_plate((0.0, 0.0, 0.0), (8.2, 3.8), 0.22, "#EAD8BE", "#C9AC82")

    mat_pot = make_material("ClayPot", hex_rgba("#C2410C"), roughness=0.65)
    mat_soil = make_material("Soil", hex_rgba("#451A03"), roughness=0.92)
    mat_green = make_material("Green", hex_rgba("#16A34A"), roughness=0.65)
    flower_cols = ["#8B5CF6", "#4F46E5", "#EF4444", "#22C55E"]

    xs = (-2.6, -0.85, 0.85, 2.6)
    for i, x in enumerate(xs):
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.42, radius2=0.58, depth=0.86, location=(x, 0.0, 0.43))
        p = bpy.context.active_object
        p.data.materials.append(mat_pot)
        add_disc(f"Soil_{i}", (x, 0.0, 0.85), 0.54, 0.06, mat_soil, vertices=20)
        fmat = make_material(f"Fl_{i}", hex_rgba(flower_cols[i]), roughness=0.55)
        if i == 3:  # Kaktüs
            add_disc("Cactus", (x, 0.0, 1.38), 0.24, 1.05, mat_green, vertices=16)
            add_sphere("CactusTop", (x, 0.0, 1.90), 0.24, mat_green, segments=16)
            add_sphere("CactusArm", (x + 0.30, 0.0, 1.48), 0.14, mat_green, segments=14)
        else:
            for j, (ox, oy, oz) in enumerate(((0, 0, 1.18), (-0.24, -0.1, 1.08), (0.24, 0.08, 1.12))):
                add_cylinder_between((x, 0, 0.86), (x + ox, oy, oz), 0.04, mat_green, f"St_{i}_{j}")
                add_sphere(f"Bl_{i}_{j}", (x + ox, oy, oz + 0.14), 0.20, fmat, segments=16)

    setup_studio_lights((0.0, 0.0, 0.9), radius=9.0)
    add_camera((0.0, -7.8, 3.6), (0.0, 0.0, 0.9), lens=46.0)
    render_to("g8_s6_sera_saksilar_3d_raw.png")


def build_g8_s7_ahsap_kupler() -> None:
    """8. Sınıf S7: TEK SIRA halinde 8 eş ahşap küp (hiçbir ön yüz kapanmaz!)."""
    clear_scene()
    res_x, res_y = 1400, 440
    set_render_engine(samples=34, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (14.4, 3.6), 0.18, "#F8FAFC", "#CBD5E1")

    mat_cube = make_material("WoodCube", hex_rgba("#FCD34D"), roughness=0.45)
    mat_bag = make_material("Bag", hex_rgba("#D6C1A0"), roughness=0.88)

    # Torba sahneden kaldırıldı (küplerin tamamı net, sağda kesilme yok)
    nums = [4, 7, 12, 15, 16, 21, 25, 36]
    spacing = 1.56
    x0 = -((len(nums) - 1) * spacing) * 0.5
    items = []
    for i, n in enumerate(nums):
        cx = x0 + i * spacing
        add_box(f"Cube_{n}", (cx, 0.0, 0.56), (1.12, 1.12, 1.12), mat_cube, bevel=0.06)

    setup_studio_lights((0.0, 0.0, 1.0), radius=11.0)
    cam = add_camera((0.0, -9.8, 2.35), (0.0, 0.0, 0.55), ortho_scale=13.2)

    for i, n in enumerate(nums):
        cx = x0 + i * spacing
        items.append({"text": str(n), "px": project_px(cam, (cx, -0.58, 0.56), res_x, res_y), "color": "#0F172A", "shape": "plain", "font_size": 46})
    (ASSETS_DIR / "g8_s7_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g8_s7_ahsap_kupler_3d_raw.png")


def build_g8_s8_kureler() -> None:
    """8. Sınıf S8: Tepside KARIŞIK sırada 5 kırmızı, 5 mavi, 3 sarı, 2 yeşil küre."""
    clear_scene()
    set_render_engine(samples=36, res_x=1160, res_y=700)
    add_ground_plate((0.0, 0.0, 0.0), (8.8, 5.6), 0.18, "#F8FAFC", "#CBD5E1")

    mat_tray = make_material("Tray", hex_rgba("#E2E8F0"), roughness=0.68)
    mat_rim = make_material("TrayRim", hex_rgba("#64748B"), roughness=0.55)
    add_box("TBase", (0.0, 0.0, 0.06), (7.6, 4.6, 0.12), mat_tray, bevel=0.04)
    for name, c, sz in (
        ("RN", (0.0, 2.32, 0.18), (7.76, 0.14, 0.24)),
        ("RS", (0.0, -2.32, 0.18), (7.76, 0.14, 0.24)),
        ("RW", (-3.81, 0.0, 0.18), (0.14, 4.78, 0.24)),
        ("RE", (3.81, 0.0, 0.18), (0.14, 4.78, 0.24)),
    ):
        add_box(name, c, sz, mat_rim, bevel=0.02)

    mats = {
        "K": make_material("Red", hex_rgba("#DC2626"), roughness=0.25, specular=0.65),
        "M": make_material("Blue", hex_rgba("#2563EB"), roughness=0.25, specular=0.65),
        "S": make_material("Yellow", hex_rgba("#EAB308"), roughness=0.25, specular=0.65),
        "Y": make_material("Green", hex_rgba("#16A34A"), roughness=0.25, specular=0.65),
    }
    # Sol XHigh isteği: KARIŞIK dizilim! Tam sayım kontrolü: K=5, M=5, S=3, Y=2 (toplam 15)
    layout = [
        ["K", "M", "S", "K", "Y"],
        ["M", "S", "K", "M", "K"],
        ["Y", "K", "M", "S", "M"],
    ]
    assert sum(row.count("K") for row in layout) == 5
    assert sum(row.count("M") for row in layout) == 5
    assert sum(row.count("S") for row in layout) == 3
    assert sum(row.count("Y") for row in layout) == 2

    dx, dy = 1.38, 1.32
    x0, y0 = -2 * dx, 1 * dy
    for r, row in enumerate(layout):
        for c, key in enumerate(row):
            add_sphere(f"Ball_{r}_{c}_{key}", (x0 + c * dx, y0 - r * dy, 0.56), 0.44, mats[key], segments=32)

    setup_studio_lights((0.0, 0.0, 1.0), radius=9.5)
    add_camera((0.0, -0.35, 10.6), (0.0, 0.0, 0.35), lens=48.0)
    render_to("g8_s8_kureler_3d_raw.png")


def build_g8_s9_dolaplar() -> None:
    """8. Sınıf S9: 4×6 numaralı 24 eş spor salonu dolabı — tam karşıdan, sıfır vurgu."""
    clear_scene()
    res_x, res_y = 1280, 760
    set_render_engine(samples=32, res_x=res_x, res_y=res_y)

    mat_body = make_material("LockerBody", hex_rgba("#CBD5E1"), roughness=0.45, metallic=0.35)
    mat_door = make_material("LockerDoor", hex_rgba("#E2E8F0"), roughness=0.40, metallic=0.25)
    mat_handle = make_material("Handle", hex_rgba("#334155"), roughness=0.40, metallic=0.6)

    rows, cols = 4, 6
    cw, ch = 1.48, 1.18
    total_w, total_h = cols * cw + 0.36, rows * ch + 0.36
    add_box("Cabinet", (0.0, 0.42, 0.0), (total_w, 0.72, total_h), mat_body, bevel=0.04)

    items = []
    setup_studio_lights((0.0, -2.0, 0.0), radius=10.5)
    cam = add_camera((0.0, -11.0, 0.0), (0.0, 0.0, 0.0), ortho_scale=10.2)

    for r in range(rows):
        for c in range(cols):
            num = r * cols + c + 1
            cx = -(cols - 1) * cw * 0.5 + c * cw
            cz = (rows - 1) * ch * 0.5 - r * ch
            add_box(f"Door_{num}", (cx, 0.02, cz), (cw - 0.12, 0.08, ch - 0.12), mat_door, bevel=0.02)
            add_box(f"Handle_{num}", (cx + cw * 0.34, -0.04, cz), (0.07, 0.06, 0.24), mat_handle, bevel=0.01)
            items.append({"text": str(num), "px": project_px(cam, (cx - 0.06, -0.06, cz), res_x, res_y), "color": "#0F172A", "shape": "plain", "font_size": 36})

    (ASSETS_DIR / "g8_s9_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g8_s9_dolaplar_3d_raw.png")


def build_g8_s11_cebir_karo() -> None:
    """8. Sınıf S11: 2 mavi x², 4 yeşil x ve 6 sarı 1 cebir karosu (x oranı tam kat değil: x=1.65)."""
    clear_scene()
    res_x, res_y = 1320, 620
    set_render_engine(samples=34, res_x=res_x, res_y=res_y)
    add_ground_plate((0.0, 0.0, 0.0), (12.8, 5.2), 0.18, "#F8FAFC", "#CBD5E1")

    mat_x2 = make_material("TileX2", hex_rgba("#2563EB"), roughness=0.40)
    mat_x = make_material("TileX", hex_rgba("#16A34A"), roughness=0.40)
    mat_1 = make_material("Tile1", hex_rgba("#F59E0B"), roughness=0.40)

    x_len = 1.65  # 1'in tam katı değil!
    u = 0.72
    t = 0.18

    # 2 mavi x² karosu (solda)
    x2_centers = [(-4.2, 0.0), (-2.1, 0.0)]
    for i, (cx, cy) in enumerate(x2_centers):
        add_box(f"X2_{i}", (cx, cy, t * 0.5), (x_len, x_len, t), mat_x2, bevel=0.03)

    # 4 yeşil x karosu (ortada)
    x_centers = [(-0.2, 0.0), (0.72, 0.0), (1.64, 0.0), (2.56, 0.0)]
    for i, (cx, cy) in enumerate(x_centers):
        add_box(f"X_{i}", (cx, cy, t * 0.5), (u, x_len, t), mat_x, bevel=0.03)

    # 6 sarı 1 karosu (sağda, 3×2 dizilim)
    one_centers = [(3.95, 0.55), (4.92, 0.55), (3.95, -0.42), (4.92, -0.42), (3.95, -1.39), (4.92, -1.39)]
    # daha dengeli 2×3 yerleşim
    one_centers = [(3.95, 0.92), (4.90, 0.92), (3.95, 0.0), (4.90, 0.0), (3.95, -0.92), (4.90, -0.92)]
    for i, (cx, cy) in enumerate(one_centers):
        add_box(f"One_{i}", (cx, cy, t * 0.5), (u, u, t), mat_1, bevel=0.03)

    setup_studio_lights((0.3, 0.0, 0.5), radius=11.0)
    cam = add_camera((0.3, 0.0, 10.2), (0.3, 0.0, 0.0), ortho_scale=11.8)

    items = []
    for cx, cy in x2_centers:
        items.append({"text": "x²", "px": project_px(cam, (cx, cy, t + 0.01), res_x, res_y), "color": "#FFFFFF", "shape": "plain", "font_size": 46})
    for cx, cy in x_centers:
        items.append({"text": "x", "px": project_px(cam, (cx, cy, t + 0.01), res_x, res_y), "color": "#FFFFFF", "shape": "plain", "font_size": 42})
    for cx, cy in one_centers:
        items.append({"text": "1", "px": project_px(cam, (cx, cy, t + 0.01), res_x, res_y), "color": "#FFFFFF", "shape": "plain", "font_size": 36})

    (ASSETS_DIR / "g8_s11_labels.json").write_text(json.dumps({"items": items}, ensure_ascii=False, indent=2), encoding="utf-8")
    render_to("g8_s11_cebir_karo_3d_raw.png")


def main() -> None:
    build_g8_s1_tabela()
    build_g8_s2_citalar()
    build_g8_s3_masa_ortu()
    build_g8_s6_sera_saksilar()
    build_g8_s7_ahsap_kupler()
    build_g8_s8_kureler()
    build_g8_s9_dolaplar()
    build_g8_s11_cebir_karo()
    print("G8 Blender sahneleri tamamlandı.")


if __name__ == "__main__":
    main()
