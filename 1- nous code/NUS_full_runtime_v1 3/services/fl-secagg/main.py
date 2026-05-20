
from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np

app = FastAPI(title="NUS FL Secure Aggregation (Skeleton)")
STATE = {"round":0, "masked_updates":[], "masks":[], "sum_mask":None}

class ClientUpdate(BaseModel):
    masked: list  # x_i + r_i

@app.post("/flsa/start")
def start():
    STATE["round"] += 1
    STATE["masked_updates"] = []
    STATE["masks"] = []
    STATE["sum_mask"] = None
    return {"round": STATE["round"]}

@app.post("/flsa/submit")
def submit(u: ClientUpdate):
    STATE["masked_updates"].append(np.array(u.masked, dtype=np.float64))
    return {"ok": True, "received": len(STATE["masked_updates"])}

@app.post("/flsa/mask_sum")
def mask_sum(u: ClientUpdate):
    arr = np.array(u.masked, dtype=np.float64)
    STATE["sum_mask"] = arr if STATE["sum_mask"] is None else STATE["sum_mask"] + arr
    return {"ok": True}

@app.get("/flsa/global")
def global_model():
    if not STATE["masked_updates"]:
        return {"error":"no updates"}
    S = np.sum(STATE["masked_updates"], axis=0)
    if STATE["sum_mask"] is not None:
        S = S - STATE["sum_mask"]
    return {"round": STATE["round"], "sum": S.tolist()}
