
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- users (minimal)
CREATE TABLE IF NOT EXISTS app_user (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  nickname TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- social
CREATE TABLE IF NOT EXISTS post (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES app_user(id),
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
CREATE TABLE IF NOT EXISTS comment (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES post(id) ON DELETE CASCADE,
  user_id UUID REFERENCES app_user(id),
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- anon vent
CREATE TABLE IF NOT EXISTS vent_message (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel TEXT,
  body TEXT NOT NULL,
  risk_label TEXT,
  scores JSONB,
  created_at TIMESTAMP DEFAULT now()
);

-- coaching
CREATE TABLE IF NOT EXISTS program (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  days INT DEFAULT 14
);
CREATE TABLE IF NOT EXISTS task (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES program(id) ON DELETE CASCADE,
  day INT,
  title TEXT,
  kind TEXT  -- breathe/sleep/journal/etc
);
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES app_user(id),
  program_id UUID REFERENCES program(id),
  task_id UUID REFERENCES task(id),
  status TEXT, -- done/skipped
  note TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- consulting marketplace
CREATE TABLE IF NOT EXISTS practitioner (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT,
  specialty TEXT,
  license_no TEXT,
  gender TEXT,
  languages TEXT,
  bio TEXT
);
CREATE TABLE IF NOT EXISTS availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  practitioner_id UUID REFERENCES practitioner(id) ON DELETE CASCADE,
  start_ts TIMESTAMP,
  end_ts TIMESTAMP
);
CREATE TABLE IF NOT EXISTS booking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  practitioner_id UUID REFERENCES practitioner(id),
  user_id UUID REFERENCES app_user(id),
  start_ts TIMESTAMP,
  end_ts TIMESTAMP,
  status TEXT, -- pending/confirmed/completed/cancelled
  room_id TEXT,
  payment_status TEXT
);

-- org / work
CREATE TABLE IF NOT EXISTS org (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS survey_response (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES org(id),
  employee_token TEXT,
  scores JSONB,
  created_at TIMESTAMP DEFAULT now()
);
