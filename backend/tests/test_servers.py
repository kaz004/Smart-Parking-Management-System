import io
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

import cv2

BACKEND = Path(__file__).parents[1]
sys.path.insert(0, str(BACKEND))
os.environ["MONGO_URI"] = "mongodb://localhost:27017/test"

import plate_server
import records_server
import spaces


class SpacesTest(unittest.TestCase):
    def test_counts_spaces_in_the_sample_picture(self):
        positions = spaces.load_positions()
        free, marked = spaces.count_free_spaces(cv2.imread(str(spaces.DATA / "carParkImg.png")), positions)
        self.assertGreater(len(positions), 0)
        self.assertTrue(0 < free < len(positions), f"{free} of {len(positions)}")
        self.assertIsNotNone(marked)


class PlateTest(unittest.TestCase):
    def post(self, data):
        return plate_server.app.test_client().post("/scan", data=data, content_type="multipart/form-data")

    def test_rejects_missing_and_broken_images(self):
        self.assertEqual(self.post({}).status_code, 400)
        self.assertEqual(self.post({"image": (io.BytesIO(b"nope"), "../../x.jpg")}).status_code, 400)

    def test_finds_a_plate_in_the_sample_photos(self):
        photos = list((BACKEND / "test_images").glob("*.jpg"))
        found = [p for p in photos if plate_server.find_plate(cv2.imread(str(p))) is not None]
        self.assertTrue(found)


class RecordsTest(unittest.TestCase):
    good = {"name": "A", "inOut": "in", "licensePlate": "KA01", "time": "10:00", "date": "1/1/2026"}

    def save(self, body):
        with patch.object(records_server, "mongo", MagicMock()):
            return records_server.app.test_client().post("/save", json=body).status_code

    def test_validates_records(self):
        self.assertEqual(self.save(self.good), 201)
        self.assertEqual(self.save({**self.good, "inOut": "users"}), 400)
        self.assertEqual(self.save({**self.good, "name": {"$gt": ""}}), 400)
        self.assertEqual(self.save([]), 400)


if __name__ == "__main__":
    unittest.main()
