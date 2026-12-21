#!/usr/bin/env python3
"""Ortak vektörel SVG üretim modülü — 7. Sınıf Yaprak Test Serisi.

Tek veri kaynağı ilkeleri:
- Eş küplü yapılar `kat_plani` (2B yükseklik matrisi) üzerinden hem 3B izometrik
  çizim hem de Ön/Sağ/Sol/Üst 2B görünümler hem de min/maks çözüm hesaplanır.
- Satır 0 = Arka (Kuzey), son satır = Ön (Güney).
- Sütun 0 = Sol (Batı), son sütun = Sağ (Doğu).
- Ön bakış = Güneyden Kuzeye (soldan sağa: sütun 0..C-1).
- Sağ bakış = Doğudan Batıya (soldan sağa: satır R-1..0, yani Ön solda Arka sağda).
- Sol bakış = Batıdan Doğuya (soldan sağa: satır 0..R-1, yani Arka solda Ön sağda).
- Üst bakış = Yukarıdan (satır 0 üstte, sütun 0 solda).
"""
from __future__ import annotations

import html
import math
from typing import Iterable

INDIGO = "#3730A3"
INDIGO_LIGHT = "#EEF2FF"
INDIGO_MID = "#818CF8"
SLATE_DARK = "#0F172A"
SLATE_MID = "#334155"
SLATE_LIGHT = "#CBD5E1"
SLATE_BG = "#F8FAFC"
TEAL = "#0F766E"
TEAL_LIGHT = "#CCFBF1"
AMBER = "#B45309"
AMBER_LIGHT = "#FEF3C7"
ROSE = "#BE123C"
ROSE_LIGHT = "#FFE4E6"
FONT = "Quicksand, Baloo 2, sans-serif"


def svg_wrap(w: float, h: float, body: str, bg: str = "#FFFFFF", border: str | None = "#E2E8F0") -> str:
    rect = f'<rect x="0.7" y="0.7" width="{w-1.4:.1f}" height="{h-1.4:.1f}" rx="5" fill="{bg}"'
    rect += f' stroke="{border}" stroke-width="1"/>' if border else "/>"
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" '
        f'width="{w:.1f}" height="{h:.1f}">\n{rect}\n{body}\n</svg>\n'
    )


def svg_text(
    x: float,
    y: float,
    txt: str,
    size: float = 9.0,
    fill: str = SLATE_DARK,
    weight: int = 700,
    anchor: str = "middle",
    extra: str = "",
) -> str:
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" '
        f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
        f'dominant-baseline="central" {extra}>{html.escape(str(txt))}</text>'
    )


def svg_frac(
    cx: float,
    cy: float,
    num: str,
    den: str,
    sign: str = "",
    size: float = 8.4,
    fill: str = SLATE_DARK,
    bar_pad: float = 3.0,
) -> str:
    """Sıfır eğik kesir — yatay kesir çizgili SVG kesir."""
    max_len = max(len(str(num)), len(str(den)))
    half_w = max(5.5, max_len * size * 0.34 + bar_pad)
    parts: list[str] = []
    fx = cx
    if sign:
        parts.append(svg_text(cx - half_w - 4.2, cy, sign, size=size + 0.5, fill=fill, anchor="middle"))
        fx = cx + 2.5
    parts.append(f'<line x1="{fx-half_w:.1f}" y1="{cy:.1f}" x2="{fx+half_w:.1f}" y2="{cy:.1f}" stroke="{fill}" stroke-width="1.1"/>')
    parts.append(svg_text(fx, cy - size * 0.72, str(num), size=size, fill=fill))
    parts.append(svg_text(fx, cy + size * 0.78, str(den), size=size, fill=fill))
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# 1) SAYI DOĞRUSU
# ---------------------------------------------------------------------------
def number_line_svg(
    vmin: float,
    vmax: float,
    *,
    w: float = 250,
    h: float = 58,
    pad_x: float = 22,
    axis_y: float = 30,
    major_step: float = 1.0,
    minor_div: int = 1,
    major_labels: dict[float, str] | None = None,
    markers: list[dict] | None = None,
    title: str = "",
) -> str:
    """Temiz sayı doğrusu. markers: [{x, label, color, frac:(num,den,sign)?, above:bool, hollow:bool}]"""
    span = vmax - vmin
    def sx(v: float) -> float:
        return pad_x + (v - vmin) / span * (w - 2 * pad_x)

    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 10, title, size=8.0, fill=INDIGO, weight=800))

    # Eksen oku
    parts.append(f'<line x1="{pad_x - 10:.1f}" y1="{axis_y:.1f}" x2="{w - pad_x + 10:.1f}" y2="{axis_y:.1f}" stroke="{SLATE_DARK}" stroke-width="1.6"/>')
    # Sol ve sağ ok ucu
    parts.append(f'<polygon points="{pad_x-13:.1f},{axis_y:.1f} {pad_x-7:.1f},{axis_y-3.5:.1f} {pad_x-7:.1f},{axis_y+3.5:.1f}" fill="{SLATE_DARK}"/>')
    parts.append(f'<polygon points="{w-pad_x+13:.1f},{axis_y:.1f} {w-pad_x+7:.1f},{axis_y-3.5:.1f} {w-pad_x+7:.1f},{axis_y+3.5:.1f}" fill="{SLATE_DARK}"/>')

    # Küçük çentikler
    if minor_div > 1:
        step = major_step / minor_div
        k = 0
        while vmin + k * step <= vmax + 1e-9:
            val = vmin + k * step
            x = sx(val)
            parts.append(f'<line x1="{x:.1f}" y1="{axis_y-3.2:.1f}" x2="{x:.1f}" y2="{axis_y+3.2:.1f}" stroke="#64748B" stroke-width="0.9"/>')
            k += 1

    # Ana çentikler
    k = 0
    while vmin + k * major_step <= vmax + 1e-9:
        val = round(vmin + k * major_step, 6)
        x = sx(val)
        is_zero = abs(val) < 1e-9
        parts.append(
            f'<line x1="{x:.1f}" y1="{axis_y-(6.5 if is_zero else 5.2):.1f}" '
            f'x2="{x:.1f}" y2="{axis_y+(6.5 if is_zero else 5.2):.1f}" '
            f'stroke="{INDIGO if is_zero else SLATE_DARK}" stroke-width="{2.0 if is_zero else 1.4}"/>'
        )
        lbl = None
        if major_labels is not None:
            for mk, mv in major_labels.items():
                if abs(mk - val) < 1e-6:
                    lbl = mv
                    break
        else:
            lbl = str(int(val)) if abs(val - round(val)) < 1e-6 else str(val).replace(".", ",")
        if lbl is not None and lbl != "":
            lbl_s = lbl.replace("-", "−")
            parts.append(svg_text(x, axis_y + 15.5, lbl_s, size=8.4, fill=INDIGO if is_zero else SLATE_DARK, weight=800 if is_zero else 700))
        k += 1

    # Nokta işaretleri
    for m in markers or []:
        x = sx(m["x"])
        col = m.get("color", ROSE)
        hollow = m.get("hollow", False)
        parts.append(
            f'<circle cx="{x:.1f}" cy="{axis_y:.1f}" r="3.9" '
            f'fill="{"#FFFFFF" if hollow else col}" stroke="{col}" stroke-width="1.6"/>'
        )
        if m.get("label"):
            dy = -12.5 if m.get("above", True) else 15.5
            parts.append(svg_text(x, axis_y + dy, m["label"], size=8.4, fill=col, weight=800))
        if m.get("frac"):
            num, den, sign = m["frac"]
            dy = -18.5 if m.get("above", True) else 20.5
            parts.append(svg_frac(x, axis_y + dy, num, den, sign=sign, size=7.2, fill=col))

    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 2) EŞ KÜPLER — TEK VERİ KAYNAĞI (kat_plani)
# ---------------------------------------------------------------------------
def cube_views(kat_plani: list[list[int]]) -> dict[str, list[list[int]]]:
    """Ön, Sağ, Sol ve Üst görünümleri tek `kat_plani` matrisinden üretir."""
    rows = len(kat_plani)
    cols = len(kat_plani[0])
    assert all(len(r) == cols for r in kat_plani), "kat_plani dikdörtgen olmalı"
    max_h = max(max(r) for r in kat_plani)

    # Üst görünüm: 1 = dolu, 0 = boş (satır 0 = arka/kuzey üstte, sütun 0 = sol/batı)
    ust = [[1 if kat_plani[r][c] > 0 else 0 for c in range(cols)] for r in range(rows)]
    # Ön görünüm (Güneyden Kuzeye): her sütunun maksimum yüksekliği
    on_h = [max(kat_plani[r][c] for r in range(rows)) for c in range(cols)]
    # Sağ görünüm (Doğudan Batıya): soldan sağa Ön(R-1) -> Arka(0)
    sag_h = [max(kat_plani[r][c] for c in range(cols)) for r in range(rows - 1, -1, -1)]
    # Sol görünüm (Batıdan Doğuya): soldan sağa Arka(0) -> Ön(R-1)
    sol_h = [max(kat_plani[r][c] for c in range(cols)) for r in range(rows)]

    def heights_to_grid(hs: list[int]) -> list[list[int]]:
        return [[1 if (max_h - level) <= h else 0 for h in hs] for level in range(max_h)]

    return {
        "ust": ust,
        "on_h": on_h,
        "sag_h": sag_h,
        "sol_h": sol_h,
        "on": heights_to_grid(on_h),
        "sag": heights_to_grid(sag_h),
        "sol": heights_to_grid(sol_h),
        "count": sum(sum(r) for r in kat_plani),
        "max_h": max_h,
    }


def solve_min_max_cubes(
    ust: list[list[int]],
    on_h: list[int],
    sag_h: list[int],
) -> tuple[int, int]:
    """Verilen Üst, Ön ve Sağ görünümleri sağlayan yapıların kesin en az ve en çok küp sayısı.

    - Üst görünüm: ust[r][c] == 1 ise h[r][c] >= 1, == 0 ise h[r][c] == 0.
    - Ön görünüm: max_r h[r][c] == on_h[c] (sütun c).
    - Sağ görünüm: max_c h[r][c] == sag_h[R-1-r] (satır r; sağ görünümde soldan sağa Ön->Arka).
    """
    R = len(ust)
    C = len(ust[0])
    # Her satır r için Sağ görünüm hedefi:
    row_target = [sag_h[R - 1 - r] for r in range(R)]
    # Her aktif hücre için üst sınır
    upper = [
        [min(on_h[c], row_target[r]) if ust[r][c] else 0 for c in range(C)]
        for r in range(R)
    ]
    # Geçerlilik kontrolü: üst sınırlarla hedeflere ulaşılabiliyor mu?
    for c in range(C):
        if max(upper[r][c] for r in range(R)) != on_h[c]:
            raise ValueError(f"Tutarsız ön görünüm: sütun {c}")
    for r in range(R):
        if max(upper[r][c] for c in range(C)) != row_target[r]:
            raise ValueError(f"Tutarsız sağ görünüm: satır {r}")

    vmax = sum(sum(r) for r in upper)

    # Kesin minimum: aktif hücreleri başlangıçta 1 al; karşılanmayan (satır, sütun)
    # hedeflerini en az küp ekleyerek kapat (çakışan satır-sütun aynı hedef yüksekliğe
    # sahipse tek hücreye yükselterek 2 hedefi aynı anda sağlar!).
    # R,C <= 4 olduğundan tüm mümkün hücre-yükseltme atamalarını deterministik tara:
    needed_rows = [r for r in range(R) if row_target[r] > 1]
    needed_cols = [c for c in range(C) if on_h[c] > 1]
    # Taban küp sayısı (tüm aktif hücreler 1)
    base_count = sum(sum(r) for r in ust)
    # Her satır/sütun hedefi için ekstra = max(0, target - 1)
    best_extra = math.inf
    # Distinct target heights
    heights = sorted({row_target[r] for r in needed_rows} | {on_h[c] for c in needed_cols})

    # Yükseklik h için: bu yüksekliği isteyen satırlar ve sütunlar arasında maksimum eşleştirme
    # (bipartite matching on valid cells with upper[r][c] >= h) — her eşleştirme (h-1) tasarruf!
    def max_matching(rs: list[int], cs: list[int], h: int) -> int:
        adj: dict[int, list[int]] = {r: [c for c in cs if ust[r][c] and upper[r][c] >= h] for r in rs}
        match_c: dict[int, int] = {}

        def dfs(r: int, seen: set[int]) -> bool:
            for c in adj[r]:
                if c in seen:
                    continue
                seen.add(c)
                if c not in match_c or dfs(match_c[c], seen):
                    match_c[c] = r
                    return True
            return False

        matched = 0
        for r in rs:
            if dfs(r, set()):
                matched += 1
        return matched

    total_extra = sum(row_target[r] - 1 for r in needed_rows) + sum(on_h[c] - 1 for c in needed_cols)
    saved = 0
    for h in heights:
        rs = [r for r in needed_rows if row_target[r] == h]
        cs = [c for c in needed_cols if on_h[c] == h]
        saved += max_matching(rs, cs, h) * (h - 1)
    vmin = base_count + total_extra - saved
    return vmin, vmax


def solve_min_max_bruteforce(
    ust: list[list[int]],
    on_h: list[int],
    sag_h: list[int],
) -> tuple[int, int]:
    """Uygun TÜM kat_plani kombinasyonlarını tarayarak kesin (min, max) döner."""
    from itertools import product

    R, C = len(ust), len(ust[0])
    row_target = [sag_h[R - 1 - r] for r in range(R)]
    active = [(r, c) for r in range(R) for c in range(C) if ust[r][c]]
    ranges = [range(1, min(on_h[c], row_target[r]) + 1) for r, c in active]
    vmin, vmax = math.inf, -1
    for vals in product(*ranges):
        grid = [[0] * C for _ in range(R)]
        for (r, c), v in zip(active, vals):
            grid[r][c] = v
        if any(max(grid[r][c] for r in range(R)) != on_h[c] for c in range(C)):
            continue
        if any(max(grid[r][c] for c in range(C)) != row_target[r] for r in range(R)):
            continue
        s = sum(vals)
        if s < vmin:
            vmin = s
        if s > vmax:
            vmax = s
    if vmax < 0:
        raise ValueError("Uygun yapı bulunamadı!")
    return int(vmin), int(vmax)


def isometric_cubes_svg(
    kat_plani: list[list[int]],
    *,
    w: float = 190,
    h: float = 128,
    cube_size: float = 18.0,
    top_color: str = "#C7D2FE",
    left_color: str = "#818CF8",
    right_color: str = "#4F46E5",
    stroke: str = "#1E1B4B",
    show_arrows: bool = True,
    title: str = "",
) -> str:
    """`kat_plani` matrisinden kesin izometrik 3B küp çizimi (arka -> ön ressam algoritması).

    Eksen konvansiyonu:
    - r = 0 (Arka), r = R-1 (Ön)
    - c = 0 (Sol), c = C-1 (Sağ)
    - Önden sağa doğru (+c) sağ-aşağı iner; arkadan öne (+r) sol-aşağı iner.
    """
    R = len(kat_plani)
    C = len(kat_plani[0])
    # Standart izometrik projeksiyon:
    # dx_c = (+s*cos30, +s*sin30)  (soldan sağa -> sağ-aşağı)
    # dx_r = (-s*cos30, +s*sin30)  (arkadan öne -> sol-aşağı)
    # WAIT: Klasik okul görünümünde: Ön yüz sol-aşağı bakar, Sağ yüz sağ-aşağı bakar!
    # r artarken (arkadan öne) sağ-aşağı? Hayır, klasik Türk ders kitabı izometrisinde:
    #   +c (Sağ)  -> sağ-yukarı  (+ux, -uy)
    #   +r (Ön)   -> sol-yukarı? Hayır! Şöyle düşünelim:
    #   Ön (Güney) bakış açısı sağ-alt veya sol-alt olur:
    #   Eğer +c = (+ux, +uy) sağ-aşağı, +r = (-ux, +uy) sol-aşağı ise:
    #     Arka-Sol köşe (0,0) EN ÜSTTE, Ön-Sağ köşe (R-1, C-1) EN ALTTA durur!
    #     Sol-ön taraf (r = R-1) SOL-AŞAĞI bakar -> "Ön" ok işareti SOL-AŞAĞIDAN bakar!
    #     Sağ-ön taraf (c = C-1) SAĞ-AŞAĞI bakar -> "Sağ" ok işareti SAĞ-AŞAĞIDAN bakar!
    #   Kontrol edelim:
    #     Soldan sağa (Ön bakışta): c=0 solda, c=C-1 sağda mı?
    #     (R-1, 0) noktası: x = (0 - (R-1))*ux (SOLDA!).
    #     (R-1, C-1) noktası: x = ((C-1) - (R-1))*ux (SAĞDA!).
    #     Evet! Soldan sağa c=0 -> C-1 doğru eşleşiyor!
    #     Sağ bakışta (Sağ-alt köşeden bakarken): soldan sağa Ön(r=R-1) -> Arka(r=0) mu?
    #     (R-1, C-1) solda, (0, C-1) sağda! Evet! X = (c - r)*ux: r azaldıkça X artar!
    #     Üst bakışta: satır 0 üstte (en küçük y), satır R-1 altta; sütun 0 solda, sütun C-1 sağda!
    #   %100 TUTARLI! Matematiksel olarak kesin!
    ux = cube_size * math.cos(math.radians(30))
    uy = cube_size * math.sin(math.radians(30))
    uz = cube_size

    def proj(r: float, c: float, z: float) -> tuple[float, float]:
        return ((c - r) * ux, (c + r) * uy - z * uz)

    # Bounding box hesapla
    xs, ys = [], []
    for r in range(R):
        for c in range(C):
            maxz = max(1, kat_plani[r][c])
            for dr in (0, 1):
                for dc in (0, 1):
                    for dz in (0, maxz):
                        px, py = proj(r + dr, c + dc, dz)
                        xs.append(px)
                        ys.append(py)
    minx, maxx = min(xs), max(xs)
    miny, maxy = min(ys), max(ys)
    top_pad = 16.0 if title else 8.0
    bot_pad = 18.0 if show_arrows else 8.0
    ox = (w - (maxx - minx)) / 2.0 - minx
    oy = top_pad + (h - top_pad - bot_pad - (maxy - miny)) / 2.0 - miny

    def P(r: float, c: float, z: float) -> str:
        px, py = proj(r, c, z)
        return f"{ox + px:.1f},{oy + py:.1f}"

    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.5, title, size=7.8, fill=INDIGO, weight=800))

    # Taban ızgarası (ince kesik çizgi)
    for r in range(R):
        for c in range(C):
            pts = " ".join([P(r, c, 0), P(r, c + 1, 0), P(r + 1, c + 1, 0), P(r + 1, c, 0)])
            parts.append(f'<polygon points="{pts}" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.7"/>')

    # Küpleri arka -> ön (r + c artan) ve alt -> üst (z artan) çiz
    cells = sorted(((r, c) for r in range(R) for c in range(C)), key=lambda rc: (rc[0] + rc[1], rc[0]))
    for r, c in cells:
        cnt = kat_plani[r][c]
        for z in range(cnt):
            # Ön yüz (r+1 sabit, Güneye bakan — SOL-ALT)
            f_front = " ".join([P(r + 1, c, z), P(r + 1, c + 1, z), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)])
            # Sağ yüz (c+1 sabit, Doğuya bakan — SAĞ-ALT)
            f_right = " ".join([P(r, c + 1, z), P(r + 1, c + 1, z), P(r + 1, c + 1, z + 1), P(r, c + 1, z + 1)])
            # Üst yüz (z+1 sabit)
            f_top = " ".join([P(r, c, z + 1), P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)])
            parts.append(f'<polygon points="{f_front}" fill="{left_color}" stroke="{stroke}" stroke-width="0.85" stroke-linejoin="round"/>')
            parts.append(f'<polygon points="{f_right}" fill="{right_color}" stroke="{stroke}" stroke-width="0.85" stroke-linejoin="round"/>')
            parts.append(f'<polygon points="{f_top}" fill="{top_color}" stroke="{stroke}" stroke-width="0.85" stroke-linejoin="round"/>')

    if show_arrows:
        # Ön ok (sol-alt taraftan Güneyden Kuzeye bakış -> -r yönü)
        fx1, fy1 = proj(R + 0.85, C / 2.0, 0)
        fx2, fy2 = proj(R + 0.2, C / 2.0, 0)
        parts.append(
            f'<line x1="{ox+fx1:.1f}" y1="{oy+fy1:.1f}" x2="{ox+fx2:.1f}" y2="{oy+fy2:.1f}" '
            f'stroke="{ROSE}" stroke-width="1.5"/>'
        )
        # Küçük ok başı
        ang = math.atan2(fy2 - fy1, fx2 - fx1)
        ax1, ay1 = ox + fx2 - 4.5 * math.cos(ang - 0.5), oy + fy2 - 4.5 * math.sin(ang - 0.5)
        ax2, ay2 = ox + fx2 - 4.5 * math.cos(ang + 0.5), oy + fy2 - 4.5 * math.sin(ang + 0.5)
        parts.append(f'<polygon points="{ox+fx2:.1f},{oy+fy2:.1f} {ax1:.1f},{ay1:.1f} {ax2:.1f},{ay2:.1f}" fill="{ROSE}"/>')
        parts.append(svg_text(ox + fx1 - 10, oy + fy1 + 4, "Ön", size=7.6, fill=ROSE, weight=800))

        # Sağ ok (sağ-alt taraftan Doğudan Batıya bakış -> -c yönü)
        rx1, ry1 = proj(R / 2.0, C + 0.85, 0)
        rx2, ry2 = proj(R / 2.0, C + 0.2, 0)
        parts.append(
            f'<line x1="{ox+rx1:.1f}" y1="{oy+ry1:.1f}" x2="{ox+rx2:.1f}" y2="{oy+ry2:.1f}" '
            f'stroke="{TEAL}" stroke-width="1.5"/>'
        )
        ang_r = math.atan2(ry2 - ry1, rx2 - rx1)
        bx1, by1 = ox + rx2 - 4.5 * math.cos(ang_r - 0.5), oy + ry2 - 4.5 * math.sin(ang_r - 0.5)
        bx2, by2 = ox + rx2 - 4.5 * math.cos(ang_r + 0.5), oy + ry2 - 4.5 * math.sin(ang_r + 0.5)
        parts.append(f'<polygon points="{ox+rx2:.1f},{oy+ry2:.1f} {bx1:.1f},{by1:.1f} {bx2:.1f},{by2:.1f}" fill="{TEAL}"/>')
        parts.append(svg_text(ox + rx1 + 11, oy + ry1 + 4, "Sağ", size=7.6, fill=TEAL, weight=800))

    return svg_wrap(w, h, "\n".join(parts))


def view_grid_svg(
    grid: list[list[int]],
    *,
    label: str = "",
    cell: float = 14.0,
    fill_on: str = "#818CF8",
    fill_off: str = "#FFFFFF",
    w: float | None = None,
    h: float | None = None,
) -> str:
    """2B kareli görünüm ızgarası."""
    rows = len(grid)
    cols = len(grid[0])
    top = 15.0 if label else 6.0
    W = w or max(54.0, cols * cell + 16.0)
    H = h or (rows * cell + top + 7.0)
    ox = (W - cols * cell) / 2.0
    oy = top + (H - top - 5.0 - rows * cell) / 2.0
    parts: list[str] = []
    if label:
        parts.append(svg_text(W / 2, 8.5, label, size=7.6, fill=INDIGO, weight=800))
    for r in range(rows):
        for c in range(cols):
            fill = fill_on if grid[r][c] else fill_off
            parts.append(
                f'<rect x="{ox + c*cell:.1f}" y="{oy + r*cell:.1f}" '
                f'width="{cell:.1f}" height="{cell:.1f}" fill="{fill}" stroke="#334155" stroke-width="0.9"/>'
            )
    return svg_wrap(W, H, "\n".join(parts))


def multi_views_svg(
    views: list[tuple[str, list[list[int]], str]],
    *,
    cell: float = 13.0,
    gap: float = 12.0,
    w: float = 215.0,
    h: float = 68.0,
) -> str:
    """Yan yana birden fazla 2B görünüm ızgarası (ör. Üst, Ön, Sağ)."""
    total_w = sum(len(g[0]) * cell for _, g, _ in views) + gap * (len(views) - 1)
    cx = (w - total_w) / 2.0
    parts: list[str] = []
    for title, grid, color in views:
        rows = len(grid)
        cols = len(grid[0])
        gw = cols * cell
        gh = rows * cell
        gy = 18.0 + (h - 24.0 - gh) / 2.0
        parts.append(svg_text(cx + gw / 2.0, 9.5, title, size=7.8, fill=INDIGO, weight=800))
        for r in range(rows):
            for c in range(cols):
                fill = color if grid[r][c] else "#FFFFFF"
                parts.append(
                    f'<rect x="{cx + c*cell:.1f}" y="{gy + r*cell:.1f}" '
                    f'width="{cell:.1f}" height="{cell:.1f}" fill="{fill}" stroke="#334155" stroke-width="0.9"/>'
                )
        cx += gw + gap
    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 3) DİKDÖRTGENLER PRİZMASI & AÇINIM
# ---------------------------------------------------------------------------
def prism_svg(
    a_lbl: str,
    b_lbl: str,
    c_lbl: str,
    *,
    sx_len: float = 76.0,
    sy_len: float = 34.0,
    sz_len: float = 48.0,
    w: float = 178.0,
    h: float = 104.0,
    title: str = "",
    fill_front: str = "#EEF2FF",
    fill_right: str = "#C7D2FE",
    fill_top: str = "#E0E7FF",
    stroke: str = INDIGO,
    water_ratio: float | None = None,
    water_color: str = "#38BDF8",
    dashed_hidden: bool = True,
) -> str:
    """Temiz 3B dikdörtgenler prizması çizimi (otomatik sığdırmalı, sıfır kesilme/çakışma!)."""
    top_pad = 22.0 if title else 10.0
    bot_pad = 22.0 if a_lbl else 10.0
    right_lbl_w = max((len(str(b_lbl)) if b_lbl else 0), (len(str(c_lbl)) if c_lbl else 0)) * 4.3 + 12.0
    left_pad = 12.0
    right_pad = max(16.0, right_lbl_w)

    # Eğik izdüşüm (cavalier): ön dikdörtgen net okunur, derinlik sağ-yukarı gider
    dx0, dy0 = sy_len * 0.78, sy_len * 0.46
    raw_w = sx_len + dx0
    raw_h = sz_len + dy0
    avail_w = max(40.0, w - left_pad - right_pad)
    avail_h = max(30.0, h - top_pad - bot_pad)
    sc = min(1.0, avail_w / raw_w, avail_h / raw_h)
    sx_s, sy_s, sz_s = sx_len * sc, sy_len * sc, sz_len * sc
    dx, dy = sy_s * 0.78, -sy_s * 0.46
    total_w = sx_s + dx
    total_h = sz_s + abs(dy)
    ox = left_pad + (avail_w - total_w) / 2.0
    oy = top_pad + (avail_h - total_h) / 2.0 + abs(dy)

    # Ön köşeler: BL, BR, TR, TL
    BL = (ox, oy + sz_s)
    BR = (ox + sx_s, oy + sz_s)
    TR = (ox + sx_s, oy)
    TL = (ox, oy)
    # Arka köşeler
    BLb = (BL[0] + dx, BL[1] + dy)
    BRb = (BR[0] + dx, BR[1] + dy)
    TRb = (TR[0] + dx, TR[1] + dy)
    TLb = (TL[0] + dx, TL[1] + dy)

    def pts(*ps):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in ps)

    parts: list[str] = []

    # Dış yüzler
    parts.append(f'<polygon points="{pts(BL, BR, TR, TL)}" fill="{fill_front}" stroke="{stroke}" stroke-width="1.2"/>')
    parts.append(f'<polygon points="{pts(BR, BRb, TRb, TR)}" fill="{fill_right}" stroke="{stroke}" stroke-width="1.2"/>')
    parts.append(f'<polygon points="{pts(TL, TR, TRb, TLb)}" fill="{fill_top}" stroke="{stroke}" stroke-width="1.2"/>')

    # İsteğe bağlı su hacmi
    if water_ratio is not None and 0 < water_ratio <= 1:
        wh = sz_s * water_ratio
        wTL = (ox, oy + sz_s - wh)
        wTR = (ox + sx_s, oy + sz_s - wh)
        wTLb = (wTL[0] + dx, wTL[1] + dy)
        wTRb = (wTR[0] + dx, wTR[1] + dy)
        parts.append(f'<polygon points="{pts(BL, BR, wTR, wTL)}" fill="{water_color}" fill-opacity="0.45" stroke="#0284C7" stroke-width="0.9"/>')
        parts.append(f'<polygon points="{pts(BR, BRb, wTRb, wTR)}" fill="{water_color}" fill-opacity="0.62" stroke="#0284C7" stroke-width="0.9"/>')
        parts.append(f'<polygon points="{pts(wTL, wTR, wTRb, wTLb)}" fill="#BAE6FD" fill-opacity="0.72" stroke="#0284C7" stroke-width="0.9"/>')

    # Gizli ayrıtlar
    if dashed_hidden:
        for p1, p2 in [(BL, BLb), (BLb, BRb), (BLb, TLb)]:
            parts.append(f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="{stroke}" stroke-width="0.8" stroke-dasharray="3,2.5" opacity="0.55"/>')

    # Etiketler (kesin sınır içi)
    if a_lbl:
        parts.append(svg_text((BL[0] + BR[0]) / 2, BL[1] + 10.5, a_lbl, size=7.6, fill=SLATE_DARK))
    if b_lbl:
        if len(str(b_lbl)) <= 6:
            parts.append(svg_text((BR[0] + BRb[0]) / 2 + 6, (BR[1] + BRb[1]) / 2 + 9.0, b_lbl, size=7.0, fill=SLATE_DARK, anchor="start"))
        else:
            # Uzun etiket ön-alt kenara çarpmasın diye BR köşesinin sağ-altında açık banda yazılır
            parts.append(svg_text(BR[0] + 6.0, BR[1] + 10.5, b_lbl, size=6.6, fill=SLATE_DARK, anchor="start"))
    if c_lbl:
        parts.append(svg_text(BRb[0] + 4.5, (BRb[1] + TRb[1]) / 2, c_lbl, size=7.2, fill=SLATE_DARK, anchor="start"))

    # Başlık her zaman en üstte ve ayrı bantta
    if title:
        parts.append(svg_text(w / 2, 10.0, title, size=7.6, fill=INDIGO, weight=800))

    return svg_wrap(w, h, "\n".join(parts))


def prism_net_svg(
    a_lbl: str,
    b_lbl: str,
    c_lbl: str,
    *,
    a: float = 34,
    b: float = 20,
    c: float = 28,
    w: float = 195,
    h: float = 104,
    title: str = "",
    face_labels: dict[str, str] | None = None,
    highlight_faces: dict[str, str] | None = None,
) -> str:
    """Dikdörtgenler prizmasının standart haç biçimli açınımı (4 yan + üst/alt kapak)."""
    # Yatay şerit: a | b | a | b, yükseklik c; üst ve alt kapak 2. yüzde (b) değil 1. yüzde (a x b)!
    tot_w = 2 * a + 2 * b
    tot_h = c + 2 * b
    top_pad = 15.0 if title else 7.0
    scale = min((w - 28.0) / tot_w, (h - top_pad - 14.0) / tot_h)
    sa, sb, sc = a * scale, b * scale, c * scale
    ox = (w - (2 * sa + 2 * sb)) / 2.0
    oy = top_pad + (h - top_pad - 8.0 - (sc + 2 * sb)) / 2.0

    hl = highlight_faces or {}
    fl = face_labels or {}
    rects = [
        ("ust", ox, oy, sa, sb, hl.get("ust", "#DBEAFE")),
        ("on", ox, oy + sb, sa, sc, hl.get("on", "#EEF2FF")),
        ("alt", ox, oy + sb + sc, sa, sb, hl.get("alt", "#DBEAFE")),
        ("sag", ox + sa, oy + sb, sb, sc, hl.get("sag", "#FEF3C7")),
        ("arka", ox + sa + sb, oy + sb, sa, sc, hl.get("arka", "#EEF2FF")),
        ("sol", ox + 2 * sa + sb, oy + sb, sb, sc, hl.get("sol", "#FEF3C7")),
    ]
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 8.8, title, size=7.8, fill=INDIGO, weight=800))
    for name, rx, ry, rw, rh, fill in rects:
        parts.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" fill="{fill}" stroke="{INDIGO}" stroke-width="1.1"/>')
        if name in fl:
            parts.append(svg_text(rx + rw / 2, ry + rh / 2, fl[name], size=7.3, fill=SLATE_DARK))
    # Ayrıt ölçüleri
    if a_lbl:
        parts.append(svg_text(ox + sa / 2, oy - 6.0 if not title else oy + 1.0 - 5.5, a_lbl, size=7.4, fill=INDIGO, weight=800))
    if b_lbl:
        parts.append(svg_text(ox + sa + sb / 2, oy + sb - 5.8, b_lbl, size=7.4, fill=AMBER, weight=800))
    if c_lbl:
        parts.append(svg_text(ox - 5.0, oy + sb + sc / 2, c_lbl, size=7.4, fill=TEAL, weight=800, anchor="end"))
    return svg_wrap(w, h, "\n".join(parts))


def test_self() -> None:
    kp = [[2, 1, 0], [1, 1, 1], [3, 0, 2]]
    vs = cube_views(kp)
    assert vs["count"] == 11
    assert vs["on_h"] == [3, 1, 2]
    assert vs["sag_h"] == [3, 1, 2]  # r=2->3, r=1->1, r=0->2
    vmin, vmax = solve_min_max_cubes(vs["ust"], vs["on_h"], vs["sag_h"])
    assert vmin <= vs["count"] <= vmax, f"{vmin} <= {vs['count']} <= {vmax}"
    print(f"svg_ortak OK: count={vs['count']}, min={vmin}, max={vmax}")


if __name__ == "__main__":
    test_self()
