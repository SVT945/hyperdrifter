import React from 'react';
import { Rotation4D } from '../types';

interface Props {
  rotation: Rotation4D;
  onRotate: (axis: keyof Rotation4D, delta: number) => void;
  onAction: (action: string) => void;
  isThinking: boolean;
}

export const ControlPanel: React.FC<Props> = ({ rotation, onRotate, onAction, isThinking }) => {
  const axes: Array<{ key: keyof Rotation4D; label: string; desc: string }> = [
    { key: 'xy', label: 'XY', desc: 'Roll' },
    { key: 'xz', label: 'XZ', desc: 'Yaw' },
    { key: 'yz', label: 'YZ', desc: 'Pitch' },
    { key: 'xw', label: 'XW', desc: 'Inside-Out X' },
    { key: 'yw', label: 'YW', desc: 'Inside-Out Y' },
    { key: 'zw', label: 'ZW', desc: 'Inside-Out Z' },
  ];

  const btnClass = "bg-gray-900 border border-cyan-800 p-2 rounded hover:bg-cyan-900 active:bg-cyan-700 transition-colors disabled:opacity-50";

  return (
    <div className="bg-gray-950 border border-cyan-900 rounded-lg p-4 shadow-[0_0_20px_rgba(8,145,178,0.1)]">
      
      {/* 4D Rotations */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {axes.map((axis) => (
          <div key={axis.key} className="flex flex-col gap-1">
            <div className="flex justify-between text-xs text-cyan-600 uppercase">
              <span>{axis.label}</span>
              <span>{rotation[axis.key].toFixed(2)}</span>
            </div>
            <div className="flex gap-1">
              <button 
                className={`${btnClass} flex-1`} 
                onClick={() => onRotate(axis.key, -0.1)}
              >
                -
              </button>
               <div className="flex items-center justify-center text-[10px] w-12 text-center text-gray-500">
                {axis.desc}
               </div>
              <button 
                className={`${btnClass} flex-1`}
                onClick={() => onRotate(axis.key, 0.1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Main Actions */}
      <div className="flex gap-4 border-t border-cyan-900 pt-4">
        <button
          onClick={() => onAction('SCAN')}
          disabled={isThinking}
          className="flex-1 bg-cyan-950 border border-cyan-600 text-cyan-400 py-3 px-4 rounded hover:bg-cyan-900 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold tracking-wider"
        >
          {isThinking ? 'ОБРАБОТКА...' : 'СКАНИРОВАТЬ'}
        </button>
        <button
          onClick={() => onAction('STABILIZE')}
          disabled={isThinking}
          className="flex-1 bg-indigo-950 border border-indigo-600 text-indigo-400 py-3 px-4 rounded hover:bg-indigo-900 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold tracking-wider"
        >
          {isThinking ? 'ОБРАБОТКА...' : 'СТАБИЛИЗИРОВАТЬ'}
        </button>
      </div>
    </div>
  );
};