import React, { useRef, useEffect } from 'react';
import { Rotation4D, Point4D } from '../types';
import { TESSERACT_VERTICES, TESSERACT_EDGES } from '../constants';
import { rotatePoint, project4Dto3D, project3Dto2D } from '../utils/math4d';

interface Props {
  rotation: Rotation4D;
}

export const TesseractViewer: React.FC<Props> = ({ rotation }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // Clear canvas
      ctx.fillStyle = '#030712'; // gray-950
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const scale = Math.min(width, height) / 5;

      // Transform vertices
      const transformedVertices = TESSERACT_VERTICES.map(v => {
        // 1. Rotate in 4D
        const rotated = rotatePoint(v, rotation);
        // 2. Project to 3D
        const projected3D = project4Dto3D(rotated, 3.5); // 3.5 is camera distance
        // 3. Project to 2D
        return project3Dto2D(projected3D.x, projected3D.y, projected3D.z, width, height, scale);
      });

      // Draw Edges
      ctx.lineWidth = 2;
      
      TESSERACT_EDGES.forEach(([i, j]) => {
        const v1 = transformedVertices[i];
        const v2 = transformedVertices[j];

        // Calculate a pseudo-depth for color intensity
        // We use the W coordinate of the original point after rotation for "4D depth" coloring
        const rotatedV1 = rotatePoint(TESSERACT_VERTICES[i], rotation);
        const depth = (rotatedV1.w + 2) / 4; // Normalize roughly 0 to 1
        
        const alpha = 0.3 + (depth * 0.7);
        const r = Math.floor(8 + (depth * 20)); // Dark to slightly lighter
        const g = Math.floor(145 + (depth * 100)); // Cyan range
        const b = Math.floor(178 + (depth * 50)); 

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        
        ctx.beginPath();
        ctx.moveTo(v1.x, v1.y);
        ctx.lineTo(v2.x, v2.y);
        ctx.stroke();
      });

      // Draw Vertices
      transformedVertices.forEach((v, index) => {
        // Calculate size based on W-depth
        const rotatedV = rotatePoint(TESSERACT_VERTICES[index], rotation);
        const size = Math.max(2, (rotatedV.w + 2) * 2);

        ctx.fillStyle = '#22d3ee'; // cyan-400
        ctx.beginPath();
        ctx.arc(v.x, v.y, size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      // Auto-rotation (subtle background movement)
      // We are NOT updating state here to avoid React re-renders, 
      // but strictly speaking, the props drive the rotation. 
      // This loop is just for redrawing.
    };

    render();

    // Handle resize
    const handleResize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        render();
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [rotation]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block"
    />
  );
};