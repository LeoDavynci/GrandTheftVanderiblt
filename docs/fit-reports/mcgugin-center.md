# McGugin Center (way/544597210) fit report

Score: **67 / 100** (rubric-only: no silhouette or edge scores). Pass bar 90: not met.

2026-12-14: round 2 applied the ranked fixes (see Still open for what was skipped). The score above is from round 1 and was not re-scored.
2026-12-14: at the user's request, added the V above the entrance and the white V on the south roof panel. This departs from the no logos rule in CLAUDE.md and the PRD. Not re-scored.
Round 1 scale. Renders are `tests/e2e/out/fit-mcgugin-center-*-clean.png` (16:07, same time as `shared/fitMcGuginCenter.ts`). Google Earth 10/12/2025 wins over older Street Views on current state. Logos, V marks and wordmarks are left out on purpose and are not penalised. Tests, build and renders were not run by the checker.

## Per item
| Item | Pts | Verdict | Notes and numeric fix |
|---|---|---|---|
| Plan and silhouette | 17/20 | CLOSE | West ranges, white roof, hall, dark centre block, south wing, east block and annexes all line up with ge-top and the four obliques. The east wing corners are square; ge-top and ge-se show them rounded (about 3 m radius). |
| Heights | 13/15 | CLOSE | Relative heights of hall, dark tower, south wing and west ranges read correctly. The round stair drum (8.0 m) reads lower and flatter than in sv-ne: raise to about 9.0 m. The pale penthouse does not show from the north as it does in north-ramp.jpg: raise its top from 11.2 to 11.8 m. |
| Roof shapes and colors | 8/10 | CLOSE | Brown, white and dark zones are in the right places. The strip on the hall's south edge is slate blue; Earth shows grey olive (about #8F8F7C). Brown roofs are duller than the rust tone in Earth. Fewer small units than the photos. |
| Facade | 9/15 | CLOSE | By zone below. |
| Site parts | 9/25 | OFF | By part below. |
| Colors and materials | 7/10 | CLOSE | Brick reads dark maroon brown, mostly on the north face; photos show a brighter red. The entrance curtain wall is almost black; sv-ne shows mid blue grey reflective glass with a clear grid. |
| No visible defects | 4/5 | CLOSE | No floating or missing volumes. The ramp is hidden behind its own retaining wall from the street. The picket fence breaks into dots at oblique range. |

### Facade zones
| Zone | Verdict | Notes |
|---|---|---|
| North hall upper | MATCH | One wide dark-framed multi-light window per pilaster bay. |
| North hall lower | CLOSE | Pilasters and soldier course are faint. sv-n has a large pale banner in bay 1 (counted from the east), nothing in bays 2 and 3, paired dark banners in bays 4 and 5 and a single one in bay 6. The model has one in each of bays 2 to 6. |
| Dark tower | CLOSE | Three charcoal bays, four piers and three windows are right. The photos show three separate dark parapet boxes with notches between them and no continuous pale cap. |
| Link between tower and hall | OFF | The model has a 1.3 x 6.2 m window strip in the middle of the brick bay (w -483.2). north-ramp.jpg has a blank brick bay with a dark panel recess on each side, each with a small upper window. |
| Entrance V block and glass wall | CLOSE | Name band, flanking lights and glass ground storey are present. Curtain wall too dark, coping grey rather than pale stone. |
| Court and round stair | OFF | Flat blank brick. sv-ne shows a clear round drum, a pale stone band and upper windows. |
| West of the hall (sv-nw) | OFF | Small punched windows where the photo shows two tall narrow slots and plain brick. |
| South and east | MATCH | Two rows of small dark windows, as far as the Earth views resolve. |

### Site parts (vegetation excluded)
| Part | Share (of 2.5) | Notes |
|---|---|---|
| Entrance steps with rails | 2.5 | Present and placed. |
| North walk fence | 1.8 | Present east of w -491.5. Missing along the hall front. |
| Field side paving | 2.2 | Present. |
| North ramp | 1.0 | Drop is 0.9 m and it is barely visible. |
| Ramp retaining wall | 0.7 | On the street side. north-ramp.jpg has it on the building side, behind the ramp. |
| South and east perimeter fence | 0.8 | Only a thin line near the soccer field. |
| Lamp posts | 0 | Missing (two at the steps, one by the ramp). |
| Blue phone post | 0 | Missing. |
| Trash receptacles | 0 | Missing at the entrance. |
| West screen fence on Natchez Trace | 0 | Missing (sv-w, Feb 2025). |

## Ranked fixes (points recovered)
Positions are model u/w metres. New positions are estimates from the photos.

1. Missing site furniture and fences (up to +10):
   - West screen fence on w -587, u -697 to -655, 2.5 m tall, #1B1B1D, one 3 m gate gap.
   - Three lamp posts, 4 m, pale globe: (u -652.6, w -451.6), (u -652.6, w -447.4), (u -651, w -520).
   - Blue phone post, 2.7 m, #1E5AC8, at u -651.5, w -453.5.
   - Two receptacles, 1.1 m: grey at u -660.5, w -443; red at u -660.5, w -436.
   - Black fence 1.8 m along the south on u -727.2, w -497 to -415, and up the east side on w -393, u -720 to -690.
2. Ramp and wall (up to +5): move the dark wall from u -652.0/-651.6 to the building side (u -654.2 to -653.8), pull the walk edge back to u -655.6 between w -545 and -492, lower the ramp's west end from y -0.3 to -1.4, keep the street-side rail. Add a 1.0 m fence on u -655.6, w -530 to -492.
3. Facade (up to +6):
   - Delete the 6.2 m strip at w -483.2. Add dark panels about 2 m wide on each side of that brick bay, each with a 1.2 x 1.8 m window at y 5.0.
   - Banners: bay 1 one pale banner 3.0 x 4.6 m from y 0.8 (generic text); bays 4 and 5 pairs of 1.2 x 3.0 m; bay 6 one; none in bays 2 and 3.
   - West of the hall: replace the punched row on u -655.8 with two slots 1.1 x 3.6 m at w -566 and -558, sill y 0.8.
   - Round stair: radius 2.9 to 3.5 m, top 9.0 m, stone band 0.4 m at y 4.2, continued along the court walls.
   - Tower: remove the 0.4 m pale cap, cut a 0.6 m deep x 0.8 m wide notch between the dark parapet boxes.
4. Colors (up to +3): brick base [0.66, 0.35, 0.26] to about [0.70, 0.33, 0.27]; glass_mcgugin base [0.2, 0.25, 0.3] to about [0.36, 0.43, 0.50] with pale grey mullions on a 1.6 x 1.1 m grid.
5. Roof, plan and heights (up to +5 combined): hall south strip to #8F8F7C; brown roofs toward #9A6A4A; round the east wing corners at 3 m radius; penthouse top to 11.8 m.

## Could not judge
- Trees and shrubs (about five large trees in the entrance court, three small ones at the tower bays, the cluster and conifer row at the east wing): the clean renders show no vegetation anywhere, so these are excluded from the site share. Check them in a normal render.
- South face at ground level: Google Earth obliques only. A ground photo from the practice field looking north would settle doors, lettering wall, fence and window sizes.
- East face: seen only at long range, partly beside a construction site.
- West face: sv-w is screened by the black fence; only the fascia and parapet can be judged.
- sv-nw is backlit and partly hidden by trees, so slot positions west of the hall are estimates.

## Still open
Round 2 applied: west screen fence, three lamp posts, blue phone post, two bins, south and east perimeter fences; ramp wall
moved to the building side with the upper lawn behind it, ramp low end at y -1.4, fence on the wall; link bay strip replaced
by two dark recesses with small upper windows; banners in bays 4 to 6 only; two slots west of the NW block; round stair
radius 3.2 and top 9.0 with a stone band, court band and window; tower cap removed and split into three parapet boxes;
brighter brick and lighter curtain glass; olive hall strip, rust roofs, rounded east wing corners, penthouse 11.8;
raised walk and lawn decks now have grass coloured sides instead of the grey curb.

- Bay 1 pale banner (sv-n, 2022) left out: it would cover the hall-east door that the 2013 photo shows, and Earth 2025
  cannot tell which is current. Needs a newer ground photo.
- Curtain wall mullions kept dark: sv-ne shows a dark grid, not the pale grey the checker suggested. The glass is lighter
  but still reads slate grey in the shaded north face; sv-ne reflects sky and brick, which the tile cannot do.
- West screen fence is solid black slabs on the ground at w -587; its distance from the wall and the gate position are
  estimates from sv-w. The south fence gate gap (w -472 to -469) is an estimate too.
- Rounded corners only on the east wing's north-east corner and its east projection; the radius (3 and 2.5 m) is read
  from the obliques. That block lost its pale coping to keep the round corners clean.
- Ramp low end y -1.4 is the checker's estimate; check that the ramp meets the lawn without a step in a walk test.
- Trees, shrubs and the south face at ground level are still unjudged (see Could not judge).
