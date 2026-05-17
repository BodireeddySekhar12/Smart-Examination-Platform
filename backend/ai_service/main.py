from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import base64
import numpy as np
import cv2
import traceback
import os

app = Flask(__name__)
# Allow CORS for frontend
CORS(app)

# Load a pretrained YOLOv8n model
# The first time this runs, it will download 'yolov8n.pt' automatically
try:
    print("Loading YOLO model...")
    model = YOLO("yolov8n.pt")  
    print("YOLO model loaded successfully!")
    print(f"✅ Model classes: {model.names}")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "running", "model": "yolov8n" if model else "failed"})

@app.route('/detect', methods=['POST'])
def detect():
    if not model:
        return jsonify({"error": "Model not loaded"}), 500

    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({"error": "No image data provided"}), 400

        # Decode base64 image
        image_data = data['image'].split(',')[1] if ',' in data['image'] else data['image']
        decoded_data = base64.b64decode(image_data)
        np_data = np.frombuffer(decoded_data, np.uint8)
        img = cv2.imdecode(np_data, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({"error": "Failed to decode image"}), 400

        # Run inference
        results = model(img)

        # Process results
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                label = model.names[cls]

                # Convert to format expected by frontend (coco-ssd style mostly)
                # bbox: [x, y, width, height]
                w = x2 - x1
                h = y2 - y1
                detections.append({
                    "class": label,
                    "score": conf,
                    "bbox": [x1, y1, w, h]
                })

        # Log detections for debugging
        if detections:
            detected_classes = [d['class'] for d in detections]
            if 'cell phone' in detected_classes:
                print("📱 [DETECTION] CELL PHONE FOUND!")
            print(f"✅ YOLO Detections: {detected_classes}")
        
        return jsonify(detections)

    except Exception as e:
        print(f"Error processing image: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
