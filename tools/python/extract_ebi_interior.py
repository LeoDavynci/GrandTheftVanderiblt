#!/usr/bin/env python3
"""
Extract the E. Bronson Ingram College 1st-floor public interior from the Hastings vector PDF
and write shared/ebiInteriorPlan.ts.

Pipeline:
1. Convert PDF page 1 -> SVG (`pdftocairo -svg`).
2. Strip strokes/images/text while preserving `<clipPath>` wrappers so white knockout fills
   never leak past CAD clip boundaries.
3. Rasterize the clipped wall mask at 4 px/pt (`2600 x 1688`) via Chromium (`playwright-core`)
   and read as a binary wall grid via `sips` + `numpy`.
4. Scan perimeter segments against the wall mask so only true architectural openings become
   recessed windows, closed doors, or exit portals, then flood-fill the 1st-floor public wing.
5. Decompose walkable floor regions and bounding walls into minimal rectangles and emit TS.
"""
from __future__ import annotations

import json
import os
import struct
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
from scipy.ndimage import binary_dilation, label

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_PDF = ROOT / "data" / "reference" / "e-bronson-ingram-college" / "ebi-full-plans.pdf"
FALLBACK_PDF = Path("/Users/vincelin/Downloads/E. Bronson Ingram - Full Plans.pdf")
OUT_TS = ROOT / "shared" / "ebiInteriorPlan.ts"

# Architectural scale registration against EBI exterior (shared/campusFitsWest.ts, EBI_GRID = 58.9).
# Main court inner cloister center in SVG pt -> EBI (u, w) meters at 1" = 30'-0" (~0.1260 m/pt).
EBI_GRID = 58.9
SCALE_M_PER_PT = 0.1260
SVG_CX, SVG_CY = 575.82, 346.98
EBI_CU, EBI_CW = -39.925, -77.885

# Mask viewport covering the 1st-floor public wing at 4 px/pt (3.15 cm/px).
VIEW_X0, VIEW_Y0, VIEW_W_PT, VIEW_H_PT = 130.0, 220.0, 650.0, 422.0
PX_PER_PT = 4
IMG_W = int(VIEW_W_PT * PX_PER_PT)  # 2600
IMG_H = int(VIEW_H_PT * PX_PER_PT)  # 1688

SVG_NS = "{http://www.w3.org/2000/svg}"
WALL_FILLS = {
    "rgb(75.39978%, 75.39978%, 75.39978%)",
    "rgb(85.899353%, 85.899353%, 85.899353%)",
}
WHITE_FILL = "rgb(100%, 100%, 100%)"


def pt_to_u(x: float) -> float:
    return round(EBI_CU + (x - SVG_CX) * SCALE_M_PER_PT, 3)


def pt_to_w(y: float) -> float:
    return round(EBI_CW + (y - SVG_CY) * SCALE_M_PER_PT, 3)


def u_to_svg(u: float) -> float:
    return SVG_CX + (u - EBI_CU) / SCALE_M_PER_PT


def w_to_svg(w: float) -> float:
    return SVG_CY + (w - EBI_CW) / SCALE_M_PER_PT


def svg_to_px(sx: float) -> int:
    return int(round((sx - VIEW_X0) * PX_PER_PT))


def svg_to_py(sy: float) -> int:
    return int(round((sy - VIEW_Y0) * PX_PER_PT))


def px_to_svg(px: float) -> float:
    return VIEW_X0 + px / PX_PER_PT


def py_to_svg(py: float) -> float:
    return VIEW_Y0 + py / PX_PER_PT


def build_clipped_wall_svg(page_svg: Path, out_svg: Path) -> None:
    """Transform pdftocairo SVG into a high-contrast clipped wall-only SVG preserving <clipPath>."""
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
    tree = ET.parse(page_svg)
    root = tree.getroot()
    root.attrib["width"] = str(IMG_W)
    root.attrib["height"] = str(IMG_H)
    root.attrib["viewBox"] = f"{int(VIEW_X0)} {int(VIEW_Y0)} {int(VIEW_W_PT)} {int(VIEW_H_PT)}"

    defs = root.find(SVG_NS + "defs")
    defs_set = set(defs.iter()) if defs is not None else set()
    parent_map = {child: parent for parent in root.iter() for child in parent}

    for elem in list(root.iter()):
        if elem in defs_set or elem is root:
            continue
        tag = elem.tag
        if tag in (SVG_NS + "use", SVG_NS + "image"):
            parent = parent_map.get(elem)
            if parent is not None:
                parent.remove(elem)
            continue
        if tag == SVG_NS + "path":
            fill = elem.attrib.get("fill", "")
            if fill in WALL_FILLS:
                elem.attrib["fill"] = "#000000"
                elem.attrib["fill-opacity"] = "1"
                elem.attrib.pop("stroke", None)
            elif fill == WHITE_FILL:
                elem.attrib["fill"] = "#ffffff"
                elem.attrib["fill-opacity"] = "1"
                elem.attrib.pop("stroke", None)
            else:
                parent = parent_map.get(elem)
                if parent is not None:
                    parent.remove(elem)
        elif tag == SVG_NS + "g":
            elem.attrib.pop("stroke", None)

    tree.write(out_svg, encoding="utf-8")


def rasterize_wall_svg(wall_svg: Path, out_bmp: Path) -> None:
    """Render clipped wall SVG to PNG via Chromium (playwright-core) and convert to BMP."""
    png_path = out_bmp.with_suffix(".png")
    node_script = """
    const { chromium } = require("playwright-core");
    const path = require("node:path");
    const fs = require("node:fs");
    (async () => {
      const svgText = fs.readFileSync(process.argv[1], "utf8");
      const outPng = process.argv[2];
      const browser = await chromium.launch({ headless: true });
      try {
        const page = await browser.newPage({ viewport: { width: 2600, height: 1688 }, deviceScaleFactor: 1 });
        await page.setContent(`<!doctype html><html><body style="margin:0;background:#fff">${svgText}</body></html>`);
        await page.locator("svg").screenshot({ path: outPng });
      } finally {
        await browser.close();
      }
    })();
    """
    subprocess.run(["node", "-e", node_script, str(wall_svg), str(png_path)], check=True)
    subprocess.run(["sips", "-s", "format", "bmp", str(png_path), "--out", str(out_bmp)], check=True, stdout=subprocess.DEVNULL)


def load_bmp_wall_mask(bmp_path: Path) -> np.ndarray:
    data = bmp_path.read_bytes()
    (offset,) = struct.unpack_from("<I", data, 10)
    w, h = struct.unpack_from("<ii", data, 18)
    (bpp,) = struct.unpack_from("<H", data, 28)
    row_bytes = ((w * bpp + 31) // 32) * 4
    channels = bpp // 8
    arr = (
        np.frombuffer(data, dtype=np.uint8, offset=offset)
        .reshape(abs(h), row_bytes)[:, : w * channels]
        .reshape(abs(h), w, channels)
    )
    if h > 0:
        arr = arr[::-1]
    return arr[:, :, 0] < 128


def zone_for_svg(cx: float, cy: float) -> str:
    if cx < 188.0 and cy >= 509.0:
        return "dining"
    if cx < 385.0 and cy >= 507.0:
        return "dining"
    if cx < 276.0 and cy < 507.0:
        return "servery"
    if cx >= 663.5 and cy >= 445.0:
        return "greatRoom"
    if cx >= 663.5 and cy < 445.0:
        return "corridor"
    if 424.0 <= cx <= 664.0 and cy >= 583.0:
        return "gallery" if cx > 460.0 else "entrance"
    if 426.0 <= cx <= 512.0 and 494.0 <= cy < 583.0:
        return "lobby"
    if 512.0 < cx <= 664.0 and 494.0 <= cy < 583.0:
        return "multipurpose"
    return "link"


def wall_height_and_tone(zone: str) -> tuple[float, str]:
    if zone == "dining":
        return 5.2, "mahogany"
    if zone == "greatRoom":
        return 5.6, "morrisWall"
    if zone in ("lobby", "entrance", "multipurpose"):
        return 4.3, "plaster"
    if zone == "servery":
        return 3.8, "plaster"
    return 3.75, "plaster"


def draw_seal_segment(seal: np.ndarray, ax: float, ay: float, bx: float, by: float, radius_px: int = 3) -> None:
    h, w = seal.shape
    x0, y0 = svg_to_px(ax), svg_to_py(ay)
    x1, y1 = svg_to_px(bx), svg_to_py(by)
    n = max(abs(x1 - x0), abs(y1 - y0), 1) * 2
    xs = np.round(np.linspace(x0, x1, n)).astype(int)
    ys = np.round(np.linspace(y0, y1, n)).astype(int)
    for dy in range(-radius_px, radius_px + 1):
        for dx in range(-radius_px, radius_px + 1):
            seal[np.clip(ys + dy, 0, h - 1), np.clip(xs + dx, 0, w - 1)] = True


def scan_segment_gaps(
    wall: np.ndarray,
    ax: float,
    ay: float,
    bx: float,
    by: float,
    min_gap_pt: float = 1.4,
    band_pt: float = 1.25,
) -> list[tuple[float, float, float, float, float]]:
    """Return every contiguous non-wall gap [(x0, y0, x1, y1, length_pt), ...] along SVG segment A->B."""
    h, w = wall.shape
    dist = float(np.hypot(bx - ax, by - ay))
    if dist < 0.2:
        return []
    n = max(int(round(dist * 8)), 4) + 1
    ts = np.linspace(0.0, 1.0, n)
    xs = ax + (bx - ax) * ts
    ys = ay + (by - ay) * ts
    dx, dy = (bx - ax) / dist, (by - ay) / dist
    nx, ny = -dy, dx

    hits = np.zeros(n, dtype=bool)
    for off in np.linspace(-band_pt, band_pt, 7):
        pxs = np.clip(np.round((xs + nx * off - VIEW_X0) * PX_PER_PT).astype(int), 0, w - 1)
        pys = np.clip(np.round((ys + ny * off - VIEW_Y0) * PX_PER_PT).astype(int), 0, h - 1)
        hits |= wall[pys, pxs]

    gaps: list[tuple[float, float, float, float, float]] = []
    cur: int | None = None
    for i, blocked in enumerate(hits):
        if not blocked and cur is None:
            cur = i
        elif blocked and cur is not None:
            length = float((ts[i] - ts[cur]) * dist)
            if length >= min_gap_pt:
                gaps.append((
                    float(ax + (bx - ax) * ts[cur]),
                    float(ay + (by - ay) * ts[cur]),
                    float(ax + (bx - ax) * ts[i]),
                    float(ay + (by - ay) * ts[i]),
                    length,
                ))
            cur = None
    if cur is not None:
        length = float((1.0 - ts[cur]) * dist)
        if length >= min_gap_pt:
            gaps.append((
                float(ax + (bx - ax) * ts[cur]),
                float(ay + (by - ay) * ts[cur]),
                float(bx),
                float(by),
                length,
            ))
    return gaps


def extract_perimeter_openings(
    wall: np.ndarray,
) -> tuple[np.ndarray, list[dict], list[dict], list[dict]]:
    """
    Seal every exterior/private boundary segment of the 1st-floor public wing and emit
    recessed windows, angled bay windows, and closed doors strictly from true CAD wall gaps.
    """
    seal = np.zeros_like(wall)
    windows: list[dict] = []
    angled_windows: list[dict] = []
    closed_doors: list[dict] = []

    def add_axis_window(
        gx0: float,
        gy0: float,
        gx1: float,
        gy1: float,
        length: float,
        sill: float,
        head: float,
        ceil: float,
        tone: str,
        thickness_pt: float = 2.0,
    ) -> None:
        half_t = thickness_pt * 0.5
        if abs(gy1 - gy0) <= abs(gx1 - gx0):
            ymid = (gy0 + gy1) * 0.5
            x0, x1 = min(gx0, gx1), max(gx0, gx1)
            y0, y1 = ymid - half_t, ymid + half_t
        else:
            xmid = (gx0 + gx1) * 0.5
            x0, x1 = xmid - half_t, xmid + half_t
            y0, y1 = min(gy0, gy1), max(gy0, gy1)
        mullions = 1 if length < 8.0 else max(2, int(round(length / 5.5)))
        windows.append({
            "u": [pt_to_u(x0), pt_to_u(x1)],
            "w": [pt_to_w(y0), pt_to_w(y1)],
            "sill": sill,
            "head": head,
            "ceil": ceil,
            "mullions": mullions,
            "tone": tone,
        })

    def add_door(
        gx0: float,
        gy0: float,
        gx1: float,
        gy1: float,
        h: float,
        ceil: float,
        kind: str,
        thickness_pt: float = 1.6,
    ) -> None:
        half_t = thickness_pt * 0.5
        if abs(gy1 - gy0) <= abs(gx1 - gx0):
            ymid = (gy0 + gy1) * 0.5
            x0, x1 = min(gx0, gx1), max(gx0, gx1)
            y0, y1 = ymid - half_t, ymid + half_t
        else:
            xmid = (gx0 + gx1) * 0.5
            x0, x1 = xmid - half_t, xmid + half_t
            y0, y1 = min(gy0, gy1), max(gy0, gy1)
        closed_doors.append({
            "u": [pt_to_u(x0), pt_to_u(x1)],
            "w": [pt_to_w(y0), pt_to_w(y1)],
            "h": h,
            "ceil": ceil,
            "kind": kind,
        })

    # Each axis-aligned perimeter spec: (ax, ay, bx, by, default_mode, sill, head, ceil, tone, door_zones)
    # where door_zones is a list of ((min_pos, max_pos), door_kind, door_h) along the segment major axis.
    axis_runs: list[dict] = [
        # Main Entrance (1000) outer threshold -> glazed exit portal doors
        {
            "seg": (430.0, 615.2, 455.0, 615.2),
            "mode": "door",
            "ceil": 4.3,
            "door_h": 2.75,
            "kind": "glass",
        },
        # South Gallery (1000C6) south facade (7 triple-lancet bays + east terrace doors)
        {
            "seg": (460.0, 602.0, 665.0, 602.0),
            "mode": "window",
            "sill": 0.9,
            "head": 3.15,
            "ceil": 3.75,
            "tone": "plaster",
            "door_spans": [
                ((642.0, 663.0), "glass", 2.7),
            ],
        },
        # Great Room (1004) south wall west & east of central bay
        {
            "seg": (668.0, 614.2, 692.6, 614.2),
            "mode": "window",
            "sill": 0.9,
            "head": 4.6,
            "ceil": 5.6,
            "tone": "morrisWall",
        },
        {
            "seg": (725.2, 614.2, 753.0, 614.2),
            "mode": "window",
            "sill": 0.9,
            "head": 4.6,
            "ceil": 5.6,
            "tone": "morrisWall",
        },
        # Great Room (1004) south bay flat face
        {
            "seg": (697.8, 621.8, 720.3, 621.8),
            "mode": "window",
            "sill": 0.8,
            "head": 4.6,
            "ceil": 5.6,
            "tone": "morrisWall",
        },
        # Great Room & Library (1004) east wall (east hall 1000C4 door at y=458..472, paired/triple windows)
        {
            "seg": (753.0, 448.0, 753.0, 614.2),
            "mode": "window",
            "sill": 0.95,
            "head": 4.6,
            "ceil": 5.6,
            "tone": "morrisWall",
            "door_spans": [((455.0, 474.0), "wood", 2.55)],
        },
        # Library (1004) north partitions east and west of 1000C7 doorway
        {
            "seg": (665.0, 448.0, 701.0, 448.0),
            "mode": "door",
            "ceil": 5.6,
            "door_h": 2.5,
            "kind": "wood",
        },
        {
            "seg": (717.2, 448.0, 753.5, 448.0),
            "mode": "door",
            "ceil": 5.6,
            "door_h": 2.5,
            "kind": "wood",
        },
        # North Library Hall (1000C7) east/west office/stair seals + north courtyard exit
        {
            "seg": (701.0, 349.0, 701.0, 449.0),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.4,
            "kind": "wood",
        },
        {
            "seg": (717.2, 349.0, 717.2, 449.0),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.4,
            "kind": "wood",
        },
        {
            "seg": (700.5, 349.0, 718.0, 349.0),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.7,
            "kind": "glass",
        },
        # Library (1004) west facade toward courtyard (between 1004 north and 1003B)
        {
            "seg": (664.8, 448.0, 664.8, 581.5),
            "mode": "window",
            "sill": 0.95,
            "head": 4.4,
            "ceil": 5.6,
            "tone": "morrisWall",
        },
        # 1003B / Stair 2 / 1003A partition & gallery east link ceiling seal
        {
            "seg": (640.8, 494.5, 640.8, 581.0),
            "mode": "door",
            "ceil": 4.3,
            "door_h": 2.55,
            "kind": "wood",
        },
        {
            "seg": (640.8, 580.8, 665.2, 580.8),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.55,
            "kind": "wood",
        },
        # Lobby (1001) & Multi-Purpose (1003) north courtyard facade
        {
            "seg": (384.0, 494.5, 641.2, 494.5),
            "mode": "window",
            "sill": 0.9,
            "head": 3.5,
            "ceil": 4.3,
            "tone": "plaster",
            "door_spans": [
                ((493.0, 504.0), "glass", 2.7),
                ((520.0, 532.0), "glass", 2.7),
                ((619.0, 631.0), "glass", 2.7),
            ],
        },
        # West Cross Hall (1010B) restroom seals (north 1008/1009/1002 & south 1007)
        {
            "seg": (384.0, 540.3, 427.5, 540.3),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.4,
            "kind": "wood",
        },
        {
            "seg": (384.0, 566.2, 427.5, 566.2),
            "mode": "door",
            "ceil": 3.75,
            "door_h": 2.4,
            "kind": "wood",
        },
        # Dining Hall (1010) south facade (4 triple-lancet bays)
        {
            "seg": (192.0, 597.0, 384.5, 597.0),
            "mode": "window",
            "sill": 0.95,
            "head": 4.5,
            "ceil": 5.2,
            "tone": "mahogany",
        },
        # Dining Hall (1010) north courtyard facade + dishroom 1012 partition seal
        {
            "seg": (252.5, 509.5, 384.5, 509.5),
            "mode": "window",
            "sill": 0.95,
            "head": 4.2,
            "ceil": 5.2,
            "tone": "mahogany",
            "door_spans": [
                ((252.5, 282.0), "glass", 2.7),
            ],
        },
        {
            "seg": (252.5, 485.0, 252.5, 511.0),
            "mode": "door",
            "ceil": 5.2,
            "door_h": 2.55,
            "kind": "wood",
        },
        {
            "seg": (252.5, 487.5, 270.0, 487.5),
            "mode": "door",
            "ceil": 3.8,
            "door_h": 2.55,
            "kind": "wood",
        },
        # Servery (1011-1013) west, north (1014F seal), and east facades
        {
            "seg": (166.8, 332.0, 166.8, 399.0),
            "mode": "window",
            "sill": 1.1,
            "head": 3.2,
            "ceil": 3.8,
            "tone": "plaster",
        },
        {
            "seg": (162.5, 404.0, 162.5, 427.5),
            "mode": "window",
            "sill": 1.1,
            "head": 3.2,
            "ceil": 3.8,
            "tone": "plaster",
        },
        {
            "seg": (166.8, 432.5, 166.8, 518.0),
            "mode": "window",
            "sill": 1.1,
            "head": 3.2,
            "ceil": 3.8,
            "tone": "plaster",
        },
        {
            "seg": (166.8, 332.0, 269.5, 332.0),
            "mode": "door",
            "ceil": 3.8,
            "door_h": 2.55,
            "kind": "wood",
        },
        {
            "seg": (269.2, 332.0, 269.2, 489.0),
            "mode": "window",
            "sill": 1.1,
            "head": 3.2,
            "ceil": 3.8,
            "tone": "plaster",
            "door_spans": [
                ((405.0, 426.0), "glass", 2.65),
                ((458.0, 489.0), "wood", 2.55),
            ],
        },
    ]

    for spec in axis_runs:
        ax, ay, bx, by = spec["seg"]
        draw_seal_segment(seal, ax, ay, bx, by, radius_px=3)
        horiz = abs(by - ay) <= abs(bx - ax)
        for gx0, gy0, gx1, gy1, length in scan_segment_gaps(wall, ax, ay, bx, by):
            mid = ((gx0 + gx1) * 0.5) if horiz else ((gy0 + gy1) * 0.5)
            matched_door = None
            for (d0, d1), kind, dh in spec.get("door_spans", []):
                if d0 <= mid <= d1:
                    matched_door = (kind, dh)
                    break
            if matched_door is not None:
                add_door(gx0, gy0, gx1, gy1, matched_door[1], spec["ceil"], matched_door[0])
            elif spec["mode"] == "door":
                add_door(gx0, gy0, gx1, gy1, spec["door_h"], spec["ceil"], spec["kind"])
            else:
                add_axis_window(gx0, gy0, gx1, gy1, length, spec["sill"], spec["head"], spec["ceil"], spec["tone"])

    # Angled perimeter runs: Dining Bay (1010A), Servery west bay cheeks, and Great Room south bay cheeks
    angled_runs: list[tuple[tuple[float, float], tuple[float, float], float, float, float, str, str]] = [
        ((192.0, 597.0), (189.0, 585.2), 0.0, 2.6, 5.2, "mahogany", "door"),
        ((189.0, 585.2), (169.5, 585.2), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((169.5, 585.2), (156.5, 575.3), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((156.5, 575.3), (146.8, 562.0), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((146.8, 562.0), (146.8, 544.5), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((146.8, 544.5), (156.5, 531.2), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((156.5, 531.2), (166.6, 518.0), 0.95, 4.5, 5.2, "mahogany", "window"),
        ((166.8, 399.0), (162.5, 404.0), 1.1, 3.2, 3.8, "plaster", "window"),
        ((162.5, 427.5), (166.8, 432.5), 1.1, 3.2, 3.8, "plaster", "window"),
        ((692.6, 614.2), (697.8, 621.8), 0.85, 4.6, 5.6, "morrisWall", "window"),
        ((720.3, 621.8), (725.2, 614.2), 0.85, 4.6, 5.6, "morrisWall", "window"),
    ]
    for (ax, ay), (bx, by), sill, head, ceil, tone, kind in angled_runs:
        draw_seal_segment(seal, ax, ay, bx, by, radius_px=3)
        for gx0, gy0, gx1, gy1, _length in scan_segment_gaps(wall, ax, ay, bx, by):
            if kind == "door":
                add_door(gx0, gy0, gx1, gy1, 2.55, ceil, "wood")
            else:
                angled_windows.append({
                    "a": [pt_to_u(gx0), pt_to_w(gy0)],
                    "b": [pt_to_u(gx1), pt_to_w(gy1)],
                    "sill": sill,
                    "head": head,
                    "ceil": ceil,
                    "tone": tone,
                })

    return seal, windows, angled_windows, closed_doors


def max_rectangle_cover(mask: np.ndarray, min_area: int = 2) -> list[tuple[int, int, int, int]]:
    """Decompose a 2D boolean mask into minimal non-overlapping rectangles using largest-first histogram DP."""
    m = mask.copy()
    rects: list[tuple[int, int, int, int]] = []
    ys_all, xs_all = np.where(m)
    if len(ys_all) == 0:
        return rects
    y0c, y1c = int(ys_all.min()), int(ys_all.max()) + 1
    x0c, x1c = int(xs_all.min()), int(xs_all.max()) + 1
    sub = m[y0c:y1c, x0c:x1c]
    sh, sw = sub.shape

    while True:
        ys_rem, _ = np.where(sub)
        if len(ys_rem) == 0:
            break
        rmin, rmax = int(ys_rem.min()), int(ys_rem.max()) + 1
        heights = np.zeros(sw, dtype=np.int32)
        best_area = 0
        best_rect: tuple[int, int, int, int] | None = None

        for r in range(rmin, rmax):
            row = sub[r]
            heights = np.where(row, heights + 1, 0)
            nz = np.flatnonzero(heights)
            if len(nz) == 0:
                continue
            stack: list[tuple[int, int]] = []
            prev_c = -1
            for c_np in nz:
                c = int(c_np)
                if c > prev_c + 1:
                    zc = prev_c + 1
                    while stack:
                        idx, hh = stack.pop()
                        area = hh * (zc - idx)
                        if area > best_area:
                            best_area = area
                            best_rect = (idx, r - hh + 1, zc, r + 1)
                h = int(heights[c])
                start = c
                while stack and stack[-1][1] > h:
                    idx, hh = stack.pop()
                    area = hh * (c - idx)
                    if area > best_area:
                        best_area = area
                        best_rect = (idx, r - hh + 1, c, r + 1)
                    start = idx
                if not stack or stack[-1][1] < h:
                    stack.append((start, h))
                prev_c = c
            zc = prev_c + 1
            while stack:
                idx, hh = stack.pop()
                area = hh * (zc - idx)
                if area > best_area:
                    best_area = area
                    best_rect = (idx, r - hh + 1, zc, r + 1)

        if best_rect is None or best_area < min_area:
            break
        ax0, ay0, ax1, ay1 = best_rect
        sub[ay0:ay1, ax0:ax1] = False
        rects.append((x0c + ax0, y0c + ay0, x0c + ax1, y0c + ay1))
    return rects


def flood_public_interior(wall: np.ndarray, seal: np.ndarray) -> np.ndarray:
    blocked = wall | seal
    lbl, _ = label(~blocked)
    flood = lbl == lbl[svg_to_py(595.0), svg_to_px(442.5)]
    if bool(flood[0, 0]):
        raise RuntimeError("Flood fill leaked outside EBI public perimeter! Check seal segments.")

    required_seeds = [
        ("Entrance 1000", 442.5, 600.0),
        ("Lobby 1001", 468.0, 542.0),
        ("Multi-Purpose 1003", 585.0, 540.0),
        ("South Gallery 1000C6", 555.0, 591.0),
        ("West Cross Hall 1010B", 405.0, 553.0),
        ("Dining Hall 1010", 280.0, 552.0),
        ("Dining Bay 1010A", 168.0, 552.0),
        ("Servery 1011", 218.0, 415.0),
        ("Great Room 1004", 708.0, 560.0),
        ("Library 1004", 708.0, 480.0),
        ("North Hall 1000C7", 708.0, 390.0),
    ]
    for name, sx, sy in required_seeds:
        if not bool(flood[svg_to_py(sy), svg_to_px(sx)]):
            raise RuntimeError(f"Flood fill did not reach {name} at svg ({sx}, {sy})")
    return flood


def extract_walls_and_floor_rects(wall: np.ndarray, flood: np.ndarray) -> tuple[list[dict], list[dict]]:
    h, w = wall.shape
    near_walls = wall & binary_dilation(flood, iterations=14)
    # 2x downsampling -> 2 px/pt (~6.3 cm resolution) preserves thin partitions while avoiding stairstep clutter.
    nw_2 = near_walls.reshape(h // 2, 2, w // 2, 2).any(axis=(1, 3))
    w_rects = max_rectangle_cover(nw_2, min_area=2)

    walls: list[dict] = []
    for rx0, ry0, rx1, ry1 in w_rects:
        sx0, sy0 = px_to_svg(rx0 * 2.0), py_to_svg(ry0 * 2.0)
        sx1, sy1 = px_to_svg(rx1 * 2.0), py_to_svg(ry1 * 2.0)
        u0, u1 = pt_to_u(sx0), pt_to_u(sx1)
        w0, w1 = pt_to_w(sy0), pt_to_w(sy1)
        if u1 - u0 < 0.16:
            mid = (u0 + u1) * 0.5
            u0, u1 = round(mid - 0.08, 3), round(mid + 0.08, 3)
        if w1 - w0 < 0.16:
            mid = (w0 + w1) * 0.5
            w0, w1 = round(mid - 0.08, 3), round(mid + 0.08, 3)
        z = zone_for_svg((sx0 + sx1) * 0.5, (sy0 + sy1) * 0.5)
        height, tone = wall_height_and_tone(z)
        walls.append({"u": [u0, u1], "w": [w0, w1], "h": height, "tone": tone, "zone": z})

    # Partition walkable mask (dilated by 2 px into wall base) into finish/ceiling zones so slabs hug angled bays.
    f_dil = binary_dilation(flood, iterations=2).reshape(h // 2, 2, w // 2, 2).any(axis=(1, 3))
    fh, fw = f_dil.shape
    ys_grid, xs_grid = np.mgrid[0:fh, 0:fw]
    svg_x = VIEW_X0 + (xs_grid * 2.0 + 1.0) / PX_PER_PT
    svg_y = VIEW_Y0 + (ys_grid * 2.0 + 1.0) / PX_PER_PT

    # Ceiling & floor groups strictly matched to architectural blueprint spaces:
    in_dining_vault = (svg_x >= 188.0) & (svg_x < 384.5) & (svg_y >= 509.0) & (svg_y <= 597.5)
    in_dining_oct = (svg_x < 188.0) & (svg_y >= 509.0)
    in_servery = (svg_x < 272.0) & (svg_y < 509.0)
    in_great = (svg_x >= 664.0) & (svg_y >= 448.0)
    in_corridor = (svg_x >= 664.0) & (svg_y < 448.0)
    in_lobby_ent = ((svg_x >= 426.0) & (svg_x <= 512.0) & (svg_y >= 494.0) & (svg_y < 581.0)) | (
        (svg_x >= 426.0) & (svg_x <= 460.0) & (svg_y >= 580.0)
    )
    in_mpr = (svg_x > 512.0) & (svg_x < 642.0) & (svg_y >= 494.0) & (svg_y < 581.0)
    in_gallery_link = ~ (in_dining_vault | in_dining_oct | in_servery | in_great | in_corridor | in_lobby_ent | in_mpr)

    groups: list[tuple[str, np.ndarray, str, float, str]] = [
        ("dining", in_dining_vault, "oakFloor", 5.2, "vaulted"),
        ("octagon", in_dining_oct, "oakFloor", 5.2, "flat"),
        ("servery", in_servery, "serveryTile", 3.8, "coffered"),
        ("greatRoom", in_great, "oakFloor", 5.6, "coffered"),
        ("corridor", in_corridor, "stoneFloor", 3.75, "flat"),
        ("lobby", in_lobby_ent, "stoneFloor", 4.3, "coffered"),
        ("multipurpose", in_mpr, "carpet", 4.3, "coffered"),
        ("galleryLink", in_gallery_link, "stoneFloor", 3.75, "flat"),
    ]

    floor_rects: list[dict] = []
    for zone_id, region, floor_tone, ceil_h, ceil_kind in groups:
        sub_mask = f_dil & region
        for rx0, ry0, rx1, ry1 in max_rectangle_cover(sub_mask, min_area=2):
            floor_rects.append({
                "zone": zone_id,
                "u": [pt_to_u(px_to_svg(rx0 * 2.0)), pt_to_u(px_to_svg(rx1 * 2.0))],
                "w": [pt_to_w(py_to_svg(ry0 * 2.0)), pt_to_w(py_to_svg(ry1 * 2.0))],
                "floorTone": floor_tone,
                "ceilingHeight": ceil_h,
                "ceilingKind": ceil_kind,
            })

    return walls, floor_rects


def build_plan_data_from_bmp(bmp_path: Path) -> dict:
    wall = load_bmp_wall_mask(bmp_path)
    seal, windows, angled_windows, closed_doors = extract_perimeter_openings(wall)
    flood = flood_public_interior(wall, seal)
    walls, floor_rects = extract_walls_and_floor_rects(wall, flood)

    # Logical rooms provide anchor bounds for furniture groups, ceiling coffers, and Dining vaulted truss span.
    rooms = [
        {"id": "dining", "name": "Dining Hall (1010)", "u": [pt_to_u(188.0), pt_to_u(384.0)], "w": [pt_to_w(509.5), pt_to_w(597.0)], "floorTone": "oakFloor", "ceilingHeight": 5.2, "ceilingKind": "vaulted"},
        {"id": "octagon", "name": "Dining Bay (1010A)", "u": [pt_to_u(147.0), pt_to_u(189.0)], "w": [pt_to_w(518.0), pt_to_w(585.2)], "floorTone": "oakFloor", "ceilingHeight": 5.2, "ceilingKind": "flat"},
        {"id": "servery", "name": "Servery (1011-1013)", "u": [pt_to_u(166.8), pt_to_u(269.2)], "w": [pt_to_w(332.0), pt_to_w(509.0)], "floorTone": "serveryTile", "ceilingHeight": 3.8, "ceilingKind": "coffered"},
        {"id": "link", "name": "West Cross Hall (1010B)", "u": [pt_to_u(384.0), pt_to_u(427.0)], "w": [pt_to_w(540.3), pt_to_w(566.2)], "floorTone": "stoneFloor", "ceilingHeight": 3.75, "ceilingKind": "flat"},
        {"id": "entrance", "name": "Main Entrance (1000)", "u": [pt_to_u(427.0), pt_to_u(458.0)], "w": [pt_to_w(580.0), pt_to_w(615.2)], "floorTone": "stoneFloor", "ceilingHeight": 4.3, "ceilingKind": "coffered"},
        {"id": "lobby", "name": "Lobby (1001)", "u": [pt_to_u(427.0), pt_to_u(512.0)], "w": [pt_to_w(494.5), pt_to_w(580.0)], "floorTone": "stoneFloor", "ceilingHeight": 4.3, "ceilingKind": "coffered"},
        {"id": "multipurpose", "name": "Multi-Purpose Room (1003)", "u": [pt_to_u(512.0), pt_to_u(640.8)], "w": [pt_to_w(494.5), pt_to_w(580.8)], "floorTone": "carpet", "ceilingHeight": 4.3, "ceilingKind": "coffered"},
        {"id": "gallery", "name": "South Gallery (1000C6)", "u": [pt_to_u(458.0), pt_to_u(664.8)], "w": [pt_to_w(580.8), pt_to_w(602.0)], "floorTone": "stoneFloor", "ceilingHeight": 3.75, "ceilingKind": "flat"},
        {"id": "greatRoom", "name": "Great Room & Library (1004)", "u": [pt_to_u(664.8), pt_to_u(753.0)], "w": [pt_to_w(448.0), pt_to_w(614.2)], "floorTone": "oakFloor", "ceilingHeight": 5.6, "ceilingKind": "coffered"},
        {"id": "corridor", "name": "North Library Hall (1000C7)", "u": [pt_to_u(701.0), pt_to_u(717.2)], "w": [pt_to_w(349.0), pt_to_w(448.0)], "floorTone": "stoneFloor", "ceilingHeight": 3.75, "ceilingKind": "flat"},
    ]

    portals = [
        {
            "id": "main",
            "label": "Exit to Campus Frontage",
            "u": pt_to_u(442.5),
            "w": pt_to_w(614.5),
            "axis": "w",
            "flip": True,
            "width": 2.4,
            "height": 2.75,
            "spawnU": pt_to_u(442.5),
            "spawnW": pt_to_w(598.0),
            "spawnTurn": -90,
        },
        {
            "id": "north",
            "label": "Exit to Courtyard Walk",
            "u": pt_to_u(709.0),
            "w": pt_to_w(350.0),
            "axis": "w",
            "flip": False,
            "width": 1.8,
            "height": 2.7,
            "spawnU": pt_to_u(709.0),
            "spawnW": pt_to_w(364.0),
            "spawnTurn": 90,
        },
    ]

    lights = [
        {"u": pt_to_u(225), "w": pt_to_w(552), "y": 4.4, "range": 18, "intensity": 0.95},
        {"u": pt_to_u(315), "w": pt_to_w(552), "y": 4.4, "range": 18, "intensity": 0.95},
        {"u": pt_to_u(218), "w": pt_to_w(415), "y": 3.3, "range": 15, "intensity": 0.75},
        {"u": pt_to_u(468), "w": pt_to_w(542), "y": 3.8, "range": 15, "intensity": 0.85},
        {"u": pt_to_u(576), "w": pt_to_w(538), "y": 3.8, "range": 16, "intensity": 0.8},
        {"u": pt_to_u(555), "w": pt_to_w(591), "y": 3.3, "range": 15, "intensity": 0.65},
        {"u": pt_to_u(708), "w": pt_to_w(545), "y": 4.7, "range": 18, "intensity": 0.95},
        {"u": pt_to_u(709), "w": pt_to_w(405), "y": 3.3, "range": 14, "intensity": 0.65},
    ]

    return {
        "grid": EBI_GRID,
        "scaleMPerPt": SCALE_M_PER_PT,
        "rooms": rooms,
        "floorRects": floor_rects,
        "walls": walls,
        "windows": windows,
        "angledWindows": angled_windows,
        "closedDoors": closed_doors,
        "portals": portals,
        "lights": lights,
    }


def write_check_svg(plan: dict, out_svg: Path) -> None:
    us = [r["u"][0] for r in plan["floorRects"]] + [r["u"][1] for r in plan["floorRects"]]
    ws = [r["w"][0] for r in plan["floorRects"]] + [r["w"][1] for r in plan["floorRects"]]
    u0, u1 = min(us) - 2, max(us) + 2
    w0, w1 = min(ws) - 2, max(ws) + 2
    span = max(u1 - u0, w1 - w0)
    lines = [f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1100" viewBox="{u0} {w0} {span} {span * 0.68}">']
    lines.append(f'<rect x="{u0}" y="{w0}" width="{span}" height="{span * 0.68}" fill="#1a1816"/>')
    for rm in plan["floorRects"]:
        lines.append(f'<rect x="{rm["u"][0]}" y="{rm["w"][0]}" width="{rm["u"][1]-rm["u"][0]}" height="{rm["w"][1]-rm["w"][0]}" fill="#9cc89e" fill-opacity="0.45"/>')
    for w in plan["windows"]:
        lines.append(f'<rect x="{w["u"][0]}" y="{w["w"][0]}" width="{w["u"][1]-w["u"][0]}" height="{w["w"][1]-w["w"][0]}" fill="#45b7dc"/>')
    for aw in plan["angledWindows"]:
        lines.append(f'<line x1="{aw["a"][0]}" y1="{aw["a"][1]}" x2="{aw["b"][0]}" y2="{aw["b"][1]}" stroke="#45b7dc" stroke-width="0.28"/>')
    for d in plan["closedDoors"]:
        fill = "#88d4f0" if d["kind"] == "glass" else "#d48c3b"
        lines.append(f'<rect x="{d["u"][0]}" y="{d["w"][0]}" width="{d["u"][1]-d["u"][0]}" height="{d["w"][1]-d["w"][0]}" fill="{fill}"/>')
    for wl in plan["walls"]:
        lines.append(f'<rect x="{wl["u"][0]}" y="{wl["w"][0]}" width="{wl["u"][1]-wl["u"][0]}" height="{wl["w"][1]-wl["w"][0]}" fill="#f4efe4"/>')
    for p in plan["portals"]:
        lines.append(f'<circle cx="{p["u"]}" cy="{p["w"]}" r="0.6" fill="#ff4d4d"/>')
        lines.append(f'<circle cx="{p["spawnU"]}" cy="{p["spawnW"]}" r="0.45" fill="#4dff88"/>')
    lines.append("</svg>")
    out_svg.write_text("\n".join(lines), encoding="utf-8")


def write_ts(plan: dict, out_path: Path) -> None:
    body = json.dumps(plan, separators=(",", ":"))
    ts = f"""// Auto-generated by tools/python/extract_ebi_interior.py from the EBI vector floor plans.
// Do not edit by hand; re-run the extractor if the PDF or extraction rules change.

export type InteriorTone =
  | "plaster"
  | "limestone"
  | "mahogany"
  | "walnut"
  | "oakFloor"
  | "oakTable"
  | "stoneFloor"
  | "terrazzoStripe"
  | "carpet"
  | "greatCarpet"
  | "diningSage"
  | "greatTerracotta"
  | "morrisWall"
  | "serveryTile"
  | "granite"
  | "steel"
  | "leather"
  | "burgundyLeather"
  | "brass"
  | "iron"
  | "ceilingTile"
  | "bookTintA"
  | "bookTintB"
  | "bookTintC";

export interface InteriorRoomSpec {{
  id: string;
  name: string;
  u: readonly [number, number];
  w: readonly [number, number];
  floorTone: InteriorTone;
  ceilingHeight: number;
  ceilingKind: "flat" | "coffered" | "vaulted";
}}

export interface InteriorFloorRectSpec {{
  zone: string;
  u: readonly [number, number];
  w: readonly [number, number];
  floorTone: InteriorTone;
  ceilingHeight: number;
  ceilingKind: "flat" | "coffered" | "vaulted";
}}

export interface InteriorWallSpec {{
  u: readonly [number, number];
  w: readonly [number, number];
  h: number;
  tone: InteriorTone;
  zone: string;
}}

export interface InteriorWindowSpec {{
  u: readonly [number, number];
  w: readonly [number, number];
  sill: number;
  head: number;
  ceil: number;
  mullions: number;
  tone: InteriorTone;
}}

export interface InteriorAngledWindowSpec {{
  a: readonly [number, number];
  b: readonly [number, number];
  sill: number;
  head: number;
  ceil: number;
  tone: InteriorTone;
}}

export interface InteriorClosedDoorSpec {{
  u: readonly [number, number];
  w: readonly [number, number];
  h: number;
  ceil: number;
  kind: "wood" | "glass";
}}

export interface InteriorPortalSpec {{
  id: string;
  label: string;
  u: number;
  w: number;
  axis: "u" | "w";
  flip: boolean;
  width: number;
  height: number;
  spawnU: number;
  spawnW: number;
  spawnTurn: number;
}}

export interface InteriorLightSpec {{
  u: number;
  w: number;
  y: number;
  range: number;
  intensity: number;
}}

export interface EbiInteriorPlan {{
  grid: number;
  scaleMPerPt: number;
  rooms: readonly InteriorRoomSpec[];
  floorRects: readonly InteriorFloorRectSpec[];
  walls: readonly InteriorWallSpec[];
  windows: readonly InteriorWindowSpec[];
  angledWindows: readonly InteriorAngledWindowSpec[];
  closedDoors: readonly InteriorClosedDoorSpec[];
  portals: readonly InteriorPortalSpec[];
  lights: readonly InteriorLightSpec[];
}}

export const EBI_INTERIOR_PLAN: EbiInteriorPlan = {body};
"""
    out_path.write_text(ts, encoding="utf-8")


def main() -> None:
    bmp_override = os.environ.get("EBI_WALL_BMP")
    if bmp_override and Path(bmp_override).exists():
        plan = build_plan_data_from_bmp(Path(bmp_override))
    else:
        pdf_path = Path(sys.argv[1]) if len(sys.argv) > 1 else (DEFAULT_PDF if DEFAULT_PDF.exists() else FALLBACK_PDF)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF not found: {pdf_path}")
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            page_svg = tmp_dir / "page.svg"
            wall_svg = tmp_dir / "clipped_walls.svg"
            wall_bmp = tmp_dir / "clipped_walls.bmp"
            subprocess.run(["pdftocairo", "-svg", "-f", "1", "-l", "1", str(pdf_path), str(page_svg)], check=True)
            build_clipped_wall_svg(page_svg, wall_svg)
            rasterize_wall_svg(wall_svg, wall_bmp)
            plan = build_plan_data_from_bmp(wall_bmp)

    write_ts(plan, OUT_TS)
    if os.environ.get("EBI_DEBUG_SVG"):
        write_check_svg(plan, Path(os.environ["EBI_DEBUG_SVG"]))
    print(
        f"Wrote {OUT_TS} ({len(plan['walls'])} walls, {len(plan['floorRects'])} floorRects, "
        f"{len(plan['windows'])} windows, {len(plan['angledWindows'])} angledWindows, {len(plan['closedDoors'])} closedDoors)"
    )


if __name__ == "__main__":
    main()
