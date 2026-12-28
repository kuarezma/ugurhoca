#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""5-8. sınıf 1. Dönem 2. Yazılıya Hazırlık Sınavı 5 — Kesin veri-tabanlı SVG çizimleri."""

import math
from pathlib import Path

ASSETS = Path("/Users/ugurmac/.gemini/antigravity/brain/c19742b9-0f0c-4287-9a1d-fbe82dd388ad/scratch/assets")
ASSETS.mkdir(parents=True, exist_ok=True)


def save(name: str, content: str):
    (ASSETS / name).write_text(content.strip() + "\n", encoding="utf-8")
    print(f"SVG OK: {name}")


def build_all():
    # --- 5. Sınıf S5: ABCDEF Düzgün Altıgen & KLMN Dikdörtgen (yalnız LN = 10 m) ---
    hex_pts = [(110, 44), (200, 44), (245, 122), (200, 200), (110, 200), (65, 122)]
    hex_str = " ".join(f"{x},{y}" for x, y in hex_pts)
    save("s5_q5.svg", f"""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 252" width="560" height="252" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="552" height="244" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <!-- Düzgün Altıgen ABCDEF -->
  <polygon points="{hex_str}" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="110" cy="44" r="3.5" fill="#1D4ED8"/><text x="102" y="34" font-size="14" font-weight="700" fill="#1E3A8A" text-anchor="end">A</text>
  <circle cx="200" cy="44" r="3.5" fill="#1D4ED8"/><text x="208" y="34" font-size="14" font-weight="700" fill="#1E3A8A">B</text>
  <circle cx="245" cy="122" r="3.5" fill="#1D4ED8"/><text x="255" y="127" font-size="14" font-weight="700" fill="#1E3A8A">C</text>
  <circle cx="200" cy="200" r="3.5" fill="#1D4ED8"/><text x="208" y="210" font-size="14" font-weight="700" fill="#1E3A8A">D</text>
  <circle cx="110" cy="200" r="3.5" fill="#1D4ED8"/><text x="102" y="210" font-size="14" font-weight="700" fill="#1E3A8A" text-anchor="end">E</text>
  <circle cx="65" cy="122" r="3.5" fill="#1D4ED8"/><text x="55" y="127" font-size="14" font-weight="700" fill="#1E3A8A" text-anchor="end">F</text>
  <text x="155" y="236" font-size="13" font-weight="600" fill="#1E293B" text-anchor="middle">Yarışma platformu</text>

  <!-- KLMN Dikdörtgeni (LN köşegeni 10 m) -->
  <rect x="330" y="62" width="180" height="120" fill="#F0FDF4" stroke="#059669" stroke-width="2.4"/>
  <line x1="510" y1="62" x2="330" y2="182" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="7 5"/>
  <rect x="396" y="108" width="48" height="22" rx="5" fill="#FFFFFF" stroke="#FCA5A5" stroke-width="1"/>
  <text x="420" y="123" font-size="13" font-weight="700" fill="#B91C1C" text-anchor="middle">10 m</text>
  <circle cx="330" cy="62" r="3.5" fill="#059669"/><text x="320" y="55" font-size="14" font-weight="700" fill="#065F46" text-anchor="end">K</text>
  <circle cx="510" cy="62" r="3.5" fill="#059669"/><text x="519" y="55" font-size="14" font-weight="700" fill="#065F46">L</text>
  <circle cx="510" cy="182" r="3.5" fill="#059669"/><text x="519" y="196" font-size="14" font-weight="700" fill="#065F46">M</text>
  <circle cx="330" cy="182" r="3.5" fill="#059669"/><text x="320" y="196" font-size="14" font-weight="700" fill="#065F46" text-anchor="end">N</text>
  <text x="420" y="236" font-size="13" font-weight="600" fill="#1E293B" text-anchor="middle">Şarj alanı</text>
</svg>""")

    # --- 5. Sınıf S6: Kesişen Çemberler (r = 6 km => 60px) ---
    # Şekil 1: AB = 6 km = 60px (eşkenar)
    r = 60.0
    ax, ay = 108.0, 122.0
    bx, by = ax + r, ay
    cx, cy = ax + r / 2, ay - r * math.sqrt(3) / 2
    # Şekil 2: DE = 9 km = 90px (ikizkenar)
    dx, dy = 358.0, 122.0
    de = 90.0
    ex, ey = dx + de, dy
    kx = dx + de / 2
    ky = dy - math.sqrt(r * r - (de / 2) ** 2)
    save("s5_q6.svg", f"""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 226" width="560" height="226" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="552" height="218" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <line x1="278" y1="20" x2="278" y2="206" stroke="#E2E8F0" stroke-width="1.2" stroke-dasharray="4 4"/>

  <!-- Şekil 1 -->
  <text x="140" y="26" font-size="13" font-weight="700" fill="#1E3A8A" text-anchor="middle">Şekil 1</text>
  <circle cx="{ax}" cy="{ay}" r="{r}" fill="#DBEAFE" fill-opacity="0.28" stroke="#2563EB" stroke-width="1.8"/>
  <circle cx="{bx}" cy="{by}" r="{r}" fill="#FEF3C7" fill-opacity="0.28" stroke="#D97706" stroke-width="1.8"/>
  <line x1="{ax}" y1="{ay}" x2="{bx}" y2="{by}" stroke="#0F172A" stroke-width="2.2"/>
  <circle cx="{ax}" cy="{ay}" r="3.8" fill="#1D4ED8"/><text x="{ax-12}" y="{ay+15}" font-size="13" font-weight="700" fill="#1E3A8A">A</text>
  <circle cx="{bx}" cy="{by}" r="3.8" fill="#B45309"/><text x="{bx+8}" y="{by+15}" font-size="13" font-weight="700" fill="#92400E">B</text>
  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.8" fill="#0F172A"/><text x="{cx:.1f}" y="{cy-9:.1f}" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">C</text>
  <rect x="{cx-22:.1f}" y="{ay+5:.1f}" width="44" height="19" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="{cx:.1f}" y="{ay+19:.1f}" font-size="11.5" font-weight="700" fill="#0F172A" text-anchor="middle">6 km</text>
  <text x="140" y="207" font-size="11.8" font-weight="600" fill="#334155" text-anchor="middle">Her iki çemberin yarıçapı 6 km</text>

  <!-- Şekil 2 -->
  <text x="416" y="26" font-size="13" font-weight="700" fill="#1E3A8A" text-anchor="middle">Şekil 2</text>
  <circle cx="{dx}" cy="{dy}" r="{r}" fill="#DBEAFE" fill-opacity="0.28" stroke="#2563EB" stroke-width="1.8"/>
  <circle cx="{ex}" cy="{ey}" r="{r}" fill="#DCFCE7" fill-opacity="0.28" stroke="#059669" stroke-width="1.8"/>
  <line x1="{dx}" y1="{dy}" x2="{ex}" y2="{ey}" stroke="#0F172A" stroke-width="2.2"/>
  <circle cx="{dx}" cy="{dy}" r="3.8" fill="#1D4ED8"/><text x="{dx-13}" y="{dy+15}" font-size="13" font-weight="700" fill="#1E3A8A">D</text>
  <circle cx="{ex}" cy="{ey}" r="3.8" fill="#047857"/><text x="{ex+8}" y="{ey+15}" font-size="13" font-weight="700" fill="#065F46">E</text>
  <circle cx="{kx:.1f}" cy="{ky:.1f}" r="3.8" fill="#0F172A"/><text x="{kx:.1f}" y="{ky-9:.1f}" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">K</text>
  <rect x="{kx-22:.1f}" y="{dy+5:.1f}" width="44" height="19" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>
  <text x="{kx:.1f}" y="{dy+19:.1f}" font-size="11.5" font-weight="700" fill="#0F172A" text-anchor="middle">9 km</text>
  <text x="416" y="207" font-size="11.8" font-weight="600" fill="#334155" text-anchor="middle">Her iki çemberin yarıçapı 6 km</text>
</svg>""")

    # --- 8. Sınıf S5: Vitrin Işıkları (√75 dm × √12 dm) ---
    save("s8_q5.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 185" width="380" height="185" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="372" height="177" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <!-- Işıklı dış hale -->
  <rect x="42" y="34" width="266" height="114" rx="8" fill="none" stroke="#FDE68A" stroke-width="9" stroke-opacity="0.7"/>
  <rect x="42" y="34" width="266" height="114" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="3"/>
  <rect x="52" y="44" width="246" height="94" rx="3" fill="#D1FAE5" fill-opacity="0.45" stroke="#34D399" stroke-width="1.2" stroke-dasharray="5 4"/>
  <!-- LED noktaları -->
  <text x="175" y="96" font-size="13" font-weight="600" fill="#065F46" text-anchor="middle">Vitrin Camı</text>
  <!-- Ölçüler -->
  <rect x="142" y="154" width="68" height="22" rx="5" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.2"/>
  <text x="176" y="169" font-size="13.5" font-weight="700" fill="#065F46" text-anchor="middle">√75 dm</text>
  <rect x="315" y="80" width="54" height="22" rx="5" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.2"/>
  <text x="342" y="95" font-size="12.5" font-weight="700" fill="#065F46" text-anchor="middle">√12 dm</text>
  <!-- Ölçü çizgileri -->
  <line x1="42" y1="165" x2="138" y2="165" stroke="#047857" stroke-width="1.2"/>
  <line x1="214" y1="165" x2="308" y2="165" stroke="#047857" stroke-width="1.2"/>
  <line x1="342" y1="34" x2="342" y2="76" stroke="#047857" stroke-width="1.2"/>
  <line x1="342" y1="106" x2="342" y2="148" stroke="#047857" stroke-width="1.2"/>
</svg>""")

    # --- 8. Sınıf S6: İki dikdörtgen taban (mavi √12 × √27, yeşil √6 × ?) ---
    save("s8_q6.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 185" width="430" height="185" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="422" height="177" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <!-- Mavi branda -->
  <rect x="28" y="34" width="150" height="100" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.4"/>
  <text x="103" y="88" font-size="12" font-weight="700" fill="#1E3A8A" text-anchor="middle">Mavi Branda</text>
  <text x="103" y="156" font-size="13" font-weight="700" fill="#1D4ED8" text-anchor="middle">√27 m</text>
  <text x="190" y="89" font-size="12.5" font-weight="700" fill="#1D4ED8">√12 m</text>
  <!-- Yeşil branda -->
  <rect x="260" y="44" width="132" height="80" rx="5" fill="#D1FAE5" stroke="#059669" stroke-width="2.4"/>
  <text x="326" y="88" font-size="12" font-weight="700" fill="#065F46" text-anchor="middle">Yeşil Branda</text>
  <text x="326" y="148" font-size="13" font-weight="700" fill="#047857" text-anchor="middle">?</text>
  <text x="398" y="89" font-size="12.5" font-weight="700" fill="#047857">√6 m</text>
  <text x="215" y="172" font-size="11.2" font-weight="600" fill="#334155" text-anchor="middle">Şekiller ölçeksizdir • Alanlar birbirine eşittir</text>
</svg>""")

    # --- 8. Sınıf S7: Atık Kâğıt Yarışı (3'lü gruplanmış sütun grafiği) ---
    haftalar = ["1. hafta", "2. hafta", "3. hafta", "4. hafta"]
    vA = [20, 35, 30, 50]
    vB = [30, 25, 40, 35]
    vC = [25, 30, 20, 40]
    x0, y0, gw, gh = 56, 28, 466, 165  # max = 50 -> 3.3 px/kg
    scale = gh / 50.0
    grid_lines = []
    for val in range(0, 55, 5):
        yy = y0 + gh - val * scale
        sw = "1.2" if val % 10 == 0 else "0.7"
        col = "#CBD5E1" if val % 10 == 0 else "#E2E8F0"
        grid_lines.append(f'<line x1="{x0}" y1="{yy:.1f}" x2="{x0+gw}" y2="{yy:.1f}" stroke="{col}" stroke-width="{sw}"/>')
        grid_lines.append(f'<text x="{x0-8}" y="{yy+4:.1f}" font-size="10" fill="#475569" text-anchor="end">{val}</text>')
    bars = []
    grp_w = gw / 4.0
    bw = 24
    for i, h in enumerate(haftalar):
        gx = x0 + i * grp_w + grp_w / 2
        bars.append(f'<text x="{gx:.1f}" y="{y0+gh+18}" font-size="11.5" font-weight="600" fill="#0F172A" text-anchor="middle">{h}</text>')
        for j, (val, color) in enumerate(((vA[i], "#2563EB"), (vB[i], "#059669"), (vC[i], "#F59E0B"))):
            bh = val * scale
            bx = gx - 1.5 * bw - 4 + j * (bw + 4)
            by = y0 + gh - bh
            bars.append(f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw}" height="{bh:.1f}" rx="2.5" fill="{color}"/>')
    save("s8_q7.svg", f"""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 240" width="560" height="240" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="552" height="232" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <text x="18" y="20" font-size="11" font-weight="700" fill="#334155">Kâğıt miktarı (kg)</text>
  <!-- Gösterge -->
  <rect x="348" y="9" width="11" height="11" rx="2" fill="#2563EB"/><text x="364" y="19" font-size="11" font-weight="600" fill="#0F172A">8/A</text>
  <rect x="404" y="9" width="11" height="11" rx="2" fill="#059669"/><text x="420" y="19" font-size="11" font-weight="600" fill="#0F172A">8/B</text>
  <rect x="460" y="9" width="11" height="11" rx="2" fill="#F59E0B"/><text x="476" y="19" font-size="11" font-weight="600" fill="#0F172A">8/C</text>
  {"".join(grid_lines)}
  {"".join(bars)}
  <line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y0+gh}" stroke="#334155" stroke-width="1.6"/>
  <line x1="{x0}" y1="{y0+gh}" x2="{x0+gw}" y2="{y0+gh}" stroke="#334155" stroke-width="1.6"/>
  <text x="{x0+gw/2}" y="228" font-size="11.5" font-weight="700" fill="#334155" text-anchor="middle">Haftalar</text>
</svg>""")

    # --- 8. Sınıf S8: Kulüp Seçimi (Liste + Boş Daire) ---
    save("s8_q8.svg", """
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 190" width="540" height="190" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="532" height="182" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  <!-- Tablo -->
  <rect x="28" y="26" width="230" height="138" rx="7" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
  <rect x="28" y="26" width="230" height="30" rx="7" fill="#047857"/>
  <rect x="28" y="44" width="230" height="12" fill="#047857"/>
  <text x="42" y="46" font-size="12" font-weight="700" fill="#FFFFFF">Kulüp Adı</text>
  <text x="242" y="46" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="end">Öğrenci</text>
  <text x="42" y="79" font-size="12.5" font-weight="600" fill="#0F172A">Robotik</text><text x="242" y="79" font-size="12.5" font-weight="700" fill="#047857" text-anchor="end">24</text>
  <line x1="36" y1="88" x2="250" y2="88" stroke="#E2E8F0" stroke-width="1"/>
  <text x="42" y="106" font-size="12.5" font-weight="600" fill="#0F172A">Müzik</text><text x="242" y="106" font-size="12.5" font-weight="700" fill="#047857" text-anchor="end">18</text>
  <line x1="36" y1="115" x2="250" y2="115" stroke="#E2E8F0" stroke-width="1"/>
  <text x="42" y="133" font-size="12.5" font-weight="600" fill="#0F172A">Tiyatro</text><text x="242" y="133" font-size="12.5" font-weight="700" fill="#047857" text-anchor="end">21</text>
  <line x1="36" y1="142" x2="250" y2="142" stroke="#E2E8F0" stroke-width="1"/>
  <text x="42" y="159" font-size="12.5" font-weight="600" fill="#0F172A">Gezi</text><text x="242" y="159" font-size="12.5" font-weight="700" fill="#047857" text-anchor="end">9</text>
  <!-- Boş Daire -->
  <circle cx="395" cy="94" r="68" fill="#FFFFFF" stroke="#047857" stroke-width="2.2"/>
  <line x1="395" y1="94" x2="463" y2="94" stroke="#64748B" stroke-width="1.4" stroke-dasharray="4 3"/>
  <circle cx="395" cy="94" r="3.5" fill="#047857"/>
  <text x="395" y="178" font-size="11.5" font-weight="700" fill="#1E293B" text-anchor="middle">Kulüp Dağılımı Daire Grafiği</text>
</svg>""")

    # --- 8. Sınıf S9: Evdeki Elektrik Tüketimi (Daire Grafiği + Boş Sütun Ekseni) ---
    def slice_path(cx, cy, r, a0_deg, a1_deg):
        a0, a1 = math.radians(a0_deg), math.radians(a1_deg)
        x1, y1 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x2, y2 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        large = 1 if (a1_deg - a0_deg) > 180 else 0
        return f"M {cx} {cy} L {x1:.2f} {y1:.2f} A {r} {r} 0 {large} 1 {x2:.2f} {y2:.2f} Z"

    cx, cy, pr = 112, 92, 68
    slices = [
        ("Buzdolabı", 120, "#2563EB"),
        ("Çamaşır/Bulaşık", 105, "#059669"),
        ("TV/Bilgisayar", 75, "#F59E0B"),
        ("Aydınlatma", 60, "#7C3AED"),
    ]
    ang = -90
    s_svg = []
    for ad, deg, col in slices:
        s_svg.append(f'<path d="{slice_path(cx, cy, pr, ang, ang+deg)}" fill="{col}" stroke="#FFFFFF" stroke-width="2"/>')
        mid = math.radians(ang + deg / 2)
        lx, ly = cx + pr * 0.58 * math.cos(mid), cy + pr * 0.58 * math.sin(mid)
        s_svg.append(f'<text x="{lx:.1f}" y="{ly+4:.1f}" font-size="11.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">{deg}°</text>')
        ang += deg
    # Boş eksen sağda (0-100, 10'ar)
    ex0, ey0, egw, egh = 290, 26, 240, 130
    e_grid = []
    for val in range(0, 110, 10):
        yy = ey0 + egh - val * (egh / 100.0)
        e_grid.append(f'<line x1="{ex0}" y1="{yy:.1f}" x2="{ex0+egw}" y2="{yy:.1f}" stroke="#E2E8F0" stroke-width="0.9"/>')
        e_grid.append(f'<text x="{ex0-6}" y="{yy+3.5:.1f}" font-size="9.5" fill="#475569" text-anchor="end">{val}</text>')
    save("s8_q9.svg", f"""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 206" width="560" height="206" font-family="Outfit, Arial, sans-serif">
  <rect x="4" y="4" width="552" height="198" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
  {"".join(s_svg)}
  <!-- Gösterge -->
  <rect x="20" y="168" width="9" height="9" rx="2" fill="#2563EB"/><text x="33" y="176" font-size="9.2" fill="#0F172A">Buzdolabı</text>
  <rect x="92" y="168" width="9" height="9" rx="2" fill="#059669"/><text x="105" y="176" font-size="9.2" fill="#0F172A">Çamaşır/Bulaşık</text>
  <rect x="20" y="184" width="9" height="9" rx="2" fill="#F59E0B"/><text x="33" y="192" font-size="9.2" fill="#0F172A">TV/Bilgisayar</text>
  <rect x="105" y="184" width="9" height="9" rx="2" fill="#7C3AED"/><text x="118" y="192" font-size="9.2" fill="#0F172A">Aydınlatma</text>

  <!-- Sağda boş sütun grafiği ekseni -->
  <text x="{ex0}" y="17" font-size="10.8" font-weight="700" fill="#1E293B">Tüketim (kWh)</text>
  {"".join(e_grid)}
  <line x1="{ex0}" y1="{ey0}" x2="{ex0}" y2="{ey0+egh}" stroke="#334155" stroke-width="1.6"/>
  <line x1="{ex0}" y1="{ey0+egh}" x2="{ex0+egw}" y2="{ey0+egh}" stroke="#334155" stroke-width="1.6"/>
  <text x="320" y="170" font-size="9.5" font-weight="600" fill="#1E293B" text-anchor="middle">Buzd.</text>
  <text x="380" y="170" font-size="9.5" font-weight="600" fill="#1E293B" text-anchor="middle">Çam./Bul.</text>
  <text x="442" y="170" font-size="9.5" font-weight="600" fill="#1E293B" text-anchor="middle">TV/Bilg.</text>
  <text x="500" y="170" font-size="9.5" font-weight="600" fill="#1E293B" text-anchor="middle">Ayd.</text>
  <text x="{ex0+egw/2}" y="190" font-size="10.8" font-weight="700" fill="#334155" text-anchor="middle">Kullanım alanı</text>
</svg>""")


if __name__ == "__main__":
    build_all()
