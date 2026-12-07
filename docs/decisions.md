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

## 2026-12-07 Alumni Hall level 1 interior
- Asked for directly by the user, ahead of the PRD's Phase 6 interiors gate. Built on the EBI pattern: an extractor (tools/python/extract_alumni_interior.py) writes shared/alumniInteriorPlan.ts, and BuildingAccess now keeps a table of fitted interiors by building id.
- Source: a raster screenshot of the READY level 1 plan, kept in data/reference/alumni-hall (gitignored). Walls come from the plan's white wall fill. Doors, windows, exits and furniture anchors are placed by hand from the door swings.
- Registration: 27.72 px per meter, matched to the fitted exterior's wing faces and lawn door centers. The plan's center block is about 2.4 m shallower front to back than the exterior massing (u -52.4..-62.0 against -51.25..-63.16). The interior follows the plan. The exterior spine may need a refit.
- Room uses from the plan's space codes and the renovation photos: 100 Lounge (650, wood paneling, plaster ceiling, fireplace), 103 Bamboo Bistro (630, lime banquettes, bamboo glass) with servery 105 behind a counter, 117 Graduate School (310). 102, 103A, 104, 106, 109, both elevators, stair 100S1 and the 117 offices are sealed doors. Stair 100S2 is shown but closed off with a railing until upper floors exist.
- The room 103 to 111 door and the 108 to 111 door beside stair 100S2 are left open, as they are the only routes between those rooms on the plan.

