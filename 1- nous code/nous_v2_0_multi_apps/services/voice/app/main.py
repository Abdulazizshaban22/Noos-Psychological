from fastapi import FastAPI, UploadFile, File
from pydub import AudioSegment
import numpy as np, io

app = FastAPI(title="NOÛS Voice Analyzer (demo)")

@app.post("/analyze-audio")
async def analyze_audio(file: UploadFile = File(...)):
    raw = await file.read()
    audio = AudioSegment.from_file(io.BytesIO(raw))
    samples = np.array(audio.get_array_of_samples()).astype("float32")
    # naive features
    rms = float(np.sqrt(np.mean(samples**2)))
    peak = float(np.max(np.abs(samples)))
    duration = audio.duration_seconds
    return {"duration": duration, "rms": rms, "peak": peak, "notice": "Demo features — not diagnostic."}
