from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from PIL import Image, ImageOps
import tensorflow as tf
from flask import send_file
import matplotlib.pyplot as plt
import tempfile
import os

app = Flask(__name__)
CORS(app)

model = tf.keras.models.load_model("mnist_model.h5")

def preprocess_image(image: Image.Image) -> np.ndarray:
    image = image.convert("RGB")
    img = ImageOps.grayscale(image)

    img = ImageOps.autocontrast(img)

    img = img.resize((28, 28), Image.Resampling.LANCZOS)

    img_arr = np.array(img).astype(np.float32)

    img_arr /= 255.0

    if img_arr.mean() > 0.5:
        img_arr = 1.0 - img_arr

    img_arr = (img_arr > 0.3).astype(np.float32)

    img_arr = img_arr.reshape(1, 28, 28, 1)

    return img_arr

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image provided"}), 400

    file = request.files["image"]
    image = Image.open(file)

    img = preprocess_image(image)

    preds = model.predict(img)
    digit = int(np.argmax(preds))
    print(preds)
    confidence = float(np.max(preds))

    return jsonify({
        "prediction": digit,
        "confidence": round(confidence * 100, 2)
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)