# Queens Game (MERN Stack)

A logic puzzle game inspired by LinkedIn's Queens, built with React, Node.js, Express, and MongoDB.

## Prerequisites

- **Node.js**: Installed (v18+ recommended).
- **Python 3**: Installed (for puzzle generator/seeder).
- **MongoDB**: Installed and running locally (Service must be active).

## Quick Start

### 1. Backend Setup

Open a terminal in the `backend` folder:

```bash
cd backend
npm install
node server.js
```
*Server runs on `http://localhost:5000`*
*Note: The server now includes a **Fallback Generator**. If MongoDB is not running, the game will still work by generating puzzles on the fly.*

**(Optional) Seed the Database** (For persistence):
```bash
# Ensure MongoDB is running first
pip install pymongo 
python seed_puzzles.py
```

### 2. Frontend Setup

Open a new terminal in the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```
*Frontend typically runs on `http://localhost:5173`. check terminal output for the exact port (e.g., 5174, 5176).*

## How to Play

1.  Open the game in your browser.
2.  **Goal**: Place 8 Queens on the 8x8 grid.
3.  **Rules**:
    - One Queen per **Row**.
    - One Queen per **Column**.
    - One Queen per **Color Region**.
    - No two Queens can **touch** (not even diagonally).
4.  **Controls**:
    - **Left Click**: Cycle (Empty -> Queen -> X -> Empty).
    - **Right Click**: Toggle X.
    - **Auto-X**: Enable the checkbox to automatically mark invalid cells.
5.  **Winning**: When all 8 Queens are placed correctly, the timer stops and your time is saved!

## Troubleshooting

- **"Failed to fetch puzzle"**: Ensure the backend server is running (`node server.js`) and MongoDB is active.
- **Database Connection Error**: unexpected error connecting to mongo? Check if `mongod` service acts.
- **Port Conflicts**: If port 5000 is busy, edit `.env` in backend.
