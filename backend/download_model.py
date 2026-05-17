from ultralytics import YOLO
import os

print("Downloading YOLOv8n model...")
model = YOLO("yolov8n.pt")
print("Model downloaded successfully at", os.path.abspath("yolov8n.pt"))
