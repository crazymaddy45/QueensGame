from generator import QueensGenerator
import pymongo
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/queens_db")

def seed_puzzles(n=30):
    print(f"Connecting to MongoDB at {MONGO_URI}...")
    client = pymongo.MongoClient(MONGO_URI)
    db = client.get_database() # Uses database from URI
    collection = db.puzzles
    
    # Optional: Clear existing puzzles
    # collection.delete_many({})
    
    gen = QueensGenerator()
    
    puzzles_to_insert = []
    print(f"Generating {n} puzzles...")
    
    for i in range(n):
        level = gen.generate_level()
        puzzle_doc = {
            "grid": level["grid"],
            "solution": level["solution"],
            "difficulty": "Normal",
            # "date": ... could assign dates for daily puzzles
        }
        puzzles_to_insert.append(puzzle_doc)
        print(f"Generated puzzle {i+1}/{n}")
        
    if puzzles_to_insert:
        collection.insert_many(puzzles_to_insert)
        print(f"Successfully inserted {len(puzzles_to_insert)} puzzles into DB.")
    else:
        print("No puzzles generated.")

if __name__ == "__main__":
    seed_puzzles()
