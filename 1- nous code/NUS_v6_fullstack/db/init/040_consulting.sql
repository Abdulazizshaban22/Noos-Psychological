
CREATE TABLE IF NOT EXISTS clinical_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL,
  practitioner_id UUID NOT NULL,
  user_id UUID NOT NULL,
  soap JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
