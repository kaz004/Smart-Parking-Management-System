"""Mark parking spaces by hand: left click adds one, right click removes it, Q quits."""
import cv2

from spaces import DATA, HEIGHT, WIDTH, load_positions, save_positions

positions = load_positions()


def on_click(event, x, y, _flags, _params):
    if event == cv2.EVENT_LBUTTONDOWN:
        positions.append((x, y))
    elif event == cv2.EVENT_RBUTTONDOWN:
        positions[:] = [(px, py) for px, py in positions if not (px < x < px + WIDTH and py < y < py + HEIGHT)]
    else:
        return
    save_positions(positions)


if __name__ == "__main__":
    picture = cv2.imread(str(DATA / "carParkImg.png"))
    cv2.namedWindow("Parking spaces")
    cv2.setMouseCallback("Parking spaces", on_click)
    while True:
        view = picture.copy()
        for px, py in positions:
            cv2.rectangle(view, (px, py), (px + WIDTH, py + HEIGHT), (255, 0, 255), 2)
        cv2.imshow("Parking spaces", view)
        if cv2.waitKey(20) & 0xFF == ord("q"):
            break
    cv2.destroyAllWindows()
