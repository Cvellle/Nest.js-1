-- Matches the actual production schema already in use.
-- Safe to re-run: only creates what's missing.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  roles JSONB DEFAULT '{"User": 2001}'::jsonb,
  refresh_token TEXT,
  profile_image JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
