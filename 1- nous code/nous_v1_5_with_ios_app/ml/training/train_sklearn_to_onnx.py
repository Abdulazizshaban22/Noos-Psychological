
"""
Trains a tiny LogisticRegression for Arabic sentiment on a miniature lexicon-derived dataset,
then converts it to ONNX and saves to ../onnx/arabic_sentiment_tiny.onnx
"""
import os, numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from skl2onnx import to_onnx
from skl2onnx.common.data_types import StringTensorType

DATA = [
    ("أنا سعيد اليوم وممتن", 1),
    ("أشعر بالراحة ومطمئن", 1),
    ("اليوم رائع وجميل", 1),
    ("أنا متحمس جدًا", 1),
    ("أنا حزين ومتعب", 0),
    ("قلقان ومتوتّر منذ أمس", 0),
    ("شعور سيء وكئيب", 0),
    ("أنا خائف وغاضب", 0),
    ("مرتاح وهادئ", 1),
    ("وحيد ومحبط", 0),
]
texts = [t for t,_ in DATA]
y = np.array([y for _,y in DATA], dtype=np.int64)

X_train, X_test, y_train, y_test = train_test_split(texts, y, test_size=0.3, random_state=42, stratify=y)

pipe = Pipeline([("vec", CountVectorizer(ngram_range=(1,2))), ("clf", LogisticRegression(max_iter=1000))])
pipe.fit(X_train, y_train)

y_pred = pipe.predict(X_test)
print(classification_report(y_test, y_pred, digits=3))

initial_type = [("text", StringTensorType([None]))]
onnx_model = to_onnx(pipe, initial_types=initial_type, options={"zipmap": False})

out_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "onnx"))
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "arabic_sentiment_tiny.onnx")
with open(out_path, "wb") as f:
    f.write(onnx_model.SerializeToString())
print("Saved ONNX to:", out_path)
