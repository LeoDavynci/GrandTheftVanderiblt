# Details that are easy to miss

## Identifying and joining
- Confirm the face in a photo by orientation, neighbors, roof or window bays and the sidewalk beside it. The nearest door prompt may name a different building.
- A complex that spans several OSM records needs one grid; allow for the different baked terrain heights before matching roofs, windows or walkways across a seam.
- Each approach is one continuous route: join the existing sidewalk to the door, link patios through a clear opening, and set `facadeGrade: true` on decks that touch the building so windows clear them.
- If lidar misses a tower or other high detail, check the full surface model.

## Façades

- Lay out openings against the actual wall faces and floor levels. Use repeated sash or mullion profiles where the building repeats them. Author the bay spacing, grouping, shapes, surrounds, and material variation where elevations differ. Replace the underlying stock window tile with plain masonry where an authored feature occupies it.
- Give doors and portal mouths priority over windows and bands. Check the full opening and its surround, including the sill, projecting frame, arch, or hood. When two otherwise viable windows overlap on the same face, keep the larger one and leave the smaller bay as blank masonry. Reject any window whose width or projection crosses a corner, column, or perpendicular return.
- Keep horizontal bands behind windows and doors by interrupting the run at the frame. At a passage mouth stop the exterior band at the jambs, then return it onto the inside walls where the reference shows it. Check exterior corners, courtyard corners, projecting bays, and lower levels at an oblique angle.

## Words, banners, and small details

- Add prominent entrance lettering (cast metal friezes, carved lintels, stone plaques, storefront fascias) and hanging vertical banners using `Massing.signs` so signage reads cleanly from pedestrian eye height without fighting brick or stone bands.
- Mount hanging banners perpendicular to corner buttresses or piers with `twoSided: true` and `layout: "stacked"` when the photo shows vertical stacked letters; pair each banner with explicit top/bottom iron bracket arms in `slabs`.
- Vanderbilt logos and wordmarks are allowed where the photos show them (the V: `veeSign` in `shared/veeMark.ts`); leave out seals and crests. Render building names, department/venue labels (such as `"THEATRE"`), or generic comedic display posters inside glazed display arches and bulletin cases instead.
- Include small exterior craft visible in street-level photos: warm amber/cream lantern panes inside iron frames flanking portals, small utility meter/conduit boxes on side returns, attic/gable vent slits, multi-tier corbels, pinnacles, stone keystones, curb guardrails, bollards, and plaza trash receptacles.

## Covered routes

- Fit the two mouths, passage interior, floor grade, and overhead geometry from their respective views. Where the reference shows a tighter throat leading to a roomier vault, model both profiles independently and connect them with solid reveals. Add the underside of raised wings, with continuous ceiling coverage and any visible ribs. Compare clear width and headroom from the finished, sloping floor.
- Cut true openings in the side walls wherever the reference shows recessed doors. Extend the floor into each recess and tie the visible door, threshold elevation, facing direction, and interaction to the same authored location on the back wall. Use the existing entrance behavior.
- Verify the assembled building. A turret or neighboring wing can intrude into a vault even when the standalone arch mesh has the correct dimensions. Inspect both mouths and the ceiling from inside, and include a view aimed at each affected side door. Walk the route from the connected sidewalk with collision enabled. Walk past each side wall plane into its recess before testing the door prompt, entry, exit, and return landing. A prompt can appear from the centerline before a player has reached the recess.

## Walking the routes
Screenshots do not show collision. For entrances, terraces and passages, walk each route from the sidewalk with a player or a headless probe: the door and each landing are reachable, the prompt names the right building, and leaving returns to the outside landing.

## Rothschild example

The six plan sheets established the wing outlines, courts, setbacks, and grade-level routes. Two OSM records anchored the plan, and their different baked datums required aligning the roof and window rows across the seam. LiDAR established the main ridge envelope. Street View and architectural photos supplied the portal profiles, roof ornament, and window grouping.

The first in-game walkthrough exposed details the aerial silhouette could not show. Bands crossed apertures, large and small windows competed on the same wall, and corner turrets clipped adjacent windows. After the openings were fitted, new street-level photos showed that both passages needed taller, wider mouths, roomier chambers, and recessed doors on both sides. The close interior views caught the west turret bases cutting into the wider vault. Trimming their lower volumes restored the clearance while preserving the upper silhouette.

The three full photo reviews reached 87.25/100 against the 90-point target. The later targeted walk verified the sidewalk-to-sidewalk route and all four side-door round trips. Those gameplay checks and the independent photo score measure different outcomes.
