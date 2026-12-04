"""Per-building roof height grids for the lidar-to-massing fitter.
Run from repo root: npm run data:roofs. Needs data:lidar to have run first (dtm.tif, LAZ tiles), plus pdal and the tools/python/.venv deps.
Writes data/lidar/out/building-chm.json: for each OSM building, a 0.5 m grid of lidar building returns (class 6), in decimeters above the
building base. The base is the lowest terrain height at the footprint vertices, the same rule as src/world/buildingBase.ts.
Local coordinates match the game: +x east, +z north, origin at ORIGIN.
shortcut: NAD83 to WGS84 treated as a null shift like lidar.py. Class 6 only, so a roof the USGS did not classify shows as a hole."""
import glob, json, os, subprocess
import numpy as np
import rasterio
from pyproj import Transformer

BBOX = dict(s=36.133, w=-86.812, n=36.151, e=-86.794)  # keep in sync with tools/python/lidar.py
ORIGIN = (36.1482, -86.8028)                            # keep in sync with shared/world.ts
OUT = "data/lidar/out"
FT_US_TO_M = 1200 / 3937
CELL = 0.5
PAD = 3.0          # meters of grid kept around each footprint
NODATA_DM = -999

to_utm = Transformer.from_crs(4326, 32616, always_xy=True)
x0, y0 = to_utm.transform(BBOX["w"], BBOX["s"])
x1, y1 = to_utm.transform(BBOX["e"], BBOX["n"])
x0, y0, x1, y1 = int(x0), int(y0), int(x1) + 1, int(y1) + 1
W, H = int((x1 - x0) / CELL), int((y1 - y0) / CELL)
oe, on = to_utm.transform(ORIGIN[1], ORIGIN[0])

if not os.path.exists(f"{OUT}/bldg05.tif"):
    laz = sorted(glob.glob("data/lidar/laz/*.laz"))
    pipe = [{"type": "readers.las", "filename": f} for f in laz]
    pipe += [{"type": "filters.merge"},
             {"type": "filters.reprojection", "out_srs": "EPSG:32616"},
             {"type": "filters.assign", "value": f"Z = Z * {FT_US_TO_M}"},
             {"type": "filters.range", "limits": "Classification[6:6],Z[50:400]"},
             {"type": "filters.crop", "bounds": f"([{x0},{x1}],[{y0},{y1}])"},
             {"type": "writers.gdal", "filename": f"{OUT}/bldg05.tif", "resolution": CELL, "output_type": "max", "gdaldriver": "GTiff",
              "origin_x": x0, "origin_y": y0, "width": W, "height": H, "nodata": -9999}]
    json.dump(pipe, open(f"{OUT}/bldg05.json", "w"))
    subprocess.run(["pdal", "pipeline", f"{OUT}/bldg05.json"], check=True)

with rasterio.open(f"{OUT}/bldg05.tif") as d:
    roof = d.read(1).astype("float64"); roof[roof == -9999] = np.nan; rtf = d.transform
with rasterio.open(f"{OUT}/dtm.tif") as d:
    dtm = d.read(1).astype("float64"); dtm[dtm == -9999] = np.nan; dtf = d.transform

osm = json.load(open("data/osm/campus.json"))["elements"]
out = {}
for e in osm:
    if "building" not in e.get("tags", {}):
        continue
    if e["type"] == "relation":  # same ids as tools/build/specs.ts osmToInputs: one building per outer ring, suffixed #i when several
        rings = [m["geometry"] for m in e.get("members", []) if m.get("role") == "outer" and len(m.get("geometry", [])) >= 4]
    elif e["type"] == "way" and len(e.get("geometry", [])) >= 4:
        rings = [e["geometry"]]
    else:
        rings = []
    for i, geom in enumerate(rings):
        bid = f"{e['type']}/{e['id']}" + (f"#{i}" if len(rings) > 1 else "")
        pts = [to_utm.transform(g["lon"], g["lat"]) for g in geom[:-1]]
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        # base elevation: lowest terrain at the footprint vertices
        ground = []
        for px, py in pts:
            r, c = ~dtf * (px, py)
            r, c = int(c), int(r)  # (col, row) order from the affine inverse
            if 0 <= r < dtm.shape[0] and 0 <= c < dtm.shape[1] and not np.isnan(dtm[r, c]):
                ground.append(dtm[r, c])
        if not ground:
            continue
        base = float(min(ground))
        cmin, rmax = ~rtf * (min(xs) - PAD, min(ys) - PAD)
        cmax, rmin = ~rtf * (max(xs) + PAD, max(ys) + PAD)
        c0, c1 = max(int(np.floor(cmin)), 0), min(int(np.ceil(cmax)), roof.shape[1])
        r0, r1 = max(int(np.floor(rmin)), 0), min(int(np.ceil(rmax)), roof.shape[0])
        if c1 <= c0 or r1 <= r0:
            continue
        win = roof[r0:r1, c0:c1] - base
        dm = np.where(np.isnan(win), NODATA_DM, np.round(win * 10)).astype(int)
        wx, wy = rtf * (c0, r0)  # UTM of the window's north-west corner
        out[bid] = {"x0": round(wx - oe, 2), "z0": round(wy - on, 2), "w": int(c1 - c0), "h": int(r1 - r0),
                    "base": round(base, 2), "dm": dm.flatten().tolist()}
json.dump({"cell": CELL, "grids": out}, open(f"{OUT}/building-chm.json", "w"), separators=(",", ":"))
print("building grids", len(out), "of", sum(1 for e in osm if "building" in e.get("tags", {})))
