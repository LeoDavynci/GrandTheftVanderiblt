# Featheringill / Jacobs Hall fit (OSM way/178414029)

Status: partial fit, one round, rubric-only score not reached (photo coverage too thin to score above about 60).

## Photos actually viewed
- Featheringill_Hall.png, Wikimedia Commons, CC BY-SA 4.0 (courtyard wing, three storeys of red brick, arched ground-floor windows, grouped windows with stone sills and lintels, dark gray metal roof).
- Featheringill_Hall_Statue.png, Wikimedia Commons, CC BY-SA 4.0 (same wing, close, confirms arched ground floor and grouped windows).
- Vanderbilt news archive crop 20101105JR217 (aerial, brick wings with gray roofs). Building identity not confirmed.
- Vanderbilt news archive crop 20101105JR056 (door sign "Featheringill Hall / Jacobs Hall"). No geometry.
No photos of the Adams Atrium, entrances, bridges or the Jacobs Hall join were found. Reference scratch copies: /private/tmp/claude-501/s/309509762033/scratchpad/fgh-refs.

## Change
Wall kind set to brick_college in shared/buildingSpecs.ts (punched windows with stone surrounds instead of the F3 ribbon). The lidar massing (8 volumes, rmse 0.62 m, plan cover 0.93) is kept for plan and height.

## Inferred or still off
- Storey counts per volume come from lidar eave height / 3.8 m, not photos (only the three-storey courtyard wing is photo-backed).
- Roof shape (gable vs hip) is lidar-derived; arch windows only appear where the renderer already places them.
- Atrium, entrances and Jacobs join not modelled. Needs phone photos or Street View.

## Checks
npm test and npm run build pass. Before and after renders: scratchpad/fgh-before and scratchpad/fgh-after (views fit-fgh-* in tests/e2e/views.ts).
