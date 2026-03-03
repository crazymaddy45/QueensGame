import React, { useState } from 'react';

const Cell = ({ regionId, cellState, onClick, onContextMenu, isInvalid, isWon, borderClasses }) => {
    // 8 distinct soft colors for regions
    const regionColors = [
        '#FFB3BA', // Red
        '#BAFFC9', // Green
        '#BAE1FF', // Blue
        '#FFFFBA', // Yellow
        '#FFDFBA', // Orange
        '#E0BBE4', // Purple
        '#957DAD', // Dark Purple
        '#D291BC', // Pink
    ];

    const bgColor = regionColors[regionId] || '#ffffff';

    return (
        <div
            className={`
                relative w-full h-full cursor-pointer select-none transition-all duration-200
                ${borderClasses} 
                ${isWon ? 'ring-2 ring-yellow-400 z-10' : ''}
                box-border
            `}
            style={{ backgroundColor: bgColor }}
            onClick={onClick}
            onContextMenu={onContextMenu}
        >
            {/* 
                Container for icons - Absolute positioning ensures checked states 
                don't change the layout flow of the grid cell 
            */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Queen Icon */}
                {cellState === 1 && (
                    <span
                        className={`
                            text-2xl md:text-3xl lg:text-4xl 
                            ${cellState === 2 ? 'text-gray-400' : 'text-black'}
                            ${isWon ? 'animate-bounce' : ''}
                        `}
                    >
                        👑
                    </span>
                )}

                {/* X Marker */}
                {cellState === 2 && (
                    <span className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-700 opacity-60">
                        X
                    </span>
                )}
            </div>

            {/* Conflict Overlay (Big X) - Also absolute */}
            {isInvalid && cellState === 1 && (
                <div className="absolute inset-0 flex items-center justify-center z-20 bg-red-500/30 animate-pulse pointer-events-none">
                    <span className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-red-600 drop-shadow-md">
                        ✕
                    </span>
                </div>
            )}
        </div>
    );
};

export default Cell;
