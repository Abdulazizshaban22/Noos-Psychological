from fastapi import FastAPI
from pydantic import BaseModel
import os

app = FastAPI(title="NUS AI Core", version="1.0")

# Optional ONNX
onnx_sess = None
try:
    import onnxruntime as ort
    model_path = os.getenv("AI_ONNX_MODEL", "/models/model.onnx")
    if os.path.exists(model_path):
        onnx_sess = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
except Exception:
    onnx_sess = None

class TextIn(BaseModel):
    text: str

@app.get("/health")
def health():
    return {"ok": True, "onnx": bool(onnx_sess)}

@app.post("/nlp/sentiment")
def sentiment(inp: TextIn):
    # Trivial heuristic fallback (replace with ONNX or transformer)
    t = inp.text.lower()
    score = 0
    pos_words = ["great","happy","good","calm","grateful","love","امتنان","جيد","سعيد","مرتاح","ممتاز"]
    neg_words = ["sad","bad","angry","stress","panic","hate","قلق","حزين","تعب","سيء"]
    for w in pos_words:
        if w in t: score += 1
    for w in neg_words:
        if w in t: score -= 1
    label = "positive" if score>0 else "negative" if score<0 else "neutral"
    return {"label": label, "score": score}

@app.post("/coach/recommend")
def recommend(inp: TextIn):
    # Simple coach stub
    if any(w in inp.text for w in ["قلق","anxious","anxiety","panic"]):
        rec = "جرّب تمرين تنفّس 4-7-8 لمدة دقيقتين، ثم اكتب أفكارك في مفكرة."
    else:
        rec = "امشِ 10 دقائق بوعي تنفّسي، ثم دوّن 3 أشياء تشعر بالامتنان لها."
    return {"recommendation": rec}


from fastapi import UploadFile, File
import base64, io
import numpy as np

def analyze_audio_signal(y, sr):
    # simple features
    # energy & zero-crossing as heuristics
    energy = float(np.mean(y**2))
    zcr = float(np.mean((y[:-1]*y[1:]<0)))
    # naive thresholds
    if energy < 0.005 and zcr < 0.05:
        return {"tone":"calm", "energy":energy, "zcr":zcr}
    elif energy > 0.02 or zcr > 0.15:
        return {"tone":"stressed", "energy":energy, "zcr":zcr}
    else:
        return {"tone":"neutral", "energy":energy, "zcr":zcr}

@app.post("/audio/tone")
async def audio_tone(file: UploadFile = File(...)):
    try:
        import soundfile as sf
        data = await file.read()
        y, sr = sf.read(io.BytesIO(data), dtype='float32', always_2d=False)
        if y.ndim>1:
            y = y.mean(axis=1)
        res = analyze_audio_signal(y, sr)
        return res
    except Exception as e:
        return {"error": str(e)}

# -------- Federated Learning (simplified FedAvg) ----------
FL_STATE = {"round": 0, "global": None, "clients": []}

class Weights(BaseModel):
    weights: list

@app.post("/fl/start")
def fl_start():
    FL_STATE["round"] += 1
    FL_STATE["clients"] = []
    return {"round": FL_STATE["round"]}

@app.post("/fl/submit")
def fl_submit(w: Weights):
    FL_STATE["clients"].append(w.weights)
    return {"accepted": True, "received": len(FL_STATE["clients"])}

@app.get("/fl/global")
def fl_global():
    if not FL_STATE["clients"]:
        return {"weights": FL_STATE["global"], "round": FL_STATE["round"]}
    # average element-wise
    arrs = [np.array(c, dtype=np.float64) for c in FL_STATE["clients"]]
    avg = np.mean(arrs, axis=0).tolist()
    FL_STATE["global"] = avg
    return {"weights": avg, "round": FL_STATE["round"], "clients": len(FL_STATE["clients"])}
