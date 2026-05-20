
CREATE TABLE IF NOT EXISTS coaching_programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coach_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  duration_weeks INTEGER DEFAULT 4,
  price NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS coaching_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES coaching_programs(id) ON DELETE CASCADE,
  day_index INTEGER NOT NULL,
  title TEXT NOT NULL,
  detail TEXT
);
CREATE TABLE IF NOT EXISTS coaching_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES coaching_programs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'active'
);
CREATE TABLE IF NOT EXISTS coaching_progress (
  id BIGSERIAL PRIMARY KEY,
  enrollment_id UUID REFERENCES coaching_enrollments(id) ON DELETE CASCADE,
  task_id UUID REFERENCES coaching_tasks(id) ON DELETE SET NULL,
  done_at TIMESTAMPTZ DEFAULT now()
);
