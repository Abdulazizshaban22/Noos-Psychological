CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS practitioners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  gender TEXT,
  languages TEXT[],
  specialties TEXT[],
  license_no TEXT,
  license_body TEXT,
  city TEXT,
  bio TEXT,
  price_chat NUMERIC,
  price_voice NUMERIC,
  price_video NUMERIC,
  rating NUMERIC,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS availability_slots (
  id BIGSERIAL PRIMARY KEY,
  practitioner_id UUID REFERENCES practitioners(id) ON DELETE CASCADE,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  practitioner_id UUID REFERENCES practitioners(id),
  mode TEXT NOT NULL, -- chat|voice|video
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  price NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending|paid|cancelled|completed
  payment_intent_id TEXT,
  video_room_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessments (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL, -- PHQ9|GAD7
  lang TEXT NOT NULL DEFAULT 'ar',
  spec JSONB NOT NULL -- items, scoring
);

CREATE TABLE IF NOT EXISTS assessment_responses (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  assessment_code TEXT NOT NULL,
  answers JSONB NOT NULL,
  score INTEGER,
  flags JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orgs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sector TEXT,
  city TEXT
);

CREATE TABLE IF NOT EXISTS org_members (
  id BIGSERIAL PRIMARY KEY,
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'employee', -- employee|admin|coach
  anonymous_key TEXT
);

CREATE TABLE IF NOT EXISTS org_assessments (
  id BIGSERIAL PRIMARY KEY,
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  dim_scores JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS webinars (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  host_practitioner_id UUID REFERENCES practitioners(id),
  room_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS webinar_rsvps (
  id BIGSERIAL PRIMARY KEY,
  webinar_id UUID REFERENCES webinars(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  status TEXT DEFAULT 'going'
);

CREATE TABLE IF NOT EXISTS medical_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  practitioner_id UUID REFERENCES practitioners(id),
  type TEXT NOT NULL, -- 'report' | 'prescription'
  payload JSONB NOT NULL,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT now()
);
