-- NOÛS init & metrics — 20251021
BEGIN;

CREATE TABLE IF NOT EXISTS journals (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journals_insights (
  id UUID PRIMARY KEY,
  journal_id UUID REFERENCES journals(id) ON DELETE CASCADE,
  nous_score INT CHECK (nous_score BETWEEN 0 AND 100),
  stress_index INT CHECK (stress_index BETWEEN 0 AND 100),
  mood_delta NUMERIC,
  explain JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS metrics_daily (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  day DATE NOT NULL,
  nous_avg INT,
  stress_avg INT,
  mood_var NUMERIC
);

-- PDPL DSR & Audit
CREATE TABLE IF NOT EXISTS dsr_requests (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL,           -- access | rectification | erasure | withdraw-consent
  status TEXT NOT NULL DEFAULT 'open', -- open | processing | done | rejected
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY,
  actor_id UUID,
  action TEXT NOT NULL,
  resource TEXT,
  at TIMESTAMPTZ DEFAULT now(),
  meta JSONB
);

COMMIT;