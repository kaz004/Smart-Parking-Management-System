"""Counts free parking spaces in a picture of the car park."""
import pickle
from pathlib import Path

import cv2
import numpy as np

DATA = Path(__file__).parent / "data"
POSITIONS_FILE = DATA / "CarParkPos"
WIDTH, HEIGHT = 107, 48
FREE_BELOW = 900  # A space with fewer edge pixels than this is empty.


def load_positions():
    if not POSITIONS_FILE.exists():
        return []
    with POSITIONS_FILE.open("rb") as file:
        return pickle.load(file)


def save_positions(positions):
    with POSITIONS_FILE.open("wb") as file:
        pickle.dump(positions, file)


def find_edges(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (3, 3), 1)
    edges = cv2.adaptiveThreshold(blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 25, 16)
    return cv2.dilate(cv2.medianBlur(edges, 5), np.ones((3, 3), np.uint8), iterations=1)


def count_free_spaces(image, positions):
    """Returns the number of free spaces and a copy of the image with each space outlined."""
    edges = find_edges(image)
    marked = image.copy()
    free = 0
    for x, y in positions:
        crop = edges[y:y + HEIGHT, x:x + WIDTH]
        is_free = crop.size > 0 and cv2.countNonZero(crop) < FREE_BELOW
        free += is_free
        color, thickness = ((0, 255, 0), 5) if is_free else ((0, 0, 255), 2)
        cv2.rectangle(marked, (x, y), (x + WIDTH, y + HEIGHT), color, thickness)
    return free, marked
