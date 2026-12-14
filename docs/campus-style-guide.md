# Vanderbilt campus style guide and reconstruction plan

Purpose: decide how each part of campus should look in the game and how to build it from free data. Research basis and limits are at the end. Confidence tags: [S] backed by a source I read, [I] my inference or general knowledge, check against photos before relying on it.

## 1. The big picture: three campuses in one

Campus is not one style. Vanderbilt's own planning pages say it grew parcel by parcel into neighborhoods with different architecture, landscape and character [S]. For the game, treat it as five zones, each with its own material kit.

| Zone | Rough location | Dominant look |
|---|---|---|
| A. Historic core | Kirkland Hall, Wilson Hall, Furman Hall, the Alumni Lawn area | Victorian and Italianate brick landmark buildings, mature trees, the "old campus" feel |
| B. Mid-century core | Rand, Sarratt, Branscomb-era quads, Kissam area | Red brick modernism from the Edward Durell Stone master plan era (1940s to 1960s) |
| C. Peabody | East of 21st Ave S around the Peabody lawn, Commons Center nearby | Classical Revival and Palladian: red brick, stone columns, domes, colonnades |
| D. New residential colleges | Ingram, Rothschild, Carmichael, Zeppos, West End Tower | New Collegiate Gothic in red brick and limestone |
| E. Medical, athletics, Rec | Medical Center, VA, FirstBank Stadium, Hawkins Field, Rec Center | Large institutional blocks, stands and fields, mostly generic massing |

## 2. Style by zone

### A. Historic core [S unless tagged]
- Kirkland Hall: designed by William Crawford Smith, completed 1875 as a double-towered Victorian Gothic building. A fire in 1905 led to a rebuild in Italianate style with only one tower [S].
- Signature: dark red brick, a tall central clock tower, steep roofs, pointed or arched openings [I].
- Why it matters: it is the campus icon and the most recognizable silhouette. It also set the red brick tone later buildings echo, including Ingram College [S].
- Furman Hall was the only building produced by the 1905 master plan [S].

### B. Mid-century core [S for plan, I for building details]
- Chancellor Branscomb made Edward Durell Stone final authority on planning and design. The plan groups buildings by function around quadrangles that face inward, and pushes parking and traffic to the edge [S].
- Stone's approach: new buildings should use the same material as the existing brick or stone, with enrichment and decoration, not plain glass boxes [S, general Stone commentary].
- Expect: red brick walls, flat or low roofs, regular window grids, some decorative screens or breeze-block style panels, covered walkways [I].
- Branscomb Quad is being demolished [S]. Decide whether the game shows it as it was or as it is now.

### C. Peabody [S]
- Planned and designed by Ludlow and Peabody, with the earliest of the 22 major buildings in Classical Revival, grouped around a central mall or lawn. A National Historic Landmark since 1965 [S].
- Described as Palladian and Neoclassical, tied together by red brick and classical details including stone columns with Ionic and Doric capitals [S].
- Social Religious Building (now Wyatt Center): domed, anchors the south end of the lawn, with arcing colonnades reaching two dormitories. Its rotunda is the grandest on the Peabody campus [S].
- Home Economics Building (6 Magnolia Circle) and Industrial Arts Building (Mayborn) are twins, mirrored across the lawn. Mayborn dates to 1914 [S].
- Layout rule: strict symmetry around the lawn. This is easy to get right from footprints alone.

### D. New residential colleges [S]
- Built to echo Ivy League Collegiate Gothic. Ingram College uses varied red brick, limestone, Indian sandstone and crab orchard sandstone. Carmichael uses brick, Indiana limestone and Tennessee crab orchard stone [S].
- West End Tower is a recent Gothic-inspired red brick landmark [S].
- Expect: steep gables, stone trim around windows and doors, towers or turrets, courtyards [I].

### E. Medical, athletics, Rec [I, no sources found]
- Medical Center and VA: large, tall, institutional blocks and garages. Low detail value. Simple massing with a repeating window pattern is enough.
- FirstBank Stadium, Hawkins Field: bowl shape and stands. A few key shapes matter more than detail.
- Rec Center: big low block. Generic is fine.

## 3. Shared palette and rules

- Walls: red brick is the unifying color across zones A to D [S]. This is the single biggest win. One good brick material gets you most of the "this is Vanderbilt" feel without per-building color work.
- Trim: limestone or sandstone (pale cream and tan) for Gothic and classical trim [S].
- Roofs: slate gray or dark shingle on pitched roofs, flat gray on modern blocks [I].
- Ground: mature tree canopy and green lawns are part of the identity. Trees matter as much as buildings [I, and the campus has tree documentation online].

## 4. How to reconstruct, in order of value

### Tier 1: all ~490 buildings, automated
1. Extrude OSM footprints to lidar heights. OSM only has levels or height on about 10% of buildings, so lidar is required.
2. Assign a material by zone (A to E above) using the building's location. One brick shader, one limestone shader, one generic concrete or glass shader.
3. Window grids by procedural texture, with floor height from levels or from lidar height divided by a CONFIG floor height.
4. Roof shape: flat by default. Use lidar slope to detect pitched roofs and generate a simple gable or hip.

### Tier 2: about 15 to 25 landmarks, hand-built
Named buildings players will recognize. Build each as a separate low-poly model with real detail.
- Kirkland Hall (clock tower, Italianate form)
- Wilson Hall
- Furman Hall
- Peabody: Wyatt Center (dome and colonnades), 6 Magnolia Circle, Mayborn
- Commons Center
- Sarratt Student Center and Rand Hall
- Featheringill / Jacobs Hall
- Owen Graduate School
- West End Tower
- Ingram, Rothschild, Carmichael colleges (Gothic towers)
- FirstBank Stadium, Hawkins Field
- Medical Center North tower

### Tier 3: repeated props, thin instances
Per project rules, use thin instances for these: trees, benches, lamps, bollards, brick pillars, lamp posts, and street furniture. The OSM data already lists trees and benches.

## 5. Technical plan tied to your repo

- Keep tunables (floor height, brick color, limestone color, roof pitch threshold) in `src/core/config.ts`.
- Generation functions (footprint to mesh, zone lookup, roof detection) are pure functions in `shared/` or a tools module so Vitest can cover them.
- Zone lookup: a small lookup table of zone polygons in local meters. Hand-drawn once, committed to the repo.
- Landmarks: one glTF each, hand-placed by ID. Every model needs a CREDITS.md entry. Models you build yourself still need an entry.
- Budget check: 490 buildings of simple extruded geometry is well within 2M triangles and 500 draw calls if you merge by material or use instancing per zone. Landmarks add a few hundred thousand triangles at most.
- Vanderbilt logos and lettering are allowed where the real facade has them (the V: `shared/veeMark.ts`). Avoid seals.

## 6. Research basis and limits (read this)

What I did: web searches of Vanderbilt news, planning, library and facilities pages, Wikipedia, the Cultural Landscape Foundation, SAH Archipedia, and the NPS landmark file. The [S] claims above come from those.

What I did not do:
- I did not scrape or screenshot Google Maps or Street View. Doing that at scale breaks Google's terms, and the results can't go in the repo under your CREDITS rule. Use Maps by eye as a reference only.
- I did not analyze photos. Sources returned text. Many facade details tagged [I] (window patterns, roof pitch, trim on mid-century buildings) are general knowledge and need checking against photos.
- Sources gave nothing on the Commons Center, Sarratt, Rand, Neuhoff, Medical Center, the stadium or the Rec Center. Those are [I] or blank.
- Some sources conflict on the date of Stone's master plan (1940 or 1946), and on Peabody's acreage (50 or 55 acres). Neither affects the game.

Suggested next step: walk the Tier 2 list with a photo set. Wikimedia Commons and Vanderbilt's own image archive have openly licensed photos, and Mapillary has street-level photos you can view. Collect 3 to 5 reference photos per landmark in `data/reference/` (gitignored) and note the style tags before modeling.

See also docs/building-reconstruction-guide.md for per-building recipes, a parts catalog, and a photo index.
