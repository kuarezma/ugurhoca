#!/usr/bin/env python3
"""Tema 4 (MAT.7.4.1 - MAT.7.4.6) için ek parametrik SVG çiziciler."""
from __future__ import annotations

import math
from svg_ortak import (
    AMBER,
    AMBER_LIGHT,
    INDIGO,
    INDIGO_LIGHT,
    ROSE,
    SLATE_DARK,
    SLATE_LIGHT,
    SLATE_MID,
    TEAL,
    TEAL_LIGHT,
    cube_views,
    svg_text,
    svg_wrap,
)


def labeled_net_svg(
    a: float,
    b: float,
    h_val: float,
    top_idx: int,
    bot_idx: int,
    *,
    w: float = 200.0,
    h: float = 104.0,
    title: str = "",
    face_labels: dict[int, str] | None = None,
    face_fills: dict[int, str] | None = None,
    show_dims: bool = True,
    candidate_edges: dict[str, tuple[int, str]] | None = None,
    omit_bot: bool = False,
    omit_top: bool = False,
    dashed_bbox: bool = False,
    cutouts: dict[int, tuple[float, float]] | None = None,
    dim_labels: dict[str, str] | None = None,
    hatch_faces: set[int] | None = None,
) -> str:
    """S(a,b,h;i,j) tek kaynaklı katlanabilir prizma açınımı.

    face index: 1=(a x h), 2=(b x h), 3=(a x h), 4=(b x h), 5=üst kapak, 6=alt kapak.
    """
    widths = [a, b, a, b]
    top_w = widths[top_idx - 1]
    top_d = b if top_idx in (1, 3) else a
    bot_w = widths[bot_idx - 1]
    bot_d = b if bot_idx in (1, 3) else a

    tot_w = sum(widths)
    tot_h = h_val + (0 if omit_top else top_d) + (0 if omit_bot else bot_d)
    pad_top = 17.0 if title else (12.0 if dashed_bbox else 9.0)
    pad_bot = 16.0 if (show_dims or dashed_bbox) else 9.0
    pad_x = 30.0 if dashed_bbox else (18.0 if show_dims else 11.0)
    scale = min((w - 2 * pad_x) / tot_w, (h - pad_top - pad_bot) / tot_h)

    sw = [x * scale for x in widths]
    sh = h_val * scale
    st_d = 0 if omit_top else top_d * scale
    sb_d = 0 if omit_bot else bot_d * scale
    ox = (w - sum(sw)) / 2.0
    oy = pad_top + (h - pad_top - pad_bot - (sh + st_d + sb_d)) / 2.0

    fl = face_labels or {}
    ff = face_fills or {}
    hf = hatch_faces or set()
    parts: list[str] = []

    if title:
        parts.append(svg_text(w / 2, 8.8, title, size=7.6, fill=INDIGO, weight=800))

    if dashed_bbox:
        bx, by = ox, oy
        bw, bh = sum(sw), sh + st_d + sb_d
        parts.append(
            f'<rect x="{bx:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" '
            f'fill="none" stroke="{ROSE}" stroke-width="1.0" stroke-dasharray="3.5,2.5"/>'
        )
        parts.append(svg_text(bx + bw / 2, by + bh + 8.0, f"{int(tot_w)} cm", size=6.9, fill=ROSE, weight=800))
        parts.append(svg_text(bx - 4.0, by + bh / 2, f"{int(tot_h)} cm", size=6.9, fill=ROSE, weight=800, anchor="end"))

    # Yan yüz koordinatları
    face_rects: dict[int, tuple[float, float, float, float]] = {}
    cx = ox
    for idx in range(1, 5):
        fw = sw[idx - 1]
        ry = oy + st_d
        face_rects[idx] = (cx, ry, fw, sh)
        cx += fw

    if not omit_top:
        tx, ty, tw, _ = face_rects[top_idx]
        face_rects[5] = (tx, oy, tw, st_d)
    if not omit_bot:
        bx, by, bw, _ = face_rects[bot_idx]
        face_rects[6] = (bx, oy + st_d + sh, bw, sb_d)

    default_fills = {
        1: "#EEF2FF", 2: "#FEF3C7", 3: "#EEF2FF", 4: "#FEF3C7",
        5: "#DBEAFE", 6: "#DBEAFE",
    }
    for idx, (rx, ry, rw, rh) in face_rects.items():
        fill = ff.get(idx, default_fills[idx])
        parts.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{rw:.1f}" height="{rh:.1f}" fill="{fill}" stroke="{INDIGO}" stroke-width="1.05"/>')
        if idx in hf:
            parts.append(f'<line x1="{rx+2:.1f}" y1="{ry+2:.1f}" x2="{rx+rw-2:.1f}" y2="{ry+rh-2:.1f}" stroke="{ROSE}" stroke-width="1.0"/>')
            parts.append(f'<line x1="{rx+rw-2:.1f}" y1="{ry+2:.1f}" x2="{rx+2:.1f}" y2="{ry+rh-2:.1f}" stroke="{ROSE}" stroke-width="1.0"/>')
        if cutouts and idx in cutouts:
            cw_v, ch_v = cutouts[idx]
            pcw, pch = cw_v * scale, ch_v * scale
            cx0 = rx + (rw - pcw) / 2.0
            cy0 = ry + (rh - pch) / 2.0
            parts.append(f'<rect x="{cx0:.1f}" y="{cy0:.1f}" width="{pcw:.1f}" height="{pch:.1f}" fill="#FFFFFF" stroke="{ROSE}" stroke-width="0.95" stroke-dasharray="2.5,1.8"/>')
        if idx in fl:
            parts.append(svg_text(rx + rw / 2, ry + rh / 2, fl[idx], size=7.2, fill=SLATE_DARK, weight=800))

    if candidate_edges:
        for lbl, (fidx, side) in candidate_edges.items():
            rx, ry, rw, rh = face_rects[fidx]
            if side == "top":
                parts.append(f'<line x1="{rx:.1f}" y1="{ry:.1f}" x2="{rx+rw:.1f}" y2="{ry:.1f}" stroke="{ROSE}" stroke-width="2.4"/>')
                parts.append(svg_text(rx + rw / 2, ry - 6.8, lbl, size=7.4, fill=ROSE, weight=800))
            elif side == "bottom":
                parts.append(f'<line x1="{rx:.1f}" y1="{ry+rh:.1f}" x2="{rx+rw:.1f}" y2="{ry+rh:.1f}" stroke="{ROSE}" stroke-width="2.4"/>')
                parts.append(svg_text(rx + rw / 2, ry + rh + 7.2, lbl, size=7.4, fill=ROSE, weight=800))

    if show_dims:
        dl = dim_labels or {}
        if "a" not in dl or dl["a"]:
            txt = dl.get("a", f"{int(a)}")
            rx, ry, rw, rh = face_rects[1]
            # Altında kapak (6) varsa üst kenara al ki çarpı işaretiyle çakışmasın!
            if 6 in face_rects and bot_idx == 1 and not (5 in face_rects and top_idx == 1):
                parts.append(svg_text(rx + rw / 2, ry - 6.5, txt, size=6.9, fill=INDIGO, weight=800))
            else:
                parts.append(svg_text(rx + rw / 2, ry + rh + 7.2, txt, size=6.9, fill=INDIGO, weight=800))
        if "b" not in dl or dl["b"]:
            txt = dl.get("b", f"{int(b)}")
            rx, ry, rw, rh = face_rects[2]
            parts.append(svg_text(rx + rw / 2, ry + rh + 7.0, txt, size=6.9, fill=AMBER, weight=800))
        if "h" not in dl or dl["h"]:
            txt = dl.get("h", f"{int(h_val)}")
            rx, ry, rw, rh = face_rects[1]
            parts.append(svg_text(rx - 4.0, ry + rh / 2, txt, size=6.9, fill=TEAL, weight=800, anchor="end"))

    return svg_wrap(w, h, "\n".join(parts))


def solid_cube_block_svg(
    nx: int,
    ny: int,
    nz: int,
    *,
    w: float = 185.0,
    h: float = 104.0,
    title: str = "",
    missing_box: tuple[int, int, int] | None = None,
    top_partial: tuple[int, int] | None = None,
    highlight_base: bool = False,
    highlight_back_wall: bool = False,
    cube_size: float | None = None,
    edge_labels: tuple[str, str, str] | None = None,
    top_only_mode: bool = False,
) -> str:
    """nx (sol-sağ), ny (arka-ön), nz (alt-üst) birim küp prizma çizimi (otomatik sığdırmalı)."""
    def proj_unit(r: float, c: float, z: float) -> tuple[float, float]:
        return ((c - r) * math.cos(math.radians(30)), (c + r) * math.sin(math.radians(30)) - z)

    uxs, uys = [], []
    for r in (0, ny):
        for c in (0, nx):
            for z in (0, nz):
                px, py = proj_unit(r, c, z)
                uxs.append(px)
                uys.append(py)
    raw_w = max(uxs) - min(uxs)
    raw_h = max(uys) - min(uys)
    top_pad = 21.0 if title else 8.0
    bot_pad = 19.0 if edge_labels else 8.0
    side_pad = 16.0 if edge_labels else 10.0
    fit_s = min((w - 2 * side_pad) / raw_w, (h - top_pad - bot_pad) / raw_h)
    s = min(cube_size, fit_s) if cube_size else min(16.0, fit_s)
    ux = s * math.cos(math.radians(30))
    uy = s * math.sin(math.radians(30))
    uz = s

    def proj(r: float, c: float, z: float) -> tuple[float, float]:
        return ((c - r) * ux, (c + r) * uy - z * uz)

    minx, maxx = min(uxs) * s, max(uxs) * s
    miny, maxy = min(uys) * s, max(uys) * s
    ox = (w - (maxx - minx)) / 2.0 - minx
    oy = top_pad + (h - top_pad - bot_pad - (maxy - miny)) / 2.0 - miny

    def P(r: float, c: float, z: float) -> str:
        px, py = proj(r, c, z)
        return f"{ox + px:.1f},{oy + py:.1f}"

    def is_present(r: int, c: int, z: int) -> bool:
        if top_only_mode:
            return z == 0
        if highlight_base or highlight_back_wall:
            return (highlight_base and z == 0) or (highlight_back_wall and r == 0)
        if missing_box is not None:
            mx, my, mz = missing_box
            if c >= nx - mx and r >= ny - my and z >= nz - mz:
                return False
        if top_partial is not None:
            full_layers, partial_rows = top_partial
            if z > full_layers:
                return False
            if z == full_layers and r >= partial_rows:
                return False
        return True

    parts: list[str] = []

    # Dış prizma tel kafes (boşluk varsa belli olsun)
    if missing_box or top_partial or highlight_base or highlight_back_wall or top_only_mode:
        edges = [
            ((0, 0, 0), (0, nx, 0)), ((0, nx, 0), (ny, nx, 0)),
            ((ny, nx, 0), (ny, 0, 0)), ((ny, 0, 0), (0, 0, 0)),
            ((0, 0, nz), (0, nx, nz)), ((0, nx, nz), (ny, nx, nz)),
            ((ny, nx, nz), (ny, 0, nz)), ((ny, 0, nz), (0, 0, nz)),
            ((0, 0, 0), (0, 0, nz)), ((0, nx, 0), (0, nx, nz)),
            ((ny, nx, 0), (ny, nx, nz)), ((ny, 0, 0), (ny, 0, nz)),
        ]
        for p1, p2 in edges:
            a1, b1 = proj(*p1)
            a2, b2 = proj(*p2)
            parts.append(
                f'<line x1="{ox+a1:.1f}" y1="{oy+b1:.1f}" x2="{ox+a2:.1f}" y2="{oy+b2:.1f}" '
                f'stroke="#64748B" stroke-width="0.7" stroke-dasharray="2.5,2"/>'
            )

    coords = sorted(
        ((r, c, z) for r in range(ny) for c in range(nx) for z in range(nz) if is_present(r, c, z)),
        key=lambda t: (t[0] + t[1], t[2], t[0]),
    )
    for r, c, z in coords:
        is_shared = highlight_base and highlight_back_wall and z == 0 and r == 0
        c_top = "#FDE68A" if is_shared else ("#99F6E4" if (highlight_back_wall and r == 0) else "#C7D2FE")
        c_front = "#F59E0B" if is_shared else ("#2DD4BF" if (highlight_back_wall and r == 0) else "#818CF8")
        c_right = "#D97706" if is_shared else ("#0F766E" if (highlight_back_wall and r == 0) else "#4F46E5")
        ff = " ".join([P(r + 1, c, z), P(r + 1, c + 1, z), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)])
        fr = " ".join([P(r, c + 1, z), P(r + 1, c + 1, z), P(r + 1, c + 1, z + 1), P(r, c + 1, z + 1)])
        ft = " ".join([P(r, c, z + 1), P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)])
        parts.append(f'<polygon points="{ff}" fill="{c_front}" stroke="#1E1B4B" stroke-width="0.55" stroke-linejoin="round"/>')
        parts.append(f'<polygon points="{fr}" fill="{c_right}" stroke="#1E1B4B" stroke-width="0.55" stroke-linejoin="round"/>')
        parts.append(f'<polygon points="{ft}" fill="{c_top}" stroke="#1E1B4B" stroke-width="0.55" stroke-linejoin="round"/>')

    if edge_labels:
        lx, ly, lz = edge_labels
        if lx:
            px, py = proj(ny, nx / 2.0, 0)
            parts.append(svg_text(ox + px - 6, oy + py + 9.0, lx, size=7.2, fill=INDIGO, weight=800))
        if ly:
            px, py = proj(ny / 2.0, nx, 0)
            parts.append(svg_text(ox + px + 8, oy + py + 9.0, ly, size=7.2, fill=AMBER, weight=800))
        if lz:
            px, py = proj(0, nx, nz / 2.0)
            parts.append(svg_text(ox + px + 5, oy + py, lz, size=7.2, fill=TEAL, weight=800, anchor="start"))

    if title:
        parts.append(svg_text(w / 2, 9.8, title, size=7.6, fill=INDIGO, weight=800))

    return svg_wrap(w, h, "\n".join(parts))


def height_plan_table_svg(
    kat_plani: list[list[int]],
    *,
    cell: float = 20.0,
    w: float = 135.0,
    h: float = 86.0,
    title: str = "Kat Planı",
    mask_cell: tuple[int, int] | None = None,
    labels: dict[tuple[int, int], str] | None = None,
    highlight_cell: tuple[int, int] | None = None,
    show_front_tag: bool = True,
) -> str:
    """Sayısal kat planı ızgarası (Üstten bakış, Ön altta)."""
    R, C = len(kat_plani), len(kat_plani[0])
    gw, gh = C * cell, R * cell
    top_pad = 17.0 if title else 8.0
    bot_pad = 18.0 if show_front_tag else 8.0
    eff_h = max(h, top_pad + gh + bot_pad)
    ox = (w - gw) / 2.0
    oy = top_pad + (eff_h - top_pad - bot_pad - gh) / 2.0
    parts: list[str] = []
    if title:
        parts.append(svg_text(w / 2, 9.0, title, size=7.5, fill=INDIGO, weight=800))
    for r in range(R):
        for c in range(C):
            val = kat_plani[r][c]
            has_lbl = bool(labels and (r, c) in labels)
            fill = "#FEF3C7" if (highlight_cell == (r, c)) else ("#EEF2FF" if val > 0 else "#F8FAFC")
            parts.append(
                f'<rect x="{ox+c*cell:.1f}" y="{oy+r*cell:.1f}" width="{cell:.1f}" height="{cell:.1f}" '
                f'fill="{fill}" stroke="{SLATE_MID}" stroke-width="0.95"/>'
            )
            if mask_cell == (r, c):
                parts.append(svg_text(ox + c * cell + cell / 2, oy + r * cell + cell / 2, "?", size=9.8, fill=ROSE, weight=800))
            else:
                txt = str(val)
                dx = 2.4 if has_lbl else 0.0
                dy = 2.2 if has_lbl else 0.0
                parts.append(svg_text(ox + c * cell + cell / 2 + dx, oy + r * cell + cell / 2 + dy, txt, size=8.0 if has_lbl else 8.6, fill=SLATE_DARK if val > 0 else "#94A3B8", weight=800))
            if has_lbl:
                parts.append(svg_text(ox + c * cell + 3.0, oy + r * cell + 4.4, labels[(r, c)], size=5.5, fill=ROSE, weight=800, anchor="start"))
    if show_front_tag:
        parts.append(svg_text(w / 2, oy + gh + 9.0, "▲ ÖN", size=6.8, fill=ROSE, weight=800))
    return svg_wrap(w, eff_h, "\n".join(parts))


def graduated_cylinders_svg(
    val1: int,
    val2: int,
    max_val: int = 600,
    *,
    w: float = 175.0,
    h: float = 92.0,
    unit: str = "mL",
) -> str:
    """Dereceli iki silindir kap (su taşırma yöntemi)."""
    parts: list[str] = []
    for idx, (cx, val, lbl) in enumerate([(52, val1, "Önce"), (123, val2, "Sonra")]):
        cw, ch = 36, 56
        x0, y0 = cx - cw / 2, 18
        fh = (val / max_val) * (ch - 4)
        parts.append(svg_text(cx, 9.5, lbl, size=7.6, fill=INDIGO, weight=800))
        parts.append(f'<rect x="{x0:.1f}" y="{y0+ch-fh:.1f}" width="{cw:.1f}" height="{fh:.1f}" fill="#BAE6FD" stroke="#0284C7" stroke-width="0.9"/>')
        if idx == 1:
            parts.append(f'<ellipse cx="{cx}" cy="{y0+ch-10}" rx="8" ry="6" fill="#64748B" stroke="#1E293B" stroke-width="0.9"/>')
        parts.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{cw:.1f}" height="{ch:.1f}" fill="none" stroke="{SLATE_DARK}" stroke-width="1.2"/>')
        for k in range(1, 5):
            ty = y0 + ch - k * (ch / 5)
            parts.append(f'<line x1="{x0:.1f}" y1="{ty:.1f}" x2="{x0+8:.1f}" y2="{ty:.1f}" stroke="{SLATE_MID}" stroke-width="0.7"/>')
        parts.append(svg_text(cx, y0 + ch + 9.5, f"{val} {unit}", size=7.6, fill=SLATE_DARK, weight=800))
    parts.append(svg_text(87.5, 46, "→", size=12, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def digital_meters_svg(v1: str, v2: str, *, w: float = 195.0, h: float = 52.0) -> str:
    parts: list[str] = []
    for cx, v, lbl in [(49, v1, "İlk"), (146, v2, "Son")]:
        parts.append(f'<rect x="{cx-42:.1f}" y="13" width="84" height="30" rx="4" fill="#0F172A" stroke="{INDIGO}" stroke-width="1.2"/>')
        parts.append(svg_text(cx, 7.2, lbl, size=6.8, fill=INDIGO, weight=800))
        parts.append(svg_text(cx, 28, v, size=9.2, fill="#38BDF8", weight=800))
    parts.append(svg_text(97.5, 28, "→", size=12, fill=ROSE, weight=800))
    return svg_wrap(w, h, "\n".join(parts))


def flow_steps_svg(steps: list[tuple[str, str, str]], *, w: float = 205.0, h: float = 50.0) -> str:
    """3 kutulu işlem/dönüşüm şeması. steps: [(ust_etiket, deger, renk), ...]"""
    n = len(steps)
    bw = 54.0
    gap = (w - 16 - n * bw) / max(1, n - 1)
    parts: list[str] = []
    for i, (lbl, val, col) in enumerate(steps):
        x0 = 8 + i * (bw + gap)
        parts.append(f'<rect x="{x0:.1f}" y="8" width="{bw:.1f}" height="34" rx="4" fill="#F8FAFC" stroke="{col}" stroke-width="1.2"/>')
        parts.append(svg_text(x0 + bw / 2, 18.5, lbl, size=6.5, fill=col, weight=800))
        parts.append(svg_text(x0 + bw / 2, 32.0, val, size=7.8, fill=SLATE_DARK, weight=800))
        if i < n - 1:
            parts.append(svg_text(x0 + bw + gap / 2, 25, "→", size=10.5, fill=SLATE_MID, weight=800))
    return svg_wrap(w, h, "\n".join(parts))
