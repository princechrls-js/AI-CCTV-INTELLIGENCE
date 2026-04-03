import cv2
import numpy as np

def resize_frame(frame, width=640, height=480):
    return cv2.resize(frame, (width, height))

def draw_bboxes(frame, detections):
    img = frame.copy()
    for det in detections:
        bbox = det.get('bbox')
        if bbox:
            x1, y1, x2, y2 = [int(v) for v in bbox]
            cv2.rectangle(img, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(img, det.get('class_name', ''), (x1, y1-10), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
    return img

def draw_zone(frame, points, color=(0, 0, 255)):
    img = frame.copy()
    pts = np.array(points, np.int32)
    pts = pts.reshape((-1, 1, 2))
    cv2.polylines(img, [pts], True, color, 2)
    return img
