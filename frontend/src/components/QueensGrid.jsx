import React, { useState, useEffect, useRef } from 'react';
import Cell from './Cell';
import { getRandomLocalPuzzle } from '../data/localPuzzles';

const QueensGrid = ({ puzzleId, onWin }) => {
    const size = 8;

    // Initialize Puzzle Data Synchronously on Mount (fresh instance per key)
    // We treat the data from localPuzzles as the "Regions" map.
    // The "Game State" (Queens/Xs) starts empty.
    const [puzzleData] = useState(() => {
        const p = getRandomLocalPuzzle();
        return p.grid; // This is the 8x8 array of region IDs
    });

    // 0 = Empty, 1 = Queen, 2 = X
    const [gridState, setGridState] = useState(() =>
        Array(size).fill().map(() => Array(size).fill(0))
    );

    const [invalidQueens, setInvalidQueens] = useState(new Set());
    const [isWon, setIsWon] = useState(false);
    const [autoXEnabled, setAutoXEnabled] = useState(false);

    // SFX Refs
    const placeSfx = useRef(null);
    const errorSfx = useRef(null);
    const victorySfx = useRef(null);

    // Initialize Audio once
    useEffect(() => {
        placeSfx.current = new Audio('/sfx/place.mp3');
        errorSfx.current = new Audio('/sfx/error.mp3');
        victorySfx.current = new Audio('/sfx/victory.mp3');
    }, []);

    // Check conflicts
    useEffect(() => {
        const errors = new Set();
        const queens = [];

        // 1. Locate Queens
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (gridState[r][c] === 1) {
                    queens.push({ r, c, region: puzzleData[r][c] });
                }
            }
        }

        // 2. Check Conflicts
        for (let i = 0; i < queens.length; i++) {
            for (let j = i + 1; j < queens.length; j++) {
                const q1 = queens[i];
                const q2 = queens[j];
                let conflict = false;

                if (q1.r === q2.r) conflict = true;
                if (q1.c === q2.c) conflict = true;
                if (q1.region === q2.region) conflict = true;
                if (Math.abs(q1.r - q2.r) <= 1 && Math.abs(q1.c - q2.c) <= 1) conflict = true;

                if (conflict) {
                    errors.add(`${q1.r},${q1.c}`);
                    errors.add(`${q2.r},${q2.c}`);
                }
            }
        }
        setInvalidQueens(errors);

        // 3. Win Condition
        if (queens.length === size && errors.size === 0) {
            if (!isWon) {
                setIsWon(true);
                if (victorySfx.current) victorySfx.current.play().catch(() => { });
            }
        } else {
            setIsWon(false);
        }
    }, [gridState, puzzleData, isWon]);

    // Notify Parent of Win
    useEffect(() => {
        if (isWon && onWin) {
            onWin();
        }
    }, [isWon, onWin]);

    const handleCellClick = (r, c) => {
        if (isWon) return;

        setGridState(prev => {
            const newState = prev.map(row => [...row]);
            const nextState = (newState[r][c] + 1) % 3;
            newState[r][c] = nextState;

            // Simple Sound Logic
            if (nextState === 1 && placeSfx.current) {
                // Determine if this specific move creates immediate local conflict for instant feedback?
                // For now, just play place sound. Effect handles errors.
                placeSfx.current.currentTime = 0;
                placeSfx.current.play().catch(() => { });
            }
            // Auto-X
            if (nextState === 1 && autoXEnabled) {
                fillAutoX(newState, r, c);
            }
            return newState;
        });
    };

    const handleContextMenu = (e, r, c) => {
        e.preventDefault();
        if (isWon) return;
        setGridState(prev => {
            const newState = prev.map(row => [...row]);
            newState[r][c] = newState[r][c] === 2 ? 0 : 2; // Toggle X
            return newState;
        });
    };

    // Auto-X Logic
    const fillAutoX = (state, r, c) => {
        const myRegion = puzzleData[r][c];
        // Row & Col
        for (let k = 0; k < size; k++) {
            if (k !== c && state[r][k] === 0) state[r][k] = 2;
            if (k !== r && state[k][c] === 0) state[k][c] = 2;
        }
        // Region & Neighbors (simple iteration)
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                // Region
                if (puzzleData[i][j] === myRegion && (i !== r || j !== c) && state[i][j] === 0) state[i][j] = 2;
                // Neighbor
                if (Math.abs(i - r) <= 1 && Math.abs(j - c) <= 1 && (i !== r || j !== c) && state[i][j] === 0) state[i][j] = 2;
            }
        }
    };

    const getBorderClasses = (r, c) => {
        const currentRegion = puzzleData[r][c];
        let classes = 'border-gray-300 border-r border-b ';
        if (r > 0 && puzzleData[r - 1][c] !== currentRegion) classes += 'border-t-4 border-t-black ';
        else classes += 'border-t ';
        if (c > 0 && puzzleData[r][c - 1] !== currentRegion) classes += 'border-l-4 border-l-black ';
        else classes += 'border-l ';
        if (c < size - 1 && puzzleData[r][c + 1] !== currentRegion) classes += 'border-r-4 border-r-black ';
        if (r < size - 1 && puzzleData[r + 1][c] !== currentRegion) classes += 'border-b-4 border-b-black ';
        return classes;
    };

    return (
        <div className="flex flex-col items-center p-4 gap-4">
            <div className="flex items-center gap-2">
                <label className="flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        checked={autoXEnabled}
                        onChange={(e) => setAutoXEnabled(e.target.checked)}
                        className="form-checkbox h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-gray-700 font-medium select-none">Enable Auto-X</span>
                </label>
            </div>

            {isWon && (
                <div className="animate-bounce text-2xl font-bold text-green-600 bg-green-100 px-6 py-2 rounded-full shadow-lg">
                    🎉 Puzzle Solved! 🎉
                </div>
            )}

            <div
                className={`grid grid-cols-8 gap-0 border-4 border-black rounded-lg overflow-hidden shadow-2xl ${isWon ? 'ring-4 ring-yellow-400' : ''}`}
                style={{ width: 'min(90vw, 600px)', height: 'min(90vw, 600px)' }}
            >
                {puzzleData.map((row, r) => (
                    row.map((regionId, c) => (
                        <Cell
                            key={`${r}-${c}`}
                            regionId={regionId}
                            cellState={gridState[r][c]}
                            isInvalid={invalidQueens.has(`${r},${c}`)}
                            isWon={isWon}
                            borderClasses={getBorderClasses(r, c)}
                            onClick={() => handleCellClick(r, c)}
                            onContextMenu={(e) => handleContextMenu(e, r, c)}
                        />
                    ))
                ))}
            </div>
            <div className="text-xs text-slate-500 mt-2">
                Sound effects enabled.
            </div>
        </div>
    );
};

export default QueensGrid;
