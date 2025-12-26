
import React, { useEffect, useState, useRef } from 'react';
import use2048 from './hooks/use2048';
import { getAIHint } from './services/gemini';
import { AIAdvice, Direction } from './types';
import Tile from './components/Tile';

const App: React.FC = () => {
  const { state, move, initGame } = use2048();
  const [aiAdvice, setAiAdvice] = useState<AIAdvice | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  // Handle Keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          move('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          move('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          move('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          move('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  // Handle Swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) > 30) {
      if (absX > absY) {
        move(dx > 0 ? 'RIGHT' : 'LEFT');
      } else {
        move(dy > 0 ? 'DOWN' : 'UP');
      }
    }
    setTouchStart(null);
  };

  const requestHint = async () => {
    if (loadingAI || state.status !== 'playing') return;
    setLoadingAI(true);
    const advice = await getAIHint(state.grid, state.score);
    setAiAdvice(advice);
    setLoadingAI(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 select-none">
      {/* Header */}
      <div className="w-full max-w-[500px] flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter">2048</h1>
          <div className="flex gap-2">
            <div className="bg-[#bbada0] text-white px-4 py-2 rounded-md flex flex-col items-center min-w-[80px]">
              <span className="text-xs uppercase font-bold opacity-75">Score</span>
              <span className="text-xl font-bold">{state.score}</span>
            </div>
            <div className="bg-[#bbada0] text-white px-4 py-2 rounded-md flex flex-col items-center min-w-[80px]">
              <span className="text-xs uppercase font-bold opacity-75">Best</span>
              <span className="text-xl font-bold">{state.bestScore}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <p className="text-lg">Join the numbers and get to the <strong>2048 tile!</strong></p>
          <button 
            onClick={initGame}
            className="bg-[#8f7a66] hover:bg-[#7f6a56] text-white font-bold px-6 py-3 rounded-md transition-colors"
          >
            New Game
          </button>
        </div>
      </div>

      {/* Main Game Board Area */}
      <div className="relative w-full max-w-[500px] aspect-square bg-[#bbada0] rounded-lg p-3 md:p-4 shadow-xl">
        {/* Game Over / Win Overlay */}
        {state.status !== 'playing' && (
          <div className="absolute inset-0 z-10 bg-[#faf8ef]/60 flex flex-col items-center justify-center text-center p-6 animate-fade-in backdrop-blur-sm rounded-lg">
            <h2 className="text-5xl font-bold mb-4">
              {state.status === 'won' ? 'You Win!' : 'Game Over!'}
            </h2>
            <div className="flex gap-4">
              <button 
                onClick={initGame}
                className="bg-[#8f7a66] text-white font-bold px-8 py-3 rounded-md hover:bg-[#7f6a56] transition-colors"
              >
                Try Again
              </button>
              {state.status === 'won' && (
                <button 
                  onClick={() => move('LEFT')} // Hack to trigger re-state and just continue
                  className="bg-[#8f7a66] text-white font-bold px-8 py-3 rounded-md hover:bg-[#7f6a56] transition-colors"
                >
                  Keep Playing
                </button>
              )}
            </div>
          </div>
        )}

        <div 
          className="grid grid-cols-4 grid-rows-4 gap-3 md:gap-4 w-full h-full"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {state.grid.map((row, r) => 
            row.map((tile, c) => (
              <Tile key={`${r}-${c}-${tile?.id || 'empty'}`} tile={tile} r={r} c={c} />
            ))
          )}
        </div>
      </div>

      {/* AI Assistant Section */}
      <div className="w-full max-w-[500px] mt-8 bg-white rounded-xl p-6 shadow-md border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
              <i className="fa-solid fa-robot text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Gemini Strategist</h3>
              <p className="text-xs text-gray-500">AI-powered game analysis</p>
            </div>
          </div>
          <button 
            onClick={requestHint}
            disabled={loadingAI || state.status === 'over'}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${
              loadingAI 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-200'
            }`}
          >
            {loadingAI ? (
              <>
                <i className="fa-solid fa-circle-notch animate-spin"></i>
                Thinking...
              </>
            ) : (
              <>
                <i className="fa-solid fa-wand-magic-sparkles"></i>
                Get Hint
              </>
            )}
          </button>
        </div>

        {aiAdvice ? (
          <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100 animate-slide-up">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Suggestion:</span>
              <span className="bg-indigo-600 text-white px-3 py-1 rounded-md text-sm font-bold flex items-center gap-1">
                {aiAdvice.suggestion === 'UP' && <i className="fa-solid fa-arrow-up"></i>}
                {aiAdvice.suggestion === 'DOWN' && <i className="fa-solid fa-arrow-down"></i>}
                {aiAdvice.suggestion === 'LEFT' && <i className="fa-solid fa-arrow-left"></i>}
                {aiAdvice.suggestion === 'RIGHT' && <i className="fa-solid fa-arrow-right"></i>}
                {aiAdvice.suggestion}
              </span>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed italic">
              "{aiAdvice.reasoning}"
            </p>
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center italic py-4">
            Stuck? Ask Gemini for the optimal next move.
          </p>
        )}
      </div>

      {/* Footer Instructions */}
      <div className="mt-8 text-center text-gray-500 max-w-[500px]">
        <p className="text-sm">
          <strong>HOW TO PLAY:</strong> Use your <strong>arrow keys</strong> or <strong>swipe</strong> to move the tiles. When two tiles with the same number touch, they <strong>merge into one!</strong>
        </p>
      </div>
    </div>
  );
};

export default App;
