
CREATE TABLE IF NOT EXISTS users_public (
  id UUID PRIMARY KEY,
  handle TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT
);
CREATE TABLE IF NOT EXISTS social_topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS social_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL,
  topic_id UUID REFERENCES social_topics(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  media_url TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS social_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES social_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS social_follows (
  follower UUID NOT NULL,
  followee UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (follower, followee)
);
CREATE TABLE IF NOT EXISTS social_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'text', -- text|audio
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
