# Smart Parking Management System

![Car park photo with 16 of 70 free spaces outlined in green](docs/screenshot.jpg)

Counts free parking spaces from a camera, reads number plates, and logs vehicles in and out.

## How it works

| Part | What it does | Port |
|---|---|---|
| `backend/parking_server.py` | Counts free spaces in each camera frame with OpenCV | 5003 |
| `backend/plate_server.py` | Finds a number plate and reads it with Tesseract OCR | 5001 |
| `backend/records_server.py` | Saves entries and exits in MongoDB | 5002 |
| `frontend/` | React app: free spaces, plate scanner and history | 5173 |

A space counts as free when few edges are found inside its outline. The outlines are stored in
`backend/data/CarParkPos` and drawn by hand with `backend/pick_spaces.py`.

## Set up

You need Python 3.11+, Node.js 20.19+, MongoDB and
[Tesseract OCR](https://tesseract-ocr.github.io/tessdoc/Installation.html).

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # then set MONGO_URI
```

Start each server in its own terminal:

```bash
python parking_server.py
python plate_server.py
python records_server.py
```

Then the web app:

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
python -m unittest discover -s tests
```

## Limits

This is a local demo. The servers have no login, so do not put them on the internet as they are.
The space outlines only match the car park in `backend/data/carParkImg.png`; mark your own for another camera.
