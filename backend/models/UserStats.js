const mongoose = require('mongoose');

const UserStatsSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true }, // Simple IP or generated ID
    puzzlesSolved: { type: Number, default: 0 },
    bestTime: { type: Number, default: null }, // In seconds
    lastPlayed: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserStats', UserStatsSchema);
