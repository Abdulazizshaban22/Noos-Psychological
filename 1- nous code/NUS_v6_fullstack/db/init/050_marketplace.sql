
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
  mode TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  price NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_intent_id TEXT,
  video_room_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
