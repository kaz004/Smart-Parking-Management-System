"""Stores vehicle entries and exits in MongoDB. Runs on port 5002."""
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_pymongo import PyMongo

load_dotenv()

FIELDS = ("name", "inOut", "licensePlate", "time", "date")

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

mongo_uri = os.getenv("MONGO_URI")
if not mongo_uri:
    raise SystemExit("Set MONGO_URI first: copy backend/.env.example to backend/.env and fill it in.")
mongo = PyMongo(app, uri=mongo_uri)


def text(value):
    return value.strip() if isinstance(value, str) else ""


@app.post("/save")
def save_data():
    body = request.get_json(silent=True)
    body = body if isinstance(body, dict) else {}
    record = {field: text(body.get(field)) for field in FIELDS}
    missing = [field for field, value in record.items() if not value]
    if missing:
        return jsonify(error=f"Missing: {', '.join(missing)}"), 400
    if record["inOut"] not in ("in", "out"):
        return jsonify(error="inOut must be 'in' or 'out'"), 400

    mongo.db[record["inOut"]].insert_one(record)
    return jsonify(message="Data saved successfully"), 201


@app.get("/data")
def get_data():
    return jsonify({
        name: [{**item, "_id": str(item["_id"])} for item in mongo.db[name].find()]
        for name in ("in", "out")
    })


if __name__ == "__main__":
    app.run(port=5002)
