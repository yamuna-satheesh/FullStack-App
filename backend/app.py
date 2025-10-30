from flask import Flask, jsonify
import sqlite3
import json
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app) 

DB_NAME = "assets.db"
JSON_FILE = "assets.json"

#Db
def init_db():
    """Create the SQLite database and assets table if it doesn't exist."""
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS assets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT,
            subcategory TEXT,
            name TEXT,
            balance REAL
        )
    """)
    conn.commit()
    conn.close()


#Load assets from json to db
def load_default_assets():
    """Loading data from assets.json into db if table is empty."""
    if not os.path.exists(JSON_FILE):
        print(f"{JSON_FILE} not found")
        return

    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM assets")
    count = cur.fetchone()[0]

    if count == 0:
        print("Loading default assets from JSON")
        with open(JSON_FILE, "r") as f:
            try:
                data = json.load(f)
            except json.JSONDecodeError as e:
                print(f"Error reading {JSON_FILE}: {e}")
                conn.close()
                return

        # Inserting all JSON data into DB
        for a in data:
            cur.execute("""
                INSERT INTO assets (category, subcategory, name, balance)
                VALUES (?, ?, ?, ?)
            """, (
                a.get("category", "Other"),
                a.get("subcategory", "Unknown"),
                a.get("name", ""),
                a.get("balance", 0.0)
            ))

        conn.commit()
        print(f"Inserted {len(data)} records into {DB_NAME}.")
    else:
        print("ℹ️  Db already contains data — skip JSON load.")

    conn.close()


#API
@app.route("/api/assets", methods=["GET"])
def get_assets():
    """Return all asset from the db."""
    try:
        conn = sqlite3.connect(DB_NAME)
        cur = conn.cursor()
        cur.execute("SELECT * FROM assets ORDER BY category, subcategory")
        rows = cur.fetchall()
        conn.close()

        data = [
            {
                "id": r[0],
                "category": r[1],
                "subcategory": r[2],
                "name": r[3],
                "balance": r[4],
            }
            for r in rows
        ]
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("Starting Flask server...")
    init_db()
    load_default_assets()
    app.run(debug=True, port=5000)
