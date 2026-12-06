import type { Massing, Slab, Volume } from "./buildingSpecs";

const flat = (u: Volume["u"], w: Volume["w"], eave: number, y0?: number): Volume =>
  ({ u, w, eave, roof: "flat", ...(y0 === undefined ? {} : { y0 }) });

// East-facing arcade observed from the Peabody bridge. The north terrace turns west
// and reaches campus grade at the west end while the avenue remains below.
const mrbGallery: Slab[] = [
  { u: [-400.45, -365.9], w: [288.55, 294.7], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-365.9, -362.15], w: [245.15, 294.7], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-362.15, -359.6], w: [245.15, 251], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-399.2, -365.9], w: [288.40, 288.60], y0: 5.72, h: 5.98, tone: "limestone" },
  { u: [-399.2, -366.5], w: [288.5, 294.7], y0: 11.45, h: 0.25, tone: "limestone" },
  { u: [-365.9, -362.15], w: [294.35, 294.65], y0: 6.12, h: 1.05, tone: "stone" },
  { u: [-362.42, -362.15], w: [251, 294.65], y0: 6.12, h: 1.05, tone: "stone" },
];
for (const station of [-398.7, -392.4, -386.1, -379.8, -373.5, -367.2]) {
  mrbGallery.push(
    { u: [station - 0.48, station + 0.48], w: [293.6, 294.7], y0: 0, h: 11.45, tone: "limestone" },
    { u: [station - 0.13, station + 0.13], w: [293.49, 293.61], y0: 8.6, h: 0.72, tone: "iron" },
    { u: [station - 0.085, station + 0.085], w: [293.47, 293.50], y0: 8.7, h: 0.52, tone: "white" },
  );
}
// Black guard along the open side between the stone columns.
mrbGallery.push({ u: [-400.4, -365.9], w: [293.48, 293.56], y0: 7.15, h: 0.08, tone: "iron" });
for (let u = -400.32; u < -365.9; u += 0.16) {
  mrbGallery.push({ u: [u, u + 0.025], w: [293.49, 293.53], y0: 6.12, h: 1.04, tone: "iron" });
}
for (const start of [-396.5, -390.2, -383.9]) {
  mrbGallery.push({ u: [start, start + 3.7], w: [288.60, 288.65], y0: 7.2, h: 2.8, tone: "slate" });
  for (let j = 0; j < 14; j++) {
    mrbGallery.push({ u: [start, start + 3.7], w: [288.65, 288.72], y0: 7.22 + j * 0.20, h: 0.055, tone: "towerConcrete" });
  }
}

// Plans follow local OSM rings. Roof heights use the 0.5 m USGS building-return grid,
// relative to the runtime terrain base. Rectangles approximate beveled and curved walls.
// Facades and small rooftop details still need closer reference views.
export const CAMPUS_FITS_ACADEMIC: Readonly<Partial<Record<string, Massing>>> = {
  "relation/7779786": { // Vanderbilt Law School
    grid: 58.6,
    volumes: [
      // The Law/Owen view shows the flat stepped roofs and the tree canopy over the court.
      flat([154.7, 178.2], [82.9, 90.2], 18.2),
      flat([144.8, 200], [90.2, 109.5], 14.8),
      flat([178.2, 200], [88.4, 90.2], 15.1),
      flat([150.5, 187.4], [109.5, 116.7], 14.8),
      flat([153.7, 179.5], [93.5, 116.7], 18.9, 14.8),
      flat([154.7, 178.2], [90.2, 93.5], 18.2, 14.8),

      // Library wing and the low roof surrounding the OSM courtyard.
      flat([145, 150.5], [116, 116.7], 12.7),
      flat([145, 212.55], [116.7, 143], 12.7),
      flat([147.5, 157.5], [118.5, 139], 15.5, 12.7),
      flat([160, 174], [117, 119.5], 16.2, 12.7),
      flat([189.6, 200.1], [116.7, 127.6], 15.7, 12.7),
      flat([141.8, 145], [140.35, 147.1], 10),
      flat([145, 146.65], [143, 147.1], 10),
      flat([146.65, 158.2], [143, 180.35], 10.1),
      flat([158.2, 175.4], [143, 147.8], 13.1),
      flat([158.2, 175.4], [168.7, 180.35], 10.1),
      flat([175.4, 191.15], [143, 180.35], 10.1),
      flat([181.6, 190.5], [143, 147.7], 12.7, 10.1),
      flat([191.15, 212.55], [143, 180.35], 10.7),
      flat([205.8, 212.55], [143, 146.1], 12.7, 10.7),
      flat([192.4, 201.2], [151.1, 171], 13.6, 10.7),
      flat([205.2, 212.55], [151.1, 171.3], 14, 10.7),
    ].map((volume) => ({ ...volume, roofColor: "gravel" })),
  },

  "way/544597163": { // Stevenson Center Complex
    grid: 5.5,
    volumes: [
      // The western view shows the tall flat roofs and the lower roofs against them.
      // Keep the slot between the two tall blocks and the broad OSM recess open.
      { ...flat([-440.7, -395.1], [86.2, 106.4], 30.3), roofColor: "gravel" },
      { ...flat([-427.6, -396.1], [106.4, 108.1], 30.3), roofColor: "gravel" },
      { ...flat([-395.1, -391], [93.7, 101.1], 30.3), roofColor: "gravel" },
      flat([-396.1, -392.2], [101.1, 108.1], 6),
      { ...flat([-392.2, -391], [101.1, 141.9], 30.3), roofColor: "gravel" },
      { ...flat([-391, -372.5], [78.9, 141.9], 30.3), roofColor: "gravel" },
      flat([-433.3, -425.7], [95.5, 106.4], 32.5, 30.3),
      flat([-410.7, -399.3], [100.6, 108.1], 32, 30.3),
      flat([-427.6, -406.9], [108.1, 117.9], 6.6),
      flat([-423.2, -415], [110.5, 117.9], 8.6, 6.6),
      flat([-406.9, -392.2], [108.1, 117.9], 6),
      // The diagonal stretch of this low connector is approximated in three steps.
      flat([-404.9, -392.2], [117.9, 120.6], 6),
      flat([-402.3, -392.2], [120.6, 123.2], 6),
      flat([-399.8, -392.2], [123.2, 125.7], 6),
      flat([-399.3, -392.2], [125.7, 154.6], 6.6),
      flat([-392.2, -391], [141.9, 153.3], 7),
      flat([-391, -360.3], [141.9, 153.3], 32.6),
      flat([-392, -360.3], [153.3, 154.6], 26.8),
      flat([-372.5, -360.3], [137, 141.9], 26.8),
      flat([-366.7, -360.3], [143.9, 153.3], 35.2, 32.6),
      flat([-390.7, -383.8], [118.3, 124], 32, 30.3),
      flat([-382, -375.4], [122.8, 128.7], 36.5, 30.3),
      flat([-387.7, -374.2], [133.1, 138.9], 31.5, 30.3),

      // The other block has a broad plateau and a band of repeated raised roofs.
      flat([-360.3, -334], [116.8, 153.3], 32.7),
      flat([-360.3, -328.4], [153.3, 154.7], 26.8),
      flat([-360.3, -334], [119, 122], 36.1, 32.7),
      { ...flat([-360.3, -334], [122, 152.3], 38, 32.7), roofColor: "membrane" },
      { ...flat([-334, -332.55], [123.2, 152.3], 38), roofColor: "membrane" },
      flat([-332.55, -328.4], [123.2, 142.6], 7.3),
      flat([-332.55, -330], [136.6, 153.3], 32.7),
      flat([-330, -328.4], [142.6, 154.65], 8),
      // Roof returns are visible in the data. Their precise profiles are uncertain.
      flat([-358.7, -351.6], [145.3, 150.6], 44.5, 38),
      flat([-350.7, -347.2], [145.3, 150.6], 44.5, 38),
      flat([-345.4, -341.9], [145.3, 150.6], 44.5, 38),
      flat([-340.1, -336.6], [145.3, 150.6], 44.5, 38),
      flat([-335.3, -332.55], [144.8, 151.3], 44.5, 38),
    ],
  },

  "way/261715431": { // Bryan Building
    grid: 59.8,
    volumes: [
      // The western view shows the low flat roof beside the taller neighboring buildings.
      flat([-254.05, -224.15], [230.8, 266.5], 5.5),
      flat([-224.15, -209.05], [238, 266.5], 5.6),
      flat([-209.05, -193.65], [238, 250.1], 5.6),
      flat([-243.5, -225.5], [242.5, 258], 6.4, 5.5),
      flat([-225.5, -220.1], [247.2, 255.8], 6.8, 5.6),
    ],
  },

  "way/461630342": { // Science and Engineering Building
    grid: 8,
    volumes: [
      // Rounded and angled perimeter walls are represented by stepped bounds.
      flat([-621.5, -610.5], [-232.1, -228.5], 4.4),
      flat([-636.1, -627.1], [-226.5, -214.1], 43.8),
      flat([-627.1, -615], [-227.1, -222], 36),
      flat([-615, -603], [-228.5, -219.8], 40.2),
      flat([-635.3, -603], [-214.1, -205.2], 43.8),
      flat([-635.3, -603], [-205.2, -193], 43.8),
      flat([-634.7, -602.1], [-193, -163.5], 43.8),
      flat([-627.1, -615], [-222, -214.1], 43.8),
      flat([-615, -604], [-219.8, -214.1], 43.8),
      flat([-637.1, -627.1], [-214.1, -195.8], 43.8),
      flat([-636, -635.3], [-195.8, -193], 43.8),
      flat([-640.5, -637.1], [-213.5, -195.8], 5.8),
      flat([-629.9, -627.4], [-164, -162.5], 43.8),
      flat([-627.4, -602.1], [-163.5, -162.5], 43.8),
      flat([-633.6, -626.8], [-211.4, -184], 46.6, 43.8),
      flat([-623.2, -616], [-219.3, -215.5], 46.7, 43.8),
      flat([-622.3, -616.6], [-193.7, -177.7], 45.5, 43.8),
      flat([-611.2, -605.6], [-214, -174.5], 45.7, 43.8),

      flat([-603, -600.5], [-205.2, -201.5], 40.1),
      flat([-603, -601.4], [-201.5, -193], 40.1),
      flat([-602.1, -600.7], [-193, -171.2], 40.1),
      flat([-601.4, -598], [-201.5, -193], 18.4),
      flat([-600.7, -598], [-193, -175.5], 18.4),
      flat([-598, -588.8], [-206.5, -175.5], 18.4),
      flat([-588.8, -585.5], [-202.5, -173], 18.9),
      flat([-585.5, -583.25], [-196, -178], 18.9),
      flat([-599.9, -592.4], [-175.5, -162.8], 21.5),
      flat([-592.4, -589.4], [-173.1, -165.3], 21.5),
      flat([-599.9, -592.4], [-162.8, -154.9], 13.4),
      flat([-626.6, -599.9], [-162.5, -154.5], 13.4),
    ],
  },

  "way/461630341": { // Olin Hall
    grid: 6.4,
    volumes: [
      // The low south edge is distinct from the surveyed 34 m main roof.
      flat([-621.2, -584.4], [-171.4, -164.5], 5.5),
      flat([-621.2, -584.4], [-171.4, -169.7], 9.8, 5.5),
      flat([-621.2, -584.4], [-165.6, -163.7], 14.2),
      flat([-621.8, -584.4], [-163.7, -151.8], 34.1),
      flat([-627.3, -621.8], [-161.2, -147.8], 33.5),
      flat([-621.8, -584.4], [-151.8, -141.1], 32.2),
      flat([-626.7, -625.45], [-147.8, -141.1], 7.8),
      flat([-625.45, -621.8], [-147.8, -141.1], 32.4),
      flat([-627.2, -622.5], [-141.1, -132.5], 7.6),
      flat([-622.5, -619.1], [-141.1, -141], 32.2),
      flat([-619.1, -587.2], [-141.1, -140.5], 7.2),
      flat([-586.6, -584.4], [-141.1, -140.3], 32.2),
      flat([-584.4, -578.6], [-161.5, -147.5], 34.3),
    ],
  },

  "way/544597154": { // Biological Sciences Building / Medical Research Building III
    grid: 6.5,
    slabs: mrbGallery,
    volumes: [
      flat([-399.1, -384.2], [195, 196], 41.3),
      flat([-399.25, -370.8], [196, 245.1], 49.4),
      flat([-370.8, -367.4], [197.3, 210.3], 42.3),
      flat([-367.4, -362.7], [207.4, 210.3], 42.3),
      // Set the ground floor behind the mapped campus sidewalk at the west exit.
      flat([-370.8, -361.8], [210.3, 245.1], 45.9),
      flat([-361.8, -360], [210.3, 245.1], 45.9, 11.7),
      flat([-399.4, -371.6], [245.1, 257], 51.5),
      flat([-399.4, -371.6], [257, 283.8], 49.3),
      flat([-371.6, -365.25], [245.1, 283.8], 45.4),
      flat([-365.25, -362.6], [245.1, 267.5], 18.7, 11.7),
      flat([-399.35, -365.9], [283.8, 286.9], 46),
      flat([-399.2, -366.5], [286.9, 288.5], 40.8),
      flat([-399.2, -366.5], [288.5, 289.7], 40.8, 11.7),
      flat([-399.1, -371.6], [289.7, 291.5], 30.5, 11.7),
      flat([-371.6, -366.5], [289.7, 291.5], 38, 11.7),
      flat([-399.1, -371.6], [291.5, 294.7], 30.5, 11.7),

      // Broad returns rise above the main roof at both sides of the plant areas.
      flat([-398, -390.4], [208.4, 232], 57.6, 49.4),
      flat([-371.5, -363.7], [219.2, 238.7], 57.1, 45.9),
      flat([-398, -390.5], [258.6, 279], 57.6, 49.3),
      flat([-375, -368.1], [258.6, 279], 57.6, 45.4),
    ],
  },

  "way/544597208": { // Ben Schulman Center for Jewish Life
    grid: 55.4,
    volumes: [
      // The Memorial-side image supports the low flat roof and clipped outline.
      flat([-492.2, -481], [113.9, 119.9], 9),
      flat([-492.7, -474.5], [119.9, 126.9], 5.4),
      flat([-492.7, -479.2], [119.9, 126.9], 9, 5.4),
      flat([-493.5, -471.8], [126.9, 132.7], 7.1),
      flat([-493.5, -477.5], [126.9, 132.7], 8.4, 7.1),
      flat([-493.5, -485.5], [132.7, 138.3], 5.4),
      flat([-485.5, -471.8], [132.7, 138.3], 7.1),
      flat([-493.5, -471.8], [138.3, 148.35], 7.1),
      flat([-484.4, -476.6], [134.6, 140.4], 9, 7.1),
      flat([-482.4, -476.2], [143.2, 147.3], 9.1, 7.1),
      flat([-489.65, -479.2], [148.35, 150.4], 7.1),
      flat([-479.2, -472.4], [148.35, 152], 7.1),
    ],
  },
};
