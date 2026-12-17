// Alumni Hall's rooms by number, for looking one up or giving directions later. Not used by the game yet.
// Each point is inside its room, read off that floor's plan screenshot in pixels. Stairs and elevators are in config.

export type AlumniRoomFloor = "B" | "1" | "2" | "3" | "4";
export interface AlumniRoom { number: string; floor: AlumniRoomFloor; u: number; w: number; name?: string }

/** Pixels per meter, then the screenshot x at w = -0.6 and y at u = -57.1. */
const FRAMES: Record<AlumniRoomFloor, readonly [number, number, number]> = {
  B: [27.03, 836.8, 341.4],
  // Level 1 was read from a second screenshot of the same sheet, a little smaller than the one it was traced on.
  "1": [26.2, 851.1, 425.1],
  "2": [30.72, 948.5, 398],
  "3": [28.15, 873.5, 344.6],
  "4": [28.15, 906.5, 356.6],
};

type Entry = readonly [number: string, x: number, y: number, name?: string];

const ROOMS: Record<AlumniRoomFloor, readonly Entry[]> = {
  B: [
    ["001", 105, 352], ["002", 291, 352, "Fitness room"], ["002A", 445, 135], ["003", 490, 330, "Fitness lobby"], ["004", 618, 148], ["004A", 688, 95],
    ["005", 930, 100], ["006", 1170, 420], ["006A", 1168, 258], ["007", 1116, 70], ["007A", 1185, 70], ["008", 1194, 130],
    ["010", 1374, 505], ["010A", 1305, 340], ["010B", 1302, 255], ["010C", 1377, 150], ["010D", 1450, 255],
    ["010E", 1450, 322], ["010F", 1450, 383], ["011", 1175, 530, "Restroom"], ["012", 1064, 610], ["014", 940, 760],
    ["015", 635, 610], ["016", 486, 540, "Restroom"], ["017", 720, 780], ["018", 996, 590],
  ],
  "1": [
    ["100", 317, 440, "Lounge"], ["101", 518, 420, "West hall"], ["102", 633, 390, "Restroom"], ["103", 840, 430, "Bamboo Bistro"],
    ["103A", 641, 455], ["104", 1062, 460, "Restroom"], ["105", 980, 430, "Local Java"], ["106", 1051, 355], ["108", 1169, 345, "East hall"],
    ["109", 1133, 195, "Kitchen"], ["109A", 1204, 205], ["111", 1177, 480, "East hall"], ["117", 1377, 430, "Graduate School"],
    ["117A", 1285, 235], ["117C", 1377, 235], ["117D", 1468, 235], ["117F", 1405, 620], ["117G", 1287, 615],
  ],
  "2": [
    ["200", 570, 400], ["201", 340, 400, "Lecture room"], ["202", 943, 400, "Great hall"], ["203", 1310, 312],
    ["204", 1329, 482], ["205", 1320, 125], ["206", 1572, 420],
  ],
  "3": [
    ["300", 525, 275], ["301", 495, 372], ["302", 826, 345, "Corridor"], ["303", 656, 425], ["304", 654, 282],
    ["305", 760, 425], ["306", 756, 282], ["307", 850, 425], ["308", 850, 282], ["309", 1096, 445], ["310", 1077, 252],
    ["312", 975, 350, "Restroom"], ["314", 1108, 350, "Restroom"],
  ],
  "4": [["400", 560, 350], ["401", 1260, 350]],
};

export const ALUMNI_ROOMS: readonly AlumniRoom[] = (Object.keys(ROOMS) as AlumniRoomFloor[]).flatMap((floor) => {
  const [ppm, x0, y0] = FRAMES[floor];
  return ROOMS[floor].map(([number, x, y, name]) => ({
    number, floor, name,
    u: Math.round((-57.1 - (y - y0) / ppm) * 100) / 100,
    w: Math.round((-0.6 + (x - x0) / ppm) * 100) / 100,
  }));
});
