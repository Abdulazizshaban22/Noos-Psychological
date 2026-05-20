from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict
import re

app = FastAPI(title="NOÛS Insights API")

AR_POS = {'سعيد','ممتن','متحمس','مطمئن','هادئ','فرح','ممتاز','رائع','مذهل','جميل'}
AR_NEG = {'حزين','متعب','قلقان','متوتر','محبط','سيء','كئيب','خائف','غاضب','وحيد'}
EMO_MAP = {
    'فرح':['سعيد','فرح','ممتاز','متحمس','مطمئن','هادئ'],
    'حزن':['حزين','كئيب','متعب','وحيد'],
    'توتر':['متوتر','قلقان','خائف','غاضب'],
}

class AnalyzeIn(BaseModel):
    text: str

def score(text:str)->Dict[str,float]:
    t = re.sub(r'[^\u0600-\u06FF\s]', ' ', text)
    toks = [w.strip() for w in t.split() if w.strip()]
    pos = sum(1 for w in toks if w in AR_POS)
    neg = sum(1 for w in toks if w in AR_NEG)
    total = max(1, pos+neg)
    sentiment = (pos - neg) / total
    # emotions
    emos = {}
    for k, ws in EMO_MAP.items():
        emos[k] = sum(1 for w in toks if w in ws) / max(1,len(toks))
    return {"sentiment": sentiment, "emotions": emos, "tokens": len(toks)}

@app.post("/analyze")
def analyze(inp: AnalyzeIn):
    s = score(inp.text or "")
    # Map to 0..100 "Nous Score" (mind clarity proxy) in a naive way
    nous_score = round((s["sentiment"]+1)/2 * 100, 1)
    return {"nous_score": nous_score, **s, "notice": "Rule-based demo; not diagnostic; disable anytime."}

@app.get("/health")
def health():
    return {"ok": True}
