
-- Wearables metrics
CREATE TABLE IF NOT EXISTS wearable_metrics (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  source TEXT NOT NULL, -- apple_health, google_fit, garmin, etc.
  metric_date DATE NOT NULL,
  steps INTEGER,
  heart_rate_avg NUMERIC,
  hrv_ms NUMERIC,
  sleep_minutes INTEGER,
  sleep_quality NUMERIC, -- 0..1
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wearable_user_date ON wearable_metrics(user_id, metric_date);

-- Gamification
CREATE TABLE IF NOT EXISTS gamification_points (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  points INTEGER NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gamification_badges (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_code TEXT NOT NULL,
  awarded_at TIMESTAMPTZ DEFAULT now()
);

-- Simple view for total points
CREATE OR REPLACE VIEW v_user_points AS
SELECT user_id, COALESCE(SUM(points),0) AS total_points
FROM gamification_points
GROUP BY user_id;
