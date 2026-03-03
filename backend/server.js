require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');

const Puzzle = require('./models/Puzzle');
const UserStats = require('./models/UserStats');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/queens_db')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Fallback Puzzle Generator
const getFallbackPuzzle = () => {
    return {
        grid: [
            [2, 2, 0, 2, 2, 2, 1, 1],
            [2, 2, 2, 2, 2, 2, 3, 1],
            [2, 2, 2, 2, 2, 3, 3, 3],
            [4, 4, 2, 2, 2, 3, 3, 3],
            [4, 4, 4, 2, 2, 3, 3, 3],
            [4, 4, 4, 2, 2, 5, 3, 3],
            [4, 4, 4, 6, 2, 3, 3, 3],
            [4, 7, 7, 2, 2, 2, 3, 3]
        ],
        solution: [],
        difficulty: "Fallback"
    };
};

// Routes

// GET /api/puzzle/random
app.get('/api/puzzle/random', (req, res) => {
    // Attempt to generate a puzzle using the Python script
    const scriptPath = path.join(__dirname, 'generator.py');
    // Ensure we quote the path to handle spaces, though unlikely in this env
    const command = `python "${scriptPath}"`;

    // Increased maxBuffer to ensure we capture all output
    exec(command, { maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error executing python script: ${error.message}`);
            console.error(`Stack: ${error.stack}`);
            // Fallback if Python fails
            console.log("Serving fallback puzzle due to Python execution error.");
            return res.json(getFallbackPuzzle());
        }
        if (stderr) {
            console.warn(`Python script stderr: ${stderr}`);
        }

        try {
            // Trim whitespace and parse JSON
            const rawOutput = stdout.trim();
            if (!rawOutput) {
                throw new Error("Empty output from Python script");
            }
            const puzzleData = JSON.parse(rawOutput);
            res.json(puzzleData);
        } catch (parseError) {
            console.error('Failed to parse Python output:', parseError);
            console.error('Output was:', stdout);
            console.log("Serving fallback puzzle due to parse error.");
            res.json(getFallbackPuzzle());
        }
    });
});

// POST /api/stats/submit
app.post('/api/stats/submit', async (req, res) => {
    const { userId, timeInSeconds } = req.body;
    if (!userId) return res.status(400).json({ error: 'UserId required' });

    try {
        let stats = await UserStats.findOne({ userId });
        if (!stats) {
            stats = new UserStats({ userId, puzzlesSolved: 0, bestTime: null });
        }

        stats.puzzlesSolved += 1;
        if (stats.bestTime === null || timeInSeconds < stats.bestTime) {
            stats.bestTime = timeInSeconds;
        }
        stats.lastPlayed = Date.now();

        await stats.save();
        res.json({ message: 'Stats updated', stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
