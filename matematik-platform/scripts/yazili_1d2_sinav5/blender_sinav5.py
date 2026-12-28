#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""5-8. sınıf 1. Dönem 2. Yazılıya Hazırlık Sınavı 5 — Blender 5.3.0 (Cycles Metal) 3B Sahneleri.

Kullanım:
  blender --background --factory-startup --python blender_sinav5.py -- <cikti_klasoru> [sahne ...]
"""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

BLENDER_ORTAK = "/Users/ugurmac/Desktop/ugurhoca/tasarim-onerileri/blender"
sys.path.insert(0, BLENDER_ORTAK)
import ortak
from ortak import (
    AMBER, AMBER_A, AMBER_K, BEYAZ, GRI, KIRMIZI, LACIVERT,
    MAVI, MAVI_A, MAVI_AA, MAVI_K, MOR, MOR_A, MOR_K,
    YESIL, YESIL_A, YESIL_AA, YESIL_K,
    box, cone, cubuk, cyl, finish, group, halka, levha, lin, mat, prizma, sifirla, sphere, yazi, yuvarlak,
    YAN, YUKSEKLIK,
)

ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT = ARGS[0]
SECILI = ARGS[1:] if len(ARGS) > 1 else None
os.makedirs(OUT, exist_ok=True)

# Özel kamera açıları (etiket ve sayıların net okunması için)
YUKSEKLIK.update({
    "s5_q1": 14, "s5_q2": 13, "s5_q3": 14, "s5_q4": 22,
    "s6_q1": 22, "s6_q2": 20, "s6_q3": 36, "s6_q4": 18, "s6_q5": 22, "s6_q6": 28,
    "s7_q1": 26, "s7_q2": 12, "s7_q3": 26, "s7_q4": 22, "s7_q5": 24, "s7_q6": 22, "s7_q7": 30,
    "s8_q1": 20, "s8_q2": 38, "s8_q3": 68, "s8_q4": 20, "s8_q10": 72, "s8_q11": 4,
})
YAN.update({
    "s5_q1": -4, "s5_q2": 0, "s5_q3": -8, "s5_q4": -14,
    "s6_q1": -12, "s6_q2": 0, "s6_q3": 0, "s6_q4": -8, "s6_q5": -8, "s6_q6": -16,
    "s7_q1": -10, "s7_q2": 0, "s7_q3": -28, "s7_q4": -14, "s7_q5": -22, "s7_q6": -26, "s7_q7": -24,
    "s8_q1": -4, "s8_q2": -6, "s8_q3": 0, "s8_q4": -6, "s8_q10": -6, "s8_q11": 0,
})

# Özel renkler
AHSAP = "#B87A4B"
AHSAP_K = "#8B5A2B"
AHSAP_A = "#DEB887"
KUM = "#F2D7A8"
SU = "#38BDF8"
SU_K = "#0284C7"
CAM = "#BAE6FD"
SIYAH = "#1E293B"
GRI_K = "#475569"
GRI_A = "#CBD5E1"
PEMBE = "#EC4899"
TURUNCU = "#EA580C"


def temiz_yazi(metin, loc, boy, color, rot=(math.radians(90), 0, 0)):
    """Öne dönük net kalın yazı."""
    t = yazi(metin, loc, boy, color, rot=rot)
    t.data.extrude = 0.015
    t.data.bevel_depth = 0.004
    return t


def zemin_plaka(w, d, h=0.22, color="#E2F4EA"):
    return box((0, 0, -h / 2), (w, d, h), color, bevel=0.06)


def tabela_on(metin_satirlar, loc, w, h, zemin=BEYAZ, cerceve=AHSAP_K, yazi_renk=LACIVERT, boy=0.38):
    """Kameraya yakın bakan dikey ahşap çerçeveli levha."""
    objs = []
    objs.append(box((0, 0, 0), (w + 0.16, 0.16, h + 0.16), cerceve, bevel=0.04))
    objs.append(box((0, -0.04, 0), (w, 0.11, h), zemin, bevel=0.02))
    n = len(metin_satirlar)
    for i, s in enumerate(metin_satirlar):
        off_z = ((n - 1) / 2 - i) * (boy * 1.45)
        sz = boy if i == n - 1 else boy * 0.72
        objs.append(temiz_yazi(s, (0, -0.105, off_z), sz, yazi_renk))
    return group(objs, loc)


def agac(loc, s=1.0):
    g = cyl((0, 0, 0.35 * s), 0.11 * s, 0.7 * s, AHSAP_K, bevel=0.01)
    k1 = cone((0, 0, 0.9 * s), 0.5 * s, 0.0, 0.9 * s, YESIL)
    k2 = cone((0, 0, 1.35 * s), 0.38 * s, 0.0, 0.75 * s, YESIL_A)
    return group([g, k1, k2], loc)


# ==================== 5. SINIF ====================

def s5_q1():
    """Fidan Dikme Kampanyası: tabela 24 306 050."""
    zemin_plaka(7.8, 3.6, 0.24, "#C7E9C0")
    for x, y, s in ((-3.0, 0.6, 0.85), (-2.1, 1.1, 0.65), (2.2, 1.0, 0.7), (3.1, 0.4, 0.9)):
        agac((x, y, 0), s)
    # İki ahşap direk + büyük tabela
    cyl((-1.8, 0.1, 1.2), 0.12, 2.4, AHSAP_K)
    cyl((1.8, 0.1, 1.2), 0.12, 2.4, AHSAP_K)
    tabela_on(["DİKİLEN FİDAN SAYISI", "24 306 050"], (0, 0.0, 2.0), 4.2, 1.55,
              zemin="#FFFBEB", cerceve=AHSAP, yazi_renk=LACIVERT, boy=0.58)
    # Sulama kabı
    cyl((2.8, -0.8, 0.42), 0.36, 0.84, MAVI)
    cubuk((2.45, -0.8, 0.3), (1.9, -0.8, 0.8), 0.08, MAVI_A)
    # Kürek
    cubuk((-2.9, -0.9, 0.05), (-2.5, -0.4, 1.25), 0.06, AHSAP)
    box((-2.95, -0.98, 0.22), (0.36, 0.06, 0.42), GRI_K, bevel=0.02, rot=(0.2, 0, 0.3))


def s5_q2():
    """Rüzgâr Santralleri: 3 eşit boyda türbin + levhalar."""
    zemin_plaka(10.0, 3.4, 0.24, "#BBF7D0")
    veriler = [("Poyraz", "8 475 320 kWh", -3.1), ("Meltem", "8 457 320 kWh", 0.0), ("Lodos", "8 475 230 kWh", 3.1)]
    for ad, val, x in veriler:
        # Eşit boyda türbin (beyaz zeminde net görünmesi için koyu arduvaz gövde/kanat)
        cyl((x, 0.65, 1.9), 0.12, 3.8, "#64748B", bevel=0.01)
        cone((x, 0.65, 0.2), 0.34, 0.18, 0.4, "#475569")
        hub = (x, 0.38, 3.7)
        sphere(hub, 0.22, MAVI_K)
        for deg in (20, 140, 260):
            a = math.radians(deg)
            bx = x + math.cos(a) * 0.82
            bz = 3.7 + math.sin(a) * 0.82
            box((bx, 0.34, bz), (1.55, 0.08, 0.20), "#94A3B8", bevel=0.02, rot=(0, -a, 0))
        # Levha
        tabela_on([ad, val], (x, -0.7, 0.72), 2.55, 1.05, zemin=BEYAZ, cerceve=MAVI, yazi_renk=LACIVERT, boy=0.33)


def s5_q3():
    """Teleferik Gezisi: 12 kabin, 8 yolcu/kabin."""
    zemin_plaka(8.4, 3.4, 0.24, "#E0F2FE")
    # İki dağ direği ve çelik halat
    box((-3.2, 0.6, 1.0), (0.28, 0.28, 2.0), GRI_K, bevel=0.03)
    box((3.2, 0.6, 1.65), (0.28, 0.28, 3.3), GRI_K, bevel=0.03)
    cubuk((-3.5, 0.6, 2.0), (3.5, 0.6, 3.25), 0.05, SIYAH)
    # 3 temsili renkli kabin (12 kabin ipucu olmasın diye sadece temsili 3 kabin)
    for t, col in ((0.24, KIRMIZI), (0.52, AMBER), (0.79, MAVI)):
        px = -3.5 + t * 7.0
        pz = 2.0 + t * 1.25
        cubuk((px, 0.6, pz), (px, 0.6, pz - 0.55), 0.03, SIYAH)
        box((px, 0.6, pz - 0.9), (0.72, 0.58, 0.72), col, bevel=0.08)
        box((px, 0.29, pz - 0.8), (0.52, 0.06, 0.34), CAM, bevel=0.01)
    # Küçük istasyon + tabela
    box((-2.5, -0.4, 0.6), (1.8, 1.1, 1.2), BEYAZ, bevel=0.04)
    box((-2.5, -0.4, 1.28), (2.1, 1.35, 0.22), MAVI_K, bevel=0.04)
    tabela_on(["Kabin sayısı: 12", "Kapasite: 8 yolcu"], (1.2, -0.75, 0.8), 3.3, 1.15,
              zemin="#FFFBEB", cerceve=MAVI_K, yazi_renk=LACIVERT, boy=0.35)


def s5_q4():
    """Mum Atölyesi: 6 mum - 250 TL paketi."""
    zemin_plaka(7.8, 3.8, 0.24, AHSAP_A)
    # Sol: mum kalıpları
    for x, col in ((-2.7, MOR_A), (-1.9, AMBER_A), (-1.1, MAVI_A)):
        cyl((x, 0.6, 0.65), 0.34, 1.3, col, bevel=0.03)
        cubuk((x, 0.6, 1.3), (x, 0.6, 1.52), 0.03, SIYAH)
    # Sağ: açık hediye kutusu içinde 6 mum
    box((1.5, 0.3, 0.1), (2.3, 1.4, 0.18), AHSAP, bevel=0.02)
    box((1.5, 0.95, 0.45), (2.3, 0.12, 0.72), AHSAP, bevel=0.02)
    box((1.5, -0.35, 0.45), (2.3, 0.12, 0.72), AHSAP, bevel=0.02)
    box((0.4, 0.3, 0.45), (0.12, 1.4, 0.72), AHSAP, bevel=0.02)
    box((2.6, 0.3, 0.45), (0.12, 1.4, 0.72), AHSAP, bevel=0.02)
    renkler = [KIRMIZI, AMBER, YESIL, MAVI, MOR, TURUNCU]
    for i, col in enumerate(renkler):
        cx = 0.8 + (i % 3) * 0.7
        cy = 0.0 + (i // 3) * 0.6
        cyl((cx, cy, 0.58), 0.2, 0.88, col, bevel=0.02)
        cubuk((cx, cy, 1.02), (cx, cy, 1.18), 0.02, SIYAH)
    tabela_on(["6 mum - 250 TL"], (1.5, -1.05, 0.58), 2.7, 0.78, zemin=BEYAZ, cerceve=AMBER_K, yazi_renk=LACIVERT, boy=0.35)


# ==================== 6. SINIF ====================

def s6_q1():
    """Deniz Kaplumbağası İzleme Merkezi: 82,407 kg."""
    zemin_plaka(8.0, 3.8, 0.22, KUM)
    # Deniz kenarı şeridi
    box((0, 1.4, -0.09), (8.0, 1.1, 0.2), SU, bevel=0.04)
    # Ölçüm platformu + kaplumbağa
    box((-1.3, -0.1, 0.16), (2.8, 2.0, 0.32), GRI_A, bevel=0.06)
    # Kaplumbağa kabuğu
    o = sphere((-1.3, -0.1, 0.55), 0.78, YESIL_K)
    o.scale = (1.15, 0.9, 0.55)
    bpy.ops.object.transform_apply(scale=True)
    # Kafa ve yüzgeçler
    sphere((-0.25, -0.1, 0.56), 0.28, YESIL_A)
    for px, py, rz in ((-0.7, -0.82, -0.5), (-0.7, 0.62, 0.5), (-2.0, -0.75, 0.4), (-2.0, 0.55, -0.4)):
        f = sphere((px, py, 0.42), 0.28, YESIL_A)
        f.scale = (1.45, 0.55, 0.28)
        f.rotation_euler = (0, 0, rz)
        bpy.ops.object.transform_apply(scale=True)
    # Levha
    tabela_on(["Kütle: 82,407 kg"], (2.0, -0.4, 0.95), 3.3, 1.0, zemin=BEYAZ, cerceve=TURUNCU, yazi_renk=LACIVERT, boy=0.42)


def s6_q2():
    """Dron Gösterisi: 3/4, 0,8, 17/20 (doluluk çubuğu yok)."""
    zemin_plaka(9.2, 3.6, 0.22, "#334155")
    dronlar = [(AMBER, "Sarı", "0,8", -2.9), (MAVI, "Mavi", "3/4", 0.0), (YESIL, "Yeşil", "17/20", 2.9)]
    for col, ad, lbl, x in dronlar:
        # Gövde + 4 kol + 4 pervane (hepsi aynı boy; sıra bilerek karışık!)
        box((x, 0.35, 0.85), (0.85, 0.55, 0.26), col, bevel=0.06)
        for dx, dy in ((-0.65, -0.48), (0.65, -0.48), (-0.65, 0.48), (0.65, 0.48)):
            cubuk((x, 0.35, 0.85), (x + dx, 0.35 + dy, 0.92), 0.055, GRI_A)
            cyl((x + dx, 0.35 + dy, 1.0), 0.32, 0.04, col, bevel=0.01)
            cyl((x + dx, 0.35 + dy, 1.03), 0.06, 0.08, SIYAH)
        # Ayaklar
        box((x - 0.35, 0.35, 0.45), (0.06, 0.6, 0.06), SIYAH, bevel=0.01)
        box((x + 0.35, 0.35, 0.45), (0.06, 0.6, 0.06), SIYAH, bevel=0.01)
        cubuk((x - 0.35, 0.35, 0.72), (x - 0.35, 0.35, 0.45), 0.04, SIYAH)
        cubuk((x + 0.35, 0.35, 0.72), (x + 0.35, 0.35, 0.45), 0.04, SIYAH)
        tabela_on([ad, lbl], (x, -0.95, 0.6), 1.95, 0.96, zemin=BEYAZ, cerceve=col, yazi_renk=LACIVERT, boy=0.38)


def s6_q3():
    """Heykel Kulübü: 2 masa, kil blokları bölünmemiş, 4 & 5 tabure."""
    zemin_plaka(9.4, 3.8, 0.22, "#FEF3C7")
    # Masa 1: 7 kg - 4 öğrenci
    box((-2.4, 0.35, 0.72), (2.7, 1.5, 0.14), AHSAP, bevel=0.03)
    for lx in (-3.5, -1.3):
        for ly in (-0.25, 0.95):
            cyl((lx, ly, 0.35), 0.06, 0.7, AHSAP_K)
    box((-2.4, 0.35, 1.12), (1.05, 0.75, 0.66), "#C27D55", bevel=0.08)
    for tx, ty in ((-3.3, -0.65), (-2.7, -0.65), (-2.1, -0.65), (-1.5, -0.65)):
        cyl((tx, ty, 0.38), 0.2, 0.08, TURUNCU, bevel=0.02)
        cyl((tx, ty, 0.18), 0.05, 0.34, GRI_K)
    tabela_on(["1. Grup: 7 kg", "4 öğrenci"], (-2.4, -1.55, 0.58), 2.95, 1.05, zemin=BEYAZ, cerceve=TURUNCU, yazi_renk=LACIVERT, boy=0.39)

    # Masa 2: 8 kg - 5 öğrenci
    box((2.4, 0.35, 0.72), (3.0, 1.5, 0.14), AHSAP, bevel=0.03)
    for lx in (1.15, 3.65):
        for ly in (-0.25, 0.95):
            cyl((lx, ly, 0.35), 0.06, 0.7, AHSAP_K)
    box((2.4, 0.35, 1.16), (1.15, 0.75, 0.74), "#C27D55", bevel=0.08)
    for tx in (1.2, 1.8, 2.4, 3.0, 3.6):
        cyl((tx, -0.65, 0.38), 0.2, 0.08, MAVI, bevel=0.02)
        cyl((tx, -0.65, 0.18), 0.05, 0.34, GRI_K)
    tabela_on(["2. Grup: 8 kg", "5 öğrenci"], (2.4, -1.55, 0.58), 2.95, 1.05, zemin=BEYAZ, cerceve=MAVI, yazi_renk=LACIVERT, boy=0.39)


def s6_q4():
    """Bisiklet Turu: Parkur 120 km, 1. gün 2/5, 2. gün %35, 3. gün ?."""
    zemin_plaka(8.8, 3.6, 0.22, "#DCFCE7")
    # Göl şeridi ve bisiklet yolu
    box((0, 1.25, -0.08), (8.8, 1.1, 0.2), SU, bevel=0.03)
    box((0, -0.3, 0.01), (8.8, 1.25, 0.06), "#CBD5E1", bevel=0.02)
    agac((-3.5, 0.45, 0), 0.85)
    agac((3.5, 0.45, 0), 0.8)
    # Stilize bisiklet (solda)
    for wx in (-2.5, -1.0):
        halka((wx, -0.35, 0.45), 0.42, 0.06, SIYAH, rot=(math.radians(90), 0, 0))
    cubuk((-2.5, -0.35, 0.45), (-1.85, -0.35, 0.95), 0.045, TURUNCU)
    cubuk((-1.85, -0.35, 0.95), (-1.2, -0.35, 0.95), 0.045, TURUNCU)
    cubuk((-1.2, -0.35, 0.95), (-1.0, -0.35, 0.45), 0.045, TURUNCU)
    cubuk((-2.5, -0.35, 0.45), (-1.75, -0.35, 0.45), 0.045, TURUNCU)
    cubuk((-1.75, -0.35, 0.45), (-1.85, -0.35, 0.95), 0.045, TURUNCU)
    cubuk((-1.75, -0.35, 0.45), (-1.2, -0.35, 0.95), 0.045, TURUNCU)
    # Bilgi panosu
    cyl((1.6, 0.1, 0.9), 0.09, 1.8, AHSAP_K)
    tabela_on(["Parkur: 120 km", "1. gün: 2/5", "2. gün: %35", "3. gün: ?"], (1.6, -0.25, 1.48), 3.6, 2.25,
              zemin=BEYAZ, cerceve=TURUNCU, yazi_renk=LACIVERT, boy=0.38)


def s6_q5():
    """Müzik Mağazası: flüt 640 TL (%25 indirim), tel paketi 72,50 TL."""
    zemin_plaka(8.4, 3.6, 0.22, AHSAP_A)
    # Flüt standı
    cyl((-1.7, 0.3, 0.45), 0.1, 0.9, AHSAP_K)
    cyl((-1.7, 0.3, 0.08), 0.5, 0.12, AHSAP_K)
    cyl((-1.7, 0.3, 0.95), 0.09, 2.9, "#EAB308", rot=(0, math.radians(82), 0), bevel=0.01)
    for k in (-0.8, -0.45, -0.1, 0.25, 0.6):
        cyl((-1.7 + k, 0.22, 0.95 + k * 0.14), 0.04, 0.05, SIYAH, rot=(math.radians(90), 0, 0), bevel=0.005)
    tabela_on(["Flüt: 640 TL", "%25 indirim"], (-1.7, -0.8, 0.6), 2.7, 0.98, zemin=BEYAZ, cerceve=KIRMIZI, yazi_renk=LACIVERT, boy=0.35)
    # 3 gitar teli paketi
    for i, col in enumerate((MAVI, YESIL, MOR)):
        box((1.3 + i * 0.85, 0.3, 0.65), (0.68, 0.16, 0.98), col, bevel=0.04)
        halka((1.3 + i * 0.85, 0.2, 0.65), 0.2, 0.025, BEYAZ, rot=(math.radians(90), 0, 0))
    tabela_on(["Tanesi 72,50 TL"], (2.15, -0.8, 0.56), 2.8, 0.78, zemin=BEYAZ, cerceve=TURUNCU, yazi_renk=LACIVERT, boy=0.34)


def s6_q6():
    """Maket Tren Hattı: düz kapalı ray, 1 tur 6 m, 1 ray 25 cm."""
    zemin_plaka(8.4, 4.4, 0.22, "#DCFCE7")
    # Kesintisiz oval ray (sayılabilir ek yeri yok!)
    pts_outer, pts_inner = [], []
    for k in range(64):
        a = 2 * math.pi * k / 64
        pts_outer.append((3.2 * math.cos(a), 1.45 * math.sin(a), 0.06))
        pts_inner.append((2.75 * math.cos(a), 1.05 * math.sin(a), 0.06))
    for i in range(64):
        j = (i + 1) % 64
        cubuk(pts_outer[i], pts_outer[j], 0.055, GRI_K)
        cubuk(pts_inner[i], pts_inner[j], 0.055, GRI_K)
    # İstasyon ve ağaçlar
    box((-0.6, 0.1, 0.55), (1.7, 1.0, 1.1), "#FEF3C7", bevel=0.04)
    box((-0.6, 0.1, 1.22), (1.95, 1.25, 0.26), KIRMIZI, bevel=0.04)
    agac((1.3, 0.35, 0), 0.75)
    agac((-2.1, 0.1, 0), 0.7)
    # Lokomotif
    box((0.9, -1.25, 0.36), (1.15, 0.52, 0.45), KIRMIZI, bevel=0.06)
    box((0.65, -1.25, 0.72), (0.55, 0.5, 0.42), MAVI_K, bevel=0.04)
    cyl((1.28, -1.25, 0.72), 0.11, 0.35, SIYAH)
    tabela_on(["Bir tur: 6 m", "Bir ray: 25 cm"], (0, -2.25, 0.62), 3.9, 1.05, zemin=BEYAZ, cerceve=TURUNCU, yazi_renk=LACIVERT, boy=0.39)


# ==================== 7. SINIF ====================

def s7_q1():
    """Terzi Atölyesi: 18 m kumaş topu, 3/4 m önlük, 1,5 m örtü."""
    zemin_plaka(8.6, 3.8, 0.22, AHSAP_A)
    # Kumaş topu
    cyl((-2.3, 0.35, 0.58), 0.48, 1.9, MOR, rot=(math.radians(90), 0, 0.15), bevel=0.03)
    box((-1.6, -0.35, 0.06), (1.4, 0.9, 0.08), MOR_A, bevel=0.02)
    tabela_on(["18 m"], (-2.3, -0.95, 0.55), 1.5, 0.7, zemin=BEYAZ, cerceve=MOR, yazi_renk=LACIVERT, boy=0.38)
    # Katlanmış önlük
    box((0.35, 0.35, 0.22), (1.25, 1.0, 0.38), AMBER, bevel=0.06)
    tabela_on(["Önlük: 3/4 m"], (0.35, -0.95, 0.55), 2.35, 0.7, zemin=BEYAZ, cerceve=AMBER_K, yazi_renk=LACIVERT, boy=0.32)
    # Masa örtüsü
    box((2.7, 0.35, 0.26), (1.45, 1.15, 0.46), MAVI_A, bevel=0.06)
    tabela_on(["Örtü: 1,5 m"], (2.7, -0.95, 0.55), 2.35, 0.7, zemin=BEYAZ, cerceve=MAVI, yazi_renk=LACIVERT, boy=0.32)


def s7_q2():
    """Dalgıcın Rotası: 0 m yüzey, −4,5 m dalgıç, ? batık."""
    # Deniz kesiti (saydam olmayan temiz açık mavi arka blok)
    box((0, 0.3, 2.1), (6.4, 0.5, 4.2), "#0EA5E9", bevel=0.08)
    box((0, 0.3, 4.25), (6.6, 0.7, 0.22), "#BAE6FD", bevel=0.05)  # yüzey
    box((0, 0.3, 0.12), (6.6, 0.75, 0.3), KUM, bevel=0.05)       # dip
    # Dalgıç figürü
    sphere((-0.6, -0.05, 2.65), 0.24, AMBER)
    box((-0.6, -0.05, 2.15), (0.32, 0.22, 0.65), MOR_K, bevel=0.08)
    cyl((-0.82, -0.05, 2.15), 0.1, 0.46, GRI_A)
    # Batık gemi
    box((0.5, -0.05, 0.55), (1.7, 0.5, 0.55), AHSAP_K, bevel=0.06, rot=(0, -0.15, 0))
    cyl((0.25, -0.05, 1.0), 0.06, 0.75, AHSAP, rot=(0, -0.2, 0))
    # Etiketler (ölçek çizgisi yok!)
    tabela_on(["0 m"], (2.25, -0.25, 4.2), 1.35, 0.65, zemin=BEYAZ, cerceve=MAVI_K, yazi_renk=LACIVERT, boy=0.34)
    tabela_on(["−4,5 m"], (2.25, -0.25, 2.4), 1.65, 0.65, zemin=BEYAZ, cerceve=MOR, yazi_renk=LACIVERT, boy=0.34)
    tabela_on(["?"], (2.25, -0.25, 0.65), 1.25, 0.65, zemin=BEYAZ, cerceve=KIRMIZI, yazi_renk=KIRMIZI, boy=0.38)


def s7_q3():
    """Zar Kutusu: TAM 5 × 4 × 3 saydam prizma, toplam TAM 10 eş zar (ortak köşe zarı!)."""
    nx, ny, nz = 5, 4, 3
    s = 0.85
    # Taban plakası
    box(((nx - 1) * s / 2, (ny - 1) * s / 2, -0.08), (nx * s + 0.3, ny * s + 0.3, 0.14), "#EDE9FE", bevel=0.04)
    # Saydam kutu kenar çubukları (tam çerçeve)
    x0, x1 = -s / 2, (nx - 0.5) * s
    y0, y1 = -s / 2, (ny - 0.5) * s
    z0, z1 = 0.0, nz * s
    corners = [
        (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
        (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1),
    ]
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (7, 4), (0, 4), (1, 5), (2, 6), (3, 7)):
        cubuk(corners[a], corners[b], 0.032, MOR_K)

    # TAM 10 eş zar: köşe (0,0,0) ortak; +4 X ekseni + 3 Y ekseni + 2 Z ekseni
    coords = set()
    for i in range(nx):
        coords.add((i, 0, 0))
    for j in range(ny):
        coords.add((0, j, 0))
    for k in range(nz):
        coords.add((0, 0, k))
    assert len(coords) == 10, f"Zar sayısı {len(coords)} != 10"
    for (i, j, k) in sorted(coords):
        col = AMBER if (i, j, k) == (0, 0, 0) else (MAVI_A if j == 0 and k == 0 else (YESIL_A if i == 0 and k == 0 else MOR_A))
        # Düzgün zar küpü (köşe ortak zarı hafif sıcak amber vurgulu; tümü sayılabilir)
        loc = (i * s, j * s, k * s + s / 2)
        box(loc, (s * 0.94, s * 0.94, s * 0.94), col, bevel=0.07)
        # Üst yüze küçük zar noktası (1 nokta)
        sphere((loc[0], loc[1], loc[2] + s * 0.47), 0.065, BEYAZ)


def s7_q4():
    """Ayakkabı Kutusu: Spor (30×20×12) ve Bot (30×20×?)."""
    zemin_plaka(8.6, 3.6, 0.22, "#F5F3FF")
    # Spor kutu (1 birim = 10 cm -> 3.0 × 2.0 × 1.2)
    box((-2.1, 0.2, 0.6), (2.7, 1.8, 1.2), "#D97706", bevel=0.05)
    box((-2.1, 0.2, 1.22), (2.8, 1.9, 0.16), "#B45309", bevel=0.04)
    tabela_on(["Spor", "30 cm × 20 cm", "h = 12 cm"], (-2.1, -1.05, 0.72), 3.05, 1.42, zemin=BEYAZ, cerceve=AMBER_K, yazi_renk=LACIVERT, boy=0.36)
    # Bot kutusu (daha yüksek: h = 1.5 -> ölçekli)
    box((2.1, 0.2, 0.75), (2.7, 1.8, 1.5), MOR, bevel=0.05)
    box((2.1, 0.2, 1.52), (2.8, 1.9, 0.16), MOR_K, bevel=0.04)
    tabela_on(["Bot", "30 cm × 20 cm", "h = ?"], (2.1, -1.05, 0.72), 3.05, 1.42, zemin=BEYAZ, cerceve=MOR, yazi_renk=LACIVERT, boy=0.36)


def s7_q5():
    """Akvaryum: 50×40×30 cm boş cam akvaryum + 750 cm³ sürahi."""
    zemin_plaka(8.8, 3.8, 0.22, AHSAP_A)
    # Akvaryum taban çakılı
    box((-1.3, 0.2, 0.12), (3.4, 2.4, 0.22), KUM, bevel=0.04)
    # Cam duvarlar (alpha düşük, net kenar çerçevesi)
    w, d, h = 3.5, 2.5, 2.1
    cx, cy = -1.3, 0.2
    corners = [
        (cx - w / 2, cy - d / 2, 0), (cx + w / 2, cy - d / 2, 0),
        (cx + w / 2, cy + d / 2, 0), (cx - w / 2, cy + d / 2, 0),
        (cx - w / 2, cy - d / 2, h), (cx + w / 2, cy - d / 2, h),
        (cx + w / 2, cy + d / 2, h), (cx - w / 2, cy + d / 2, h),
    ]
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (7, 4), (0, 4), (1, 5), (2, 6), (3, 7)):
        cubuk(corners[a], corners[b], 0.04, MAVI_K)
    # Etiketler (kenar çizgisinden tamamen ayrık!)
    levha("50 cm", (cx, cy - d / 2 - 0.52, 0.22), 0.36, BEYAZ, LACIVERT)
    levha("40 cm", (cx + w / 2 + 0.85, cy - 0.15, 0.28), 0.36, BEYAZ, LACIVERT)
    levha("30 cm", (cx - w / 2 - 0.72, cy, h / 2), 0.36, BEYAZ, LACIVERT)
    # Sürahi
    cyl((2.6, 0.1, 0.8), 0.56, 1.55, SU, bevel=0.06)
    halka((3.16, 0.1, 0.85), 0.35, 0.06, CAM, rot=(math.radians(90), 0, 0))
    tabela_on(["750 cm³"], (2.6, -0.95, 0.55), 2.1, 0.72, zemin=BEYAZ, cerceve=SU_K, yazi_renk=LACIVERT, boy=0.35)


def s7_q6():
    """Hoparlör Kaplama: 30×20×50 cm prizma (ön kumaş, yan/üst ahşap)."""
    zemin_plaka(7.2, 3.6, 0.22, "#F1F5F9")
    # Ana ahşap gövde (oranlı: 1.5 × 1.0 × 2.5)
    box((0, 0.2, 1.25), (1.5, 1.0, 2.5), AHSAP, bevel=0.05)
    # Ön koyu kumaş panel
    box((0, -0.32, 1.25), (1.36, 0.06, 2.34), SIYAH, bevel=0.03)
    # Hoparlör konileri
    halka((0, -0.36, 1.75), 0.34, 0.05, GRI_A, rot=(math.radians(90), 0, 0))
    cyl((0, -0.36, 1.75), 0.29, 0.04, GRI_K, rot=(math.radians(90), 0, 0), bevel=0.01)
    halka((0, -0.36, 0.82), 0.46, 0.06, GRI_A, rot=(math.radians(90), 0, 0))
    cyl((0, -0.36, 0.82), 0.40, 0.04, GRI_K, rot=(math.radians(90), 0, 0), bevel=0.01)
    # Boyut etiketleri (kutu dışında tamamen görünür!)
    levha("30 cm", (0, -0.95, 0.24), 0.38, BEYAZ, LACIVERT)
    levha("20 cm", (1.85, -0.25, 0.32), 0.38, BEYAZ, LACIVERT)
    levha("50 cm", (-1.62, -0.1, 1.35), 0.38, BEYAZ, LACIVERT)


def s7_q7():
    """Buz Pisti: 40 m × 20 m, buz kalınlığı 5 cm."""
    zemin_plaka(8.4, 4.4, 0.22, "#E2E8F0")
    # Buz pisti (beyaz zeminde net ayrılan açık buz mavisi)
    box((-0.6, 0.2, 0.22), (5.0, 2.6, 0.32), "#BAE6FD", bevel=0.06)
    # Kenar bariyerleri
    box((-0.6, 1.55, 0.42), (5.15, 0.14, 0.42), "#64748B", bevel=0.02)
    box((-3.15, 0.2, 0.42), (0.14, 2.75, 0.42), "#64748B", bevel=0.02)
    # Pist üstünde küçük çizgiler
    box((-0.6, 0.2, 0.39), (0.08, 2.5, 0.02), KIRMIZI, bevel=0.0)
    # Buz bakım aracı (küçük)
    box((1.05, 0.65, 0.62), (0.85, 0.55, 0.48), MAVI, bevel=0.05)
    box((0.8, 0.65, 0.94), (0.35, 0.46, 0.28), BEYAZ, bevel=0.03)
    # Etiketler
    levha("40 m", (-0.6, -1.45, 0.24), 0.38, BEYAZ, LACIVERT)
    levha("20 m", (-3.75, 0.2, 0.24), 0.38, BEYAZ, LACIVERT)
    # Sağda büyütülmüş buz kesiti
    box((3.0, -0.35, 0.52), (1.4, 1.2, 0.44), "#7DD3FC", bevel=0.03)
    box((3.0, -0.35, 0.18), (1.4, 1.2, 0.24), "#64748B", bevel=0.02)
    tabela_on(["Kalınlık: 5 cm"], (3.0, -1.35, 0.58), 2.7, 0.80, zemin=BEYAZ, cerceve=SU_K, yazi_renk=LACIVERT, boy=0.35)


# ==================== 8. SINIF ====================

def s8_q1():
    """Çiçekçi Vazosu: TAM 3 kırmızı gül, 2 sarı lale, 4 beyaz papatya (9 sayılabilir çiçek)."""
    zemin_plaka(6.8, 3.2, 0.22, AHSAP_A)
    # Geniş vazo
    cyl((0, 0.0, 0.72), 0.72, 1.44, CAM, bevel=0.08)
    # 9 sap ve çiçek: net ayrılmış yay (0'dan 180'e yelpaze)
    cicekler = [
        ("p", -1.55, 2.25), ("g", -1.05, 2.65), ("l", -0.52, 2.85),
        ("p", -0.1, 2.32), ("g", 0.32, 2.95), ("p", 0.78, 2.55),
        ("l", 1.18, 2.82), ("g", 1.55, 2.38), ("p", 0.1, 1.98),
    ]
    assert sum(1 for c in cicekler if c[0] == "g") == 3
    assert sum(1 for c in cicekler if c[0] == "l") == 2
    assert sum(1 for c in cicekler if c[0] == "p") == 4
    for i, (tur, tx, tz) in enumerate(cicekler):
        ty = -0.25 if i % 2 == 0 else 0.22
        cubuk((tx * 0.2, ty * 0.2, 0.3), (tx, ty, tz), 0.045, YESIL_K)
        if tur == "g":
            sphere((tx, ty, tz + 0.1), 0.26, KIRMIZI)
        elif tur == "l":
            cone((tx, ty, tz + 0.12), 0.24, 0.14, 0.34, AMBER)
        else:
            sphere((tx, ty, tz + 0.08), 0.11, AMBER_A)
            for k in range(6):
                a = math.radians(k * 60)
                sphere((tx + 0.2 * math.cos(a), ty + 0.06, tz + 0.08 + 0.2 * math.sin(a)), 0.1, BEYAZ)


def s8_q2():
    """Bardak Altlığı: kare mantar altlıklar 0,81 dm² ve 2,25 dm²."""
    zemin_plaka(8.4, 4.0, 0.22, AHSAP_A)
    # Küçük altlık (0.9×0.9 ölçek -> 1.5×1.5)
    box((-2.1, -0.1, 0.1), (1.7, 1.7, 0.18), "#C68642", bevel=0.05)
    # Bardak arkasında kenarda (etiketi kapatmaz!)
    cyl((-2.1, 1.15, 0.55), 0.38, 1.1, SU, bevel=0.04)
    levha("0,81 dm²", (-2.1, -0.1, 0.34), 0.38, BEYAZ, LACIVERT)

    # Büyük altlık (1.5×1.5 ölçek -> 2.6×2.6)
    box((1.7, -0.1, 0.1), (2.7, 2.7, 0.18), "#C68642", bevel=0.05)
    # Çaydanlık arkasında
    sphere((1.7, 1.35, 0.58), 0.55, KIRMIZI)
    cyl((1.7, 1.35, 1.05), 0.22, 0.22, KIRMIZI)
    levha("2,25 dm²", (1.7, -0.1, 0.34), 0.40, BEYAZ, LACIVERT)


def s8_q3():
    """Çorap Çekmecesi: TAM 6 siyah, 4 beyaz, 4 gri, 2 mavi çorap çifti (16 top)."""
    # Çekmece tabanı ve kenarları
    box((0, 0, 0.08), (5.2, 4.4, 0.16), AHSAP_A, bevel=0.04)
    for loc, sz in (((0, 2.15, 0.38), (5.2, 0.16, 0.72)), ((0, -2.15, 0.38), (5.2, 0.16, 0.72)),
                    ((-2.55, 0, 0.38), (0.16, 4.4, 0.72)), ((2.55, 0, 0.38), (0.16, 4.4, 0.72))):
        box(loc, sz, AHSAP, bevel=0.03)
    # 4×4 düzenli dizilim = 16 çift çorap (renge göre bloklamadan karışık, sıfır örtüşme!)
    # Net ayrım: siyah=#0F172A, beyaz=#FFFFFF, nötr gri=#8A8A8A, canlı mavi=#2563EB
    S_COL, B_COL, G_COL, M_COL = "#0F172A", "#FFFFFF", "#8A8A8A", "#2563EB"
    renkler = [
        S_COL, B_COL, G_COL, S_COL,
        M_COL, S_COL, B_COL, G_COL,
        G_COL, S_COL, M_COL, B_COL,
        B_COL, G_COL, S_COL, S_COL,
    ]
    assert renkler.count(S_COL) == 6 and renkler.count(B_COL) == 4 and renkler.count(G_COL) == 4 and renkler.count(M_COL) == 2
    for idx, col in enumerate(renkler):
        r, c = divmod(idx, 4)
        x = -1.65 + c * 1.1
        y = 1.35 - r * 0.9
        o = sphere((x, y, 0.42), 0.38, col)
        o.scale = (1.15, 0.88, 0.72)
        bpy.ops.object.transform_apply(scale=True)


def s8_q4():
    """Tiyatro Salonu: Alt kat 6 sıra × x koltuk, Balkon 4 sıra (uçlar kesik)."""
    zemin_plaka(8.0, 4.0, 0.22, "#1E293B")
    # Sahne (en önde ince kırmızı perde kenarı)
    box((0, -1.6, 0.22), (7.6, 0.75, 0.35), AHSAP, bevel=0.03)
    # Alt kat (6 kademe)
    for r in range(6):
        box((0, -0.75 + r * 0.35, 0.28 + r * 0.14), (7.6, 0.28, 0.32), KIRMIZI, bevel=0.03)
    # Balkon (4 kademe yüksekte)
    box((0, 1.35, 1.55), (7.6, 1.6, 0.18), AHSAP_K, bevel=0.03)
    for r in range(4):
        box((0, 0.85 + r * 0.34, 1.75 + r * 0.16), (7.6, 0.26, 0.30), AMBER_K, bevel=0.03)
    tabela_on(["Alt kat: 6 sıra", "Her sırada x koltuk"], (-2.0, -1.75, 0.78), 3.6, 1.15, zemin=BEYAZ, cerceve=KIRMIZI, yazi_renk=LACIVERT, boy=0.36)
    tabela_on(["Balkon: 4 sıra"], (2.0, 0.55, 2.38), 2.9, 0.85, zemin=BEYAZ, cerceve=AMBER_K, yazi_renk=LACIVERT, boy=0.36)


def s8_q10():
    """Galeri Bahçesindeki Araçlar: TAM 8 beyaz, 5 gri, 4 siyah, 3 kırmızı otomobil (20 araç)."""
    zemin_plaka(8.2, 5.4, 0.2, "#CBD5E1")
    # Park çizgileri (5×4 = 20 bölme, karışık ve net ayırt edilir)
    renkler = [
        BEYAZ, GRI, SIYAH, BEYAZ, KIRMIZI,
        SIYAH, BEYAZ, GRI, BEYAZ, GRI,
        BEYAZ, KIRMIZI, BEYAZ, SIYAH, GRI,
        GRI, BEYAZ, SIYAH, KIRMIZI, BEYAZ,
    ]
    assert renkler.count(BEYAZ) == 8 and renkler.count(GRI) == 5 and renkler.count(SIYAH) == 4 and renkler.count(KIRMIZI) == 3
    for idx, col in enumerate(renkler):
        r, c = divmod(idx, 5)
        x = -3.0 + c * 1.5
        y = 1.65 - r * 1.1
        # Küçük stilize otomobil
        box((x, y, 0.22), (1.05, 0.54, 0.26), col, bevel=0.06)
        box((x - 0.06, y, 0.44), (0.58, 0.46, 0.24), col, bevel=0.06)
        box((x - 0.06, y, 0.45), (0.48, 0.48, 0.14), CAM, bevel=0.02)
        for wx in (x - 0.32, x + 0.32):
            for wy in (y - 0.26, y + 0.26):
                cyl((wx, wy, 0.12), 0.11, 0.06, SIYAH, rot=(math.radians(90), 0, 0), bevel=0.01)


def s8_q11():
    """Koşucu Numaraları: 4×6 = 24 eşit krem göğüs numarası (1..24)."""
    # Büyük temiz pano (sıfır vurgu, tek renk)
    box((0, 0.12, 2.0), (7.6, 0.22, 4.1), YESIL_K, bevel=0.08)
    for num in range(1, 25):
        r, c = divmod(num - 1, 6)
        x = -2.95 + c * 1.18
        z = 3.38 - r * 0.92
        box((x, -0.02, z), (0.98, 0.08, 0.76), "#FFFBEB", bevel=0.04)
        temiz_yazi(str(num), (x, -0.075, z), 0.42, LACIVERT)


SAHNELER = {
    "s5_q1": s5_q1, "s5_q2": s5_q2, "s5_q3": s5_q3, "s5_q4": s5_q4,
    "s6_q1": s6_q1, "s6_q2": s6_q2, "s6_q3": s6_q3, "s6_q4": s6_q4, "s6_q5": s6_q5, "s6_q6": s6_q6,
    "s7_q1": s7_q1, "s7_q2": s7_q2, "s7_q3": s7_q3, "s7_q4": s7_q4, "s7_q5": s7_q5, "s7_q6": s7_q6, "s7_q7": s7_q7,
    "s8_q1": s8_q1, "s8_q2": s8_q2, "s8_q3": s8_q3, "s8_q4": s8_q4, "s8_q10": s8_q10, "s8_q11": s8_q11,
}


def kur(ad):
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    w, h = 1280, 780
    if ad in ("s7_q2", "s7_q6", "s8_q1"):
        w, h = 1040, 860
    elif ad in ("s8_q10", "s8_q11", "s8_q3"):
        w, h = 1360, 820
    yon = ortak.kamera_yonu(ad)
    rot = (-yon).to_track_quat("-Z", "Y")
    sag, ust = rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0))
    kose = [o.matrix_world @ Vector(c) for o in sc.objects if o.type in {"MESH", "FONT", "CURVE"} for c in o.bound_box]
    xs, ys = [p.dot(sag) for p in kose], [p.dot(ust) for p in kose]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    cam = bpy.data.cameras.new("kamera")
    cam.type = "ORTHO"
    cam.ortho_scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * w / h) * 1.12
    co = bpy.data.objects.new("kamera", cam)
    sc.collection.objects.link(co)
    co.location = sag * cx + ust * cy + yon * 30
    co.rotation_euler = rot.to_euler()
    sc.camera = co

    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.25))
    bpy.context.object.is_shadow_catcher = True

    dunya = bpy.data.worlds.new("dunya")
    sc.world = dunya
    dunya.use_nodes = True
    bg = next(n for n in dunya.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.98, 0.98, 0.98, 1)
    bg.inputs["Strength"].default_value = 0.72

    for yer, guc, boyut in [((-6, -8, 10), 1200, 6), ((8, -4, 5), 340, 5), ((2, 8, 7), 460, 4)]:
        l = bpy.data.lights.new("isik", "AREA")
        l.energy, l.size = guc, boyut
        lo = bpy.data.objects.new("isik", l)
        sc.collection.objects.link(lo)
        lo.location = yer
        lo.rotation_euler = (-Vector(yer)).to_track_quat("-Z", "Y").to_euler()

    sc.render.engine = "CYCLES"
    try:
        pref = bpy.context.preferences.addons["cycles"].preferences
        pref.compute_device_type = "METAL"
        pref.get_devices()
        for d in pref.devices:
            d.use = True
        sc.cycles.device = "GPU"
    except Exception as e:
        print("GPU uyarısı:", e)
    sc.cycles.samples = 40
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.exposure = -0.05
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.file_format = "PNG"
    sc.render.resolution_x, sc.render.resolution_y = w, h


def render_all():
    hedefler = SECILI or list(SAHNELER.keys())
    for ad in hedefler:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sifirla(ad)
        SAHNELER[ad]()
        kur(ad)
        out_path = os.path.join(OUT, f"{ad}.png")
        bpy.context.scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        print(f"BLENDER OK: {ad}.png")


if __name__ == "__main__":
    render_all()
