from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Optional, List
import re, os
import numpy as np

# Optional ONNX
ORT_AVAILABLE=False
try:
    import onnxruntime as ort
    ORT_AVAILABLE=True
except Exception:
    pass

app = FastAPI(title="NOÛS Insights API", version="1.1.0")

# Tiny transparent Arabic lexicon for demo explainability
LEX_POS = {'سعيد':0.9,'ممتن':0.7,'متحمس':0.6,'مطمئن':0.8,'هادئ':0.6,'فرح':0.9,'رائع':0.7,'جميل':0.5}
LEX_NEG = {'حزين':0.9,'متعب':0.7,'قلقان':0.7,'متوتر':0.8,'محبط':0.7,'سيء':0.6,'كئيب':0.9,'خائف':0.7,'غاضب':0.8,'وحيد':0.6}
EMO_CLASSES = {'فرح':['سعيد','فرح','رائع','جميل','متحمس','مطمئن','هادئ'],
               'حزن':['حزين','كئيب','متعب','وحيد'],
               'توتر':['متوتر','قلقان','خائف','غاضب']}

class AnalyzeIn(BaseModel):
    text: str
    use_onnx: bool = False

def _tokenize(text:str)->List[str]:
    t = re.sub(r'[^\u0600-\u06FF\s]', ' ', text or '')
    return [w for w in t.split() if w]

def _lexicon_explain(tokens:List[str])->Dict:
    contrib = []
    pos_sum=neg_sum=0.0
    for w in tokens:
        if w in LEX_POS:
            v=LEX_POS[w]; pos_sum+=v; contrib.append({'token':w,'weight':v,'polarity':'pos'})
        elif w in LEX_NEG:
            v=LEX_NEG[w]; neg_sum+=v; contrib.append({'token':w,'weight':v,'polarity':'neg'})
    total = max(1.0, pos_sum+neg_sum)
    sentiment = (pos_sum - neg_sum) / total
    emos = {k: sum(1 for w in tokens if w in ws)/max(1,len(tokens)) for k,ws in EMO_CLASSES.items()}
    return {'sentiment':sentiment, 'emotions':emos, 'contrib':sorted(contrib, key=lambda x: x['weight'], reverse=True)[:10]}

def _onnx_predict(text:str)->Optional[Dict]:
    model_path = os.getenv('ONNX_MODEL_PATH', '')
    if not (ORT_AVAILABLE and model_path and os.path.exists(model_path)):
        return None
    # Example stub; actual tokenizer expected to mirror training
    toks = _tokenize(text)
    # Convert to naive bag-of-words indices just for placeholder demo
    vocab = {w:i for i,w in enumerate(sorted(set(list(LEX_POS.keys())+list(LEX_NEG.keys()))))}
    x = np.zeros((1,len(vocab)), dtype=np.float32)
    for w in toks:
        if w in vocab: x[0, vocab[w]] += 1.0
    sess = ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])
    out = sess.run(None, {'input': x})[0]  # expects a single output
    score = float(out[0][0]) if out.ndim==2 else float(out[0])
    return {'onnx_score': score, 'tokens': len(toks)}

@app.post("/analyze")
def analyze(inp: AnalyzeIn):
    tokens = _tokenize(inp.text)
    lex = _lexicon_explain(tokens)
    nous_score = round((lex['sentiment']+1)/2 * 100, 1)
    res = {'nous_score': nous_score, **lex, 'notice': 'Explainable lexicon-based demo; not diagnostic.'}
    if inp.use_onnx:
        onnx_out = _onnx_predict(inp.text)
        if onnx_out: res['onnx'] = onnx_out
    return res

@app.get("/health")
def health(): return {"ok": True, "onnx": ORT_AVAILABLE}
