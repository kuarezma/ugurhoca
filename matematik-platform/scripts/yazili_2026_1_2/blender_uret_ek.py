#!/usr/bin/env python3
"""Blender 5.3 (bpy) ilgi çekici 3B gerçek yaşam vinyetleri (ipucu sızdırmaz, baskı dostu).

Üretilenler (şeffaf arka plan -> saf beyaz birleştirme):
  - g5_s1_uydu_3d.png            (5. Sınıf S1: uzay gözlemevi & uydu)
  - g6_s2_findik_kaplari_3d.png  (6. Sınıf S2: fındık ezmesi kavanozları)
  - g6_s4_zeytinyagi_3d.png      (6. Sınıf S4: zeytinyağı işliği & opak tank)
  - g6_s5_deniz_feneri_3d.png    (6. Sınıf S5: deniz feneri & rulo halat)
"""

from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Vector

SCRIPT_DIR = Path(__file__).resolve().parent
ASSETS_DIR = SCRIPT_DIR / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render(res_x: int = 960, res_y: int = 640, samples: int = 40) -> None:
    scene = bpy.context.scene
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

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        bg.inputs["Strength"].default_value = 0.65

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.05


def hex_rgba(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    def lin(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4
    return (lin(int(h[0:2], 16)), lin(int(h[2:4], 16)), lin(int(h[4:6], 16)), a)


def mat(name: str, color: str, rough: float = 0.4, metal: float = 0.0, spec: float = 0.45, alpha: float = 1.0) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color, alpha)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "blend_method"):
            m.blend_method = "BLEND"
    return m


def add_light(name: str, loc: tuple[float, float, float], energy: float, size: float, target: tuple[float, float, float] = (0, 0, 0.5)) -> None:
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = (1.0, 0.99, 0.97)
    lo = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(lo)
    lo.location = loc
    lo.rotation_euler = (Vector(target) - lo.location).to_track_quat("-Z", "Y").to_euler()


def add_cam(loc: tuple[float, float, float], target: tuple[float, float, float], scale: float = 4.6) -> None:
    cd = bpy.data.cameras.new("Cam")
    cd.type = "ORTHO"
    cd.ortho_scale = scale
    co = bpy.data.objects.new("Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    co.rotation_euler = (Vector(target) - co.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = co


def render_to(name: str) -> None:
    out = ASSETS_DIR / name
    bpy.context.scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    print(f"[BLENDER] Rendered {name}")


def build_g5_satellite() -> None:
    """5. Sınıf S1: Minyatür uzay gözlemevi kubbesi ve yörüngede güneş panelli uydu."""
    clear_scene()
    setup_render()

    m_teal = mat("Teal", "#0F766E", rough=0.32)
    m_teal_bright = mat("TealBright", "#14B8A6", rough=0.22, metal=0.2, spec=0.7)
    m_indigo = mat("Indigo", "#3730A3", rough=0.30, metal=0.15)
    m_white = mat("White", "#CBD5E1", rough=0.45)
    m_dome = mat("Dome", "#64748B", rough=0.38, metal=0.2)
    m_silver = mat("Silver", "#94A3B8", rough=0.28, metal=0.82)
    m_gold = mat("Gold", "#F59E0B", rough=0.28, metal=0.78)
    m_slate = mat("Slate", "#1E293B", rough=0.45)

    # Minyatür yörünge/gezegen kavis tabanı
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.55, location=(-0.55, 0.0, -1.35))
    planet = bpy.context.active_object
    planet.data.materials.append(mat("Planet", "#94A3B8", rough=0.85, spec=0.1))
    bpy.ops.object.shade_smooth()

    # Gözlemevi kulesi & kubbesi
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.48, depth=0.68, location=(-0.65, 0.0, 0.35))
    obs = bpy.context.active_object
    obs.data.materials.append(m_white)
    bpy.ops.object.shade_smooth()

    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.52, depth=0.10, location=(-0.65, 0.0, 0.68))
    band = bpy.context.active_object
    band.data.materials.append(m_teal)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=0.48, location=(-0.65, 0.0, 0.72))
    dome = bpy.context.active_object
    dome.data.materials.append(m_dome)
    bpy.ops.object.shade_smooth()

    # Teleskop mercek namlusu (kubbenin içinden uzanır)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.13, depth=0.64, location=(-0.42, -0.22, 0.98), rotation=(0.35, 0.90, 0.0))
    scope = bpy.context.active_object
    scope.data.materials.append(m_slate)
    bpy.ops.object.shade_smooth()

    # Yörünge halkası (ince zarif kavis)
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=14, major_radius=1.72, minor_radius=0.025,
        location=(-0.10, 0.0, 0.78), rotation=(0.45, -0.35, 0.2),
    )
    orbit = bpy.context.active_object
    orbit.data.materials.append(mat("Orbit", "#94A3B8", rough=0.5))

    # Uydu (sağ üstte, hafif açılı)
    sat_pos = Vector((1.05, 0.0, 1.28))
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=sat_pos, rotation=(0.25, -0.35, 0.4))
    sat_body = bpy.context.active_object
    sat_body.scale = (0.42, 0.36, 0.48)
    sat_body.data.materials.append(m_gold)

    # Güneş kanatları (sağ/sol)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=sat_pos + Vector((sx * 0.68, -sx * 0.14, sx * 0.12)), rotation=(0.25, -0.35, 0.4))
        wing = bpy.context.active_object
        wing.scale = (0.72, 0.32, 0.04)
        wing.data.materials.append(m_teal_bright if sx == -1 else m_indigo)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=sat_pos + Vector((sx * 0.68, -sx * 0.14, sx * 0.12)), rotation=(0.25, -0.35, 0.4))
        frame = bpy.context.active_object
        frame.scale = (0.76, 0.36, 0.022)
        frame.data.materials.append(m_silver)

    # Çanak anten
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.18, location=sat_pos + Vector((-0.05, -0.26, -0.24)))
    dish = bpy.context.active_object
    dish.scale = (1.0, 0.35, 1.0)
    dish.rotation_euler = (0.4, 0.0, -0.4)
    dish.data.materials.append(m_white)
    bpy.ops.object.shade_smooth()

    # Küçük yıldız küreleri (neşe katar!)
    for pos, r in (((1.48, 0.2, 0.55), 0.065), ((-1.52, 0.1, 1.55), 0.055), ((0.25, 0.3, 1.72), 0.045)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=r, location=pos)
        st = bpy.context.active_object
        st.data.materials.append(m_gold)

    add_light("Key", (3.8, -4.5, 5.8), 620, 4.0, (0.1, 0, 0.85))
    add_light("Fill", (-4.2, -1.8, 3.8), 260, 5.0, (0.1, 0, 0.85))
    add_light("Rim", (0.5, 3.8, 4.5), 240, 4.5, (0.1, 0, 0.85))
    add_cam((0.1, -6.2, 2.35), (0.12, 0.0, 0.88), scale=4.15)
    render_to("g5_s1_uydu_3d_raw.png")


def build_g6_hazelnut_jars() -> None:
    """6. Sınıf S2: Sıcak ve şirin fındık ezmesi kavanozları (temsilî 3 kavanoz, ipucu sızdırmaz)."""
    clear_scene()
    setup_render()

    m_table = mat("Table", "#CBD5E1", rough=0.88, spec=0.1)
    m_spread = mat("Spread", "#5C2406", rough=0.40, spec=0.35)
    m_spread_light = mat("SpreadLight", "#7C3409", rough=0.42, spec=0.30)
    m_lid = mat("Lid", "#3730A3", rough=0.30, metal=0.25)
    m_lid_cork = mat("Cork", "#D97706", rough=0.72, spec=0.15)
    m_glass = mat("Glass", "#E0F2FE", rough=0.14, spec=0.75, alpha=0.20)
    m_label = mat("Label", "#FDE68A", rough=0.82, spec=0.08)
    m_nut = mat("Hazelnut", "#78350F", rough=0.48)
    m_wood = mat("Wood", "#D6A36C", rough=0.65)

    # Yuvarlak sunum tablası
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.92, depth=0.14, location=(0.0, 0.0, -0.07))
    tray = bpy.context.active_object
    tray.data.materials.append(m_table)

    # 3 özdeş sevimli kavanoz (farklı derinlikte — tabloda 8,4,3,6 veya 5 kap var, 3 temsili vinyet!)
    positions = [(-0.88, 0.12, 0.92), (0.02, -0.22, 1.0), (0.90, 0.16, 0.92)]
    for i, (px, py, sc) in enumerate(positions):
        h = 1.05 * sc
        r = 0.38 * sc
        # Ezme dolgusu
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 0.90, depth=h * 0.72, location=(px, py, h * 0.38))
        fill = bpy.context.active_object
        fill.data.materials.append(m_spread if i != 1 else m_spread_light)
        bpy.ops.object.shade_smooth()

        # Dış cam kavanoz
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=h, location=(px, py, h * 0.5))
        jar = bpy.context.active_object
        jar.data.materials.append(m_glass)
        bpy.ops.object.shade_smooth()

        # Krem şerit etiket (yazısız, temiz!)
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 1.015, depth=h * 0.28, location=(px, py, h * 0.44))
        lbl = bpy.context.active_object
        lbl.data.materials.append(m_label)

        # Kapak (ortadaki mantar/altın, yanlar indigo metal kapak)
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 0.88, depth=0.14 * sc, location=(px, py, h + 0.05 * sc))
        lid = bpy.context.active_object
        lid.data.materials.append(m_lid_cork if i == 1 else m_lid)
        bpy.ops.object.shade_smooth()

    # Ön tarafta 3 sevimli fındık ve yanında ayrı ahşap kaşık
    for hx, hy in ((-0.74, -0.78), (-0.48, -0.92), (-0.22, -0.78)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.105, location=(hx, hy, 0.10))
        nut = bpy.context.active_object
        nut.scale = (1.0, 0.9, 1.05)
        nut.data.materials.append(m_nut)
        bpy.ops.object.shade_smooth()

    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.038, depth=0.88, location=(0.56, -0.84, 0.06), rotation=(0.0, 1.57, -0.25))
    handle = bpy.context.active_object
    handle.data.materials.append(m_wood)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.11, location=(0.98, -0.95, 0.07))
    scoop = bpy.context.active_object
    scoop.scale = (1.35, 0.9, 0.45)
    scoop.rotation_euler = (0.0, 0.0, 0.35)
    scoop.data.materials.append(m_wood)
    bpy.ops.object.shade_smooth()

    add_light("Key", (4.0, -4.8, 5.5), 650, 4.2, (0, 0, 0.45))
    add_light("Fill", (-4.5, -2.0, 4.0), 300, 5.0, (0, 0, 0.45))
    add_light("Rim", (0.0, 4.2, 4.8), 260, 4.5, (0, 0, 0.45))
    add_cam((0.0, -5.8, 3.0), (0.0, -0.1, 0.46), scale=4.05)
    render_to("g6_s2_findik_kaplari_3d_raw.png")


def build_g6_olive_oil() -> None:
    """6. Sınıf S4: Opak çelik dinlendirme tankı, zeytinyağı şişesi ve taze zeytinler."""
    clear_scene()
    setup_render()

    m_base = mat("Base", "#CBD5E1", rough=0.88, spec=0.1)
    m_steel = mat("Steel", "#94A3B8", rough=0.44, metal=0.65, spec=0.4)
    m_steel_dark = mat("SteelDark", "#475569", rough=0.35, metal=0.7)
    m_oil = mat("OliveOil", "#CA8A04", rough=0.12, spec=0.85)
    m_bottle_cap = mat("Cap", "#14532D", rough=0.38)
    m_olive = mat("Olive", "#4D7C0F", rough=0.28, spec=0.55)
    m_indigo = mat("Accent", "#3730A3", rough=0.32)

    # Taş altlık
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.88, depth=0.14, location=(0.0, 0.0, -0.07))
    base = bpy.context.active_object
    base.data.materials.append(m_base)

    # Opak çelik dinlendirme tankı (doluluk seviyesi GÖRÜNMEZ -> ipucu sıfır!)
    tx, ty = -0.58, 0.12
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.68, depth=1.28, location=(tx, ty, 0.78))
    tank = bpy.context.active_object
    tank.data.materials.append(m_steel)
    bpy.ops.object.shade_smooth()

    # Konik üst kapak
    bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=0.70, radius2=0.18, depth=0.30, location=(tx, ty, 1.56))
    top_cone = bpy.context.active_object
    top_cone.data.materials.append(m_steel)
    bpy.ops.object.shade_smooth()

    # İndigo dekor şerit
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.695, depth=0.11, location=(tx, ty, 1.15))
    stripe = bpy.context.active_object
    stripe.data.materials.append(m_indigo)

    # 3 ayak
    for k in range(3):
        ang = k * (2 * math.pi / 3) + 0.5
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.06, depth=0.22, location=(tx + 0.48 * math.cos(ang), ty + 0.48 * math.sin(ang), 0.11))
        leg = bpy.context.active_object
        leg.data.materials.append(m_steel_dark)

    # Küçük musluk
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.05, depth=0.26, location=(tx + 0.68, ty - 0.18, 0.34), rotation=(0.0, 1.57, -0.25))
    tap = bpy.context.active_object
    tap.data.materials.append(m_steel_dark)

    # Yanında iki altın zeytinyağı şişesi
    for bx, by, sc in ((0.62, -0.18, 1.0), (1.16, 0.22, 0.86)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.24 * sc, depth=0.82 * sc, location=(bx, by, 0.41 * sc))
        body = bpy.context.active_object
        body.data.materials.append(m_oil)
        bpy.ops.object.shade_smooth()

        bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.24 * sc, radius2=0.095 * sc, depth=0.24 * sc, location=(bx, by, 0.94 * sc))
        shoulder = bpy.context.active_object
        shoulder.data.materials.append(m_oil)
        bpy.ops.object.shade_smooth()

        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.095 * sc, depth=0.26 * sc, location=(bx, by, 1.18 * sc))
        neck = bpy.context.active_object
        neck.data.materials.append(m_oil)
        bpy.ops.object.shade_smooth()

        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.105 * sc, depth=0.12 * sc, location=(bx, by, 1.34 * sc))
        cap = bpy.context.active_object
        cap.data.materials.append(m_bottle_cap)

    # Birkaç yeşil zeytin
    for ox, oy in ((0.22, -0.82), (0.44, -0.92), (0.86, -0.78)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.11, location=(ox, oy, 0.095))
        ol = bpy.context.active_object
        ol.scale = (1.2, 0.88, 0.88)
        ol.rotation_euler = (0.0, 0.0, 0.5)
        ol.data.materials.append(m_olive)
        bpy.ops.object.shade_smooth()

    add_light("Key", (4.2, -4.5, 5.8), 660, 4.2, (0.05, 0, 0.72))
    add_light("Fill", (-4.5, -2.0, 4.2), 300, 5.0, (0.05, 0, 0.72))
    add_light("Rim", (0.0, 4.0, 5.0), 280, 4.5, (0.05, 0, 0.72))
    add_cam((0.1, -6.0, 2.85), (0.08, 0.0, 0.72), scale=4.1)
    render_to("g6_s4_zeytinyagi_3d_raw.png")


def build_g6_lighthouse() -> None:
    """6. Sınıf S5: Kıyıdaki şirin deniz feneri ve yanında rulo halat."""
    clear_scene()
    setup_render()

    m_sea = mat("Sea", "#38BDF8", rough=0.18, spec=0.75)
    m_rock = mat("Rock", "#64748B", rough=0.88, spec=0.1)
    m_white = mat("White", "#F8FAFC", rough=0.35)
    m_red = mat("Red", "#DC2626", rough=0.34)
    m_dark = mat("Dark", "#1E293B", rough=0.45, metal=0.4)
    m_glow = mat("Glow", "#FEF08A", rough=0.15, spec=0.85)
    m_rope = mat("Rope", "#B45309", rough=0.78, spec=0.12)

    # Mavi deniz diski
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.95, depth=0.16, location=(0.0, 0.0, -0.08))
    sea = bpy.context.active_object
    sea.data.materials.append(m_sea)

    # Kayalık ada tümseği
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.05, location=(-0.38, 0.12, -0.08))
    rock = bpy.context.active_object
    rock.scale = (1.15, 0.95, 0.44)
    rock.data.materials.append(m_rock)
    bpy.ops.object.shade_smooth()

    # Çizgili fener kulesi (5 katlı: beyaz/kırmızı/beyaz/kırmızı/beyaz)
    lx, ly = -0.38, 0.12
    z0 = 0.30
    segs = [
        (0.46, 0.42, 0.34, m_white),
        (0.42, 0.38, 0.32, m_red),
        (0.38, 0.34, 0.32, m_white),
        (0.34, 0.30, 0.32, m_red),
        (0.30, 0.27, 0.26, m_white),
    ]
    z = z0
    for r1, r2, h, m in segs:
        bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r1, radius2=r2, depth=h, location=(lx, ly, z + h * 0.5))
        seg = bpy.context.active_object
        seg.data.materials.append(m)
        bpy.ops.object.shade_smooth()
        z += h

    # Balkon halkası
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.36, depth=0.07, location=(lx, ly, z + 0.02))
    balc = bpy.context.active_object
    balc.data.materials.append(m_dark)

    # Parlak fener cam odası
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.23, depth=0.26, location=(lx, ly, z + 0.18))
    lantern = bpy.context.active_object
    lantern.data.materials.append(m_glow)
    bpy.ops.object.shade_smooth()

    # Kırmızı kubbe çatı
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.29, radius2=0.03, depth=0.28, location=(lx, ly, z + 0.44))
    roof = bpy.context.active_object
    roof.data.materials.append(m_red)
    bpy.ops.object.shade_smooth()

    # Küçük rulo halat (sağ önde iskele kenarında!)
    rx, ry = 0.88, -0.45
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.46, depth=0.08, location=(rx, ry, 0.04))
    pier = bpy.context.active_object
    pier.data.materials.append(mat("Pier", "#E2E8F0", rough=0.82))
    for k in range(3):
        bpy.ops.mesh.primitive_torus_add(
            major_segments=48, minor_segments=14, major_radius=0.26, minor_radius=0.055,
            location=(rx, ry, 0.13 + k * 0.095),
        )
        coil = bpy.context.active_object
        coil.data.materials.append(m_rope)
        bpy.ops.object.shade_smooth()

    add_light("Key", (4.0, -4.5, 5.8), 640, 4.2, (0.0, 0, 0.9))
    add_light("Fill", (-4.5, -2.0, 4.2), 280, 5.0, (0.0, 0, 0.9))
    add_light("Rim", (0.2, 4.0, 4.8), 260, 4.5, (0.0, 0, 0.9))
    add_cam((0.1, -6.4, 2.9), (0.04, 0.0, 1.08), scale=5.05)
    render_to("g6_s5_deniz_feneri_3d_raw.png")


def main() -> None:
    build_g5_satellite()
    build_g6_hazelnut_jars()
    build_g6_olive_oil()
    build_g6_lighthouse()


if __name__ == "__main__":
    main()
