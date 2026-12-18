import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { tri, vert, type MeshData, type V } from "./buildingGeometry";

// Pixel coordinates on a shared design sheet. Everything is painted once on entry.
const cells = {
  name: [0, 0, 768, 144], staff: [768, 0, 256, 144],
  drinks: [0, 144, 512, 288], food: [512, 144, 512, 288],
  fall: [0, 432, 224, 304], felt: [224, 432, 320, 304],
  cooler: [544, 432, 240, 304], rack: [784, 432, 240, 304],
  fridge: [0, 736, 272, 288], cup: [272, 736, 120, 288],
  espresso: [392, 736, 416, 96], till: [808, 736, 216, 96],
  vanilla: [392, 832, 128, 192], caramel: [520, 832, 128, 192],
  filler: [648, 832, 144, 192], oven: [792, 832, 232, 192],
} as const;
type Print = keyof typeof cells;
const design = 1024;

/** One quad per graphic. From the customer aisle, increasing u is to the left. */
export function cafePrint(m: MeshData, key: Print, u: number, w: number, y: number, width: number, height: number,
  facing: "-w" | "+w" | "-u" | "+u" = "-w"): void {
  const [x, top, dx, dy] = cells[key];
  const nu = facing === "-u" ? -1 : facing === "+u" ? 1 : 0;
  const nw = facing === "-w" ? -1 : facing === "+w" ? 1 : 0;
  const grid = CONFIG.alumniInterior.grid;
  const [nx, nz] = gridPoint(grid, nu, nw);
  const n: V = [nx, 0, nz];
  const corner = (a: number, b: number) => {
    const [px, pz] = gridPoint(grid, u + nw * width * (a - 0.5), w - nu * width * (a - 0.5));
    return vert(m, [px, y + height * b, pz], n,
      [(x + 2 + a * (dx - 4)) / design, 1 - (top + 2 + (1 - b) * (dy - 4)) / design], [1, 1, 1, 1]);
  };
  const a = corner(0, 0), b = corner(1, 0), c = corner(1, 1), d = corner(0, 1);
  tri(m, a, b, c, n);
  tri(m, a, c, d, n);
}

export function paintLocalJava(g: CanvasRenderingContext2D): void {
  g.save();
  g.scale(g.canvas.width / design, g.canvas.height / design);
  const ink = "#191b20", paper = "#f6f0dc", silver = "#c0bbb1", gold = "#deb569";
  function text(s: string, x: number, y: number, size: number, color: string, width: number, weight = 700): void {
    g.font = weight + " " + size + "px Arial, sans-serif";
    g.fillStyle = color;
    g.fillText(s, x, y, width);
  }
  function rect(x: number, y: number, w: number, h: number, color: string): void {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, color: string): void {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
  }
  function slot(key: Print, paint: () => void): void {
    const [x, y, w, h] = cells[key];
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    paint();
    g.restore();
  }
  slot("name", () => {
    g.textAlign = "center";
    for (const [i, ch] of [..."LOCAL JAVA"].entries()) {
      const x = 46 + i * 75;
      text(ch, x + 6, 124, 132, "#817971", 60, 900);
      text(ch, x, 117, 132, "#171719", 60, 900);
    }
  });
  slot("staff", () => {
    rect(0, 0, 256, 144, "#392c26");
    g.textAlign = "center";
    text("STAFF", 128, 65, 42, paper, 216);
    text("ONLY", 128, 114, 42, paper, 216);
  });
  for (const food of [false, true]) slot(food ? "food" : "drinks", () => {
    rect(0, 0, 512, 288, "#c9e2f5");
    const offset = food ? 20 : 112;
    if (!food) {
      rect(0, 0, 94, 288, "#142438");
      oval(47, 142, 41, 48, paper);
      oval(47, 142, 38, 45, "#142438");
      text("LOCAL", 18, 140, 21, paper, 58);
      text("JAVA", 23, 163, 21, paper, 47);
    }
    const groups = food ? [["fresh bites", "Butter croissant", "Banana bread", "Blueberry muffin", "Breakfast bagel"],
      ["sides", "Fresh fruit", "Yogurt parfait", "Granola", "Overnight oats"]] :
      [["espresso", "Americano", "Cappuccino", "Caffè latte", "Mocha", "Cortado", "Macchiato"],
       ["coffee & tea", "House blend", "Cold brew", "Iced matcha", "Chai latte", "Hot tea", "Hot chocolate"]];
    groups.forEach(([title, ...items], j) => {
      const x = offset + j * (food ? 246 : 199);
      text(title!, x, 44, 27, "#193750", 178);
      rect(x, 54, 176, 2, "#608b9f");
      items.forEach((item, i) => {
        text(item, x, 83 + 32 * i, 17, ink, 144, 500);
        rect(x + 157, 76 + 32 * i, 16, 3, "#708a98");
      });
    });
    if (food) {
      for (let i = -3; i <= 3; i++) oval(106 + i * 20, 227 + i * i * 2, 15, 28 - Math.abs(i) * 4, i % 2 ? "#c68237" : "#edb863");
      text("made to order", 265, 234, 20, "#193750", 184);
      text("Ask about seasonal specials", 265, 258, 14, ink, 210);
    }
  });
  slot("fall", () => {
    rect(0, 0, 224, 304, "#a6422d");
    rect(0, 176, 224, 128, "#e9c291");
    text("AUTUMN SIPS", 14, 50, 39, paper, 195, 900);
    for (const [x, y, c] of [[30, 90, "#b57645"], [108, 123, "#ce6d50"]] as const) {
      rect(x, y, 72, 141, c);
      for (let i = 0; i < 6; i++) oval(x + 36, y - i * 6, 39 - i * 5, 9, i % 2 ? paper : "#e9d4b8");
      rect(x + 6, y + 4, 5, 128, "#edc9ad");
      oval(x + 36, y + 65, 21, 25, paper);
      text("LJ", x + 25, y + 72, 20, ink, 23);
    }
  });
  slot("felt", () => {
    g.strokeStyle = "#beb7a5";
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 13; j++) {
      const x = 16 + j * 24, y = 20 + i * 24, k = Math.sin(i * 0.73 + j * 0.56) * 6;
      g.beginPath(); g.moveTo(x - k, y + 7); g.lineTo(x + k, y - 7); g.stroke();
    }
  });
  slot("cooler", () => {
    rect(0, 0, 240, 304, "#151518");
    for (let i = 0; i < 25; i++) rect(8, 94 + i * 8, 224, 2, "#433f3b");
    rect(78, 10, 84, 72, "#612922");
    text("LOCAL", 88, 41, 18, paper, 64);
    text("ROAST", 88, 63, 13, gold, 64);
  });
  slot("rack", () => {
    rect(0, 0, 240, 304, ink);
    ["EARL GREY", "MINT", "CHAI", "JASMINE"].forEach((name, i) => {
      const y = 6 + i * 74;
      rect(6, y, 228, 67, ["#723b45", "#437563", "#c26832", "#857498"][i]!);
      text(name, 24, y + 39, 24, paper, 188);
      rect(18, y + 49, 186, 2, gold);
    });
  });
  slot("fridge", () => {
    const gradient = g.createLinearGradient(0, 0, 272, 30);
    ["#605d59", "#aaa6a1", "#7c7975", "#bcb6ad", "#787675"].forEach((s, i) => gradient.addColorStop(i / 4, s));
    g.fillStyle = gradient; g.fillRect(0, 0, 272, 288);
    rect(3, 8, 266, 6, ink);
    for (let i = 0; i < 6; i++) rect(12, 237 + i * 7, 248, 3, "#464441");
    rect(203, 22, 50, 14, ink);
    text("COLD", 207, 34, 11, silver, 41);
  });
  slot("cup", () => {
    rect(0, 0, 120, 288, "#eee9da");
    for (let i = 0; i < 22; i++) rect(0, 9 + i * 12, 120, 3, "#b8ae9b");
  });
  slot("espresso", () => {
    rect(0, 0, 416, 96, "#9c201b");
    for (const x of [49, 367]) {
      oval(x, 48, 39, 39, silver); oval(x, 48, 32, 32, paper);
      rect(x, 20, 3, 28, ink);
    }
    rect(100, 7, 216, 82, ink);
    text("93°    00:26", 131, 45, 28, "#82d8ff", 155);
    for (let i = 0; i < 9; i++) oval(124 + i * 21, 67, 5, 5, gold);
  });
  slot("till", () => {
    rect(0, 0, 216, 96, "#346ba9");
    text("LOCAL JAVA", 15, 39, 24, paper, 190);
    text("Tap to pay", 15, 76, 22, paper, 182);
  });
  for (const key of ["caramel", "vanilla"] as const) slot(key, () => {
    rect(0, 0, 128, 192, key === "vanilla" ? paper : gold);
    text("SYRUP", 13, 50, 28, ink, 102);
    oval(64, 95, 26, 28, "#684435");
    text(key.toUpperCase(), 10, 164, 24, ink, 108);
  });
  slot("filler", () => {
    rect(0, 0, 144, 192, "#464647");
    text("REFILL", 21, 34, 22, paper, 105);
    rect(58, 75, 28, 76, silver); rect(65, 59, 14, 29, silver);
    rect(61, 112, 22, 36, "#76b7e2");
  });
  slot("oven", () => {
    rect(0, 0, 232, 192, ink);
    rect(10, 14, 212, 121, "#3a322b");
    for (let i = 0; i < 3; i++) rect(14, 54 + i * 30, 204, 4, "#91806d");
    for (let i = 0; i < 4; i++) oval(21 + i * 28, 164, 8, 8, silver);
    rect(149, 153, 66, 22, "#468ab1");
  });
  g.restore();
}
