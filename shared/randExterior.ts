import type { FeatureWindow, Massing, Slab, SlabTone } from "./buildingSpecs";

// Both buildings use the 58.8 degree campus grid, but each has its own terrain datum.
type Exterior = Required<Pick<Massing, "slabs" | "featureWindows" | "stairs" | "signs" | "fences" | "pavements" | "doors">>;
const box = (u: Slab["u"], w: Slab["w"], y0: number, h: number, tone: SlabTone): Slab => ({ u, w, y0, h, tone });
const glass = { clearGlass: true, trimTone: "garlandBronze", transomFraction: 0.76 } as const;
const aggregate = "libraryAggregate";
const lettering = { text: "SARRATT RAND", bg: "#673c31", fg: "#f2e4c7" };
const binPair = (u: number, w: number, y: number): Slab[] =>
  (["signBlue", "iron"] as const).flatMap((tone, i) => {
    const start = w + i * 0.55;
    return [
      box([u, u + 0.5], [start, start + 0.52], y, 1.03, "slate"),
      box([u + 0.5, u + 0.53], [start + 0.03, start + 0.49], y + 0.78, 0.19, tone),
      box([u + 0.53, u + 0.54], [start + 0.13, start + 0.39], y + 0.81, 0.1, "iron"),
    ];
  });

export const randExterior: Exterior = {
  slabs: [
    // 0619 to 0625. Slatted notice panel, deep doorway reveals, lit soffits and second storefront.
    box([-101, -100.88], [117.05, 119.45], 5.12, 1.72, "woodOrange"),
    ...Array.from({ length: 7 }, (_, i) =>
      box([-100.88, -100.86], [117.05, 119.45], 5.29 + i * 0.22, 0.018, "door")),
    box([-101.71, -99.62], [136.2, 140.4], 7.13, 0.63, aggregate),
    box([-101.71, -99.62], [136.2, 136.55], 4.25, 2.88, "brick"),
    box([-101.71, -99.62], [140.05, 140.4], 3.64, 3.49, "brick"),
    ...[137.5, 139.4].map(w => box([-100.52, -100.19], [w, w + 0.33], 7.09, 0.04, "white")),
    ...binPair(-100.95, 134.96, 4.25),
    box([-102.52, -100.4], [149, 161.2], 7.22, 1.12, aggregate),
    { ...box([-102.52, -100.5], [149, 154.65], 3.44, 0.8, "patio"), facadeGrade: true },
    ...[149, 154.12, 160.74].map(w => box([-100.87, -100.4], [w, w + 0.46], 3.66, 3.56, "brick")),
    ...[150, 152, 155, 157, 159].map(w => box([-101.18, -100.94], [w, w + 0.24], 7.17, 0.05, "white")),
    box([-102.52, -101.15], [161.2, 165.5], 3.53, 0.85, "brick"),
    box([-102.48, -101.36], [161.39, 165.3], 4.38, 0.04, "mulch"),
    box([-102.49, -101.47], [161.5, 165.18], 4.42, 0.35, "ivy"),
    // 0626 to 0633. The aggregate belt continues round the corner above the post office.
    box([-99.64, -99.39], [174, 190.3], 7.28, 1.04, aggregate),
    box([-108, -99.6], [190.25, 190.56], 7.28, 1.04, aggregate),
    box([-108.06, -107.71], [190.3, 196.8], 7.28, 1.04, aggregate),
    box([-141.5, -107.71], [196.76, 197.08], 7.28, 1.04, aggregate),
    box([-141.5, -135.2], [196.76, 197.11], 3.58, 0.33, "iron"),
    box([-131.2, -108], [196.76, 197.11], 3.58, 0.33, "iron"),
    // Short return over the cycle stands beside the pair of disposal bins.
    ...[175.8, 176.45, 177.1].flatMap(w => [
      box([-98.9, -98.84], [w, w + 0.06], 3.92, 0.87, "iron"),
      box([-97.93, -97.87], [w, w + 0.06], 3.92, 0.87, "iron"),
      box([-98.9, -97.87], [w, w + 0.06], 4.79, 0.06, "iron"),
    ]),
    ...binPair(-99.54, 181.79, 4.16),
    box([-108, -105.2], [190.3, 193.52], 6.66, 0.52, aggregate),
    box([-105.55, -105.24], [190.3, 190.69], 3.44, 3.22, "brick"),
    box([-108, -103.05], [193.29, 193.62], 1.87, 2.73, "brick"),
    box([-136, -130.4], [196.8, 198.13], 5.55, 0.41, aggregate),
    // The post office flight descends into the cut beneath the south wing.
    { ...box([-135.2, -131.2], [203, 204.2], 2.33, 0.82, "patio"), facadeGrade: true },
    ...[-135.2, -131.45].map(u => box([u, u + 0.25], [196.8, 203], 0.9, 2.55, "brick")),
    // On the service side the continuous dock roof shelters two ribbed roll-up doors.
    box([-138.73, -135.88], [169.7, 181.9], 4.09, 0.29, "iron"),
    ...[171.25, 177.1].flatMap(w => [
      box([-136.05, -135.9], [w, w + 3.45], 0.23, 3.48, "towerConcrete"),
      ...Array.from({ length: 8 }, (_, i) =>
        box([-136.08, -136.05], [w, w + 3.45], 0.58 + i * 0.4, 0.045, "slate")),
    ]),
    ...[167.6, 169.9].map((w): Slab => ({
      u: [-142.8, -141.35], w: [w, w + 2.04], h: 1.42, tone: "umbrellaGreen", onGround: true, cap: true, capTone: "iron",
    })),
  ],
  featureWindows: [
    { ...glass, u: -102.5, w: 151.64, y: 4.29, width: 4.64, height: 2.87, columns: 4 },
    { ...glass, u: -102.5, w: 158.98, y: 4.29, width: 2.9, height: 2.87, columns: 2 },
    { ...glass, u: -99.6, w: 177.25, y: 4.36, width: 3.3, height: 2.73, columns: 2 },
    ...[183.7, 187.9].map((w): FeatureWindow => ({
      ...glass, u: -99.6, w, y: 8.91, width: 2.4, height: 2.2, columns: 2,
    })),
    ...[-138.4, -133.2, -127.6, -122, -116.4, -110.8].flatMap(u =>
      [4.08, 8.85].filter(y => u !== -133.2 || y > 8).map((y): FeatureWindow => ({
        ...glass, u, w: 196.8, axis: "w", y, width: 2.92, height: 2.3, columns: 2,
      }))),
    ...[151, 157, 163.5, 173, 179].map((w): FeatureWindow => ({
      ...glass, u: w < 154 ? -139.7 : w < 162 ? -139.2 : w < 168 ? -138.7 : -135.9,
      w, flip: true, y: 5.25, width: 3.86, height: 1.49, columns: 3,
    })),
  ],
  doors: [
    { u: -102.5, w: 156, y: 4.24, width: 2.67, height: 2.89, glazed: true, storefront: true },
    { u: -99.6, w: 180.97, y: 4.16, width: 1.32, height: 2.54, glazed: true },
    { u: -108, w: 191.85, y: 2.28, width: 2.12, height: 2.78, glazed: true, storefront: true },
    { name: "Rand Post Office", u: -133.2, w: 196.8, axis: "w", y: 1.27, width: 2.24, height: 2.65, glazed: true },
  ],
  stairs: [
    { u: -102.5, w: 157.6, width: 5.9, y0: 3.76, rise: 0.48, tone: "brick", bare: true },
    { u: -99.6, w: 181.41, width: 3.77, y0: 3.76, rise: 0.4, tone: "patio", bare: true },
    { u: -100.88, w: 191.92, flip: true, width: 2.7, y0: 2.28, rise: 1.68, risers: 10, tread: 0.32, bare: true, rails: true },
    { u: -133.2, w: 203, axis: "w", flip: true, width: 3.48, y0: 1.27, rise: 1.88, risers: 11, tread: 0.28, bare: true, rails: true },
    { u: -133.2, w: 204.2, axis: "w", width: 4, y0: 2.84, rise: 0.31, tone: "patio", brickCheeks: true, cheekHeight: 0.11, rails: true },
  ],
  signs: [
    { ...lettering, u: -99.36, w: 177.7, y0: 7.52, width: 3.52, height: 0.53, bg: "#bfa98b", fg: "#372d24" },
    { u: -133.2, w: 196.88, axis: "w", y0: 4.08, width: 2.12, height: 0.37, text: "POST OFFICE", bg: "#261e1a", fg: "#ffffff" },
  ],
  fences: [-135.08, -131.33].map(u => ({ points: [[u, 196.84], [u, 203]], height: 0.93, pitch: 0.16, y: 3.45, tone: "iron" })),
  pavements: [
    { points: [[-108, 190.3], [-105.75, 190.3], [-105.75, 193.3], [-108, 193.3]], foundation: true, y: 2.28, tone: "patio" },
    { points: [[-135.16, 196.8], [-131.24, 196.8], [-131.24, 198.22], [-135.16, 198.22]], foundation: true, y: 1.27, tone: "patio" },
  ],
};

export const sarrattExterior: Exterior = {
  slabs: [
    // 0634 to 0642. The raised mechanical room has louver panels on the two visible faces.
    box([-162.65, -143.65], [146.3, 162.25], 13.58, 0.43, aggregate),
    box([-162.27, -144.03], [146.44, 161.87], 14.01, 4.49, "stadiumTan"),
    ...[-159.8, -150.22].flatMap(u => [
      box([u, u + 3.66], [161.87, 161.96], 14.74, 2.87, "iron"),
      ...Array.from({ length: 9 }, (_, i) =>
        box([u, u + 3.66], [161.96, 162.01], 14.89 + i * 0.3, 0.065, "slate")),
    ]),
    box([-162.36, -162.27], [152.34, 157.08], 14.74, 2.87, "iron"),
    box([-162.55, -144.1], [161.8, 162.17], 9.5, 0.46, aggregate),
    box([-162.55, -162.2], [154.3, 161.8], 9.5, 0.46, aggregate),
    ...[-161.9, -157.5, -153.1, -148.7, -144.3].map(u =>
      box([u, u + 0.2], [161.8, 162.16], 9.96, 3.62, "towerConcrete")),
    box([-180.93, -174.98], [155, 156.57], 4.26, 0.69, aggregate),
    box([-181, -179.35], [155, 156.55], 1.28, 2.98, "brick"),
    box([-171.25, -168.35], [154.3, 154.43], 4.2, 0.79, "iron"),
    ...[4.29, 4.47, 4.65, 4.83].map(y => box([-171.23, -168.37], [154.43, 154.49], y, 0.07, "slate")),
    box([-204.69, -201.18], [152.9, 153.08], 0.14, 3.48, "door"),
    box([-204.9, -200.96], [152.9, 153.55], 3.62, 0.23, aggregate),
    // 0644 to 0651. Tall divided glass below the lower hood and a broad flight to the upper lobby.
    box([-183.47, -181], [131.46, 134.98], 7.67, 0.92, aggregate),
    box([-175.68, -171.79], [112.01, 122.6], 7.16, 1.28, aggregate),
    box([-175.69, -171.79], [112.01, 122.6], 7.11, 0.05, "door"),
    ...[113.24, 115.24, 117.24, 119.24, 121.24].map(w =>
      box([-175.05, -174.79], [w, w + 0.26], 7.06, 0.05, "white")),
    ...[113.43, 121.17].flatMap(w => [
      box([-176.86, -175.87], [w, w + 0.96], 1.84, 1.61, "iron"),
      box([-176.98, -175.75], [w - 0.12, w + 1.08], 3.45, 0.16, "slate"),
      box([-176.89, -175.84], [w, w + 0.96], 3.61, 0.49, "ivy"),
    ]),
    // 0652 to 0658. Projecting aggregate panels, glazed slot and deep north overhang.
    box([-174.77, -172.48], [92.43, 101.32], 6.69, 1.65, aggregate),
    box([-175.28, -172.48], [92.43, 101.32], 10.47, 1.13, aggregate),
    box([-172.71, -161.05], [84.27, 87.51], 9.91, 1.29, aggregate),
    ...[-171.88, -169.62, -167.36, -165.1, -162.84].map(u =>
      box([u, u + 0.28], [84.79, 85.07], 9.85, 0.06, "white")),
    ...[-171.3, -165.19].map(u => box([u, u + 0.86], [85.23, 86.47], 2.85, 7.06, "brick")),
    // 0658 to 0661. Canopy over the recessed yard entrance, metal brow and upper glazing.
    box([-146.65, -138.69], [107.36, 110.92], 7.22, 0.39, "garlandMetal"),
    box([-146.65, -138.69], [107.32, 107.41], 7.61, 0.18, "limestone"),
    box([-146.68, -138.65], [106.61, 110.91], 13.66, 0.34, aggregate),
    ...[-146.47, -144.05, -141.63, -139.21].map(u =>
      box([u, u + 0.13], [110.34, 110.53], 7.61, 0.94, "garlandMetal")),
    ...[108.09, 109].map(w => ({
      ...box([-146.29, -144.33], [w, w + 0.45], 4.22, 0.12, "door"), sit: { face: "+w" as const },
    })),
    ...[-146.22, -144.55].flatMap(u => [108.09, 109].map(w =>
      box([u, u + 0.14], [w, w + 0.45], 3.68, 0.54, "iron"))),
  ],
  featureWindows: [
    ...[-159.63, -155.23, -150.83, -146.43].flatMap(u =>
      [6.01, 10.09].map((y): FeatureWindow => ({
        ...glass, axis: "w", u, w: 161.8, y, width: y > 10 ? 4.04 : 2.61,
        height: y > 10 ? 3.21 : 1.73, columns: 3,
      }))),
    ...[6.01, 10.09].map((y): FeatureWindow => ({
      ...glass, u: -162.2, flip: true, w: 158.09, y, width: 6.66, height: y > 10 ? 3.21 : 1.73, columns: 5,
    })),
    { ...glass, u: -181, flip: true, w: 133.25, y: 4.87, width: 3.03, height: 2.7, columns: 4 },
    ...[139, 144.5, 150].map((w): FeatureWindow => ({
      ...glass, u: -181, flip: true, w, y: 8.8, width: 3.25, height: 1.24, columns: 3,
    })),
    ...[114.27, 120.33].map((w): FeatureWindow => ({
      ...glass, u: -171.8, flip: true, w, y: 4.09, width: 2.76, height: 2.79, columns: 2,
    })),
    { ...glass, u: -172.5, flip: true, w: 96.82, y: 8.36, width: 8.3, height: 2.02, columns: 8 },
    { ...glass, u: -172.5, flip: true, w: 98.14, y: 3.33, width: 5.48, height: 2.81, columns: 5 },
    { ...glass, u: -168.1, w: 87.5, axis: "w", flip: true, y: 3.37, width: 4.54, height: 6.21, columns: 4 },
    { ...glass, u: -171.8, flip: true, w: 117.3, y: 8.6, width: 9.2, height: 2.9, columns: 8 },
    { ...glass, u: -141.44, w: 110.9, axis: "w", flip: true, y: 12.55, width: 5.83, height: 1.06, columns: 4 },
  ],
  doors: [
    { u: -171.8, flip: true, w: 117.3, y: 4.02, width: 3.04, height: 2.95, glazed: true, storefront: "ivory" },
    { u: -172.5, flip: true, w: 93.77, y: 3.04, width: 1.6, height: 2.62, glazed: true },
    { u: -163.2, w: 87.5, axis: "w", flip: true, y: 3.17, width: 1.64, height: 2.66, glazed: true },
  ],
  stairs: [
    { u: -171.8, w: 117.3, flip: true, width: 6, y0: 2.24, rise: 1.78, risers: 11, rails: true, tread: 0.35,
      brickCheeks: true, cheekHeight: 0.21, cheekWidth: 0.32, tone: "patio" },
  ],
  signs: [
    { ...lettering, u: -181.08, w: 129.25, flip: true, y0: 5.21, width: 3.34, height: 0.58 },
    { u: -142.7, w: 107.3, axis: "w", flip: true, y0: 7.3, width: 1.28, height: 0.26, text: "SARRATT", bg: "#453e38", fg: "#ffffff" },
  ],
  fences: [
    { points: [[-173.8, 117.3], [-177.3, 117.3]], y: [4.02, 2.24], pitch: 1.2, height: 0.89, tone: "iron" },
  ],
  pavements: [
    { points: [[-191.4, 126], [-181, 126], [-181, 135], [-191.4, 135]], tone: "terraceBrick" },
    { points: [[-186, 126], [-186, 111.3], [-175.4, 111.3], [-175.4, 126]], tone: "redBrick" },
    { points: [[-173.1, 87.5], [-173.1, 83.31], [-157.85, 83.31], [-157.85, 92.3], [-160.9, 92.3], [-160.9, 87.5]], tone: "terraceBrick" },
  ],
};
