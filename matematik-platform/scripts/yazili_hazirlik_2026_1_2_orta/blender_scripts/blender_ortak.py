#!/usr/bin/env python3
"""Ortak Blender 5.3 (bpy) sahne, malzeme, kamera, ışık ve etiket projeksiyon yardımcıları."""

from __future__ import annotations

import math
from pathlib import Path
from typing import Iterable

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_render_engine(samples: int = 40, res_x: int = 1280, res_y: int = 800, transparent: bool = True) -> None:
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
    scene.render.film_transparent = transparent

    world = bpy.data.worlds.new("StudioLight")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        bg.inputs["Strength"].default_value = 0.62

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.10


def setup_studio_lights(target: tuple[float, float, float] = (0.0, 0.0, 0.8), radius: float = 8.0) -> None:
    add_area_light("KeyLight", (target[0] + radius * 0.75, target[1] - radius * 0.85, target[2] + radius * 0.95), 520.0, 5.5, target, (1.0, 0.98, 0.95))
    add_area_light("FillLight", (target[0] - radius * 0.85, target[1] - radius * 0.45, target[2] + radius * 0.65), 240.0, 6.5, target, (0.94, 0.97, 1.0))
    add_area_light("RimLight", (target[0] - radius * 0.15, target[1] + radius * 0.95, target[2] + radius * 0.80), 210.0, 5.0, target, (1.0, 1.0, 1.0))


def add_area_light(
    name: str,
    loc: tuple[float, float, float],
    energy: float,
    size: float,
    target: tuple[float, float, float],
    color: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> None:
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    bpy.context.collection.objects.link(lo)
    lo.location = loc
    direction = Vector(target) - lo.location
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def hex_rgba(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    def to_lin(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4
    return (to_lin(int(h[0:2], 16)), to_lin(int(h[2:4], 16)), to_lin(int(h[4:6], 16)), a)


def make_material(
    name: str,
    rgba: tuple[float, float, float, float],
    roughness: float = 0.42,
    metallic: float = 0.0,
    specular: float = 0.42,
    alpha: float = 1.0,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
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
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_camera(loc: tuple[float, float, float], target: tuple[float, float, float], lens: float = 50.0, ortho_scale: float | None = None) -> bpy.types.Object:
    cam_data = bpy.data.cameras.new("Camera")
    if ortho_scale is not None:
        cam_data.type = "ORTHO"
        cam_data.ortho_scale = ortho_scale
    else:
        cam_data.type = "PERSP"
        cam_data.lens = lens
    cam_obj = bpy.data.objects.new("Camera", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = loc
    direction = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam_obj
    bpy.context.view_layer.update()
    return cam_obj


def project_px(cam_obj: bpy.types.Object, pt: Vector | tuple[float, float, float], res_x: int, res_y: int) -> list[float]:
    bpy.context.view_layer.update()
    v = pt if isinstance(pt, Vector) else Vector(pt)
    co = world_to_camera_view(bpy.context.scene, cam_obj, v)
    return [round(co.x * res_x, 2), round((1.0 - co.y) * res_y, 2)]


def add_box(
    name: str,
    center: tuple[float, float, float],
    size: tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.0,
    rot_deg: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    obj.data.materials.append(mat)
    return obj


def add_cylinder_between(
    p1: Vector | tuple[float, float, float],
    p2: Vector | tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
    name: str,
    vertices: int = 24,
) -> bpy.types.Object:
    v1 = p1 if isinstance(p1, Vector) else Vector(p1)
    v2 = p2 if isinstance(p2, Vector) else Vector(p2)
    diff = v2 - v1
    dist = diff.length
    if dist < 1e-6:
        raise ValueError(f"{name}: zero length cylinder")
    mid = (v1 + v2) * 0.5
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=dist, location=mid)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.to_track_quat("Z", "Y")
    obj.data.materials.append(mat)
    return obj


def add_wireframe_box(
    name: str,
    origin: tuple[float, float, float],
    size: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
) -> None:
    ox, oy, oz = origin
    sx, sy, sz = size
    corners = [
        Vector((ox, oy, oz)),
        Vector((ox + sx, oy, oz)),
        Vector((ox + sx, oy + sy, oz)),
        Vector((ox, oy + sy, oz)),
        Vector((ox, oy, oz + sz)),
        Vector((ox + sx, oy, oz + sz)),
        Vector((ox + sx, oy + sy, oz + sz)),
        Vector((ox, oy + sy, oz + sz)),
    ]
    edges = [
        (0, 1), (1, 2), (2, 3), (3, 0),
        (4, 5), (5, 6), (6, 7), (7, 4),
        (0, 4), (1, 5), (2, 6), (3, 7),
    ]
    for i, (a, b) in enumerate(edges):
        add_cylinder_between(corners[a], corners[b], radius, mat, f"{name}_e{i}", vertices=12)


def add_ring(
    name: str,
    center: tuple[float, float, float],
    radius: float,
    tube_radius: float,
    mat: bpy.types.Material,
    segments: int = 96,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=radius,
        minor_radius=tube_radius,
        major_segments=segments,
        minor_segments=16,
        location=center,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def add_disc(
    name: str,
    center: tuple[float, float, float],
    radius: float,
    height: float,
    mat: bpy.types.Material,
    vertices: int = 96,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=height, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def add_sphere(
    name: str,
    center: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
    segments: int = 32,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=max(16, segments // 2), radius=radius, location=center)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def add_ground_plate(
    center: tuple[float, float, float],
    size_xy: tuple[float, float],
    thickness: float = 0.18,
    color_hex: str = "#EEF2F7",
    rim_hex: str = "#CBD5E1",
) -> None:
    mat_top = make_material("GroundPlate", hex_rgba(color_hex), roughness=0.92, specular=0.06)
    mat_rim = make_material("GroundRim", hex_rgba(rim_hex), roughness=0.78, specular=0.10)
    add_box("GroundTop", (center[0], center[1], center[2] - thickness * 0.5), (size_xy[0], size_xy[1], thickness), mat_top, bevel=0.03)
    add_box("GroundBottom", (center[0], center[1], center[2] - thickness - 0.03), (size_xy[0] + 0.12, size_xy[1] + 0.12, 0.06), mat_rim, bevel=0.02)


def render_to(filename: str) -> Path:
    out_path = ASSETS_DIR / filename
    bpy.context.scene.render.filepath = str(out_path)
    bpy.ops.render.render(write_still=True)
    return out_path
