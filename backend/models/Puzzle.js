const mongoose = require('mongoose');

const PuzzleSchema = new mongoose.Schema({
    grid: [[Number]], // 2D array of region IDs
    solution: [[Number]], // Array of [r, c] for solution
    difficulty: { type: String, default: 'Normal' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Puzzle', PuzzleSchema);
