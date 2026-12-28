#!/usr/bin/env python3
"""Blender 5.3 (bpy) parametrik 3B sahne üretici — 5. Sınıf S5 (radar tepeleri) ve S8 (güneş paneli sahası).

Çalıştırma:
  blender -b -P blender_uret.py
  python3 blender_etiketle.py
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

SCRIPT_DIR = Path(__file__).resolve().parent
DATA_PATH = SCRIPT_DIR / "data" / "g5_sinav.json"
ASSETS_DIR = SCRIPT_DIR / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_render_engine(samples: int = 48, res_x: int = 1400, res_y: int = 920) -> None:
    scene = bpy.context.scene
    # Hızlı ve temiz CPU Cycles + açık stüdyo ışığı (veya EEVEE)
    try:
        scene.render.engine = "BLENDER_EEVEE"
    except TypeError:
        scene.render.engine = "CYCLES"
    if scene.render.engine == "CYCLES":
        scene.cycles.device = "CPU"
        scene.cycles.samples = samples
        scene.cycles.use_denoising = False
    else:
        scene.eevee.taa_render_samples = samples
        if hasattr(scene.eevee, "use_shadows"):
            scene.eevee.use_shadows = True

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True

    # Saf beyaz stüdyo arka planı (baskı & fotokopi dostu!)
    world = bpy.data.worlds.new("StudioWhite")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        bg.inputs["Strength"].default_value = 0.55

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.15


def add_area_light(name: str, loc: tuple[float, float, float], energy: float, size: float, target: tuple[float, float, float]) -> None:
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = (1.0, 1.0, 1.0)
    lo = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(lo)
    lo.location = loc
    direction = Vector(target) - lo.location
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def make_material(
    name: str,
    rgba: tuple[float, float, float, float],
    roughness: float = 0.45,
    metallic: float = 0.0,
    specular: float = 0.4,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    return mat


def hex_rgba(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    # sRGB -> linear yaklaşık dönüşüm (Standard view transform ile tutarlı)
    def to_lin(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    return (to_lin(int(h[0:2], 16)), to_lin(int(h[2:4], 16)), to_lin(int(h[4:6], 16)), a)


def point_camera_at(cam_obj: bpy.types.Object, target: Vector) -> None:
    direction = target - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def project_px(cam_obj: bpy.types.Object, pt: Vector, res_x: int, res_y: int) -> list[float]:
    co = world_to_camera_view(bpy.context.scene, cam_obj, pt)
    return [round(co.x * res_x, 2), round((1.0 - co.y) * res_y, 2)]


def add_cylinder_between(p1: Vector, p2: Vector, radius: float, mat: bpy.types.Material, name: str) -> None:
    diff = p2 - p1
    dist = diff.length
    mid = (p1 + p2) * 0.5
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=dist, location=mid)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.to_track_quat("Z", "Y")
    obj.data.materials.append(mat)


def build_s5_radar_scene(spec: dict) -> None:
    """5. Sınıf Soru 5: İki tepedeki meteoroloji radar istasyonu ve kesişen menzil çemberleri."""
    clear_scene()
    res_x, res_y = 1400, 920
    set_render_engine(samples=48, res_x=res_x, res_y=res_y)

    # Temsilî oranlar (cetvelle ölçülerek cevabın okunmaması için gerçek 7:9:12 oranından bilinçli farklı!)
    r1 = 2.05
    r2 = 2.70
    d = 3.10
    xc = (d * d + r1 * r1 - r2 * r2) / (2.0 * d)
    yc = math.sqrt(max(r1 * r1 - xc * xc, 0.0))

    # Merkez ofset (sahneyi ortala)
    mid_x = (max(r1, d + r2) + min(-r1, d - r2)) * 0.5
    pA = Vector((0.0 - mid_x, 0.0, 0.0))
    pB = Vector((d - mid_x, 0.0, 0.0))
    pC = Vector((xc - mid_x, yc, 0.0))

    mat_base = make_material("GroundBase", hex_rgba("#E2E8F0"), roughness=0.92, specular=0.05)
    mat_base_rim = make_material("GroundRim", hex_rgba("#94A3B8"), roughness=0.80, specular=0.1)
    mat_hill_a = make_material("HillA", hex_rgba("#94A3B8"), roughness=0.88, specular=0.08)
    mat_hill_b = make_material("HillB", hex_rgba("#818CF8"), roughness=0.85, specular=0.08)
    mat_tower = make_material("Tower", hex_rgba("#F8FAFC"), roughness=0.35, specular=0.45)
    mat_teal = make_material("Teal", hex_rgba("#0F766E"), roughness=0.35, specular=0.45)
    mat_teal_soft = make_material("TealSoft", hex_rgba("#5EEAD4"), roughness=0.75, alpha=0.35)
    mat_indigo = make_material("Indigo", hex_rgba("#3730A3"), roughness=0.35, specular=0.45)
    mat_indigo_soft = make_material("IndigoSoft", hex_rgba("#A5B4FC"), roughness=0.75, alpha=0.32)
    mat_edge = make_material("TriEdge", hex_rgba("#0F172A"), roughness=0.42, specular=0.25)

    # Geniş beyaz-gri maket zemin tablası (kontrastlı kenarlık ile 3B hacim net!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.15, -0.15))
    plate = bpy.context.active_object
    plate.scale = (10.4, 7.2, 0.26)
    plate.data.materials.append(mat_base)

    # Koyu alt kenar kaidesi
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.15, -0.32))
    rim = bpy.context.active_object
    rim.scale = (10.6, 7.4, 0.10)
    rim.data.materials.append(mat_base_rim)

    # Çok hafif yüksekliğinde (z-fighting yok) pastel menzil daireleri
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r1, depth=0.015, location=(pA.x, pA.y, 0.002))
    disc1 = bpy.context.active_object
    disc1.data.materials.append(mat_teal_soft)

    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r2, depth=0.015, location=(pB.x, pB.y, 0.016))
    disc2 = bpy.context.active_object
    disc2.data.materials.append(mat_indigo_soft)

    # Belirgin çember halkaları (torus)
    bpy.ops.mesh.primitive_torus_add(
        major_segments=120, minor_segments=16, major_radius=r1, minor_radius=0.055,
        location=(pA.x, pA.y, 0.045),
    )
    ring1 = bpy.context.active_object
    ring1.data.materials.append(mat_teal)

    bpy.ops.mesh.primitive_torus_add(
        major_segments=120, minor_segments=16, major_radius=r2, minor_radius=0.055,
        location=(pB.x, pB.y, 0.045),
    )
    ring2 = bpy.context.active_object
    ring2.data.materials.append(mat_indigo)

    # Üçgen ABC kenar çubukları (kule taban hizasının hemen üstünde -> sıfır kopukluk!)
    z_tri = 0.095
    vA = Vector((pA.x, pA.y, z_tri))
    vB = Vector((pB.x, pB.y, z_tri))
    vC = Vector((pC.x, pC.y, z_tri))
    add_cylinder_between(vA, vB, 0.058, mat_edge, "Edge_AB")
    add_cylinder_between(vA, vC, 0.058, mat_edge, "Edge_AC")
    add_cylinder_between(vB, vC, 0.058, mat_edge, "Edge_BC")

    # Tepe tümsekleri + Radar kuleleri (A ve B merkezlerinde; üçgen çubuklarını örtmemesi için taban kompakt)
    for tag, pt, mat_dome, mat_hill in (("A", pA, mat_teal, mat_hill_a), ("B", pB, mat_indigo, mat_hill_b)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=18, radius=0.46, location=(pt.x, pt.y, -0.02))
        hill = bpy.context.active_object
        hill.scale = (1.0, 1.0, 0.24)
        hill.data.materials.append(mat_hill)
        bpy.ops.object.shade_smooth()

        # Silindirik kule gövdesi
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.13, depth=0.66, location=(pt.x, pt.y, 0.40))
        tower = bpy.context.active_object
        tower.data.materials.append(mat_tower)
        bpy.ops.object.shade_smooth()

        # Kule taban bileziği
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.17, depth=0.07, location=(pt.x, pt.y, 0.11))
        base_c = bpy.context.active_object
        base_c.data.materials.append(mat_dome)

        # Kule üst bileziği
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.15, depth=0.07, location=(pt.x, pt.y, 0.62))
        collar = bpy.context.active_object
        collar.data.materials.append(mat_dome)

        # Radome (küre kubbe)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=0.22, location=(pt.x, pt.y, 0.85))
        dome = bpy.context.active_object
        dome.data.materials.append(mat_dome)
        bpy.ops.object.shade_smooth()

    # Kesişim noktası C işaretçisi (üstte, belirgin koyu silindir + beyaz kubbe)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.19, depth=0.20, location=(pC.x, pC.y, 0.12))
    c_pin = bpy.context.active_object
    c_pin.data.materials.append(mat_edge)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=0.13, location=(pC.x, pC.y, 0.25))
    c_top = bpy.context.active_object
    c_top.data.materials.append(mat_tower)
    bpy.ops.object.shade_smooth()

    # Alt kesişim noktası küçük nötr işaretçi
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.10, depth=0.08, location=(pC.x, -pC.y, 0.06))
    c_bot = bpy.context.active_object
    c_bot.data.materials.append(mat_base_rim)

    # Aydınlatma (yumuşak stüdyo 3 nokta — zemin dokusunu ve gölgeleri net gösterir)
    add_area_light("KeyLight", (4.8, -5.8, 7.6), 720.0, 4.5, (0.0, 0.0, 0.2))
    add_area_light("FillLight", (-6.0, 2.5, 6.2), 340.0, 6.5, (0.0, 0.0, 0.2))
    add_area_light("TopLight", (0.0, 0.0, 10.0), 260.0, 7.5, (0.0, 0.0, 0.0))

    # Kamera: daha belirgin 3B derinlik + tüm çemberler/kuleler/kesişim %100 örtüşmesiz!
    cam_data = bpy.data.cameras.new("CamS5")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 9.55
    cam = bpy.data.objects.new("CamS5", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = Vector((0.0, -6.3, 7.2))
    point_camera_at(cam, Vector((0.0, 0.12, 0.14)))
    bpy.context.scene.camera = cam

    raw_out = ASSETS_DIR / "g5_s5_cemberler_3d_raw.png"
    bpy.context.scene.render.filepath = str(raw_out)
    bpy.ops.render.render(write_still=True)

    # Etiket koordinatları (A ve B kule alt-yanı, C pini üstü)
    labels = {
        "res_x": res_x,
        "res_y": res_y,
        "items": [
            {"text": spec["merkez1"], "px": project_px(cam, pA + Vector((-0.65, -0.58, 0.05)), res_x, res_y), "color": "#0F766E"},
            {"text": spec["merkez2"], "px": project_px(cam, pB + Vector((0.68, -0.58, 0.05)), res_x, res_y), "color": "#3730A3"},
            {"text": spec["kesisim_noktasi"], "px": project_px(cam, pC + Vector((0.0, 0.62, 0.22)), res_x, res_y), "color": "#0F172A"},
        ],
    }
    (ASSETS_DIR / "g5_s5_labels.json").write_text(json.dumps(labels, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[BLENDER] Rendered {raw_out.name}")


def build_s8_solar_scene(spec: dict) -> None:
    """5. Sınıf Soru 8: 7x12 güneş enerjisi paneli sahası (tam sayılabilir, sıfır oklüzyon)."""
    clear_scene()
    res_x, res_y = 1520, 960
    set_render_engine(samples=48, res_x=res_x, res_y=res_y)

    rows = int(spec["satir"])   # 7
    cols = int(spec["sutun"])   # 12
    cell = 1.0
    w_tot = cols * cell
    h_tot = rows * cell

    # Hangi hücre K / L / boş?
    cell_kind: dict[tuple[int, int], str] = {}
    for b in spec["bolgeler"]:
        for r in range(b["r0"], b["r0"] + b["satir"]):
            for c in range(b["c0"], b["c0"] + b["sutun"]):
                cell_kind[(r, c)] = b["etiket"]

    mat_frame_dark = make_material("GridBase", hex_rgba("#334155"), roughness=0.55, specular=0.2)
    mat_pad_empty = make_material("EmptyPad", hex_rgba("#F8FAFC"), roughness=0.82, specular=0.1)
    mat_bolt = make_material("Bolt", hex_rgba("#94A3B8"), roughness=0.4, metallic=0.6)
    mat_alu = make_material("Aluminum", hex_rgba("#CBD5E1"), roughness=0.28, metallic=0.85)
    mat_k_frame = make_material("KFrame", hex_rgba("#0F766E"), roughness=0.30, specular=0.5)
    mat_k_cell = make_material("KCell", hex_rgba("#0D9488"), roughness=0.20, metallic=0.15, specular=0.7)
    mat_l_frame = make_material("LFrame", hex_rgba("#1E1B4B"), roughness=0.30, specular=0.5)
    mat_l_cell = make_material("LCell", hex_rgba("#312E81"), roughness=0.22, metallic=0.18, specular=0.7)
    mat_grid_line = make_material("CellGridLine", hex_rgba("#E2E8F0"), roughness=0.4, specular=0.3)

    # Koyu alt ızgara tablası (her hücre arasında keskin koyu çizgi oluşturur!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.10))
    slab = bpy.context.active_object
    slab.scale = (w_tot + 0.34, h_tot + 0.34, 0.18)
    slab.data.materials.append(mat_frame_dark)

    # Alt beyaz kenar çerçevesi (temiz maket etkisi)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.22))
    outer = bpy.context.active_object
    outer.scale = (w_tot + 0.56, h_tot + 0.56, 0.08)
    outer.data.materials.append(mat_alu)

    def cell_center(r: int, c: int) -> tuple[float, float]:
        # r=0 üst satır (+Y), c=0 sol sütun (-X)
        x = (c - (cols - 1) * 0.5) * cell
        y = ((rows - 1) * 0.5 - r) * cell
        return x, y

    for r in range(rows):
        for c in range(cols):
            cx, cy = cell_center(r, c)
            kind = cell_kind.get((r, c), "EMPTY")

            # Taban birim kare (boş beton platform; her biri ayrı ve net!)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.01))
            pad = bpy.context.active_object
            pad.scale = (0.91, 0.91, 0.05)
            pad.data.materials.append(mat_pad_empty)

            if kind == "EMPTY":
                # Dört küçük köşe bağlantı noktası (boş panel yuvası hissi verir)
                for ox in (-0.30, 0.30):
                    for oy in (-0.30, 0.30):
                        bpy.ops.mesh.primitive_cylinder_add(
                            vertices=12, radius=0.032, depth=0.03, location=(cx + ox, cy + oy, 0.042)
                        )
                        b_obj = bpy.context.active_object
                        b_obj.data.materials.append(mat_bolt)
            else:
                f_mat = mat_k_frame if kind == "K" else mat_l_frame
                c_mat = mat_k_cell if kind == "K" else mat_l_cell

                # Panel gövdesi (çok hafif kalınlık, tam ortalı -> oklüzyon sıfır!)
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.13))
                frame = bpy.context.active_object
                frame.scale = (0.90, 0.90, 0.11)
                frame.data.materials.append(f_mat)

                # Alüminyum üst çerçeve kenarı
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.188))
                top_f = bpy.context.active_object
                top_f.scale = (0.88, 0.88, 0.022)
                top_f.data.materials.append(mat_alu)

                # Parlak fotovoltaik cam yüzey
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.205))
                glass = bpy.context.active_object
                glass.scale = (0.78, 0.78, 0.018)
                glass.data.materials.append(c_mat)

                # İnce çapraz/artı hücre çizgisi (fotokopide dahi güneş paneli dokusu!)
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.216))
                hline = bpy.context.active_object
                hline.scale = (0.78, 0.026, 0.008)
                hline.data.materials.append(mat_grid_line)

                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.216))
                vline = bpy.context.active_object
                vline.scale = (0.026, 0.78, 0.008)
                vline.data.materials.append(mat_grid_line)

    # Yumuşak stüdyo ışıkları
    add_area_light("KeyLight", (6.5, -7.5, 11.5), 1150.0, 7.5, (0.0, 0.0, 0.0))
    add_area_light("FillLight", (-7.5, 4.0, 9.5), 550.0, 9.5, (0.0, 0.0, 0.0))
    add_area_light("RimLight", (0.0, 5.0, 12.0), 320.0, 10.0, (0.0, 0.0, 0.0))

    # Kamera: Düz sıralı yüksek-açılı ORTOGRAFİK görünüm (3B derinlik + %100 eksiksiz sayılabilirlik!)
    cam_data = bpy.data.cameras.new("CamS8")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 13.4
    cam = bpy.data.objects.new("CamS8", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = Vector((0.0, -4.6, 11.9))
    point_camera_at(cam, Vector((0.0, -0.02, 0.08)))
    bpy.context.scene.camera = cam

    raw_out = ASSETS_DIR / "g5_s8_gunes_paneli_3d_raw.png"
    bpy.context.scene.render.filepath = str(raw_out)
    bpy.ops.render.render(write_still=True)

    # Bölge merkez etiketleri (K ve L)
    items = []
    for b in spec["bolgeler"]:
        r_mid = b["r0"] + (b["satir"] - 1) * 0.5
        c_mid = b["c0"] + (b["sutun"] - 1) * 0.5
        bx, by = cell_center(r_mid, c_mid)
        items.append({
            "text": b["etiket"],
            "px": project_px(cam, Vector((bx, by, 0.25)), res_x, res_y),
            "color": b["kenar"],
        })
    (ASSETS_DIR / "g5_s8_labels.json").write_text(
        json.dumps({"res_x": res_x, "res_y": res_y, "items": items}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"[BLENDER] Rendered {raw_out.name}")


def main() -> None:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    s5_spec = next(s["svg_spec"] for s in data["sorular"] if s["no"] == 5)
    s8_spec = next(s["svg_spec"] for s in data["sorular"] if s["no"] == 8)
    build_s5_radar_scene(s5_spec)
    build_s8_solar_scene(s8_spec)


if __name__ == "__main__":
    main()
