import random
import json
import collections

class QueensGenerator:
    def __init__(self, size=8):
        self.size = size

    def is_safe_placement(self, queens, r, c):
        """
        Check if placing a queen at (r, c) is valid against existing queens.
        Constraints:
        1. No row share (implicitly handled by structure).
        2. No column share.
        3. No touching (orthogonally or diagonally).
        """
        for qr, qc in queens:
            if qc == c:  # Same column
                return False
            if abs(qr - r) <= 1 and abs(qc - c) <= 1:  # Touching (neighbors)
                return False
        return True

    def generate_valid_placement(self):
        """
        Generates a list of (r, c) coordinates for 8 queens satisfying row,
        column, and NO-TOUCH constraints.
        Returns: List of (r, c) tuples or None if failed.
        """
        # We try to place one queen per row idx 0..7
        # This simplifies the "same row" constraint.
        
        def solve(row, current_queens):
            if row == self.size:
                return current_queens
            
            cols = list(range(self.size))
            random.shuffle(cols)
            
            for col in cols:
                if self.is_safe_placement(current_queens, row, col):
                    result = solve(row + 1, current_queens + [(row, col)])
                    if result:
                        return result
            return None

        # Retry a few times if backtracking gets stuck early (though straight backtracking handles this)
        for _ in range(100):
            result = solve(0, [])
            if result:
                return result
        return None

    def grow_regions(self, queens):
        """
        Generates regions starting from queens as seeds.
        Returns: 8x8 grid (list of lists) where value is region ID (0-7).
        """
        grid = [[-1 for _ in range(self.size)] for _ in range(self.size)]
        
        # Initialize regions with queens
        # Region ID corresponds to the index of the queen in the list
        frontier = []
        for i, (r, c) in enumerate(queens):
            grid[r][c] = i
            frontier.append((r, c, i))
        
        random.shuffle(frontier)
        
        while frontier:
            # Pick valid expansion points
            # To ensure somewhat "organic" but contiguous shapes, we can just expand BFS style
            # but randomized.
            
            # Simple randomized flood fill:
            # Pop a random element from the frontier is one way,
            # or iterate strictly.
            # Let's try popping a random index to keep shapes irregular.
            idx = random.randint(0, len(frontier) - 1)
            r, c, region_id = frontier.pop(idx)
            
            neighbors = [
                (r-1, c), (r+1, c), (r, c-1), (r, c+1)
            ]
            
            random.shuffle(neighbors)
            
            for nr, nc in neighbors:
                if 0 <= nr < self.size and 0 <= nc < self.size:
                    if grid[nr][nc] == -1:
                        grid[nr][nc] = region_id
                        frontier.append((nr, nc, region_id))
        
        # Check if grid is full (it should be)
        # In case of small trapped islands, we might need a post-processing step
        # to merge them into neighbors.
        # But for M1, let's see if simple expansion works.
        
        # Fallback for unassigned cells (islands):
        for r in range(self.size):
            for c in range(self.size):
                if grid[r][c] == -1:
                    # Assign to random valid neighbor
                    ns = []
                    if r>0 and grid[r-1][c] != -1: ns.append(grid[r-1][c])
                    if r<7 and grid[r+1][c] != -1: ns.append(grid[r+1][c])
                    if c>0 and grid[r][c-1] != -1: ns.append(grid[r][c-1])
                    if c<7 and grid[r][c+1] != -1: ns.append(grid[r][c+1])
                    if ns:
                        grid[r][c] = random.choice(ns)
                    else:
                        grid[r][c] = 0 # Fallback
                        
        return grid

    def solve_grid(self, grid, count_only=False, limit=2):
        """
        Finds solutions for a given region grid.
        Constraints: Row, Col, Region, No-Touch.
        """
        solutions = []
        
        def is_safe(queens, r, c):
            # Check Column
            for qr, qc in queens:
                if qc == c: return False
                # Check Touch
                if abs(qr - r) <= 1 and abs(qc - c) <= 1: return False
                # Check Region
                if grid[qr][qc] == grid[r][c]: return False
            return True

        def backtrack(row, current_queens):
            if count_only and len(solutions) >= limit:
                return

            if row == self.size:
                solutions.append(current_queens)
                return

            for col in range(self.size):
                if is_safe(current_queens, row, col):
                    backtrack(row + 1, current_queens + [(row, col)])

        backtrack(0, [])
        return solutions

    def generate_level(self):
        """
        Attempts to generate a unique level.
        """
        while True:
            # 1. Place Queens (Solution)
            queens = self.generate_valid_placement()
            if not queens:
                continue
                
            # 2. Grow Regions around solution queens
            # ensuring that for THIS solution, every queen is in a distinct region (guaranteed by seeding)
            grid = self.grow_regions(queens)
            
            # 3. Validation: Uniqueness
            # We solve the grid from scratch (forgetting our seeded queens)
            # to see if ANY OTHER placements are possible.
            solutions = self.solve_grid(grid, count_only=True, limit=2)
            
            if len(solutions) == 1:
                # Found a unique solution!
                return {
                    "grid": grid,
                    "solution": solutions[0]
                }
            # Else try again

if __name__ == "__main__":
    gen = QueensGenerator()
    level = gen.generate_level()
    print(json.dumps(level, indent=2))
