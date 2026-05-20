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
