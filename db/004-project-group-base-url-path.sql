ALTER TABLE portfolio_project_groups
  ADD COLUMN IF NOT EXISTS base_url text NOT NULL DEFAULT '';
ALTER TABLE portfolio_project_group_members
  ADD COLUMN IF NOT EXISTS base_path text NOT NULL DEFAULT '';
UPDATE portfolio_project_groups
SET base_url='https://jobsresearch.adamandp.com'
WHERE lower(name)='jobs research' AND base_url='';
UPDATE portfolio_project_group_members m
SET base_path='/accounts-dashboard'
FROM portfolio_project_groups g, portfolio_projects p
WHERE m.group_id=g.id AND m.project_id=p.id
  AND lower(g.name)='jobs research'
  AND p.title='Jobs Research — Accounts Dashboard'
  AND m.base_path='';
