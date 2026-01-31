import { Point4D } from "./types";

export const INITIAL_MESSAGE = `СИСТЕМА: ГИПЕР-КОСТЮМ ЗАПУЩЕН.
ОБНАРУЖЕНА АНОМАЛИЯ РАЗМЕРНОСТИ.
ОЖИДАНИЕ ВВОДА ПИЛОТА...`;

// Vertices of a Tesseract (Hypercube)
// 16 points: (+-1, +-1, +-1, +-1)
export const TESSERACT_VERTICES: Point4D[] = [];
for (let x of [-1, 1]) {
  for (let y of [-1, 1]) {
    for (let z of [-1, 1]) {
      for (let w of [-1, 1]) {
        TESSERACT_VERTICES.push({ x, y, z, w });
      }
    }
  }
}

// Edges connect vertices that differ by exactly one coordinate
export const TESSERACT_EDGES: [number, number][] = [];
for (let i = 0; i < TESSERACT_VERTICES.length; i++) {
  for (let j = i + 1; j < TESSERACT_VERTICES.length; j++) {
    const v1 = TESSERACT_VERTICES[i];
    const v2 = TESSERACT_VERTICES[j];
    let diff = 0;
    if (v1.x !== v2.x) diff++;
    if (v1.y !== v2.y) diff++;
    if (v1.z !== v2.z) diff++;
    if (v1.w !== v2.w) diff++;
    
    if (diff === 1) {
      TESSERACT_EDGES.push([i, j]);
    }
  }
}