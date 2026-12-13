ALTER TABLE portfolio_projects
  ADD COLUMN IF NOT EXISTS show_source_code_url boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_deployment_url boolean NOT NULL DEFAULT true;
