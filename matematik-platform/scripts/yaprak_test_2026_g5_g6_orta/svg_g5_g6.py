#!/usr/bin/env python3
"""5. ve 6. Sınıf için tek veri kaynaklı parametrik vektörel SVG çiziciler.

- Açıölçer/iletki ışınları gerçek cos/sin ile hesaplanır (elle tahmin yok!).
- İki noktada kesişen çemberler ve üçgenler gerçek çember-çember kesişimiyle çizilir.
- Tüm çizimlerde sıfır taşma ve yüksek kontrastlı baskı uyumlu palet kullanılır.
"""
from __future__ import annotations

import math
from svg_ortak import (
    AMBER,
    INDIGO,
    INDIGO_LIGHT,
    ROSE,
    SLATE_DARK,
    SLATE_MID,
    TEAL,
    svg_text,
    svg_wrap,
)


# ---------------------------------------------------------------------------
# 1) AÇIÖLÇER / İLETKİ (MAT.5.3.3 — TEK VERİ KAYNAĞI!)
# ---------------------------------------------------------------------------
def svg_halo_text(x: float, y: float, text: str, *, size: float = 6.2, fill: str = "#334155", weight: int = 700, anchor: str = "middle", halo: str = "#F8FAFC") -> str:
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" font-family="Quicksand" font-size="{size}" '
        f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
        f'dominant-baseline="central" paint-order="stroke" stroke="{halo}" '
        f'stroke-width="3.2" stroke-linejoin="round">{text}</text>'
    )


def protractor_angle_svg(
    start_deg: float,
    end_deg: float,
    *,
    w: float = 204.0,
    h: float = 112.0,
    title: str = "",
    ray1_lbl: str = "A",
    ray2_lbl: str = "B",
    vertex_lbl: str = "O",
    show_measure: bool = False,
    reverse_scale: bool = False,
) -> str:
    """0° sağda (veya reverse_scale=True ise solda) gerçek yarım daire açıölçer ve ışınlar."""
    cx = w / 2.0
    cy = h - 18.0
    R = min(w * 0.34, h - (38.0 if title else 28.0))
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.4, fill=INDIGO, weight=800))

    # Yarım daire gövde
    parts.append(
        f'<path d="M {cx-R:.1f},{cy:.1f} A {R:.1f},{R:.1f} 0 0 1 {cx+R:.1f},{cy:.1f} Z" '
        f'fill="#F8FAFC" stroke="#475569" stroke-width="1.1"/>'
    )
    parts.append(
        f'<path d="M {cx-R*0.62:.1f},{cy:.1f} A {R*0.62:.1f},{R*0.62:.1f} 0 0 1 {cx+R*0.62:.1f},{cy:.1f}" '
        f'fill="none" stroke="#CBD5E1" stroke-width="0.7"/>'
    )

    # Çentikler (5° ve 10°)
    for deg in range(0, 181, 5):
        rad = math.radians(deg)
        c, s = math.cos(rad), math.sin(rad)
        is_maj = deg % 10 == 0
        r_in = R - (6.0 if is_maj else 3.2)
        parts.append(
            f'<line x1="{cx+r_in*c:.1f}" y1="{cy-r_in*s:.1f}" '
            f'x2="{cx+R*c:.1f}" y2="{cy-R*s:.1f}" stroke="#475569" stroke-width="{0.9 if is_maj else 0.5}"/>'
        )

    # Taranmış açı dilimi
    a1, a2 = min(start_deg, end_deg), max(start_deg, end_deg)
    r_arc = R * 0.42
    x1, y1 = cx + r_arc * math.cos(math.radians(a1)), cy - r_arc * math.sin(math.radians(a1))
    x2, y2 = cx + r_arc * math.cos(math.radians(a2)), cy - r_arc * math.sin(math.radians(a2))
    parts.append(
        f'<path d="M {cx:.1f},{cy:.1f} L {x1:.1f},{y1:.1f} A {r_arc:.1f},{r_arc:.1f} 0 0 0 {x2:.1f},{y2:.1f} Z" '
        f'fill="#818CF8" fill-opacity="0.28" stroke="{INDIGO}" stroke-width="0.9"/>'
    )

    # İki ışın (dışa doğru ok) — etiketlerden ÖNCE çizilir ki halo'lu rakamlar daima okunsun!
    for deg, lbl, col in [(start_deg, ray1_lbl, ROSE), (end_deg, ray2_lbl, TEAL)]:
        rad = math.radians(deg)
        c, s = math.cos(rad), math.sin(rad)
        rl = R + 7.0
        ex, ey = cx + rl * c, cy - rl * s
        parts.append(f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{col}" stroke-width="1.8"/>')
        ang = math.atan2(-s, c)
        ax1, ay1 = ex - 4.8 * math.cos(ang - 0.45), ey - 4.8 * math.sin(ang - 0.45)
        ax2, ay2 = ex - 4.8 * math.cos(ang + 0.45), ey - 4.8 * math.sin(ang + 0.45)
        parts.append(f'<polygon points="{ex:.1f},{ey:.1f} {ax1:.1f},{ay1:.1f} {ax2:.1f},{ay2:.1f}" fill="{col}"/>')
        if lbl:
            lx = max(9.0, min(w - 9.0, cx + (rl + 8.5) * c))
            ly = max(8.5, min(h - 6.0, cy - (rl + 8.5) * s))
            parts.append(svg_halo_text(lx, ly, lbl, size=7.2, fill=col, weight=800, halo="#FFFFFF"))

    # Derece etiketleri (white halo ile ışınların üstünde tertemiz okunur; 0 ve 180 tabanın üstündedir)
    for deg in range(0, 181, 30):
        rad = math.radians(deg)
        c, s = math.cos(rad), math.sin(rad)
        shown = (180 - deg) if reverse_scale else deg
        if deg in (0, 180):
            tx = cx + (R - 14.0) * c
            ty = cy - 7.5
        else:
            rt = R - 14.0
            tx = cx + rt * c
            ty = cy - rt * s
        parts.append(svg_halo_text(tx, ty, f"{shown}", size=5.9, fill="#334155", weight=800, halo="#F8FAFC"))

    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.6" fill="{SLATE_DARK}"/>')
    if vertex_lbl:
        parts.append(svg_text(cx, cy + 9.5, vertex_lbl, size=7.2, fill=SLATE_DARK, weight=800))
    if show_measure:
        mid = math.radians((a1 + a2) / 2.0)
        parts.append(svg_halo_text(cx + (r_arc + 9) * math.cos(mid), cy - (r_arc + 9) * math.sin(mid), f"{int(round(a2-a1))}°", size=6.8, fill=INDIGO, weight=800))

    return svg_wrap(w, h, "\n".join(parts))


def protractor_zoom_svg(
    target_deg: int = 116,
    *,
    lo: int = 100,
    hi: int = 130,
    w: float = 204.0,
    h: float = 96.0,
    title: str = "1° Hassas Ölçek (100°–130°)",
    ray_lbl: str = "Y",
) -> str:
    """1° bölmeli yakınlaştırılmış açıölçer şeridi — küçük bölmeler birebir sayılabilir."""
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.5, title, size=7.0, fill=INDIGO, weight=800))
    x0, x1 = 18.0, w - 18.0
    y_top, y_bot = 34.0, 68.0
    parts.append(f'<rect x="{x0-6:.1f}" y="{y_top:.1f}" width="{(x1-x0)+12:.1f}" height="{y_bot-y_top:.1f}" rx="3" fill="#F8FAFC" stroke="#475569" stroke-width="1.1"/>')
    span = hi - lo
    for deg in range(lo, hi + 1):
        frac = (hi - deg) / span
        x = x0 + frac * (x1 - x0)
        is_maj = deg % 10 == 0
        is_mid = deg % 5 == 0
        tick_h = 16.0 if is_maj else (11.0 if is_mid else 7.0)
        parts.append(f'<line x1="{x:.1f}" y1="{y_top:.1f}" x2="{x:.1f}" y2="{y_top+tick_h:.1f}" stroke="#334155" stroke-width="{1.2 if is_maj else 0.7}"/>')
        if is_maj:
            parts.append(svg_text(x, y_top + 25.0, f"{deg}°", size=6.8, fill=SLATE_DARK, weight=800))
    tx = x0 + ((hi - target_deg) / span) * (x1 - x0)
    parts.append(f'<line x1="{tx:.1f}" y1="22.0" x2="{tx:.1f}" y2="{y_top+17:.1f}" stroke="{TEAL}" stroke-width="2.0"/>')
    parts.append(f'<polygon points="{tx:.1f},19.0 {tx-3.2:.1f},25.0 {tx+3.2:.1f},25.0" fill="{TEAL}"/>')
    parts.append(svg_halo_text(tx + 9.0, 21.5, ray_lbl, size=7.2, fill=TEAL, weight=800, anchor="start", halo="#FFFFFF"))
    parts.append(svg_text(w / 2, 81.0, "OV ışını sağdaki 0° üzerindedir.", size=6.4, fill=ROSE, weight=700))
    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 2) İKİ NOKTADA KESİŞEN ÇEMBERLER & ÜÇGEN (MAT.5.3.7 — GERÇEK KESİŞİM!)
# ---------------------------------------------------------------------------
def intersecting_circles_triangle_svg(
    r1: float,
    r2: float,
    d: float,
    *,
    w: float = 204.0,
    h: float = 104.0,
    labels: tuple[str, str, str] = ("A", "B", "K"),
    r1_lbl: str = "",
    r2_lbl: str = "",
    d_lbl: str = "",
    title: str = "",
    show_lower: bool = False,
    lower_lbl: str = "R",
) -> str:
    """Merkezleri A(0,0), B(d,0) ve yarıçapları r1, r2 olan iki çemberin kesişim üçgeni (opsiyonel alt üçgen)."""
    assert abs(r1 - r2) < d < r1 + r2, f"Kesişim koşulu sağlanmadı: r1={r1}, r2={r2}, d={d}"
    ix = (d * d + r1 * r1 - r2 * r2) / (2 * d)
    iy = math.sqrt(max(0.0, r1 * r1 - ix * ix))

    minx = min(-r1, d - r2)
    maxx = max(r1, d + r2)
    maxy = max(r1, r2)
    top_pad = 17.0 if title else 10.0
    bot_pad = 16.0
    sc = min((w - 34.0) / (maxx - minx), (h - top_pad - bot_pad) / (2 * maxy))
    cx0 = (w - (maxx - minx) * sc) / 2.0 - minx * sc
    cy0 = top_pad + (h - top_pad - bot_pad) / 2.0

    def P(x: float, y: float) -> tuple[float, float]:
        return (cx0 + x * sc, cy0 - y * sc)

    A = P(0, 0)
    B = P(d, 0)
    K = P(ix, iy)
    R_pt = P(ix, -iy)
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))

    parts.append(f'<circle cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="{r1*sc:.1f}" fill="#EEF2FF" fill-opacity="0.32" stroke="{INDIGO}" stroke-width="1.0" stroke-dasharray="3,2"/>')
    parts.append(f'<circle cx="{B[0]:.1f}" cy="{B[1]:.1f}" r="{r2*sc:.1f}" fill="#CCFBF1" fill-opacity="0.32" stroke="{TEAL}" stroke-width="1.0" stroke-dasharray="3,2"/>')
    if show_lower:
        parts.append(f'<polygon points="{A[0]:.1f},{A[1]:.1f} {B[0]:.1f},{B[1]:.1f} {R_pt[0]:.1f},{R_pt[1]:.1f}" fill="#CCFBF1" fill-opacity="0.55" stroke="{TEAL}" stroke-width="1.35"/>')
    parts.append(f'<polygon points="{A[0]:.1f},{A[1]:.1f} {B[0]:.1f},{B[1]:.1f} {K[0]:.1f},{K[1]:.1f}" fill="#FEF3C7" fill-opacity="0.55" stroke="{AMBER}" stroke-width="1.5"/>')

    pts_list = [(A, labels[0], -8.5, 10.0, INDIGO), (B, labels[1], 8.5, 10.0, TEAL), (K, labels[2], 0.0, -8.0, ROSE)]
    if show_lower:
        pts_list.append((R_pt, lower_lbl, 0.0, 9.0, TEAL))
    for pt, lbl, dx, dy, col in pts_list:
        parts.append(f'<circle cx="{pt[0]:.1f}" cy="{pt[1]:.1f}" r="2.6" fill="{col}"/>')
        parts.append(svg_halo_text(pt[0] + dx, pt[1] + dy, lbl, size=6.9, fill=col, weight=800, halo="#FFFFFF"))

    if r1_lbl:
        parts.append(svg_halo_text((A[0] + K[0]) / 2 - 12, (A[1] + K[1]) / 2 - 6, r1_lbl, size=6.1, fill=INDIGO, weight=800, anchor="end", halo="#FFFFFF"))
    if r2_lbl:
        parts.append(svg_halo_text((B[0] + K[0]) / 2 + 12, (B[1] + K[1]) / 2 - 6, r2_lbl, size=6.1, fill=TEAL, weight=800, anchor="start", halo="#FFFFFF"))
    if d_lbl:
        parts.append(svg_halo_text((A[0] + B[0]) / 2, A[1] + 10.5, d_lbl, size=5.9, fill=AMBER, weight=800, halo="#FFFFFF"))

    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 3) DOĞRU / IŞIN / DOĞRU PARÇASI / DİKME / ÇOKGEN
# ---------------------------------------------------------------------------
def rays_angles_svg(
    rays_deg: list[tuple[float, str]],
    *,
    w: float = 190.0,
    h: float = 84.0,
    arcs: list[tuple[float, float, str, str]] | None = None,
    title: str = "",
    center_lbl: str = "O",
    double_lines: bool = False,
) -> str:
    """Merkezden çıkan ışınlar (veya doğrular) ve açı etiketleri."""
    cx, cy = w / 2.0, h * (0.62 if not double_lines else 0.54)
    R = min(w * 0.34, h * 0.42)
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))

    for deg, lbl in rays_deg:
        rad = math.radians(deg)
        c, s = math.cos(rad), math.sin(rad)
        x2, y2 = cx + R * c, cy - R * s
        x1, y1 = (cx - R * c, cy + R * s) if double_lines else (cx, cy)
        parts.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{SLATE_DARK}" stroke-width="1.4"/>')
        if lbl:
            lx = max(8.0, min(w - 8.0, cx + (R + 9.5) * c))
            ly = max(11.0, min(h - 8.0, cy - (R + 9.5) * s))
            parts.append(svg_text(lx, ly, lbl, size=7.0, fill=INDIGO, weight=800))

    for a1, a2, txt, col in arcs or []:
        ra = R * 0.42
        x1, y1 = cx + ra * math.cos(math.radians(a1)), cy - ra * math.sin(math.radians(a1))
        x2, y2 = cx + ra * math.cos(math.radians(a2)), cy - ra * math.sin(math.radians(a2))
        large = 1 if abs(a2 - a1) > 180 else 0
        parts.append(f'<path d="M {x1:.1f},{y1:.1f} A {ra:.1f},{ra:.1f} 0 {large} 0 {x2:.1f},{y2:.1f}" fill="none" stroke="{col}" stroke-width="1.3"/>')
        mid = math.radians((a1 + a2) / 2.0)
        parts.append(svg_text(cx + (ra + 11.5) * math.cos(mid), cy - (ra + 11.5) * math.sin(mid), txt, size=6.8, fill=col, weight=800))

    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.3" fill="{SLATE_DARK}"/>')
    if center_lbl and not double_lines:
        parts.append(svg_text(cx, cy + 9.0, center_lbl, size=6.8, fill=SLATE_MID, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def polygon_svg(
    pts_norm: list[tuple[float, float]],
    *,
    w: float = 196.0,
    h: float = 86.0,
    labels: list[str] | None = None,
    diagonals: list[tuple[int, int]] | None = None,
    closed: bool = True,
    fill: str = "#EEF2FF",
    stroke: str = INDIGO,
    title: str = "",
    edge_labels: dict[tuple[int, int], str] | None = None,
) -> str:
    """Genel çokgen/açık kırık çizgi çizici (köşegen destekli)."""
    xs = [p[0] for p in pts_norm]
    ys = [p[1] for p in pts_norm]
    minx, maxx = min(xs), max(xs)
    miny, maxy = min(ys), max(ys)
    has_long = any(len(lb or "") > 3 for lb in (labels or []))
    top_pad = 19.0 if title else 14.0
    bot_pad = 16.0 if has_long else 14.0
    side_pad = 38.0 if has_long else 20.0
    sc = min((w - 2 * side_pad) / max(1e-6, maxx - minx), (h - top_pad - bot_pad) / max(1e-6, maxy - miny))
    ox = (w - (maxx - minx) * sc) / 2.0 - minx * sc
    oy = top_pad + (h - top_pad - bot_pad - (maxy - miny) * sc) / 2.0 - miny * sc
    P = [(ox + x * sc, oy + y * sc) for x, y in pts_norm]
    cx_p = sum(p[0] for p in P) / len(P)
    cy_p = sum(p[1] for p in P) / len(P)

    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))

    pstr = " ".join(f"{x:.1f},{y:.1f}" for x, y in P)
    if closed:
        parts.append(f'<polygon points="{pstr}" fill="{fill}" stroke="{stroke}" stroke-width="1.4"/>')
    else:
        parts.append(f'<polyline points="{pstr}" fill="none" stroke="{stroke}" stroke-width="1.6"/>')

    for i, j in diagonals or []:
        parts.append(f'<line x1="{P[i][0]:.1f}" y1="{P[i][1]:.1f}" x2="{P[j][0]:.1f}" y2="{P[j][1]:.1f}" stroke="{ROSE}" stroke-width="1.1" stroke-dasharray="3,2"/>')

    for (i, j), txt in (edge_labels or {}).items():
        mx, my = (P[i][0] + P[j][0]) / 2.0, (P[i][1] + P[j][1]) / 2.0
        vx, vy = mx - cx_p, my - cy_p
        ln = max(1e-6, math.hypot(vx, vy))
        parts.append(svg_text(mx + vx / ln * 9.5, my + vy / ln * 9.5, txt, size=6.6, fill=TEAL, weight=800))

    for i, (px, py) in enumerate(P):
        parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.2" fill="{stroke}"/>')
        if labels and i < len(labels) and labels[i]:
            vx, vy = px - cx_p, py - cy_p
            ln = max(1e-6, math.hypot(vx, vy))
            dist = 10.5 if len(labels[i]) > 3 else 8.8
            anc = "middle"
            if len(labels[i]) > 3 and abs(vx) > 6.0:
                anc = "end" if vx < 0 else "start"
                lx = max(4.0, min(w - 4.0, px + (-8.0 if vx < 0 else 8.0)))
                ly = max(9.0, min(h - 7.5, py + (vy / ln) * 5.0))
            else:
                lx = max(9.0, min(w - 9.0, px + vx / ln * dist))
                ly = max(9.0, min(h - 7.5, py + vy / ln * dist))
            parts.append(svg_halo_text(lx, ly, labels[i], size=6.6, fill=SLATE_DARK, weight=800, anchor=anc, halo="#FFFFFF"))

    return svg_wrap(w, h, "\n".join(parts))


def rect_dim_svg(
    a_lbl: str,
    b_lbl: str,
    *,
    rw: float = 106.0,
    rh: float = 42.0,
    w: float = 204.0,
    h: float = 82.0,
    title: str = "",
    fill: str = "#EEF2FF",
    stroke: str = INDIGO,
) -> str:
    top_pad = 22.0 if title else 10.0
    right_shift = 20.0 if len(b_lbl) > 7 else 9.0
    x0 = (w - rw) / 2.0 - right_shift
    y0 = top_pad + (h - top_pad - 16.0 - rh) / 2.0
    parts = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))
    parts.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{rw:.1f}" height="{rh:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1.35"/>')
    if a_lbl:
        parts.append(svg_text(x0 + rw / 2, y0 + rh + 9.5, a_lbl, size=7.1, fill=INDIGO, weight=800))
    if b_lbl:
        parts.append(svg_text(x0 + rw + 6.0, y0 + rh / 2, b_lbl, size=6.8, fill=TEAL, weight=800, anchor="start"))
    return svg_wrap(w, h, "\n".join(parts))


# ---------------------------------------------------------------------------
# 4) 6. SINIF GRAFİK & OLASILIK SVG'LERİ
# ---------------------------------------------------------------------------
def bar_chart_svg(
    cats: list[str],
    vals: list[float],
    *,
    w: float = 200.0,
    h: float = 84.0,
    title: str = "",
    y_max: float | None = None,
    color: str = "#6366F1",
) -> str:
    vmax = y_max or (max(vals) * 1.18)
    x0, x1 = 26.0, w - 10.0
    y0 = 18.0 if title else 10.0
    y1 = h - 18.0
    parts = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))
    parts.append(f'<line x1="{x0}" y1="{y1}" x2="{x1}" y2="{y1}" stroke="{SLATE_DARK}" stroke-width="1.0"/>')
    parts.append(f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y1}" stroke="{SLATE_DARK}" stroke-width="1.0"/>')
    step = (x1 - x0) / len(cats)
    bw = min(22.0, step * 0.58)
    for i, (cat, v) in enumerate(zip(cats, vals)):
        cx = x0 + (i + 0.5) * step
        bh = (v / vmax) * (y1 - y0)
        parts.append(f'<rect x="{cx-bw/2:.1f}" y="{y1-bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" fill="{color}" stroke="{INDIGO}" stroke-width="0.7"/>')
        v_lbl = str(int(v)) if v == int(v) else str(v).replace(".", ",")
        parts.append(svg_text(cx, y1 - bh - 5.5, v_lbl, size=6.2, fill=SLATE_DARK, weight=800))
        parts.append(svg_text(cx, y1 + 8.5, cat, size=6.2, fill=SLATE_MID, weight=700))
    return svg_wrap(w, h, "\n".join(parts))


def dot_plot_svg(
    data: list[int],
    *,
    w: float = 200.0,
    h: float = 68.0,
    title: str = "",
    color: str = ROSE,
) -> str:
    from collections import Counter
    cnt = Counter(data)
    lo, hi = min(data), max(data)
    x0, x1 = 20.0, w - 20.0
    ay = h - 18.0
    span = max(1, hi - lo)
    parts = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))
    parts.append(f'<line x1="{x0-6}" y1="{ay}" x2="{x1+6}" y2="{ay}" stroke="{SLATE_DARK}" stroke-width="1.2"/>')
    max_c = max(cnt.values())
    dot_step = min(9.5, (ay - (20.0 if title else 10.0)) / max(1, max_c))
    r = min(3.4, dot_step * 0.42)
    for val in range(lo, hi + 1):
        cx = x0 + (val - lo) / span * (x1 - x0)
        parts.append(f'<line x1="{cx:.1f}" y1="{ay-2.5}" x2="{cx:.1f}" y2="{ay+2.5}" stroke="{SLATE_DARK}" stroke-width="0.9"/>')
        parts.append(svg_text(cx, ay + 9.0, str(val), size=6.4, fill=SLATE_DARK, weight=700))
        for k in range(cnt.get(val, 0)):
            parts.append(f'<circle cx="{cx:.1f}" cy="{ay - 6.0 - k * dot_step:.1f}" r="{r:.1f}" fill="{color}"/>')
    return svg_wrap(w, h, "\n".join(parts))


def spinner_svg(
    sectors: list[tuple[str, float, str]],
    *,
    w: float = 110.0,
    h: float = 88.0,
    title: str = "",
) -> str:
    """Eşit veya ağırlıklı çark çizimi. sectors: [(etiket, ağırlık, renk), ...]"""
    cx, cy = w / 2.0, (h + (14.0 if title else 0.0)) / 2.0
    R = min(w, h - (18.0 if title else 8.0)) * 0.41
    tot = sum(a for _, a, _ in sectors)
    parts = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.2, fill=INDIGO, weight=800))
    ang = -90.0
    for lbl, wt, col in sectors:
        sweep = 360.0 * wt / tot
        r1, r2 = math.radians(ang), math.radians(ang + sweep)
        x1, y1 = cx + R * math.cos(r1), cy + R * math.sin(r1)
        x2, y2 = cx + R * math.cos(r2), cy + R * math.sin(r2)
        large = 1 if sweep > 180 else 0
        parts.append(f'<path d="M {cx:.1f},{cy:.1f} L {x1:.1f},{y1:.1f} A {R:.1f},{R:.1f} 0 {large} 1 {x2:.1f},{y2:.1f} Z" fill="{col}" stroke="#1E293B" stroke-width="0.9"/>')
        mid = math.radians(ang + sweep / 2.0)
        parts.append(svg_text(cx + R * 0.62 * math.cos(mid), cy + R * 0.62 * math.sin(mid), lbl, size=6.6, fill=SLATE_DARK, weight=800))
        ang += sweep
    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.5" fill="{SLATE_DARK}"/>')
    return svg_wrap(w, h, "\n".join(parts))


if __name__ == "__main__":
    p = protractor_angle_svg(25, 115, title="AOB Açısı")
    c = intersecting_circles_triangle_svg(5, 5, 6, r1_lbl="5 cm", r2_lbl="5 cm", d_lbl="6 cm")
    assert "<svg" in p and "<svg" in c
    print("svg_g5_g6 OK")
