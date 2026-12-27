-- Gul's Kitchen database schema (PostgreSQL 13+). Safe to run more than once.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_no     bigserial UNIQUE,              -- public numeric ID, shown as GK-000123
  handle        text NOT NULL,                 -- @handle, 3-20 chars, a-z 0-9 _
  display_name  text NOT NULL,
  email         text,
  password_hash text,
  bio           text NOT NULL DEFAULT '',
  avatar        jsonb NOT NULL DEFAULT '{}'::jsonb,
  pinned_badges text[] NOT NULL DEFAULT '{}',
  role          text NOT NULL DEFAULT 'user' CHECK (role IN ('user','mod','admin','system')),
  banned_until  timestamptz,
  ban_reason    text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_handle_lower ON users (lower(handle));
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower ON users (lower(email)) WHERE email IS NOT NULL;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,                 -- sha256 of the cookie token
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  mime       text NOT NULL,
  data       bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipes (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text NOT NULL UNIQUE,
  author_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section          text NOT NULL CHECK (section IN ('fitness','sweet','lunch','appetizers','drinks')),
  title            text NOT NULL,
  description      text NOT NULL DEFAULT '',
  emoji            text NOT NULL DEFAULT '🍽️',
  color            text NOT NULL DEFAULT 'pink',
  minutes          int  NOT NULL DEFAULT 30,
  serves           int  NOT NULL DEFAULT 2,
  level            text NOT NULL DEFAULT 'Easy',
  ingredients      jsonb NOT NULL DEFAULT '[]'::jsonb,
  steps            jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_name      text,
  source_url       text,
  image_id         uuid REFERENCES images(id) ON DELETE SET NULL,
  comments_enabled boolean NOT NULL DEFAULT true,
  is_seed          boolean NOT NULL DEFAULT false,
  hidden           boolean NOT NULL DEFAULT false,
  rating_count     int NOT NULL DEFAULT 0,      -- kept in sync by the app
  rating_sum       int NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS recipes_section ON recipes (section, created_at DESC);
CREATE INDEX IF NOT EXISTS recipes_author ON recipes (author_id);

CREATE TABLE IF NOT EXISTS ratings (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id  uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  stars      int  NOT NULL CHECK (stars BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, recipe_id)
);
CREATE INDEX IF NOT EXISTS ratings_recipe ON ratings (recipe_id);

CREATE TABLE IF NOT EXISTS tried (               -- "I made this!"
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id  uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, recipe_id)
);

CREATE TABLE IF NOT EXISTS saves (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id  uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, recipe_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id  uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body       text NOT NULL,
  hidden     boolean NOT NULL DEFAULT false,   -- hidden by reports or a moderator
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS comments_recipe ON comments (recipe_id, created_at);
CREATE INDEX IF NOT EXISTS comments_user ON comments (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS comment_hearts (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment_id uuid NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, comment_id)
);

CREATE TABLE IF NOT EXISTS reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id  uuid NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason      text NOT NULL DEFAULT '',
  resolved    boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (comment_id, reporter_id)
);

CREATE TABLE IF NOT EXISTS strikes (             -- spam detections
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason     text NOT NULL,
  excerpt    text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS strikes_user ON strikes (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS bans (                -- history of temporary bans
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason     text NOT NULL,
  until      timestamptz NOT NULL,
  by_user    uuid REFERENCES users(id) ON DELETE SET NULL,  -- null = automatic
  lifted     boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bans_user ON bans (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code        text NOT NULL,
  earned_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code)
);

CREATE TABLE IF NOT EXISTS activity_days (       -- one row per active day, for streaks
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS flags (               -- small per-user facts for secret badges
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flag    text NOT NULL,
  PRIMARY KEY (user_id, flag)
);
