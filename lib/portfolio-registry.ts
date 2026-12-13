import "server-only";
import { db } from "./portfolio-projects";
import type { Registry, ProjectGroup, ProjectDependency } from "./portfolio-registry-types";

export async function getRegistry(): Promise<Registry> {
  try {
    const [groups, dependencies] = await Promise.all([
      db().query<ProjectGroup>(`SELECT g.id::float8 AS id, g.name, g.description, g.type,
        g.base_url AS "baseUrl",
        ARRAY(SELECT m.project_id::float8 FROM portfolio_project_group_members m WHERE m.group_id=g.id ORDER BY m.project_id) AS "projectIds",
        COALESCE((SELECT jsonb_object_agg(m.project_id::text,m.base_path) FROM portfolio_project_group_members m WHERE m.group_id=g.id), '{}'::jsonb) AS "projectPaths"
        FROM portfolio_project_groups g ORDER BY g.type, g.name`),
      db().query<ProjectDependency>('SELECT source_project_id::float8 AS "sourceProjectId", target_project_id::float8 AS "targetProjectId", description FROM portfolio_project_dependencies ORDER BY source_project_id,target_project_id')
    ]);
    return { groups: groups.rows, dependencies: dependencies.rows };
  } catch(error) {
    if ((error as {code?:string}).code === "42P01") return {groups:[],dependencies:[]};
    throw error;
  }
}

export async function saveGroup(group: Omit<ProjectGroup,"id"> & {id?:number}) {
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const result = group.id
      ? await client.query<{id:number}>("UPDATE portfolio_project_groups SET name=$2,description=$3,type=$4,base_url=$5,updated_at=now() WHERE id=$1 RETURNING id::float8 AS id",[group.id,group.name,group.description,group.type,group.baseUrl])
      : await client.query<{id:number}>("INSERT INTO portfolio_project_groups(name,description,type,base_url) VALUES($1,$2,$3,$4) RETURNING id::float8 AS id",[group.name,group.description,group.type,group.baseUrl]);
    if (!result.rowCount) throw new Error("Group not found.");
    const id=result.rows[0].id;
    await client.query("DELETE FROM portfolio_project_group_members WHERE group_id=$1",[id]);
    if (group.projectIds.length) {
      const paths=group.projectIds.map(projectId=>group.projectPaths[String(projectId)]??"");
      await client.query("INSERT INTO portfolio_project_group_members(group_id,project_id,base_path) SELECT $1, x.project_id, x.base_path FROM unnest($2::bigint[],$3::text[]) AS x(project_id,base_path)",[id,group.projectIds,paths]);
    }
    await client.query("COMMIT");
  } catch(error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function removeGroup(id:number) {
  const result=await db().query("DELETE FROM portfolio_project_groups WHERE id=$1",[id]);
  if (!result.rowCount) throw new Error("Group not found.");
}

export async function saveDependency(edge:ProjectDependency, remove:boolean) {
  if(remove) await db().query("DELETE FROM portfolio_project_dependencies WHERE source_project_id=$1 AND target_project_id=$2",[edge.sourceProjectId,edge.targetProjectId]);
  else await db().query("INSERT INTO portfolio_project_dependencies(source_project_id,target_project_id,description) VALUES($1,$2,$3) ON CONFLICT(source_project_id,target_project_id) DO UPDATE SET description=excluded.description",[edge.sourceProjectId,edge.targetProjectId,edge.description]);
}
