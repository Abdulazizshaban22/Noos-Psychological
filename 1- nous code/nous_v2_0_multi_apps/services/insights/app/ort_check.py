import onnxruntime as ort
import os
m = os.environ.get("ONNX_MODEL_PATH", "/models/arabic_sentiment_tiny.onnx")
sess = ort.InferenceSession(m, providers=["CPUExecutionProvider"])
print("ORT OK. Inputs:", [i.name for i in sess.get_inputs()])
