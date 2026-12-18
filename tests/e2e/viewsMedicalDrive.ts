import { gridPoint } from "../../shared/grid";
import { toLocal } from "../../shared/coords";
import type { View } from "./views";

// User panoramas and the southbound run, January 2025 and March 2026.
// Camera heights are metres above local grade in the screenshot harness.
function street(name: string, lat: number, lon: number, heading: number, rise: number, reach = 38, hfov = 90): View {
  const { x, z } = toLocal({ lat, lon }),
    yaw = (heading * Math.PI) / 180;
  return {
    name: "fit-drive-" + name,
    pos: [x, 2.5, z],
    target: [x + Math.sin(yaw) * reach, rise, z + Math.cos(yaw) * reach],
    hfov,
    hour: 13,
  };
}

function plazaView(name: string, u: number, w: number, y: number, aimU: number, aimW: number, rise: number, hfov: number): View {
  const [x, z] = gridPoint(6.3, u, w),
    [a, b] = gridPoint(6.3, aimU, aimW);
  return { name: "fit-drive-" + name, pos: [x, y, z], target: [a, rise, b], hfov, hour: 11 };
}

export const MEDICAL_DRIVE_VIEWS: View[] = [
  street("approach", 36.1429004, -86.8012245, 182, 9, 65),
  street("corner", 36.142689, -86.801216, 129, 19, 24),
  street("valet", 36.1424272, -86.8012535, 187, 5.5),
  street("lobby", 36.1423363, -86.8012705, 263, 4, 19),
  street("emergency", 36.1418276, -86.8013493, 187, 7.4),
  street("bridge", 36.1416506, -86.8013738, 187, 6),
  street("ayers", 36.1409438, -86.801511, 12, 19),
  street("clinic", 36.1405734, -86.8015672, 181, 8.7),
  street("garage", 36.140183, -86.801586, 318, 9.1),
  street("pierce", 36.139825, -86.801639, 197, 13),
  street("childrens", 36.1398008, -86.8016222, 235, 26.2, 37, 91),
  street("east", 36.1428011, -86.8003161, 261.19, 5.3, 72, 67),
  plazaView("marker", -563.6, 208, 1.7, -562.5, 198, 1.95, 75),
  plazaView("loop", -545, 132.2, 1.87, -538.8, 138.9, 2.02, 79),
  plazaView("slope", -565.1, 189, 1.8, -566.4, 133, 6.7, 78),
  plazaView("library", -562, 144, 1.66, -555, 130, 4.7, 84),
  plazaView("terrace", -561.2, 159.6, 1.79, -578, 128, 12.7, 88),
  street("plaza", 36.1429648, -86.8017802, 313.49, 10.5, 30, 78),
  street("garland", 36.1434162, -86.8024364, 146.78, 8),
  { name: "fit-drive-aerial", pos: [259, 168, -813], target: [121, 12, -707], hour: 13 },
];
