
CREATE TABLE IF NOT EXISTS anon_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL DEFAULT 'group', -- group | 1to1
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS anon_members (
  id BIGSERIAL PRIMARY KEY,
  room_id UUID REFERENCES anon_rooms(id) ON DELETE CASCADE,
  anon_key TEXT NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS anon_messages (
  id BIGSERIAL PRIMARY KEY,
  room_id UUID REFERENCES anon_rooms(id) ON DELETE CASCADE,
  anon_key TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
