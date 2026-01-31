import React from 'react';
import { Message } from '../types';

interface Props {
  messages: Message[];
}

export const Terminal: React.FC<Props> = ({ messages }) => {
  return (
    <div className="flex flex-col gap-3">
      {messages.map((msg, idx) => (
        <div 
          key={idx} 
          className={`
            ${msg.role === 'user' ? 'text-yellow-400 pl-4 border-l-2 border-yellow-600' : ''}
            ${msg.role === 'system' ? 'text-red-400 font-bold' : ''}
            ${msg.role === 'ai' ? 'text-cyan-100' : ''}
            animate-fade-in
          `}
        >
          <span className="opacity-50 text-xs mr-2">[{idx.toString().padStart(3, '0')}]</span>
          {msg.text}
        </div>
      ))}
    </div>
  );
};