import React, { useState, useEffect, useRef } from 'react';
import QueensGrid from './components/QueensGrid';

function App() {
  const [puzzleId, setPuzzleId] = useState(0);
  // Game State
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  // Ideally, Grid should tell App when it's ready to start timer. 
  // For now, let's start timer but maybe we can pause until Grid loads?
  // User requested "Reset timer to 0".

  const [gameWon, setGameWon] = useState(false);
  // Removed isInitialized to allow instant render (synchronous mount)

  const startTimeRef = useRef(Date.now());
  const timerIntervalRef = useRef(null);

  // Timer Logic
  useEffect(() => {
    if (isActive) {
      if (seconds === 0) startTimeRef.current = Date.now(); // Reset baseline on fresh start

      timerIntervalRef.current = setInterval(() => {
        setSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isActive, puzzleId]);

  // Stop timer on win
  const handleWin = React.useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsActive(false);
    setGameWon(true);
  }, []);

  const handleNextPuzzle = () => {
    setGameWon(false);
    setSeconds(0);
    setIsActive(true); // Restart timer for next game
    startTimeRef.current = Date.now(); // Reset time baseline
    setPuzzleId(prev => prev + 1); // This triggers the remount
  };

  const formatTime = (totalSeconds) => {
    const min = Math.floor(totalSeconds / 60);
    const sec = totalSeconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="flex justify-between items-center w-full max-w-md mb-4">
        <h1 className="text-4xl font-bold text-gray-800">Queens</h1>
        <div className="text-2xl font-mono bg-white px-4 py-2 rounded shadow text-gray-700">
          {formatTime(seconds)}
        </div>
      </div>

      <p className="mb-4 text-gray-600">Place 8 Queens. No touching. One per row, col, and color.</p>

      {/* KEY PROP IS CRITICAL HERE */}
      <QueensGrid
        key={puzzleId}
        puzzleId={puzzleId}
        onWin={handleWin}
      />

      {gameWon && (
        <div className="mt-4 p-4 bg-green-100 text-green-800 rounded text-center animate-bounce">
          <p className="font-bold text-xl">Puzzle Solved in {formatTime(seconds)}!</p>
          <button
            onClick={handleNextPuzzle}
            className="mt-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 shadow"
          >
            Next Puzzle
          </button>
        </div>
      )}

      <div className="mt-8 text-sm text-gray-400">
        <p>MERN Stack • MongoDB • Express • React • Node</p>
      </div>
    </div>
  );
}

export default App;
