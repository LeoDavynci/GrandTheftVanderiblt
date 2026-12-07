#!/usr/bin/env python3
"""
Extract the Alumni Hall 1st-floor interior from the READY floor plan screenshot and write
shared/alumniInteriorPlan.ts.

Input: data/reference/alumni-hall/level1-plan.png (gitignored). It is a raster export where
every room is filled green and walls are white with gray outlines.

Pipeline:
1. Wall mask: near-white pixels that lie within WALL_REACH px of a green room fill. Text and
   furniture lines are dark or gray, so they stay floor. Space outside the building is far from
   green, so it drops out.
2. Hand-placed openings from the plan's door swings are carved out of the mask. Window spans
   on the exterior walls are carved out and written as windows. The two lounge bays are
   written as angled windows.
3. The remaining mask is sampled on a CELL px grid, run-length encoded per row, and runs with
   the same span on consecutive rows merge into rectangles.
4. Pixels map to Alumni Hall's (u, w) grid (bearing 59 deg). The registration lines up the
   plan's outer wall faces and lawn door centers with the fitted exterior in
   shared/buildingSpecs.ts: 27.72 px per meter, x 866.5 = w -0.6, y 410.5 = u -57.1.
   Plan up is the Kirkland side (+u), plan right is the south wing (+w).

Usage: python3 tools/python/extract_alumni_interior.py [plan.png]
Needs numpy and Pillow.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_PNG = ROOT / "data" / "reference" / "alumni-hall" / "level1-plan.png"
OUT_TS = ROOT / "shared" / "alumniInteriorPlan.ts"

GRID = 59.0
PX_PER_M = 27.72
X0, W0 = 866.5, -0.6
Y0, U0 = 410.5, -57.1

WALL_REACH = 24  # px from green that still counts as wall, a bit more than the 17 px exterior wall
CELL = 2  # px sampling step for the wall rectangles
MIN_CELLS = 4  # drop wall specks smaller than this many cells

# Heights in meters above the interior floor.
WALL_H = 4.4
DOOR_H = 2.45
EXIT_H = 2.75
SPAWN_INSET = 2.0
WINDOW_SILL = 0.75
WINDOW_HEAD = 3.0
LOUNGE_WINDOW_HEAD = 3.55

# Zones are plan px rects [x0, x1, y0, y1]. Order is priority when a wall touches several.
ZONES = [
    {"id": "lounge", "name": "Lounge (100)", "px": [178, 430, 167, 653], "floor": "herringbone", "ceiling": "strapwork", "height": 4.4},
    {"id": "grad", "name": "Graduate School (117)", "px": [1292, 1543, 273, 548], "floor": "officeCarpet", "ceiling": "tile", "height": 3.6},
    {"id": "bistro", "name": "Bamboo Bistro (103)", "px": [591, 1128, 296, 524], "floor": "bistroTile", "ceiling": "woodSlat", "height": 3.6},
    {"id": "hallWest", "name": "West Hall (101)", "px": [441, 591, 224, 524], "floor": "stoneTile", "ceiling": "plaster", "height": 3.6},
    {"id": "hallEast", "name": "East Hall (108, 111)", "px": [1128, 1278, 214, 524], "floor": "stoneTile", "ceiling": "plaster", "height": 3.6},
]

# Lounge bay floors (trapezoid bounding boxes) extend the lounge zone floor.
BAY_FLOORS = [[240, 370, 140, 167], [240, 370, 653, 690]]

# Regions where the mask is ignored because the geometry is written by hand.
MASK_EXCLUDE = [
    [228, 382, 118, 167],  # north lounge bay
    [228, 382, 653, 712],  # south lounge bay
]

# Exterior wall bands forced solid before openings are carved, so window units drawn as thin
# lines in the plan do not leave slits in the public rooms.
FORCE_WALL = [
    [158, 178, 150, 671], [428, 445, 150, 300], [428, 445, 518, 671],  # lounge west and east
    [158, 240, 150, 167], [370, 445, 150, 167], [158, 240, 653, 671], [370, 445, 653, 671],  # lounge ends
    [585, 1136, 281, 296], [585, 1136, 524, 542],  # bistro north and south
    [441, 585, 510, 525], [1136, 1280, 512, 528],  # west and east hall lawn walls
    [1541, 1558, 150, 671],  # graduate school east
]

# Interior doors left open (carved from the mask, lintel above).
OPEN_DOORS = [
    {"px": [426, 445, 312, 346]},  # lounge 100 to west hall 101, north door
    {"px": [426, 445, 476, 510]},  # lounge 100 to west hall 101, south door
    {"px": [1274, 1296, 478, 512]},  # east hall 111 to graduate school 117
    {"px": [1243, 1272, 343, 357]},  # east hall 108 down past the stair to 111
    {"px": [1120, 1138, 486, 514]},  # bistro south aisle to east hall 111
]

# Sealed doors: rooms the public does not walk into.
CLOSED_DOORS = [
    {"px": [552, 582, 218, 231], "kind": "wood", "label": "Stair 100S1"},
    {"px": [535, 548, 243, 277], "kind": "steel", "label": "Elevator 100E1"},
    {"px": [645, 670, 340, 350], "kind": "wood", "label": "Restroom 102"},
    {"px": [635, 662, 471, 480], "kind": "wood", "label": "103A"},
    {"px": [980, 991, 300, 336], "kind": "wood", "label": "106"},
    {"px": [1085, 1115, 470, 480], "kind": "wood", "label": "Restroom 104"},
    {"px": [1119, 1137, 310, 343], "kind": "wood", "label": "106 east"},
    {"px": [1135, 1175, 211, 223], "kind": "wood", "label": "Kitchen 109"},
    {"px": [1190, 1225, 279, 292], "kind": "steel", "label": "Elevator 100E2"},
    {"px": [1310, 1338, 266, 278], "kind": "wood", "label": "117A"},
    {"px": [1398, 1442, 266, 278], "kind": "glass", "label": "117C conference"},
    {"px": [1487, 1513, 266, 278], "kind": "wood", "label": "117D"},
    {"px": [1325, 1352, 545, 557], "kind": "wood", "label": "117G"},
    {"px": [1385, 1412, 545, 557], "kind": "wood", "label": "117F west"},
    {"px": [1485, 1512, 545, 557], "kind": "wood", "label": "117F east"},
]

# Exterior doors. "out" is the side the outdoors is on. The portal sits on the inner wall face.
# The player arrives SPAWN_INSET m inside, or "inset" where the booths leave less room, facing
# into the building or along "turn" degrees from the grid bearing.
PORTALS = [
    {"id": "lawnWest", "label": "Exit to Alumni Lawn", "px": [497, 545, 509, 524], "out": "south"},
    {"id": "lawnCenter", "label": "Exit to Alumni Lawn", "px": [846, 882, 522, 543], "out": "south", "inset": 1.0, "turn": 90},
    {"id": "lawnEast", "label": "Exit to Alumni Lawn", "px": [1176, 1240, 512, 529], "out": "south"},
    {"id": "kirkland", "label": "Exit to the Kirkland terrace", "px": [846, 882, 279, 298], "out": "north", "inset": 0.9, "turn": 90},
    {"id": "terrace", "label": "Exit to the Kirkland terrace", "px": [1117, 1136, 232, 268], "out": "west", "inset": 0.8, "turn": 180},
    {"id": "loungeWest", "label": "Exit to the west steps", "px": [156, 180, 384, 440], "out": "west"},
    {"id": "gradEast", "label": "Exit to the east steps", "px": [1541, 1561, 384, 440], "out": "east"},
]

# Window spans across the exterior wall thickness.
WINDOWS = [
    *({"px": [156, 180, y0, y1], "head": LOUNGE_WINDOW_HEAD} for y0, y1 in [(180, 212), (277, 330), (500, 555), (592, 634)]),
    *({"px": [428, 447, y0, y1], "head": LOUNGE_WINDOW_HEAD} for y0, y1 in [(182, 215), (592, 632)]),
    *({"px": [x0, x1, 279, 298], "head": WINDOW_HEAD} for x0, x1 in [(625, 680), (705, 752), (790, 835), (885, 932)]),
    *({"px": [x0, x1, 522, 545], "head": WINDOW_HEAD} for x0, x1 in [(660, 700), (705, 752), (785, 838), (885, 935), (968, 1015), (1060, 1100)]),
    *({"px": [1541, 1561, y0, y1], "head": WINDOW_HEAD} for y0, y1 in [(295, 345), (470, 525)]),
]

# Servery pass: the wall between the bistro and room 105 opens above a counter.
PASSES = [{"px": [944, 956, 356, 466], "sill": 1.0, "head": 2.35}]

# Furniture anchors read off the plan: booth outlines, the servery room, stair treads, the hearth.
FEATURES = {
    "boothIsland": [691, 902, 345, 472],
    "servery": [952, 1048, 347, 472],
    "eastStair": [1140, 1268, 356, 440],
    "loungeHearth": [404, 430, 370, 440],
    "westBench": [445, 462, 375, 445],
    "bambooWall": [688, 692, 345, 472],
}

# Lounge bays: inner chamfer and front lines as (x, y) px pairs.
BAYS = [
    {"chamfers": [((240, 167), (256, 143)), ((354, 143), (370, 167))], "front": ((256, 143), (354, 143))},
    {"chamfers": [((240, 653), (256, 677)), ((354, 677), (370, 653))], "front": ((256, 677), (354, 677))},
]


def px_to_uw(x: float, y: float) -> tuple[float, float]:
    return (U0 - (y - Y0) / PX_PER_M, W0 + (x - X0) / PX_PER_M)


def rect_to_uw(px: list[float]) -> dict[str, list[float]]:
    x0, x1, y0, y1 = px
    u_hi, w_lo = px_to_uw(x0, y0)
    u_lo, w_hi = px_to_uw(x1, y1)
    return {"u": [round(u_lo, 3), round(u_hi, 3)], "w": [round(w_lo, 3), round(w_hi, 3)]}


def point(x: float, y: float) -> list[float]:
    u, w = px_to_uw(x, y)
    return [round(u, 3), round(w, 3)]


def box_dilate(mask: np.ndarray, r: int) -> np.ndarray:
    """Square dilation by r px using a summed-area table."""
    pad = np.pad(mask.astype(np.int32), r + 1)
    sat = pad.cumsum(0).cumsum(1)
    h, w = mask.shape
    k = 2 * r + 1
    total = sat[k:k + h, k:k + w] - sat[0:h, k:k + w] - sat[k:k + h, 0:w] + sat[0:h, 0:w]
    return total > 0


def wall_mask(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g > 200) & (r < 170) & (b < 170)
    white = (r > 215) & (g > 215) & (b > 215)
    mask = white & box_dilate(green, WALL_REACH)
    for x0, x1, y0, y1 in FORCE_WALL:
        mask[y0:y1, x0:x1] = True
    for x0, x1, y0, y1 in MASK_EXCLUDE:
        mask[y0:y1, x0:x1] = False
    for item in [*OPEN_DOORS, *CLOSED_DOORS, *PORTALS, *WINDOWS, *PASSES]:
        x0, x1, y0, y1 = item["px"]
        mask[y0:y1, x0:x1] = False
    return mask


def rectangles(mask: np.ndarray) -> list[list[int]]:
    """Sample the mask on CELL px cells, then merge equal row runs into px rects [x0, x1, y0, y1]."""
    h, w = mask.shape
    hc, wc = h // CELL, w // CELL
    cells = mask[: hc * CELL, : wc * CELL].reshape(hc, CELL, wc, CELL).mean(axis=(1, 3)) >= 0.5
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
    out = []
    for x0, x1, y0, y1 in done:
        if (x1 - x0) * (y1 - y0) < MIN_CELLS:
            continue
        out.append([x0 * CELL, x1 * CELL, y0 * CELL, y1 * CELL])
    out.sort(key=lambda r: (r[2], r[0]))
    return out


def zone_of(px: list[float]) -> str:
    cx, cy = (px[0] + px[1]) / 2, (px[2] + px[3]) / 2
    for z in ZONES:
        x0, x1, y0, y1 = z["px"]
        if x0 - 14 <= cx <= x1 + 14 and y0 - 14 <= cy <= y1 + 14:
            return z["id"]
    return "service"


def portal_spec(p: dict) -> dict:
    x0, x1, y0, y1 = p["px"]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    inset = p.get("inset", SPAWN_INSET) * PX_PER_M
    if p["out"] == "south":  # outdoors at larger y, which is smaller u; the room is at +u
        face, spawn, axis, flip, turn, width = (cx, y0), (cx, y0 - inset), "u", False, 0, (x1 - x0) / PX_PER_M
    elif p["out"] == "north":
        face, spawn, axis, flip, turn, width = (cx, y1), (cx, y1 + inset), "u", True, 180, (x1 - x0) / PX_PER_M
    elif p["out"] == "west":  # outdoors at smaller x, which is smaller w; the room is at +w
        face, spawn, axis, flip, turn, width = (x1, cy), (x1 + inset, cy), "w", False, 90, (y1 - y0) / PX_PER_M
    else:
        face, spawn, axis, flip, turn, width = (x0, cy), (x0 - inset, cy), "w", True, -90, (y1 - y0) / PX_PER_M
    su, sw = px_to_uw(*spawn)
    turn = p.get("turn", turn)
    return {
        "id": p["id"], "label": p["label"], **rect_to_uw(p["px"]), "at": point(*face), "axis": axis, "flip": flip,
        "width": round(width, 3), "height": EXIT_H, "spawnU": round(su, 3), "spawnW": round(sw, 3), "spawnTurn": turn,
    }


HEADER = """// Auto-generated by tools/python/extract_alumni_interior.py from the Alumni Hall level 1 plan.
// Do not edit by hand; re-run the extractor if the plan or extraction rules change.
// Plan up is the Kirkland side (+u); plan right is the south wing (+w). Heights are meters above the floor.

export type AlumniFloor = "herringbone" | "officeCarpet" | "bistroTile" | "stoneTile";
export type AlumniCeiling = "strapwork" | "tile" | "woodSlat" | "plaster";
export type AlumniZoneId = "lounge" | "grad" | "bistro" | "hallWest" | "hallEast";
type Span = readonly [number, number];

export interface AlumniZone { id: AlumniZoneId; name: string; u: Span; w: Span; floor: AlumniFloor; ceiling: AlumniCeiling; height: number }
export interface AlumniRect { u: Span; w: Span }
export interface AlumniWall extends AlumniRect { zone: AlumniZoneId | "service" }
export interface AlumniWindow extends AlumniRect { sill: number; head: number }
export interface AlumniAngledWindow { a: Span; b: Span; sill: number; head: number }
export interface AlumniDoor extends AlumniRect { head: number }
export interface AlumniClosedDoor extends AlumniDoor { kind: "wood" | "steel" | "glass"; label: string }
export interface AlumniPortal extends AlumniRect {
  id: string; label: string; at: Span; axis: "u" | "w"; flip: boolean;
  width: number; height: number; spawnU: number; spawnW: number; spawnTurn: number;
}

export interface AlumniInteriorPlan {
  grid: number;
  wallHeight: number;
  zones: readonly AlumniZone[];
  bayFloors: readonly AlumniRect[];
  walls: readonly AlumniWall[];
  windows: readonly AlumniWindow[];
  bayWindows: readonly AlumniAngledWindow[];
  passes: readonly AlumniWindow[];
  openDoors: readonly AlumniDoor[];
  closedDoors: readonly AlumniClosedDoor[];
  portals: readonly AlumniPortal[];
  features: Readonly<Record<"boothIsland" | "servery" | "eastStair" | "loungeHearth" | "westBench" | "bambooWall", AlumniRect>>;
}

"""


def main() -> None:
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] != "--overlay"]
    png = Path(args[0]) if args else DEFAULT_PNG
    if not png.exists():
        raise FileNotFoundError(f"Plan not found: {png}. Export Level 1 from READY and save it there.")
    rgb = np.asarray(Image.open(png).convert("RGB")).astype(np.int32)
    walls_px = rectangles(wall_mask(rgb))

    bay_windows = []
    for bay in BAYS:
        lines = [*bay["chamfers"], bay["front"]]
        for a, b in lines:
            bay_windows.append({"a": point(*a), "b": point(*b), "sill": WINDOW_SILL, "head": LOUNGE_WINDOW_HEAD})

    plan = {
        "grid": GRID,
        "wallHeight": WALL_H,
        "zones": [{"id": z["id"], "name": z["name"], **rect_to_uw(z["px"]), "floor": z["floor"], "ceiling": z["ceiling"], "height": z["height"]} for z in ZONES],
        "bayFloors": [rect_to_uw(b) for b in BAY_FLOORS],
        "walls": [{**rect_to_uw(r), "zone": zone_of(r)} for r in walls_px],
        "windows": [{**rect_to_uw(w["px"]), "sill": WINDOW_SILL, "head": w["head"]} for w in WINDOWS],
        "bayWindows": bay_windows,
        "passes": [{**rect_to_uw(p["px"]), "sill": p["sill"], "head": p["head"]} for p in PASSES],
        "openDoors": [{**rect_to_uw(d["px"]), "head": DOOR_H} for d in OPEN_DOORS],
        "closedDoors": [{**rect_to_uw(d["px"]), "head": DOOR_H, "kind": d["kind"], "label": d["label"]} for d in CLOSED_DOORS],
        # u and w hold the opening rect; "at" is the point on the inner wall face.
        "portals": [portal_spec(p) for p in PORTALS],
        "features": {k: rect_to_uw(v) for k, v in FEATURES.items()},
    }

    body = json.dumps(plan, separators=(",", ":"))
    OUT_TS.write_text(HEADER + f"export const ALUMNI_INTERIOR_PLAN: AlumniInteriorPlan = {body};\n")
    print(f"walls {len(plan['walls'])}, windows {len(plan['windows'])}, closed doors {len(plan['closedDoors'])}, portals {len(plan['portals'])} -> {OUT_TS.relative_to(ROOT)}")

    if "--overlay" in sys.argv:
        overlay(rgb, walls_px)


def overlay(rgb: np.ndarray, walls_px: list[list[int]]) -> None:
    from PIL import ImageDraw
    im = Image.fromarray(rgb.astype(np.uint8)).convert("RGB")
    im = Image.blend(im, Image.new("RGB", im.size, "white"), 0.55)
    d = ImageDraw.Draw(im)
    for x0, x1, y0, y1 in walls_px:
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(60, 60, 60))
    for w in WINDOWS:
        x0, x1, y0, y1 = w["px"]; d.rectangle([x0, y0, x1, y1], fill=(80, 160, 255))
    for p in PASSES:
        x0, x1, y0, y1 = p["px"]; d.rectangle([x0, y0, x1, y1], fill=(255, 200, 0))
    for o in OPEN_DOORS:
        x0, x1, y0, y1 = o["px"]; d.rectangle([x0, y0, x1, y1], outline=(0, 170, 0), width=2)
    for c in CLOSED_DOORS:
        x0, x1, y0, y1 = c["px"]; d.rectangle([x0, y0, x1, y1], fill=(170, 90, 40))
    for p in PORTALS:
        x0, x1, y0, y1 = p["px"]; d.rectangle([x0, y0, x1, y1], fill=(230, 0, 0))
    for bay in BAYS:
        for a, b in [*bay["chamfers"], bay["front"]]:
            d.line([a, b], fill=(80, 160, 255), width=4)
    out = Path(sys.argv[sys.argv.index("--overlay") + 1])
    im.save(out)
    print(f"overlay -> {out}")


if __name__ == "__main__":
    main()
