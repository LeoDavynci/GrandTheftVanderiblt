import { fitViews, photoView } from "./fitViews";

const slug = "student-wellbeing";
export const STUDENT_WELLBEING_VIEWS = [
  ...fitViews(slug, { grid: 83.9, u: -56, w: 445, reach: 32, height: 8 }),
  { ...photoView(slug, 1, 36.1440642, -86.802612, 303, 4.45, 18), hfov: 72 },
  { ...photoView(slug, 2, 36.1442067, -86.8026416, 248, 4.3, 15), hfov: 79 },
];
