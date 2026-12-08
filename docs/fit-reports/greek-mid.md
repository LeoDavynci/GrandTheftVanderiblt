# Fit report: greek-mid (Pi Beta Phi, Sigma Nu, Zeta Tau Alpha, NPHC)

Rubric-only score (no tools/fit/score.ts silhouette or edge scores used). npm test: pass. npm run build: pass (both run by the requester, not rerun).

**Block average: 65 / 100. Does not pass (bar 90).**

"No regressions" (5) is unjudged because there is no earlier round. Each house is scored out of 95 and scaled to 100.

| Item (max) | Pi Beta Phi | Sigma Nu | ZTA | NPHC |
|---|---|---|---|---|
| Plan and silhouette (20) | 17 | 17 | 17 | 15 |
| Heights (15) | 15 | 15 | 15 | 15 |
| Roof (10) | 3 | 4 | 8 | 8 |
| Facade (15) | 5 | 7 | 9 | 6 |
| Site parts (25) | 16 | 10 | 6 | 8 |
| Colors and materials (10) | 7 | 7 | 9 | 8 |
| Raw (95) | 63 | 60 | 64 | 60 |
| **Scaled (100)** | **66** | **63** | **67** | **63** |

Heights are MATCH on storey count and proportion, checked by eye (massing follows lidar). Sizes in the fixes below are estimates from the photos, not measurements.

Site split (points shared evenly across parts):
- Pi Beta Phi: planter walls yes, front walk and porch yes, NE court no.
- Sigma Nu: paths yes, terrace partial, east planting wall no, front railing no.
- ZTA: front walk yes, south patio no, curved wall no, stair no.
- NPHC: entry walk yes, south patio no, curved wall no.

## Pi Beta Phi
- Plan CLOSE, heights MATCH: box, north bay and portico present, but the portico sits right of centre and covers less of the front than in Street View. Fix: widen it from 8.4 to about 10 m.
- Roof OFF: renders near white, photos show a dark membrane. Fix: roof to dark grey, about #3a3d42, on both volumes.
- Facade OFF: front behind the portico has about 2.5 m square panes, photo has narrow white doors and windows (fix: 5 bays, about 1.1 m wide, in 2 rows). North end has a generic grid, photo has a white panelled upper bay (fix: add white panel about 6 x 3 m).
- Site CLOSE: planter walls and front walk present. Fix: add the curved paved court and low wall on the NE side, about 10 m radius.
- Colors CLOSE: brick reads browner and darker than the photo. Fix: lighten about 15 percent, toward #8a4a3a.

## Sigma Nu
- Plan CLOSE, heights MATCH: flat block and chimney present, but the stepped west and north edges in the satellite view are smoothed. Fix: add the notches, about 1.5 m deep.
- Roof OFF (color): code and render use slate grey, photos show brown (the code comment also says brown). Fix: brown roof, about #6b5043.
- Facade OFF: east side is two rows of identical punched windows, Street View shows a glass ribbon and few windows (fix: replace the upper row with one ribbon about 8 m long, 1.6 m tall).
- Site OFF: terrace is only thin low walls with a gap. Fix: raised south terrace about 9 x 6 m with a stepped lower wall and the east planting wall about 8 m long, 1 m tall; add the front railing, 1 m tall.
- Colors CLOSE: brick darker than the photo. Fix: lighten about 15 percent.

## Zeta Tau Alpha
- Plan CLOSE, heights MATCH: the octagon is a chamfered box and the white deck beside it is not visible. Fix: eight equal faces, deck about 5 x 4 m.
- Roof CLOSE: octagon cap is a square hip. Fix: eight-sided hip, and add the white flat deck (about 5 x 4 m) behind it if not visible from the street side.
- Facade CLOSE: south wing arches match well (keystones missing). Front porch is a flat colonnade, photo has 3 arches under the balcony. Octagon windows are square, photo has arched heads (fix: arches on 3 faces, about 1.4 m wide).
- Defect: a see-through slit shows sky at the base of the south gable (fit-greek-mid-zta-south-clean.png). Fix: close the wall up to the gable base at 7.2 m.
- Site OFF: no south patio, curved retaining walls or stairs. Fix: paved patio about 14 x 5 m, curved wall about 20 m long and 1 m tall, stair about 3 m wide at its SE end.
- Colors CLOSE: shaded brick darker than the photo. Fix: lighten about 10 percent.

## NPHC
- Plan CLOSE: main hip, cross gables and rear wing read, but the outline is simpler than the satellite view. Fix: step the east side with a wing about 3 m deep.
- Heights MATCH. Roof CLOSE: cooler grey than the warm grey-brown shingles. Fix: about #7a706a.
- Facade OFF: windows are large squares about 2 m wide, photos show small narrow single and paired windows (fix: 1.0 x 1.6 m, paired). Entry lacks the pale stone surround and balcony above the arch (fix: surround about 4 m wide, 4 m tall).
- Site OFF: no walled south patio. Fix: paved patio about 12 x 10 m with a curved wall 1 m tall, plus the entry walk.
- Colors CLOSE: brick darker than the photo. Fix: lighten about 15 percent.

## Fixes ranked by points recovered
1. NPHC patio and walls (about +17)
2. ZTA patio, walls and stair (about +19)
3. Sigma Nu terrace, walls and railing (about +15)
4. NPHC window tile and entry surround (about +7)
5. Pi Beta Phi front windows and north bay (about +7), NE court (about +7)
6. Pi Beta Phi dark roof (about +6), Sigma Nu brown roof (about +5)
7. Sigma Nu east ribbon (about +5), ZTA arches and gable slit (about +4)

## Unusable or weak reference angles
- Pi Beta Phi front in Earth 3D is hidden by trees; only the 2017 Street View shows it.
- Sigma Nu west side is under trees, could not judge.
- NPHC NE face is mostly under a tree.
- ZTA and NPHC have no ground level photos. Eye level photos of both fronts and the south patios would unblock facade and site scoring.
