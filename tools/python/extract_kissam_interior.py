#!/usr/bin/env python3
"""
Extract the Kissam Center level 1 and level 2 interiors from the READY floor plan screenshots
and write shared/kissamInteriorPlan.ts.

Inputs (gitignored): data/reference/kissam/level1-plan.png and level2-plan.png. Both are raster
exports where every room is filled green and walls are white with gray, red or blue outlines.

Pipeline, per level:
1. Wall mask: near-white or red pixels that lie within REACH px of a green room fill. Text,
   stair treads and furniture lines are dark, so they stay floor. The two double-height Great
   Hall voids and the main stair hole on level 2 are masked out by hand.
2. Hand-placed door openings, exterior doors and window spans are carved out of the mask.
3. The mask is sampled on CELL px cells, run-length encoded per row, and runs with the same
   span on consecutive rows merge into rectangles. Floors are made the same way from each
   zone's green fill.
4. Pixels map to Kissam's (u, w) grid (bearing 58.7 deg). Plan right is +u (toward the east
   Great Hall), plan down is +w (toward the West End lawn). The scales come from the printed
   room areas: 15.8 px/m on level 1 (C101, C103, C105, C100V3) and 20.1 px/m on level 2
   (C210, C211, C216, C217). Level 1 is centered on the OSM footprint; level 2 is pinned to
   level 1 by the elevator shaft drawn on both plans.

Usage: python3 tools/python/extract_kissam_interior.py [--overlay out_prefix]
Needs numpy and Pillow.
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
REF = ROOT / "data" / "reference" / "kissam"
OUT_TS = ROOT / "shared" / "kissamInteriorPlan.ts"

GRID = 58.7
LEVEL2_Y = 4.5  # level 2 floor above level 1, 26 risers of 0.173 m
CELL = 2
FLOOR_CELL = 4
MIN_CELLS = 4

DOOR_H = 2.4
EXIT_H = 2.75
SPAWN_INSET = 2.0
SILL = 0.75

# Per-level registration: u = U0 + (x - X0) / S, w = W0 + (y - Y0) / S.
REG = {
    1: {"S": 15.8, "X0": 430.0, "U0": 147.0, "Y0": 302.5, "W0": -73.75},
    2: {"S": 20.1, "X0": 521.5, "U0": 144.69, "Y0": 189.0, "W0": -74.668},
}
REACH = {1: 13, 2: 17}
WALL_H = {1: LEVEL2_Y, 2: 3.9}

# Zones in priority order: [x0, x1, y0, y1] plan px of their own level. floor None means the
# zone has no floor of its own (a stair hole); ceiling "open" means the Great Hall roof is above.
ZONES = [
    # Level 1
    {"id": "stairWell", "level": 1, "name": "Main stair", "px": [376, 462, 430, 532], "floor": "lobbyTile", "ceiling": "open", "height": 4.0},
    {"id": "vestWest", "level": 1, "name": "West vestibule (C100V1)", "px": [135, 205, 497, 582], "floor": "matTile", "ceiling": "plaster", "height": 3.2},
    {"id": "vestSouth", "level": 1, "name": "South vestibule (C100V3)", "px": [466, 533, 616, 676], "floor": "matTile", "ceiling": "plaster", "height": 3.2},
    {"id": "hallWestVoid", "level": 1, "name": "West Great Hall (C108)", "px": [28, 172, 200, 380], "floor": "plank", "ceiling": "open", "height": 4.0},
    {"id": "hallWest", "level": 1, "name": "West Great Hall under C211 (C108)", "px": [172, 318, 200, 380], "floor": "plank", "ceiling": "plaster", "height": 4.0},
    {"id": "hallEastVoid", "level": 1, "name": "East Great Hall (C100C3)", "px": [649, 822, 410, 592], "floor": "plank", "ceiling": "open", "height": 4.0},
    {"id": "hallEast", "level": 1, "name": "East Great Hall under C217 (C100C3)", "px": [600, 649, 410, 592], "floor": "plank", "ceiling": "plaster", "height": 4.0},
    {"id": "corridor", "level": 1, "name": "West corridor (C100C2)", "px": [318, 378, 15, 430], "floor": "lobbyTile", "ceiling": "plaster", "height": 3.4},
    {"id": "servery", "level": 1, "name": "The Kitchen and Market (C109)", "px": [463, 772, 140, 412], "floor": "darkTile", "ceiling": "tile", "height": 3.3},
    {"id": "lobby", "level": 1, "name": "Lobby (C100)", "px": [130, 660, 300, 625], "floor": "lobbyTile", "ceiling": "plaster", "height": 4.0},
    # Level 2
    {"id": "hole", "level": 2, "name": "Stair opening", "px": [498, 610, 366, 504], "floor": None, "ceiling": "tile", "height": 3.6},
    {"id": "c211", "level": 2, "name": "Lounge C211", "px": [236, 422, 78, 302], "floor": "loungeCarpet", "ceiling": "open", "height": 3.6},
    {"id": "c217", "level": 2, "name": "Lounge C217", "px": [688, 882, 348, 572], "floor": "loungeCarpet", "ceiling": "open", "height": 3.6},
    {"id": "c210", "level": 2, "name": "Meeting room C210", "px": [178, 408, 296, 570], "floor": "carpet", "ceiling": "tile", "height": 3.3},
    {"id": "c216a", "level": 2, "name": "Classroom vestibule C216A", "px": [692, 752, 86, 150], "floor": "classCarpet", "ceiling": "tile", "height": 3.0},
    {"id": "c216b", "level": 2, "name": "Classroom vestibule C216B", "px": [692, 752, 298, 352], "floor": "classCarpet", "ceiling": "tile", "height": 3.0},
    {"id": "c216", "level": 2, "name": "Classroom C216", "px": [712, 952, 84, 358], "floor": "classCarpet", "ceiling": "tile", "height": 3.9},
    {"id": "lobby2", "level": 2, "name": "Upper lobby (C200)", "px": [408, 712, 80, 572], "floor": "loungeCarpet", "ceiling": "plaster", "height": 3.6},
]

# Regions where the plan is ignored because the geometry is built by hand (hall voids and
# their outer walls, the stair hole, the stair flights).
MASK_EXCLUDE = {
    1: [
        [50, 127, 370, 660],  # west porch (outdoors)
        [127, 335, 586, 660],
    ],
    2: [
        [40, 240, 60, 298],  # west void and its outer walls, up to C211
        [236, 284, 196, 298],
        [846, 1100, 340, 452],  # east void
        [880, 1100, 452, 590],
        [498, 610, 366, 504],  # stair hole
    ],
}

FORCE_WALL = {
    1: [
        [26, 40, 222, 376],  # west gable glazing line
        [26, 330, 200, 220],  # west hall north wall with its window bays
        [314, 326, 22, 202],  # corridor courtyard wall
        [810, 826, 418, 590],  # east gable glazing line
        [195, 470, 577, 593],  # lobby south wall window units
        [650, 822, 576, 592],  # east hall south wall
        [762, 776, 160, 412],  # market east wall
        [131, 139, 495, 582],  # west vestibule outer wall
        [201, 206, 497, 582],  # west vestibule glass screen to the lobby
        [137, 206, 496, 503],
        [133, 205, 578, 586],
        [463, 469, 205, 300],  # servery west wall
        [464, 534, 668, 678],  # south vestibule outer wall
    ],
    2: [
        [176, 190, 300, 566],  # C210 west wall
        [180, 410, 560, 576],  # C210 south wall
        [408, 712, 559, 575],  # upper lobby south wall
        [694, 880, 560, 576],  # C217 south wall
        [180, 240, 292, 304],  # C210 north wall under the west void
        [282, 315, 205, 227], [282, 315, 251, 267],  # C211 stone piers
        [813, 846, 383, 401], [813, 846, 427, 448],  # C217 stone piers
    ],
}

# Angled walls drawn as thick lines: (level, points, width px).
FORCE_LINES = [
    (2, [(749, 124), (724, 180), (726, 262), (749, 313)], 7),  # C216 angled back wall
]

# Interior openings left open, as [x0, x1, y0, y1] of their own level.
OPEN_DOORS = {
    1: [
        [198, 208, 503, 563],  # west vestibule to lobby
        [482, 522, 612, 622],  # south vestibule to lobby
    ],
    2: [
        [398, 422, 309, 336],  # C210 north door
        [398, 422, 530, 558],  # C210 south door
        [398, 424, 200, 260],  # C211 to the upper lobby
        [686, 716, 364, 436],  # C217 to the upper lobby
        [689, 700, 96, 140],  # C216A from the lobby
        [740, 760, 112, 138],  # C216A into the classroom
        [689, 700, 298, 320],  # C216B from the lobby
        [740, 760, 302, 330],  # C216B into the classroom
    ],
}

CLOSED_DOORS = {
    1: [
        {"px": [368, 378, 56, 78], "kind": "wood", "label": "Restroom C101"},
        {"px": [368, 378, 98, 120], "kind": "wood", "label": "Restroom C103"},
        {"px": [358, 370, 236, 260], "kind": "steel", "label": "Stair C100S17"},
        {"px": [376, 380, 268, 306], "kind": "steel", "label": "Elevator C100E5"},
        {"px": [200, 220, 378, 396], "kind": "glass", "label": "Office C100A"},
        {"px": [524, 548, 160, 172], "kind": "steel", "label": "Kitchen C109C"},
        {"px": [588, 612, 160, 172], "kind": "steel", "label": "Kitchen C109B"},
        {"px": [676, 700, 155, 168], "kind": "wood", "label": "Corridor C109A"},
        {"px": [527, 535, 630, 664], "kind": "wood", "label": "Meeting room C105"},
        {"px": [533, 560, 588, 596], "kind": "steel", "label": "Stair C100S15"},
    ],
    2: [
        {"px": [488, 500, 100, 152], "kind": "steel", "label": "Stair C200S2"},
        {"px": [486, 500, 160, 222], "kind": "steel", "label": "Elevator C200E5"},
        {"px": [570, 600, 212, 222], "kind": "wood", "label": "Restroom C213"},
        {"px": [668, 696, 84, 92], "kind": "wood", "label": "Restroom C214"},
        {"px": [689, 700, 154, 178], "kind": "wood", "label": "Janitor C201"},
        {"px": [689, 700, 216, 248], "kind": "wood", "label": "Classroom service C215"},
        {"px": [400, 412, 378, 412], "kind": "wood", "label": "C210A"},
        {"px": [400, 412, 486, 520], "kind": "wood", "label": "C210B"},
    ],
}

# Exterior doors on level 1. "out" is the side the outdoors is on.
PORTALS = [
    {"id": "westPorch", "label": "Exit to the porch", "px": [129, 140, 505, 565], "out": "west"},
    {"id": "southLawn", "label": "Exit to the lawn", "px": [482, 522, 666, 680], "out": "south"},
    {"id": "eastHall", "label": "Exit to the east walk", "px": [810, 828, 488, 514], "out": "east"},
    {"id": "courtyardHall", "label": "Exit to the courtyard", "px": [137, 156, 196, 222], "out": "north"},
    {"id": "courtyardCorridor", "label": "Exit to the courtyard", "px": [312, 328, 140, 162], "out": "west"},
]

# Window spans across the exterior wall thickness, with sill and head above their own floor.
WINDOWS = {
    1: [
        *({"px": [x0, x1, 200, 220], "sill": 0.6, "head": 4.2} for x0, x1 in [(96, 137), (156, 176), (214, 254)]),
        {"px": [24, 42, 228, 370], "sill": 0.1, "head": 4.3},  # west gable glass
        *({"px": [x0, x1, 577, 593], "sill": 0.5, "head": 3.4} for x0, x1 in [(219, 296), (330, 362), (366, 430)]),
        *({"px": [x0, x1, 575, 592], "sill": 0.5, "head": 3.6} for x0, x1 in [(677, 750), (757, 806)]),
        {"px": [808, 828, 424, 484], "sill": 0.1, "head": 4.3},  # east gable glass
        {"px": [808, 828, 520, 572], "sill": 0.1, "head": 4.3},
        {"px": [312, 328, 30, 134], "sill": 0.9, "head": 3.0},  # corridor to courtyard
        {"px": [312, 328, 166, 196], "sill": 0.9, "head": 3.0},
        {"px": [760, 778, 196, 300], "sill": 0.9, "head": 3.0},  # market east windows
        {"px": [760, 778, 320, 400], "sill": 0.9, "head": 3.0},
    ],
    2: [
        *({"px": [x0, x1, 559, 577], "sill": 0.8, "head": 3.0} for x0, x1 in [(208, 282), (300, 390)]),
        *({"px": [174, 192, y0, y1], "sill": 0.8, "head": 3.0} for y0, y1 in [(316, 364), (480, 548)]),
        *({"px": [x0, x1, 558, 576], "sill": 0.8, "head": 3.0} for x0, x1 in [(440, 500), (612, 680)]),
        {"px": [730, 800, 558, 577], "sill": 0.8, "head": 3.0},
        *({"px": [x0, x1, 80, 100], "sill": 0.8, "head": 3.2} for x0, x1 in [(250, 330), (350, 400)]),
        {"px": [940, 956, 180, 320], "sill": 1.0, "head": 3.2},
    ],
}

# Hand features in level 1 px unless noted.
FEATURES_L1 = {
    "hallA": [33, 309, 222, 376],  # west Great Hall inner faces, roof spans this
    "hallB": [543, 818, 424, 578],  # east Great Hall inner faces
    "stairLower": [345, 422, 488, 526],  # lower flight, rising toward +u
    "stairLanding": [422, 461, 488, 526],
    "stairUpper": [422, 461, 432, 488],  # upper flight, rising toward -w
    "hearthWest": [205, 233, 298, 377],
    "hearthEast": [622, 648, 425, 488],
    "market": [585, 760, 268, 404],
    "kitchenLine": [470, 700, 165, 222],
    "officeGlass": [218, 312, 378, 420],
    "annex": [468, 650, 578, 618],
}
FEATURES_L2 = {
    "c211Pier1": [282, 315, 205, 227],
    "c211Pier2": [282, 315, 251, 267],
    "c217Pier1": [813, 846, 383, 401],
    "c217Pier2": [813, 846, 427, 448],
    "screen": [940, 952, 190, 300],
    "c210Room": [190, 398, 304, 560],  # inner wall faces
    "c216Room": [724, 940, 92, 348],
}
# Guard rail lines on level 2 at the void and stair hole edges, as px polylines.
RAILS_L2 = [
    [(238, 100), (238, 199), (284, 199), (284, 300)],  # west void edge of C211
    [(848, 354), (848, 452), (880, 452), (880, 560)],  # east void edge of C217
    [(498, 504), (498, 366), (552, 366)],  # stair hole west and north, the stair lands at the north east
    [(610, 366), (610, 504), (498, 504)],  # stair hole east and south
]
# Servery counter centerline (level 1 px), read off the curved line in C109.
SERVERY_CURVE = [(492, 275), (565, 252), (650, 238)]
# Classroom rows: arcs around a front point near the east wall (level 2 px), radii in meters.
CLASS_FRONT = (975, 220)
CLASS_ROWS = [4.2, 5.4, 6.6, 7.8, 9.0, 10.2]


def px_to_uw(level: int, x: float, y: float) -> tuple[float, float]:
    r = REG[level]
    return (r["U0"] + (x - r["X0"]) / r["S"], r["W0"] + (y - r["Y0"]) / r["S"])


def rect_to_uw(level: int, px: list[float]) -> dict[str, list[float]]:
    x0, x1, y0, y1 = px
    u0, w0 = px_to_uw(level, x0, y0)
    u1, w1 = px_to_uw(level, x1, y1)
    return {"u": [round(u0, 3), round(u1, 3)], "w": [round(w0, 3), round(w1, 3)]}


def point(level: int, x: float, y: float) -> list[float]:
    u, w = px_to_uw(level, x, y)
    return [round(u, 3), round(w, 3)]


def box_dilate(mask: np.ndarray, r: int) -> np.ndarray:
    """Square dilation by r px using a summed-area table."""
    pad = np.pad(mask.astype(np.int32), r + 1)
    sat = pad.cumsum(0).cumsum(1)
    h, w = mask.shape
    k = 2 * r + 1
    total = sat[k:k + h, k:k + w] - sat[0:h, k:k + w] - sat[k:k + h, 0:w] + sat[0:h, 0:w]
    return total > 0


def colors(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g > 200) & (r > 100) & (r < 190) & (b < 120)
    white = (r > 215) & (g > 215) & (b > 215)
    red = (r > 120) & (g < 90) & (b < 90)
    return green, white, red


def carve_items(level: int) -> list[list[float]]:
    items = [*OPEN_DOORS[level], *(d["px"] for d in CLOSED_DOORS[level]), *(w["px"] for w in WINDOWS[level])]
    if level == 1:
        items += [p["px"] for p in PORTALS]
    return items


def wall_mask(level: int, rgb: np.ndarray) -> np.ndarray:
    green, white, red = colors(rgb)
    mask = (white | red) & box_dilate(green, REACH[level])
    for x0, x1, y0, y1 in MASK_EXCLUDE[level]:
        mask[y0:y1, x0:x1] = False
    for x0, x1, y0, y1 in FORCE_WALL[level]:
        mask[y0:y1, x0:x1] = True
    from PIL import ImageDraw
    lines = Image.new("L", (mask.shape[1], mask.shape[0]), 0)
    draw = ImageDraw.Draw(lines)
    for lv, pts, width in FORCE_LINES:
        if lv == level:
            draw.line(pts, fill=255, width=width, joint="curve")
    mask |= np.asarray(lines) > 0
    for x0, x1, y0, y1 in carve_items(level):
        mask[int(y0):int(y1), int(x0):int(x1)] = False
    return mask


def rectangles(mask: np.ndarray, cell: int, min_cells: int) -> list[list[int]]:
    """Sample the mask on cell px cells, then merge equal row runs into px rects [x0, x1, y0, y1]."""
    h, w = mask.shape
    hc, wc = h // cell, w // cell
    cells = mask[: hc * cell, : wc * cell].reshape(hc, cell, wc, cell).mean(axis=(1, 3)) >= 0.5
    open_rects: dict[tuple[int, int], list[int]] = {}
    done: list[list[int]] = []
    for cy in range(hc + 1):
        runs: set[tuple[int, int]] = set()
        if cy < hc:
            row = cells[cy]
            cx = 0
            while cx < wc:
                if row[cx]:
                    start = cx
                    while cx < wc and row[cx]:
                        cx += 1
                    runs.add((start, cx))
                else:
                    cx += 1
        for key in list(open_rects):
            if key not in runs:
                done.append(open_rects.pop(key))
        for run in runs:
            if run in open_rects:
                open_rects[run][3] = cy + 1
            else:
                open_rects[run] = [run[0], run[1], cy, cy + 1]
    out = [[x0 * cell, x1 * cell, y0 * cell, y1 * cell] for x0, x1, y0, y1 in done if (x1 - x0) * (y1 - y0) >= min_cells]
    out.sort(key=lambda r: (r[2], r[0]))
    return out


def zone_label(level: int, shape: tuple[int, int]) -> np.ndarray:
    """Index into ZONES of the first zone of this level covering each pixel, or -1."""
    lab = np.full(shape, -1, dtype=np.int32)
    for i in reversed(range(len(ZONES))):
        z = ZONES[i]
        if z["level"] != level:
            continue
        x0, x1, y0, y1 = z["px"]
        lab[y0:y1, x0:x1] = i
    return lab


def zone_of(level: int, px: list[float]) -> str:
    cx, cy = (px[0] + px[1]) / 2, (px[2] + px[3]) / 2
    for z in ZONES:
        if z["level"] != level:
            continue
        x0, x1, y0, y1 = z["px"]
        if x0 - 12 <= cx <= x1 + 12 and y0 - 12 <= cy <= y1 + 12:
            return z["id"]
    return "service"


def floors(level: int, rgb: np.ndarray, walls: np.ndarray) -> list[tuple[str, list[int]]]:
    green, _, _ = colors(rgb)
    base = box_dilate(green, 3)
    for x0, x1, y0, y1 in carve_items(level):
        base[int(y0):int(y1), int(x0):int(x1)] = True
    for x0, x1, y0, y1 in MASK_EXCLUDE[level]:
        base[y0:y1, x0:x1] = False
    base &= ~walls
    lab = zone_label(level, base.shape)
    out = []
    for i, z in enumerate(ZONES):
        if z["level"] != level or z["floor"] is None:
            continue
        for r in rectangles(base & (lab == i), FLOOR_CELL, 1):
            out.append((z["id"], r))
    return out


def portal_spec(p: dict) -> dict:
    x0, x1, y0, y1 = p["px"]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    S = REG[1]["S"]
    inset = p.get("inset", SPAWN_INSET) * S
    # +x is +u and +y is +w on both plans. "axis" names the grid axis the door faces along.
    if p["out"] == "south":  # outdoors at +w, the room is toward -w
        face, spawn, axis, flip, turn, width = (cx, y0), (cx, y0 - inset), "w", True, 180, (x1 - x0) / S
    elif p["out"] == "north":
        face, spawn, axis, flip, turn, width = (cx, y1), (cx, y1 + inset), "w", False, 0, (x1 - x0) / S
    elif p["out"] == "west":  # outdoors at -u, the room is toward +u
        face, spawn, axis, flip, turn, width = (x1, cy), (x1 + inset, cy), "u", False, -90, (y1 - y0) / S
    else:
        face, spawn, axis, flip, turn, width = (x0, cy), (x0 - inset, cy), "u", True, 90, (y1 - y0) / S
    su, sw = px_to_uw(1, *spawn)
    return {
        "id": p["id"], "label": p["label"], **rect_to_uw(1, p["px"]), "at": point(1, *face), "axis": axis, "flip": flip,
        "width": round(width, 3), "height": EXIT_H, "spawnU": round(su, 3), "spawnW": round(sw, 3), "spawnTurn": turn,
    }


def circle_through(a, b, c):
    ax, ay = a
    bx, by = b
    cx, cy = c
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
    uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
    return ux, uy, math.hypot(ax - ux, ay - uy)


HEADER = """// Auto-generated by tools/python/extract_kissam_interior.py from the Kissam Center level 1 and 2 plans.
// Do not edit by hand; re-run the extractor if the plans or extraction rules change.
// Plan right is +u (toward the east Great Hall); plan down is +w (toward the lawn). Heights are meters above each level's floor.

export type KissamFloor = "plank" | "lobbyTile" | "darkTile" | "matTile" | "carpet" | "classCarpet" | "loungeCarpet";
export type KissamCeiling = "plaster" | "tile" | "open";
export type KissamZoneId =
  | "stairWell" | "vestWest" | "vestSouth" | "hallWestVoid" | "hallWest" | "hallEastVoid" | "hallEast" | "corridor" | "servery" | "lobby"
  | "hole" | "c211" | "c217" | "c210" | "c216a" | "c216b" | "c216" | "lobby2";
type Span = readonly [number, number];

export interface KissamRect { u: Span; w: Span }
export interface KissamZone extends KissamRect { id: KissamZoneId; level: 0 | 1; name: string; floor: KissamFloor | null; ceiling: KissamCeiling; height: number }
export interface KissamWall extends KissamRect { zone: KissamZoneId | "service" }
export interface KissamTile extends KissamRect { zone: KissamZoneId }
export interface KissamWindow extends KissamRect { sill: number; head: number }
export interface KissamDoor extends KissamRect { head: number }
export interface KissamClosedDoor extends KissamDoor { kind: "wood" | "steel" | "glass"; label: string }
export interface KissamPortal extends KissamRect {
  id: string; label: string; at: Span; axis: "u" | "w"; flip: boolean;
  width: number; height: number; spawnU: number; spawnW: number; spawnTurn: number;
}
export interface KissamLevel {
  y: number;
  wallHeight: number;
  walls: readonly KissamWall[];
  floors: readonly KissamTile[];
  windows: readonly KissamWindow[];
  openDoors: readonly KissamDoor[];
  closedDoors: readonly KissamClosedDoor[];
}
export interface KissamInteriorPlan {
  grid: number;
  levels: readonly [KissamLevel, KissamLevel];
  zones: readonly KissamZone[];
  portals: readonly KissamPortal[];
  features: Readonly<Record<
    | "hallA" | "hallB" | "stairLower" | "stairLanding" | "stairUpper" | "hearthWest" | "hearthEast" | "market" | "kitchenLine"
    | "officeGlass" | "annex" | "c211Pier1" | "c211Pier2" | "c217Pier1" | "c217Pier2" | "screen" | "c210Room" | "c216Room", KissamRect>>;
  /** Level 2 guard rails at the void and stair hole edges, as (u, w) polylines. */
  rails: readonly (readonly Span[])[];
  /** Servery counter centerline arc: center, radius and the two end angles (radians, atan2 of w over u). */
  servery: { center: Span; radius: number; from: number; to: number };
  /** Classroom C216: the front point the curved rows face, the row radii, and the angled back wall centerline. */
  classroom: { front: Span; rows: readonly number[]; back: readonly Span[] };
}

"""


def main() -> None:
    plan_levels = []
    masks = {}
    for level in (1, 2):
        png = REF / f"level{level}-plan.png"
        if not png.exists():
            raise FileNotFoundError(f"Plan not found: {png}. Export level {level} from READY and save it there.")
        rgb = np.asarray(Image.open(png).convert("RGB")).astype(np.int32)
        walls = wall_mask(level, rgb)
        walls_px = rectangles(walls, CELL, MIN_CELLS)
        floor_px = floors(level, rgb, walls)
        masks[level] = (rgb, walls_px, floor_px)
        plan_levels.append({
            "y": 0.0 if level == 1 else LEVEL2_Y,
            "wallHeight": WALL_H[level],
            "walls": [{**rect_to_uw(level, r), "zone": zone_of(level, r)} for r in walls_px],
            "floors": [{**rect_to_uw(level, r), "zone": zid} for zid, r in floor_px],
            "windows": [{**rect_to_uw(level, w["px"]), "sill": w["sill"], "head": w["head"]} for w in WINDOWS[level]],
            "openDoors": [{**rect_to_uw(level, d), "head": DOOR_H} for d in OPEN_DOORS[level]],
            "closedDoors": [{**rect_to_uw(level, d["px"]), "head": DOOR_H, "kind": d["kind"], "label": d["label"]} for d in CLOSED_DOORS[level]],
        })

    cx, cy, r = circle_through(*SERVERY_CURVE)
    S1 = REG[1]["S"]
    ends = [math.atan2(p[1] - cy, p[0] - cx) for p in (SERVERY_CURVE[0], SERVERY_CURVE[-1])]
    plan = {
        "grid": GRID,
        "levels": plan_levels,
        "zones": [{
            "id": z["id"], "level": z["level"] - 1, "name": z["name"], **rect_to_uw(z["level"], z["px"]),
            "floor": z["floor"], "ceiling": z["ceiling"], "height": z["height"],
        } for z in ZONES],
        "portals": [portal_spec(p) for p in PORTALS],
        "features": {
            **{k: rect_to_uw(1, v) for k, v in FEATURES_L1.items()},
            **{k: rect_to_uw(2, v) for k, v in FEATURES_L2.items()},
        },
        "rails": [[point(2, x, y) for x, y in line] for line in RAILS_L2],
        # The plan maps +x to +u and +y to +w with one scale, so angles carry over unchanged.
        "servery": {"center": point(1, cx, cy), "radius": round(r / S1, 3), "from": round(ends[0], 4), "to": round(ends[1], 4)},
        "classroom": {"front": point(2, *CLASS_FRONT), "rows": CLASS_ROWS, "back": [point(2, x, y) for x, y in FORCE_LINES[0][1]]},
    }

    body = json.dumps(plan, separators=(",", ":"))
    OUT_TS.write_text(HEADER + f"export const KISSAM_INTERIOR_PLAN: KissamInteriorPlan = {body};\n")
    for i, lv in enumerate(plan_levels, 1):
        print(f"level {i}: walls {len(lv['walls'])}, floors {len(lv['floors'])}, windows {len(lv['windows'])}, closed doors {len(lv['closedDoors'])}")
    print(f"portals {len(plan['portals'])} -> {OUT_TS.relative_to(ROOT)}")

    if "--overlay" in sys.argv:
        prefix = sys.argv[sys.argv.index("--overlay") + 1]
        for level in (1, 2):
            overlay(level, *masks[level], f"{prefix}{level}.png")


def overlay(level: int, rgb: np.ndarray, walls_px: list[list[int]], floor_px: list, out: str) -> None:
    from PIL import ImageDraw
    im = Image.fromarray(rgb.astype(np.uint8)).convert("RGB")
    im = Image.blend(im, Image.new("RGB", im.size, "white"), 0.6)
    d = ImageDraw.Draw(im)
    palette = [(250, 200, 200), (200, 250, 200), (200, 200, 250), (250, 240, 180), (220, 190, 250), (180, 240, 240), (250, 210, 170), (210, 210, 210)]
    ids = [z["id"] for z in ZONES]
    for zid, (x0, x1, y0, y1) in floor_px:
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=palette[ids.index(zid) % len(palette)])
    for x0, x1, y0, y1 in walls_px:
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(50, 50, 50))
    for w in WINDOWS[level]:
        x0, x1, y0, y1 = w["px"]; d.rectangle([x0, y0, x1, y1], fill=(80, 160, 255))
    for x0, x1, y0, y1 in OPEN_DOORS[level]:
        d.rectangle([x0, y0, x1, y1], outline=(0, 170, 0), width=2)
    for c in CLOSED_DOORS[level]:
        x0, x1, y0, y1 = c["px"]; d.rectangle([x0, y0, x1, y1], fill=(170, 90, 40))
    if level == 1:
        for p in PORTALS:
            x0, x1, y0, y1 = p["px"]; d.rectangle([x0, y0, x1, y1], fill=(230, 0, 0))
        for k, (x0, x1, y0, y1) in FEATURES_L1.items():
            d.rectangle([x0, y0, x1, y1], outline=(255, 120, 0), width=1)
        d.line(SERVERY_CURVE, fill=(255, 0, 255), width=3)
    else:
        for line in RAILS_L2:
            d.line(line, fill=(255, 0, 255), width=3)
        for k, (x0, x1, y0, y1) in FEATURES_L2.items():
            d.rectangle([x0, y0, x1, y1], outline=(255, 120, 0), width=1)
    im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
    im.save(out)
    print(f"overlay -> {out}")


if __name__ == "__main__":
    main()
