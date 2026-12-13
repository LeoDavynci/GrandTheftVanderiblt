import type { Massing } from "./buildingSpecs";
import { MEMORIAL_MASSING } from "./fitMemorial";

// OSM supplies the plans and 2022 USGS LiDAR supplies the roof elevations.
// The fresh Maps 3D view corroborates Memorial's roof silhouette and the open football bowl.
export const CAMPUS_FITS_ATHLETICS: Readonly<Partial<Record<string, Massing>>> = {
  // Memorial Gymnasium (way/544597209) lives in shared/fitMemorial.ts.
  "way/544597209": MEMORIAL_MASSING,

  // McGugin Center. The long low wing, the raised cross-wing, and the enclosed
  // returns are visible in the LiDAR. Small equipment and facade details are uncertain.
  "way/544597210": {
    grid: 6.1,
    volumes: [
      { u: [-674.5, -664], w: [-584.4, -576], eave: 4.8, roof: "flat" },
      { u: [-688.9, -659.1], w: [-576, -572.6], eave: 5.6, roof: "flat" },
      { u: [-697.2, -655.5], w: [-572.6, -534.2], eave: 5.6, roof: "flat" },
      { u: [-667.5, -659.7], w: [-544.1, -534.2], y0: 5.6, eave: 8.5, roof: "flat" },
      { u: [-691.5, -657.2], w: [-534.2, -489.8], eave: 8.7, roof: "flat" },
      { u: [-684.8, -679.9], w: [-508.3, -497.4], y0: 8.7, eave: 11.5, roof: "flat" },
      { u: [-714, -664.9], w: [-490, -451.7], eave: 9.1, roof: "flat" },
      { u: [-722.3, -714], w: [-491.1, -451.7], eave: 4.9, roof: "flat" },
      { u: [-678.3, -664.9], w: [-480.1, -464.6], y0: 9.1, eave: 11.6, roof: "flat" },
      { u: [-664.9, -659.1], w: [-480.1, -464.6], eave: 11.6, roof: "flat" },
      { u: [-722.9, -664.9], w: [-451.7, -425.5], eave: 8.6, roof: "flat" },
      { u: [-664.9, -661.7], w: [-444.1, -431.4], eave: 8.9, roof: "flat" },
      { u: [-714.3, -674.8], w: [-425.5, -419.9], eave: 5.6, roof: "flat" },
      { u: [-714.3, -694.2], w: [-419.9, -414.5], eave: 5.9, roof: "flat" },
      { u: [-694.2, -678.3], w: [-419.9, -417.1], eave: 5.6, roof: "flat" },
      { u: [-719.9, -714.3], w: [-415.2, -403.5], eave: 5.8, roof: "flat" },
      { u: [-714.3, -687.5], w: [-414.5, -397.4], eave: 6.5, roof: "flat" },
      { u: [-714.3, -693], w: [-397.4, -394.2], eave: 6.2, roof: "flat" },
    ],
  },

  // Blair School of Music (way/256716167) and the Ingram Center (way/256716252) live in shared/fitBlair.ts.

  // Vanderbilt Soccer/Lacross Complex. LiDAR shows an open rake and a raised
  // press room. The terraces approximate the rise. Seat rows and entrances are uncertain.
  "way/544597212": {
    grid: 6.1,
    // The upper volume is a press room. Put the playable entrance on the rear wall beneath the seating.
    doors: [{ u: -791, w: -457.6, axis: "w", flip: true, y: 0.08, width: 1.4, height: 2.3 }],
    volumes: [
      { u: [-799, -783.8], w: [-457.2, -453.7], y0: 6.3, eave: 9.9, roof: "flat" },
    ],
    slabs: [
      { u: [-835.2, -744.4], w: [-457.6, -442.1], y0: -0.3, h: 3, tone: "patio" },
      { u: [-835.2, -744.4], w: [-457.6, -445.6], y0: 2.7, h: 0.7, tone: "patio" },
      { u: [-835.2, -744.4], w: [-457.6, -448], y0: 3.4, h: 0.9, tone: "patio" },
      { u: [-835.2, -744.4], w: [-457.6, -450.4], y0: 4.3, h: 1.1, tone: "patio" },
      { u: [-835.2, -744.4], w: [-457.6, -452.7], y0: 5.4, h: 0.9, tone: "patio" },
      { u: [-835.2, -744.4], w: [-457.6, -454.8], y0: 6.3, h: 1.1, tone: "patio" },
    ],
  },

  // FirstBank Stadium (way/187083441) lives in shared/fitStadium.ts.
  // Former Parmer Field House site (demolished Jan 2022): 1-story NE gatehouse pavilion tucked against East Grandstand tip.
  "way/544597255": {
    grid: 50.7,
    baseH: 0,
    doors: [{ u: -630.0, w: -18.0, axis: "u", y: 0.4, width: 1.6, height: 2.3, storefront: true }],
    volumes: [
      { u: [-639.0, -630.0], w: [-24.0, -12.0], eave: 4.5, roof: "flat", solidWall: "stadiumTan", roofColor: "stadiumWhite" },
    ],
  },

  // East stadium support building between East Grandstand and Hawkins Field left field.
  "way/840679510": {
    grid: 9.2,
    baseH: 0,
    doors: [{ u: -550.0, w: -372.3, axis: "w", y: 0.4, width: 1.6, height: 2.4, glazed: true }],
    volumes: [
      {
        u: [-570.5, -531.5], w: [-384.2, -370.5],
        outline: [[-570.5, -384.2], [-531.5, -384.2], [-531.5, -370.5], [-539.5, -370.5], [-539.5, -372.3], [-570.5, -372.3]],
        eave: 8.8, roof: "flat", facade: "brick_divinity_small", floors: 2, bayWidth: 4.5, roofColor: "slate",
      },
    ],
  },
};
