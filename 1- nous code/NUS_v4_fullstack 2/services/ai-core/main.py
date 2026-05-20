from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np

app = FastAPI(title="NUS AI Core")

class AudioFeatures(BaseModel):
    energy: float
    zcr: float

@app.get("/ai/health")
def health():
    return {"ok": True, "service": "ai-core"}

@app.post("/ai/audio/stress")
def stress_score(f: AudioFeatures):
    # Fallback scoring: higher energy+zcr -> higher stress
    s = min(1.0, 0.6*f.energy + 0.4*f.zcr)
    tone = "stressed" if s>0.6 else "calm" if s<0.3 else "neutral"
    return {"score": s, "tone": tone}
