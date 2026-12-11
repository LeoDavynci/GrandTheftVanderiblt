import type { Massing } from "./buildingSpecs";

// OSM supplies the plans and 2022 USGS LiDAR supplies the roof elevations.
// The fresh Maps 3D view corroborates Memorial's roof silhouette and the open football bowl.
export const CAMPUS_FITS_ATHLETICS: Readonly<Partial<Record<string, Massing>>> = {
  // Memorial Gymnasium. The arena has a broad cross-shaped top with both ends
  // sweeping up. Joined slopes approximate the curved roof sections.
  "way/544597209": {
    grid: 60.7,
    volumes: [
      { u: [-580, -535.5], w: [109.5, 188.8], chamfer: 2.5, eave: 23.5, roof: "flat", solidWall: "brick" },
      { u: [-595, -580], w: [131, 170], eave: 23.8, slopeU: -0.3, roof: "flat", solidWall: "brick" },
      { u: [-604, -595], w: [131, 170], eave: 25.3, slopeU: -1.5, roof: "flat", solidWall: "brick" },
      { u: [-612.6, -604], w: [131, 170], eave: 27.7, slopeU: -2.4, roof: "flat", solidWall: "brick" },
      { u: [-535.5, -520], w: [129.5, 168.9], eave: 23.5, slopeU: 0.4, roof: "flat", solidWall: "brick" },
      { u: [-520, -511.6], w: [129.5, 168.9], eave: 23.9, slopeU: 1.2, roof: "flat", solidWall: "brick" },
      { u: [-511.6, -502.6], w: [129.5, 168.9], eave: 25.1, slopeU: 2.6, roof: "flat", solidWall: "brick" },
      // Lower roofs and access wings on either side of the central arena.
      { u: [-594.5, -579], w: [101.5, 131], eave: 11.9, roof: "flat" },
      { u: [-582, -576], w: [101.2, 109.5], eave: 14.1, roof: "flat" },
      { u: [-576, -543], w: [94.6, 109.5], chamfer: 1.8, eave: 18.2, roof: "flat" },
      { u: [-543, -534], w: [101.2, 109.5], eave: 14.1, roof: "flat" },
      { u: [-535.5, -525.4], w: [100, 129.5], eave: 11.8, roof: "flat" },
      { u: [-525.4, -517.1], w: [111, 130], eave: 11.7, roof: "flat" },
      { u: [-517.1, -511], w: [120, 131], eave: 11.2, roof: "flat" },
      // Pale rounded wing by the baseball field, with a lower outer return.
      { u: [-616.9, -580], w: [169.9, 198], chamfer: 3.5, eave: 12.1, roof: "flat", roofColor: "membrane" },
      { u: [-610.3, -583.1], w: [198, 203.6], chamfer: 2.4, eave: 12.1, roof: "flat", roofColor: "membrane" },
      { u: [-602.5, -583], w: [202, 208.8], chamfer: 2.8, eave: 9.5, roof: "flat" },
      { u: [-592.5, -588.4], w: [173, 184.3], y0: 12.1, eave: 14.7, roof: "flat" },
      // The two returns stop at the OSM recess between the gym and the street wing.
      { u: [-582.1, -572.2], w: [188.8, 197.8], eave: 14.2, roof: "flat" },
      { u: [-572.2, -542.4], w: [188.8, 201.5], eave: 17.8, roof: "flat" },
      { u: [-542.4, -532.1], w: [187, 214.1], chamfer: 2, eave: 20.1, roof: "flat", roofColor: "slate" },
      { u: [-535.5, -501.1], w: [168.1, 199.4], chamfer: 2.3, eave: 20.7, roof: "flat", roofColor: "slate" },
      { u: [-514, -506], w: [186.4, 196.9], y0: 20.7, eave: 23.7, roof: "flat", roofColor: "slate" },
      { u: [-532.1, -503.8], w: [196.8, 217.4], chamfer: 2.3, eave: 15.8, roof: "flat", roofColor: "slate" },
      { u: [-535.4, -507.8], w: [217.4, 230.1], chamfer: 4.5, eave: 15.8, roof: "flat", roofColor: "slate" },
    ],
    slabs: [
      // Thin standing seams across the level portion of the arena roof.
      { u: [-580, -535.5], w: [132, 132.2], y0: 23.5, h: 0.08, tone: "patio" },
      { u: [-580, -535.5], w: [168.4, 168.6], y0: 23.5, h: 0.08, tone: "patio" },
    ],
  },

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

  // Blair School of Music. The surface raster and lower returns mark an open
  // court inside the OSM ring. The 26.7 m returns come from the adjacent performance hall.
  "way/256716167": {
    grid: 7.3,
    volumes: [
      { u: [-1118.5, -1096.8], w: [-217.5, -202.3], eave: 13.3, roof: "flat" },
      { u: [-1096.8, -1068.6], w: [-222.3, -205.4], chamfer: 3.1, eave: 17.6, roof: "flat" },
      { u: [-1068.6, -1060], w: [-218.3, -197.1], eave: 13.2, roof: "flat" },
      { u: [-1096.8, -1068.6], w: [-211, -202.2], eave: 13.2, roof: "flat" },
      { u: [-1087.8, -1068.6], w: [-202.2, -198.7], eave: 13.2, roof: "flat" },
      { u: [-1076.8, -1060.3], w: [-198.7, -194.1], eave: 13.1, roof: "flat" },
      { u: [-1108.1, -1097], w: [-202.3, -187.8], eave: 9.4, roof: "flat" },
      { u: [-1075.8, -1058.5], w: [-194.1, -184.2], eave: 10.1, roof: "flat" },
      { u: [-1108, -1063.2], w: [-187.8, -174.8], eave: 9.3, roof: "flat" },
      { u: [-1115.5, -1108], w: [-182.8, -174.8], eave: 12.7, roof: "flat" },
      // Low pitched wing and the narrow inset seen in the roof returns.
      { u: [-1118.6, -1101], w: [-174.8, -153.5], eave: 9, roof: "hip", ridge: 1.7, ridgeAlong: "w" },
      { u: [-1101, -1078.3], w: [-174.8, -172.5], eave: 9.2, roof: "flat" },
      { u: [-1094.2, -1078.3], w: [-172.5, -162.2], eave: 9.2, roof: "flat" },
      { u: [-1101, -1083.3], w: [-162.2, -153.5], eave: 9.6, roof: "flat" },
      { u: [-1118.8, -1084.5], w: [-153.5, -134.9], eave: 10.2, roof: "flat" },
      { u: [-1116.2, -1105.4], w: [-153.5, -139.2], y0: 10.2, eave: 13.4, roof: "flat" },
      { u: [-1085.9, -1083.1], w: [-139.2, -134.9], y0: 10.2, eave: 14.2, roof: "flat" },
      { u: [-1118.9, -1101.3], w: [-134.9, -82.7], eave: 9.7, roof: "flat" },
      { u: [-1118.1, -1103.9], w: [-119.8, -99.3], y0: 9.7, eave: 12.9, roof: "flat" },
    ],
  },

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
