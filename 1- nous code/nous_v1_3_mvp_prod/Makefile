.PHONY: model bias-reports

model:
	python -m venv .venv && . .venv/bin/activate && pip install -r ml/training/requirements.txt && python ml/training/train_sklearn_to_onnx.py

bias-reports:
	python -m venv .venv && . .venv/bin/activate && pip install -r ml/bias_pipeline/requirements.txt && python ml/bias_pipeline/pipeline.py
