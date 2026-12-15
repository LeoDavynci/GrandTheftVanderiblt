import type { View } from "./views";

// Eye-level matches of the December 15, 2026 iPhone photos of the Fleming Yard patio, placed from each photo GPS fix, shifted by the calibrated GPS offset, and
// compass heading (data/reference/rand/photo-index.json). Phone GPS is off by 4 to 14 m, so these are starting points: nudge
// pos by hand against landmarks in the photo. hfov is the horizontal field of view in degrees from the 14 mm or 26 mm lens.
export const RAND_PATIO_VIEWS: View[] = [
  { name: "fit-rand-photo-oblique", pos: [-70, 14, -120], target: [-40, 2, -150], hour: 12, hfov: 70 },
  { name: "fit-rand-photo-plan", pos: [-42, 50, -148], target: [-42, 0, -148.2], hour: 12 },
  { name: "fit-rand-photo-0610", pos: [-37.2, 0, -134.7], target: [-7.57, 0, -139.39], hour: 10, hfov: 68, eye: 1.5 },
  { name: "fit-rand-photo-0611", pos: [-36.5, 0, -136.2], target: [-11.63, 0, -152.98], hour: 10, hfov: 68, eye: 1.5 },
  { name: "fit-rand-photo-0613", pos: [-35.7, 0, -137.4], target: [-65.54, 0, -140.54], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0614", pos: [-28.9, 0, -150.7], target: [-58.13, 0, -157.45], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0615", pos: [-28.9, 0, -151], target: [0.88, 0, -147.34], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0616", pos: [-23.9, 0, -151], target: [-25.99, 0, -180.93], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0617", pos: [-28.2, 0, -156.2], target: [-50.49, 0, -176.27], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0618", pos: [-31.7, 0, -156.5], target: [-53.28, 0, -135.66], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0619", pos: [-18.4, 0, -153.4], target: [-4.32, 0, -179.89], hour: 10, hfov: 68, eye: 1.5 },
  { name: "fit-rand-photo-0620", pos: [-17.2, 0, -149.7], target: [-36.88, 0, -172.34], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0662", pos: [-42.7, 0, -171.3], target: [-35.44, 0, -142.19], hour: 10, hfov: 68, eye: 1.5 },
  { name: "fit-rand-photo-0663", pos: [-45.9, 0, -164.2], target: [-57.14, 0, -136.38], hour: 10, hfov: 68, eye: 1.5 },
  { name: "fit-rand-photo-0664", pos: [-41.2, 0, -153.5], target: [-13.19, 0, -164.25], hour: 10, hfov: 100, eye: 1.5 },
  { name: "fit-rand-photo-0665", pos: [-41.9, 0, -152.2], target: [-43.99, 0, -122.27], hour: 10, hfov: 100, eye: 1.5 },
];
