# NOÛS Bias & Fairness Pipeline

This folder contains a runnable skeleton to assess model fairness using **Fairlearn**, **AIF360**, and **Aequitas**.

## Steps
1. Prepare a CSV at `ml/bias_pipeline/data/dataset.csv` with columns, e.g.:
   - `y_true` (0/1), `y_pred` (0/1), and at least one sensitive attribute, e.g. `gender` or `age_group`.
2. Install deps (locally):
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python pipeline.py
```
3. Reports will be saved to `ml/bias_pipeline/reports/`.
