CREATE TABLE IF NOT EXISTS portfolio_projects (
  id bigint PRIMARY KEY,
  position bigint GENERATED ALWAYS AS IDENTITY,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
