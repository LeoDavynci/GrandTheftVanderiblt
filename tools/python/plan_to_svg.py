"""Draw the hallway-only interior of a floor plan JSON as one SVG: hallways, hallway walls, community rooms with
their walls and windows, door labels. Usage: python3 -I tools/python/plan_to_svg.py plan.json out.svg"""
import json
import sys

COL = {"LOUNGE": "#f6d28b", "STUDY": "#a9d6a0", "KITCHEN": "#f1a7a7", "LIVING": "#c9b3e6"}


def path(polys):
    return " ".join("M" + " L".join(f"{x},{-y}" for x, y in r) + "Z" for r in polys)


def main(src, dst):
    p = json.load(open(src))
    allp = [pt for r in p["hallWallPolys"] + p["communityWallPolys"] for pt in r]
    x0, x1 = min(x for x, _ in allp) - 3, max(x for x, _ in allp) + 3
    y0, y1 = min(y for _, y in allp) - 3, max(y for _, y in allp) + 3
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {-y1} {x1 - x0} {y1 - y0}" width="2200" font-family="Helvetica, Arial, sans-serif">',
         f'<rect x="{x0}" y="{-y1}" width="{x1 - x0}" height="{y1 - y0}" fill="#fff"/>',
         f'<path d="{path(p["hallPolys"])}" fill="#dce6ff" fill-rule="evenodd"/>']
    for c in p["communityRooms"]:
        col = next(v for k, v in COL.items() if k in c["desc"])
        o.append(f'<path d="{path(c["polys"])}" fill="{col}" fill-rule="evenodd"/>')
    o.append(f'<path d="{path(p["hallWallPolys"])}" fill="#222" fill-rule="evenodd"/>')
    o.append(f'<path d="{path(p["communityWallPolys"])}" fill="#222" fill-rule="evenodd"/>')
    for w in p["communityWindows"]:
        a = (w["line"][0], w["line"][1], w["line"][2], w["line"][3]) if w["axis"] == "d" else ((w["at"], w["a"], w["at"], w["b"]) if w["axis"] == "x" else (w["a"], w["at"], w["b"], w["at"]))
        o.append(f'<line x1="{a[0]}" y1="{-a[1]}" x2="{a[2]}" y2="{-a[3]}" stroke="#1a73e8" stroke-width="0.45" stroke-linecap="butt"/>')
    for h in p["hallDoors"]:
        col = {"stair": "#c000c0", "elevator": "#0099c0"}.get(h["kind"], "#006400")
        x, y = h["at"]
        o.append(f'<circle cx="{x}" cy="{-y}" r="0.45" fill="{col}"/>')
        tx, ty = x + h["into"][0] * 1.7, y + h["into"][1] * 1.7
        o.append(f'<text x="{tx}" y="{-ty}" font-size="0.95" fill="{col}" text-anchor="middle" dominant-baseline="middle">{h["code"].replace("2000", "")}</text>')
    for c in p["communityRooms"]:
        pts = [pt for r in c["polys"] for pt in r]
        cx, cy = sum(x for x, _ in pts) / len(pts), sum(y for _, y in pts) / len(pts)
        o.append(f'<text x="{cx}" y="{-cy}" font-size="1.7" font-weight="bold" fill="#000" text-anchor="middle">{c["desc"].title()}</text>')
        o.append(f'<text x="{cx}" y="{-cy + 1.9}" font-size="1.4" fill="#000" text-anchor="middle">{c["code"]}</text>')
    lx, ly = x0 + 2, y0 + 16  # lower left of the sheet is empty
    for i, (k, v) in enumerate({"Hallway": "#dce6ff", "Lounge": COL["LOUNGE"], "Study space": COL["STUDY"], "Kitchen": COL["KITCHEN"], "Living room": COL["LIVING"]}.items()):
        o.append(f'<rect x="{lx}" y="{-ly + i * 2.2}" width="1.8" height="1.8" fill="{v}" stroke="#222" stroke-width="0.1"/><text x="{lx + 2.4}" y="{-ly + i * 2.2 + 1.4}" font-size="1.5">{k}</text>')
    o.append(f'<text x="{lx}" y="{-ly + 12.5}" font-size="1.5">Blue line = window. Dot = hallway door (code beside it).</text></svg>')
    open(dst, "w").write("\n".join(o))


main(sys.argv[1], sys.argv[2])
