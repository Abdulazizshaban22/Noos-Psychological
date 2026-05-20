from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict

app = FastAPI(title="NOÛS MindCoach API")

class Metric(BaseModel):
    nous_score: float
    stress_index: float
    mood_delta: float

class CoachIn(BaseModel):
    recent: List[Metric]

@app.post("/suggest")
def suggest(inp: CoachIn):
    if not inp.recent:
        return {"tips": ["اكتب ثلاث عبارات امتنان اليوم.", "خمس دقائق تنفّس 4-7-8."]}
    last = inp.recent[-1]
    tips = []
    if last.nous_score < 50:
        tips.append("جرّب تمرين التأمل الصوتي لمدة 3 دقائق.")
    if last.stress_index > 60:
        tips.append("طبّق تقنية 4-7-8 للتنفس حالاً.")
    if last.mood_delta < 0:
        tips.append("دوّن محفّزين سلبيين واجهتهما اليوم وكيف تعاملت معهما.")
    if not tips:
        tips.append("استمر! اليوم مستقر — شاركنا ثلاثة أمور إيجابية في يومك.")
    return {"tips": tips}
