"""Lidar pipeline: DEM + LAZ -> DTM, DSM, vegetation CHM, trees.json, building-heights.json.
Run from repo root: npm run data:lidar. Needs gdalwarp and pdal on PATH, deps in tools/python/.venv.
All rasters are reprojected to EPSG:32616 on a shared 1 m grid. Outputs go to data/lidar/out/.
shortcut: NAD83 to WGS84 treated as a null shift (about 1 m horizontal), fine for a game, revisit if footprints drift."""
import glob, json, os, subprocess, sys
import numpy as np
import rasterio
from rasterio import features
from pyproj import Transformer
from scipy import ndimage

BBOX = dict(s=36.133, w=-86.812, n=36.151, e=-86.794)  # keep in sync with tools/fetch/osm.ts
ORIGIN = (36.1482, -86.8028)                            # keep in sync with shared/world.ts
OUT = "data/lidar/out"
os.makedirs(OUT, exist_ok=True)

to_utm = Transformer.from_crs(4326, 32616, always_xy=True)
x0, y0 = to_utm.transform(BBOX["w"], BBOX["s"])
x1, y1 = to_utm.transform(BBOX["e"], BBOX["n"])
x0, y0, x1, y1 = int(x0) , int(y0), int(x1) + 1, int(y1) + 1
W, H = x1 - x0, y1 - y0
oe, on = to_utm.transform(ORIGIN[1], ORIGIN[0])

def run(cmd):
    print("+", " ".join(cmd)); subprocess.run(cmd, check=True)

def pdal_raster(name, extra_filters):
    laz = sorted(glob.glob("data/lidar/laz/*.laz"))
    pipe = [{"type": "readers.las", "filename": f} for f in laz]
    pipe += [{"type": "filters.merge"},
             {"type": "filters.reprojection", "out_srs": "EPSG:32616"},
             {"type": "filters.crop", "bounds": f"([{x0},{x1}],[{y0},{y1}])"}]
    pipe += extra_filters
    pipe += [{"type": "writers.gdal", "filename": f"{OUT}/{name}.tif", "resolution": 1, "output_type": "max",
              "gdaldriver": "GTiff", "origin_x": x0, "origin_y": y0, "width": W, "height": H, "nodata": -9999}]
    p = f"{OUT}/{name}.json"
    json.dump(pipe, open(p, "w")); run(["pdal", "pipeline", p])

if not os.path.exists(f"{OUT}/dtm.tif"):
    # Read only the campus window straight from the 10 km USGS tiles (512 px blocks), no 340 MB downloads.
    base = "/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/TN_DavidsonCounty_D22/TIFF/USGS_1M_16_"
    run(["gdalwarp", "-overwrite", "-t_srs", "EPSG:32616", "-te", str(x0), str(y0), str(x1), str(y1), "-tr", "1", "1",
         "-r", "bilinear", "-dstnodata", "-9999", *[f"{base}x51y40{i}_TN_DavidsonCounty_D22.tif" for i in (0, 1)], f"{OUT}/dtm.tif"])
if not os.path.exists(f"{OUT}/dsm.tif"):
    pdal_raster("dsm", [{"type": "filters.range", "limits": "Classification![7:7],Classification![18:18]"}])
if not os.path.exists(f"{OUT}/veg.tif"):
    pdal_raster("veg", [{"type": "filters.range", "limits": "Classification[5:5]"}])  # high vegetation only

def read(name):
    with rasterio.open(f"{OUT}/{name}.tif") as d:
        a = d.read(1).astype("float64"); a[a == -9999] = np.nan
        return a, d.transform  # PDAL writes north-up, same grid as gdalwarp

dtm, tf = read("dtm"); dsm, _ = read("dsm"); veg, _ = read("veg")
assert dtm.shape == dsm.shape == veg.shape, (dtm.shape, dsm.shape, veg.shape)
origin_elev = float(dtm[int((y1 - on)), int(oe - x0)])
print("origin ground elevation", origin_elev)

# Trees: local maxima of vegetation height above ground, 3 m window, taller than 3 m.
chm = np.nan_to_num(veg - dtm, nan=0.0)
chm = ndimage.gaussian_filter(chm, 0.7)
peaks = (chm == ndimage.maximum_filter(chm, size=3)) & (chm > 3)
rows, cols = np.nonzero(peaks)
trees = []
for r, c in zip(rows, cols):
    x, y = tf * (c + 0.5, r + 0.5)
    h = float(chm[r, c])
    # crown radius: pixels around the peak that stay above half the peak height (rough, capped at 8 m)
    win = chm[max(r - 8, 0):r + 9, max(c - 8, 0):c + 9] > h / 2
    trees.append({"x": round(x - oe, 2), "z": round(y - on, 2), "height": round(h, 1),
                  "crownRadius": round(min(max(np.sqrt(win.sum() / np.pi) * 0.6, 1.0), 8.0), 1)})
json.dump({"count": len(trees), "trees": trees}, open(f"{OUT}/trees.json", "w"))
print("trees", len(trees))

# Building heights: 90th percentile of DSM - DTM inside each OSM footprint (ignores chimneys and sags).
osm = json.load(open("data/osm/campus.json"))["elements"]
heights = {}
for e in osm:
    if e["type"] != "way" or "building" not in e.get("tags", {}) or len(e.get("geometry", [])) < 4:
        continue
    ring = [to_utm.transform(g["lon"], g["lat"]) for g in e["geometry"]]
    mask = features.geometry_mask([{"type": "Polygon", "coordinates": [ring]}], dsm.shape, tf, invert=True)
    d = (dsm - dtm)[mask]; d = d[~np.isnan(d)]
    if d.size >= 4:
        heights[f"way/{e['id']}"] = round(float(np.percentile(d, 90)), 1)
json.dump({"originElevation": origin_elev, "heights": heights}, open(f"{OUT}/building-heights.json", "w"))
print("building heights", len(heights))
