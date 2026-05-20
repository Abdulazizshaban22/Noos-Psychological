import pandas as pd, numpy as np, os
from pathlib import Path

# Fairlearn
from fairlearn.metrics import MetricFrame, selection_rate, demographic_parity_difference, equalized_odds_difference

# AIF360
from aif360.datasets import BinaryLabelDataset
from aif360.metrics import BinaryLabelDatasetMetric

# Aequitas
from aequitas.group import Group
from aequitas.preprocessing import preprocess_input_df

DATA = Path(__file__).parent / "data" / "dataset.csv"
REPORTS = Path(__file__).parent / "reports"
REPORTS.mkdir(parents=True, exist_ok=True)

if not DATA.exists():
    raise SystemExit(f"Missing dataset: {DATA}")

df = pd.read_csv(DATA)
y_true = df['y_true']
y_pred = df['y_pred']
sensitive = 'gender' if 'gender' in df.columns else df.columns[-1]

# ---- Fairlearn metrics ----
mf = MetricFrame(
    metrics={'selection_rate': selection_rate},
    y_true=y_true, y_pred=y_pred,
    sensitive_features=df[sensitive]
)
dp_diff = demographic_parity_difference(y_true, y_pred, sensitive_features=df[sensitive])
eo_diff = equalized_odds_difference(y_true, y_pred, sensitive_features=df[sensitive])

with open(REPORTS / "fairlearn_metrics.txt", "w", encoding="utf-8") as f:
    f.write(f"Per-group selection_rate:\n{mf.by_group}\n\n")
    f.write(f"Demographic Parity Difference: {dp_diff:.4f}\n")
    f.write(f"Equalized Odds Difference: {eo_diff:.4f}\n")

# ---- AIF360 metrics ----
bld = BinaryLabelDataset(df=df, label_names=['y_true'], protected_attribute_names=[sensitive], favorable_label=1, unfavorable_label=0)
bld_pred = BinaryLabelDataset(df=df.assign(y_true=y_pred), label_names=['y_true'], protected_attribute_names=[sensitive], favorable_label=1, unfavorable_label=0)
metric = BinaryLabelDatasetMetric(bld_pred, privileged_groups=[{sensitive: df[sensitive].mode()[0]}], unprivileged_groups=[{sensitive: x} for x in df[sensitive].unique() if x != df[sensitive].mode()[0]])
with open(REPORTS / "aif360_metrics.txt", "w", encoding="utf-8") as f:
    f.write(f"Statistical parity difference: {metric.statistical_parity_difference():.4f}\n")

# ---- Aequitas metrics ----
aq_df, _ = preprocess_input_df(df, label_col='y_true', score_col='y_pred', attr_cols=[sensitive])
g = Group()
xtab, _ = g.get_crosstabs(aq_df)
g.plot(xtab, kind='ppr', title='Aequitas — Predicted Positive Rate by Group')
import matplotlib.pyplot as plt
plt.savefig(REPORTS / "aequitas_ppr.png", dpi=150)
print("Fairness reports generated in:", REPORTS)
