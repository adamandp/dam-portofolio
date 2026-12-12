ALTER TABLE portfolio_projects
  ADD COLUMN title text,
  ADD COLUMN category text,
  ADD COLUMN short_desc text,
  ADD COLUMN full_desc text,
  ADD COLUMN challenges text,
  ADD COLUMN tech text[],
  ADD COLUMN images text[],
  ADD COLUMN source_code_url text,
  ADD COLUMN deployment_url text,
  ADD COLUMN color text,
  ADD COLUMN dark_color text,
  ADD COLUMN text_color text,
  ADD COLUMN dark_text_color text,
  ADD COLUMN is_public boolean NOT NULL DEFAULT false;
UPDATE portfolio_projects SET
 title=payload->>'title', category=payload->>'category',
 short_desc=payload->>'shortDesc', full_desc=payload->>'fullDesc',
 challenges=payload->>'challenges',
 tech=ARRAY(SELECT jsonb_array_elements_text(payload->'tech')),
 images=ARRAY(SELECT jsonb_array_elements_text(payload->'images')),
 source_code_url=payload->>'sourceCodeUrl',
 deployment_url=NULLIF(payload->>'deploymentUrL',''),
 color=payload->>'color', dark_color=payload->>'darkColor',
 text_color=payload->>'textColor', dark_text_color=payload->>'darkTextColor',
 is_public=COALESCE((payload->>'isPublic')::boolean,true);
ALTER TABLE portfolio_projects
 ALTER COLUMN title SET NOT NULL, ALTER COLUMN category SET NOT NULL,
 ALTER COLUMN short_desc SET NOT NULL, ALTER COLUMN full_desc SET NOT NULL,
 ALTER COLUMN challenges SET NOT NULL, ALTER COLUMN tech SET NOT NULL,
 ALTER COLUMN images SET NOT NULL, ALTER COLUMN source_code_url SET NOT NULL,
 ALTER COLUMN color SET NOT NULL, ALTER COLUMN dark_color SET NOT NULL,
 ALTER COLUMN text_color SET NOT NULL, ALTER COLUMN dark_text_color SET NOT NULL,
 ADD CONSTRAINT portfolio_projects_category_check CHECK (category IN ('frontend','backend')),
 DROP COLUMN payload;
CREATE TABLE portfolio_project_groups (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
 description text NOT NULL DEFAULT '',
 type text NOT NULL CHECK (type IN ('product','shared')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX portfolio_project_groups_name_unique ON portfolio_project_groups(lower(name));
CREATE TABLE portfolio_project_group_members (
 group_id bigint NOT NULL REFERENCES portfolio_project_groups(id) ON DELETE CASCADE,
 project_id bigint NOT NULL REFERENCES portfolio_projects(id) ON DELETE CASCADE,
 PRIMARY KEY(group_id,project_id)
);
CREATE UNIQUE INDEX portfolio_group_member_project_idx ON portfolio_project_group_members(project_id);
CREATE TABLE portfolio_project_dependencies (
 source_project_id bigint NOT NULL REFERENCES portfolio_projects(id) ON DELETE CASCADE,
 target_project_id bigint NOT NULL REFERENCES portfolio_projects(id) ON DELETE CASCADE,
 description text NOT NULL DEFAULT '',
 PRIMARY KEY(source_project_id,target_project_id),
 CHECK(source_project_id <> target_project_id)
);
CREATE INDEX portfolio_dependency_target_idx ON portfolio_project_dependencies(target_project_id);
