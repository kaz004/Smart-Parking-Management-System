"""Finds a number plate in a photo and reads it. Runs on port 5001."""
from pathlib import Path

import cv2
import numpy as np
import pytesseract
from flask import Flask, jsonify, request
from flask_cors import CORS

DATA = Path(__file__).parent / "data"
MIN_PLATE_AREA = 500
OCR_CONFIG = "--oem 3 --psm 7 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

plate_cascade = cv2.CascadeClassifier(str(DATA / "plate_cascade.xml"))


def find_plate(image):
    """Returns the largest plate-shaped area of the image, or None."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    plates = [p for p in plate_cascade.detectMultiScale(gray, 1.1, 4) if p[2] * p[3] > MIN_PLATE_AREA]
    if not plates:
        return None
    x, y, w, h = max(plates, key=lambda p: p[2] * p[3])
    return gray[y:y + h, x:x + w]


@app.post("/scan")
def scan():
    upload = request.files.get("image")
    if upload is None:
        return jsonify(error="Send a photo in the 'image' field"), 400
    data = np.frombuffer(upload.read(), np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR) if data.size else None
    if image is None:
        return jsonify(error="That file is not a readable image"), 400

    plate = find_plate(image)
    if plate is None:
        return jsonify(error="No number plate found"), 422

    try:
        text = pytesseract.image_to_string(cv2.bilateralFilter(plate, 13, 15, 15), config=OCR_CONFIG)
    except pytesseract.TesseractNotFoundError:
        return jsonify(error="Tesseract OCR is not installed on the server"), 503
    return jsonify(license_plates=[text.strip()])


if __name__ == "__main__":
    app.run(port=5001)
