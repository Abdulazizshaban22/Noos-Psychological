CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations and employees
CREATE TABLE IF NOT EXISTS orgs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  display_name TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Surveys & responses (6 dimensions)
CREATE TABLE IF NOT EXISTS surveys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
CREATE TABLE IF NOT EXISTS survey_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  scores JSONB NOT NULL, -- {emotional:0-100, occupational:0-100, physical:0-100, social:0-100, growth:0-100, financial:0-100}
  created_at TIMESTAMP DEFAULT now()
);

-- Vouchers for confidential sessions
CREATE TABLE IF NOT EXISTS voucher_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sessions INT NOT NULL DEFAULT 1,
  expires_days INT NOT NULL DEFAULT 90,
  created_at TIMESTAMP DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vouchers (
  code TEXT PRIMARY KEY,
  type_id UUID REFERENCES voucher_types(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  sessions_left INT NOT NULL DEFAULT 1,
  expires_at TIMESTAMP NOT NULL,
  redeemed_at TIMESTAMP
);

-- Aggregates
CREATE MATERIALIZED VIEW IF NOT EXISTS wbi_aggregates AS
SELECT
  s.org_id,
  date_trunc('week', sr.created_at) AS week,
  AVG((sr.scores->>'emotional')::NUMERIC) AS emotional,
  AVG((sr.scores->>'occupational')::NUMERIC) AS occupational,
  AVG((sr.scores->>'physical')::NUMERIC) AS physical,
  AVG((sr.scores->>'social')::NUMERIC) AS social,
  AVG((sr.scores->>'growth')::NUMERIC) AS growth,
  AVG((sr.scores->>'financial')::NUMERIC) AS financial
FROM surveys s
JOIN survey_responses sr ON sr.survey_id = s.id
GROUP BY 1,2;
