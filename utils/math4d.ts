import { Point4D, Rotation4D } from '../types';

export const rotatePoint = (point: Point4D, rotation: Rotation4D): Point4D => {
  let { x, y, z, w } = point;

  // Helper to rotate on a 2D plane within 4D
  const rotate = (a: number, b: number, angle: number): [number, number] => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [
      a * cos - b * sin,
      a * sin + b * cos
    ];
  };

  // Rotation XY (around ZW plane)
  if (rotation.xy !== 0) [x, y] = rotate(x, y, rotation.xy);
  // Rotation XZ (around YW plane)
  if (rotation.xz !== 0) [x, z] = rotate(x, z, rotation.xz);
  // Rotation XW (around YZ plane) - The "Magic" 4D rotation
  if (rotation.xw !== 0) [x, w] = rotate(x, w, rotation.xw);
  
  // Rotation YZ (around XW plane)
  if (rotation.yz !== 0) [y, z] = rotate(y, z, rotation.yz);
  // Rotation YW (around XZ plane)
  if (rotation.yw !== 0) [y, w] = rotate(y, w, rotation.yw);
  
  // Rotation ZW (around XY plane)
  if (rotation.zw !== 0) [z, w] = rotate(z, w, rotation.zw);

  return { x, y, z, w };
};

export const project4Dto3D = (point: Point4D, cameraDistance: number = 3): {x: number, y: number, z: number} => {
  // Perspective projection from 4D to 3D
  // w moves things "in" and "out" of the 3D slice
  const wFactor = 1 / (cameraDistance - point.w);
  
  return {
    x: point.x * wFactor,
    y: point.y * wFactor,
    z: point.z * wFactor
  };
};

export const project3Dto2D = (
  x: number, 
  y: number, 
  z: number, 
  width: number, 
  height: number, 
  scale: number
): {x: number, y: number} => {
  // Simple 3D to 2D perspective
  const perspective = 4;
  const zFactor = perspective / (perspective - z);
  
  const projectedX = x * zFactor * scale + width / 2;
  const projectedY = y * zFactor * scale + height / 2;
  
  return { x: projectedX, y: projectedY };
};