/** Where each layer of the logo sits on the logo (x, y, w, h), and in layers.webp (u, v). Pixels of a 1254 px logo. */
export const SHEET = [2048, 2025];
export const PARTS: Record<string, [x: number, y: number, w: number, h: number, u: number, v: number]> = {
  plate: [101, 51, 1051, 1140, 8, 8],
  left: [219, 255, 229, 392, 1067, 1156],
  right: [835, 272, 203, 385, 1304, 1156],
  mascot: [345, 79, 531, 583, 1067, 8],
  laptop: [632, 478, 348, 187, 500, 1726],
  cup: [228, 517, 121, 149, 856, 1726],
  panel: [101, 629, 1051, 562, 8, 1156],
  m0: [165, 689, 253, 234, 1515, 1156],
  m1: [418, 685, 143, 200, 8, 1726],
  m2: [568, 683, 168, 194, 159, 1726],
  m3: [720, 685, 157, 194, 335, 1726],
  m4: [880, 693, 83, 202, 1921, 1156],
  m5: [950, 699, 137, 222, 1776, 1156],
  hack: [315, 894, 645, 127, 985, 1726],
  year: [378, 1002, 526, 83, 8, 1934],
};
