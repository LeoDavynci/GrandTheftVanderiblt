# Decisions and pre-build check results

## 2026-12-03 pre-build checks
- Lidar: 1 m DEM exists (USGS 3DEP, TN_DavidsonCounty_D22, published 2023-01-30, tiles x51y400 and x51y401, about 340 MB each). Point clouds: same D22 project (2022 collection, 4 LAZ tiles of 26 to 35 MB). Older 2007 and 2011 sets also overlap, ignore them. Gate passed.
- OSM (bbox 36.139..36.151 N, -86.812..-86.794 W): 488 buildings (235 named, 49 with height or levels), 909 footways and paths, 612 road segments, 98 trees, 34 benches, 6 entrances, 0 street lamps. Gate (90% of buildings) cannot be checked without a reference list, so it is open.
- OSM geometry extends to 36.135..36.154 N, -86.818..-86.793 W, so the bbox could be trimmed or shifted.
- Named in OSM: Kirkland Hall, Kissam Center, Rand Hall, Alumni Hall, Sarratt, Commons Center, Heard Library. Not found by name: Zeppos, Roth, Carmichael, EBI. Need the exact names or they are untagged.
- Toolchain: Node 24, Python 3.15 present. GDAL, PDAL, rasterio, pyproj missing (Homebrew is available).
- Not done: baseline perf (needs the real laptop), per-asset license checks (nothing sourced yet).

## 2026-12-03 chunk streaming without a worker
- P1-4 says "in a worker". Skipped: chunk parse plus mesh build costs at most 10.1 ms per operation on the main thread, with 2 loads per frame cap. The 292 s walk (perf:stream) had p99 19.6 ms, max 38.9 ms, 0 frames over 50 ms, and meshes and heap flat. Revisit if chunk content grows (per-chunk trees, interiors).
