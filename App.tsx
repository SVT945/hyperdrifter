import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TesseractViewer } from './components/TesseractViewer';
import { Terminal } from './components/Terminal';
import { ControlPanel } from './components/ControlPanel';
import { generateNarrative } from './services/geminiService';
import { GameState, Rotation4D } from './types';
import { INITIAL_MESSAGE } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    messages: [{ role: 'system', text: INITIAL_MESSAGE }],
    rotation: { xy: 0, xz: 0, xw: 0, yz: 0, yw: 0, zw: 0 },
    isThinking: false,
    hyperLevel: 1,
  });

  const [hasStarted, setHasStarted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [gameState.messages]);

  const handleStart = async () => {
    setHasStarted(true);
    setGameState(prev => ({ ...prev, isThinking: true }));
    try {
      const intro = await generateNarrative('START_GAME', gameState.rotation);
      setGameState(prev => ({
        ...prev,
        isThinking: false,
        messages: [...prev.messages, { role: 'ai', text: intro }]
      }));
    } catch (error) {
      console.error(error);
      setGameState(prev => ({
        ...prev,
        isThinking: false,
        messages: [...prev.messages, { role: 'system', text: 'ОШИБКА СВЯЗИ С ЯДРОМ... ПРОВЕРЬТЕ API KEY.' }]
      }));
    }
  };

  const handleRotationChange = useCallback((axis: keyof Rotation4D, delta: number) => {
    setGameState(prev => {
      const newRotation = { ...prev.rotation, [axis]: prev.rotation[axis] + delta };
      return { ...prev, rotation: newRotation };
    });
  }, []);

  const handleAction = async (actionType: string) => {
    if (gameState.isThinking) return;

    setGameState(prev => ({ ...prev, isThinking: true }));
    
    // User feedback immediately
    const userActionDesc = actionType === 'SCAN' ? 'Сканирование сектора...' : 'Попытка стабилизации...';
    setGameState(prev => ({
        ...prev,
        messages: [...prev.messages, { role: 'user', text: `> ${userActionDesc}` }]
    }));

    try {
      const response = await generateNarrative(actionType, gameState.rotation, gameState.hyperLevel);
      
      setGameState(prev => ({
        ...prev,
        isThinking: false,
        messages: [...prev.messages, { role: 'ai', text: response }],
        hyperLevel: actionType === 'STABILIZE' ? prev.hyperLevel + 1 : prev.hyperLevel
      }));
    } catch (error) {
       setGameState(prev => ({
        ...prev,
        isThinking: false,
        messages: [...prev.messages, { role: 'system', text: 'КРИТИЧЕСКИЙ СБОЙ.' }]
      }));
    }
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-cyan-500 relative overflow-hidden">
        <div className="scanline"></div>
        <h1 className="text-6xl font-bold mb-8 tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 animate-pulse">
          HYPERDRIFTER
        </h1>
        <p className="mb-8 text-xl tracking-widest uppercase">Симулятор 4-мерной навигации</p>
        <button
          onClick={handleStart}
          className="px-8 py-3 border-2 border-cyan-500 hover:bg-cyan-500 hover:text-black transition-all duration-300 tracking-wider font-bold text-lg"
        >
          ИНИЦИАЛИЗАЦИЯ
        </button>
        <p className="mt-4 text-xs text-gray-600">Powered by Gemini 3 Flash</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-cyan-300 flex flex-col md:flex-row p-4 gap-4 relative overflow-hidden">
      <div className="scanline"></div>
      
      {/* Left Column: Visualizer */}
      <div className="w-full md:w-2/3 flex flex-col gap-4 z-10">
        <div className="flex-grow border border-cyan-900 bg-gray-950 relative rounded-lg overflow-hidden shadow-[0_0_20px_rgba(8,145,178,0.2)]">
          <div className="absolute top-4 left-4 text-xs font-mono text-cyan-600">
             COORDS: [X,Y,Z,W]<br/>
             LEVEL: {gameState.hyperLevel}
          </div>
          <TesseractViewer rotation={gameState.rotation} />
        </div>
        
        <ControlPanel 
          rotation={gameState.rotation} 
          onRotate={handleRotationChange} 
          onAction={handleAction}
          isThinking={gameState.isThinking}
        />
      </div>

      {/* Right Column: Narrative Terminal */}
      <div className="w-full md:w-1/3 flex flex-col z-10 h-[40vh] md:h-auto">
        <div className="flex-grow border border-cyan-900 bg-gray-950 rounded-lg p-4 font-mono text-sm overflow-hidden flex flex-col shadow-[0_0_20px_rgba(8,145,178,0.2)]">
          <div className="border-b border-cyan-900 pb-2 mb-2 flex justify-between items-center">
            <span className="text-cyan-600 uppercase">/// LOG_OUTPUT</span>
            <div className={`w-3 h-3 rounded-full ${gameState.isThinking ? 'bg-yellow-500 animate-ping' : 'bg-green-500'}`}></div>
          </div>
          <div className="flex-grow overflow-y-auto space-y-4 pr-2" ref={scrollRef}>
             <Terminal messages={gameState.messages} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;