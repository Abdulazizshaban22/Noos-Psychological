from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import os

# Optional ONNX runtime
USE_ONNX = False
sess = None
try:
    import onnxruntime as ort
    model_path = os.path.join(os.path.dirname(__file__), "models", "stress_calm.onnx")
    if os.path.exists(model_path):
        sess = ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])
        USE_ONNX = True
except Exception as e:
    USE_ONNX = False
    sess = None

app = FastAPI(title="NUS AI Core")

class AudioFeatures(BaseModel):
    energy: float
    zcr: float

class OnnxVec(BaseModel):
    features: list  # numerical vector expected by ONNX model

@app.get("/ai/health")
def health():
    return {"ok": True, "service": "ai-core", "onnx": USE_ONNX}

@app.post("/ai/audio/stress")
def stress_score(f: AudioFeatures):
    # Fallback scoring: higher energy+zcr -> higher stress
    s = min(1.0, 0.6*f.energy + 0.4*f.zcr)
    tone = "stressed" if s>0.6 else "calm" if s<0.3 else "neutral"
    return {"score": s, "tone": tone, "engine": "fallback"}

@app.post("/ai/audio/stress_onnx")
def stress_onnx(v: OnnxVec):
    if not USE_ONNX:
        return {"error":"onnx model not loaded", "engine":"fallback"}
    x = np.array([v.features], dtype=np.float32)
    inputs = {sess.get_inputs()[0].name: x}
    out = sess.run(None, inputs)
    # assume output[0] is a single score 0..1 stress prob
    s = float(out[0].ravel()[0])
    tone = "stressed" if s>0.6 else "calm" if s<0.3 else "neutral"
    return {"score": s, "tone": tone, "engine": "onnx"}
