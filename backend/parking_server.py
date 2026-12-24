"""Receives camera frames and replies with the number of free spaces. Runs on port 5003."""
import base64
import binascii

import cv2
import numpy as np
from flask import Flask
from flask_socketio import SocketIO, emit

from spaces import count_free_spaces, load_positions

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins=["http://localhost:5173", "http://127.0.0.1:5173"])
positions = load_positions()


@socketio.on("video frame")
def handle_frame(data):
    try:
        raw = np.frombuffer(base64.b64decode(data["frame"]), np.uint8)
    except (KeyError, TypeError, binascii.Error):
        return
    image = cv2.imdecode(raw, cv2.IMREAD_COLOR) if raw.size else None
    if image is None:
        return

    free, marked = count_free_spaces(image, positions)
    _, buffer = cv2.imencode(".jpg", marked)
    emit("free spaces", {
        "freeSpaces": free,
        "totalSpaces": len(positions),
        "image": base64.b64encode(buffer).decode("ascii"),
    })


if __name__ == "__main__":
    socketio.run(app, port=5003)
