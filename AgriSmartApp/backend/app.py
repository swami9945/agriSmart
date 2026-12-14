
from flask import Flask, request, jsonify
from flask_cors import CORS

import joblib
import os
import base64
import binascii
import torch
import torch.nn as nn
import pickle
import tempfile
import math
import pandas as pd
from PIL import UnidentifiedImageError

from torchvision import models
from disease_prediction.utils.preprocess import preprocess_image


# ==========================================
# 1. FLASK CONFIGURATION
# ==========================================

app = Flask(__name__)
CORS(app)

DEVICE = torch.device("cpu")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CROP_FEATURES = ("N", "P", "K", "temperature", "humidity", "ph")


# ========================================================
# 2. CROP RECOMMENDATION MODEL
# ========================================================

MODEL_PATH = os.path.join(
    BASE_DIR,
    "ml",
    "crop_recommendation",
    "models",
    "random_forest.joblib"
)

model = joblib.load(MODEL_PATH)

model_feature_names = getattr(model, "feature_names_in_", None)
if model.n_features_in_ != len(CROP_FEATURES) or (
    model_feature_names is not None
    and tuple(model_feature_names) != CROP_FEATURES
):
    raise RuntimeError(
        "The Random Forest model must use exactly these features in order: "
        + ", ".join(CROP_FEATURES)
    )

print("Random Forest model loaded successfully!")
print("Number of crop features:", model.n_features_in_)
print("Number of crop classes:", len(model.classes_))


# ========================================================
# 3. LOAD EFFICIENTNET-B0 MODEL
# ========================================================

DISEASE_MODEL_PATH = os.path.join(
    BASE_DIR,
    "GenAI",
    "NewEfficientNetB0.model",
    "efficientnet_b0_best.pth.zip"
)

try:
    disease_checkpoint = torch.load(
        DISEASE_MODEL_PATH,
        map_location=DEVICE,
        weights_only=False
    )
except (OSError, RuntimeError, EOFError, pickle.UnpicklingError, ValueError) as e:
    raise RuntimeError(
        f"Unable to load EfficientNet-B0 checkpoint: {DISEASE_MODEL_PATH}"
    ) from e

if not isinstance(disease_checkpoint, dict):
    raise RuntimeError("EfficientNet-B0 checkpoint must contain a dictionary.")

disease_state_dict = disease_checkpoint.get("model_state_dict")
disease_class_names = disease_checkpoint.get("class_names")

if not isinstance(disease_state_dict, dict):
    raise RuntimeError(
        "EfficientNet-B0 checkpoint is missing its model_state_dict."
    )

if (
    not isinstance(disease_class_names, list)
    or len(disease_class_names) != 38
    or any(not isinstance(name, str) or not name for name in disease_class_names)
    or len(set(disease_class_names)) != 38
):
    raise RuntimeError(
        "EfficientNet-B0 checkpoint must contain 38 unique class names."
    )

classifier_weight = disease_state_dict.get("classifier.1.weight")
classifier_bias = disease_state_dict.get("classifier.1.bias")
if (
    classifier_weight is None
    or tuple(classifier_weight.shape) != (38, 1280)
    or classifier_bias is None
    or tuple(classifier_bias.shape) != (38,)
):
    raise RuntimeError(
        "EfficientNet-B0 checkpoint classifier does not match 38 output classes."
    )

disease_model = models.efficientnet_b0(weights=None)
disease_model.classifier[1] = nn.Linear(
    disease_model.classifier[1].in_features,
    len(disease_class_names)
)

try:
    disease_model.load_state_dict(disease_state_dict, strict=True)
except RuntimeError as e:
    raise RuntimeError(
        "EfficientNet-B0 checkpoint weights do not match the model architecture."
    ) from e

disease_model.to(DEVICE)
disease_model.eval()

print("EfficientNet-B0 loaded successfully!")
print("Number of disease classes:", len(disease_class_names))


# ==========================================
# 4. CROP RECOMMENDATION API
# ==========================================

@app.route("/api/crop-recommend", methods=["POST"])
def crop_recommend():

    try:

        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "error": "Please provide valid JSON input."
            }), 400

        missing_fields = [field for field in CROP_FEATURES if field not in data]
        if missing_fields:
            return jsonify({
                "success": False,
                "error": f"Missing input field: '{missing_fields[0]}'"
            }), 400

        unexpected_fields = sorted(set(data) - set(CROP_FEATURES))
        if unexpected_fields:
            return jsonify({
                "success": False,
                "error": "Unexpected input field(s): "
                + ", ".join(unexpected_fields)
            }), 400

        values = [float(data[field]) for field in CROP_FEATURES]

        if not all(math.isfinite(value) for value in values):
            return jsonify({
                "success": False,
                "error": "All input values must be finite numbers."
            }), 400

        # Prepare input for Random Forest

        features = pd.DataFrame([values], columns=CROP_FEATURES)

        # Predict crop

        prediction = model.predict(features)

        return jsonify({
            "success": True,
            "recommended_crop": str(prediction[0])
        })

    except KeyError as e:

        return jsonify({
            "success": False,
            "error": f"Missing input field: {str(e)}"
        }), 400

    except (ValueError, TypeError) as e:

        return jsonify({
            "success": False,
            "error": f"Invalid input value: {str(e)}"
        }), 400

    except Exception as e:

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# ==========================================
# 5. DISEASE PREDICTION API
# ==========================================

@app.route("/api/disease-predict", methods=["POST"])
def disease_predict():

    temp_path = None

    try:

        # Receive uploaded image (multipart file or base64 JSON)

        if request.is_json:

            payload = request.get_json(silent=True) or {}
            encoded = payload.get("image_base64")

            if not isinstance(encoded, str) or not encoded:
                return jsonify({
                    "success": False,
                    "error": "Please upload a plant leaf image."
                }), 400

            if "," in encoded[:100]:
                encoded = encoded.split(",", 1)[1]

            try:
                image_bytes = base64.b64decode(encoded, validate=False)
            except (ValueError, binascii.Error):
                return jsonify({
                    "success": False,
                    "error": "The uploaded file is not a valid image."
                }), 400

            with tempfile.NamedTemporaryFile(
                suffix=".jpg",
                delete=False
            ) as temp:

                temp.write(image_bytes)
                temp_path = temp.name

        else:

            if "image" not in request.files:

                return jsonify({
                    "success": False,
                    "error": "Please upload a plant leaf image."
                }), 400

            image_file = request.files["image"]

            if image_file.filename == "":

                return jsonify({
                    "success": False,
                    "error": "No image selected."
                }), 400

            # Save temporary image

            with tempfile.NamedTemporaryFile(
                suffix=".jpg",
                delete=False
            ) as temp:

                image_file.save(temp.name)
                temp_path = temp.name

        # Preprocess image

        image_tensor = preprocess_image(
            temp_path,
            image_size=224
        )

        image_tensor = image_tensor.to(DEVICE)

        # Predict disease

        with torch.no_grad():

            outputs = disease_model(image_tensor)

            if outputs.ndim != 2 or outputs.shape[1] != len(disease_class_names):
                raise RuntimeError(
                    "EfficientNet-B0 returned an unexpected output shape."
                )

            probabilities = torch.softmax(outputs, dim=1)

            confidence, predicted_index = torch.max(
                probabilities,
                dim=1
            )

        # Get predicted class

        predicted_disease = disease_class_names[
            predicted_index.item()
        ]

        confidence_percentage = confidence.item() * 100

        # Return result

        return jsonify({

            "success": True,

            "model": "EfficientNet-B0",

            "predicted_disease": predicted_disease,

            "confidence": round(confidence_percentage, 2)

        })

    except UnidentifiedImageError:
        return jsonify({
            "success": False,
            "error": "The uploaded file is not a valid image."
        }), 400

    except Exception as e:
        app.logger.exception("EfficientNet-B0 disease prediction failed")

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

    finally:

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# ==========================================
# 6. HOME API
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({

        "message": "AgriSmart AI API is running",

        "crop_recommendation": True,

        "disease_prediction": True

    })


# ==========================================
# 7. RUN FLASK
# ==========================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
