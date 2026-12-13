import "server-only";
import { Pool } from "pg";
import type { PROJECTS_INTERFACE as Project } from "@/utils/static-data";

let pool: Pool | undefined;

export function db() {
  if (!process.env.DATABASE_URL) throw new Error("Portfolio database is not configured.");
  return pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 10000, idleTimeoutMillis: 10000, statement_timeout: 10000 });
}

const columns = 'id::float8 AS id, title, category, short_desc AS "shortDesc", full_desc AS "fullDesc", challenges, tech, images, source_code_url AS "sourceCodeUrl", deployment_url AS "deploymentUrL", show_source_code_url AS "showSourceCodeUrl", show_deployment_url AS "showDeploymentUrl", color, dark_color AS "darkColor", text_color AS "textColor", dark_text_color AS "darkTextColor", is_public AS "isPublic", updated_at::text AS "updatedAt"';

// Temporary read bridge for safe rollout: the old production schema can serve
// public pages until the relational migration is applied. No fallback for writes.
export async function listPortfolioProjects(publicOnly = false): Promise<Project[]> {
  try {
    const { rows } = await db().query<Project>("SELECT " + columns + " FROM portfolio_projects" + (publicOnly ? " WHERE is_public = true" : "") + " ORDER BY position, id");
    return rows.map(p => ({ ...p, deploymentUrL: p.deploymentUrL || undefined }));
  } catch (error) {
    if ((error as {code?:string}).code !== "42703") throw error;
    const {rows}=await db().query<{payload:Project;updatedAt:string}>('SELECT payload, updated_at::text AS "updatedAt" FROM portfolio_projects ORDER BY position,id');
    return rows.map(({payload,updatedAt})=>({...payload,updatedAt,isPublic:payload.isPublic??true})).filter(p=>!publicOnly||p.isPublic);
  }
}

export async function persistPortfolioProject(project: Project, mode: "create" | "edit"): Promise<Project> {
  const fields = ["title","category","short_desc","full_desc","challenges","tech","images","source_code_url","deployment_url","show_source_code_url","show_deployment_url","color","dark_color","text_color","dark_text_color","is_public"];
  const values = [project.id,project.title,project.category,project.shortDesc,project.fullDesc,project.challenges,project.tech,project.images,project.sourceCodeUrl,project.deploymentUrL || null,project.showSourceCodeUrl !== false,project.showDeploymentUrl !== false,project.color,project.darkColor,project.textColor,project.darkTextColor,project.isPublic === true];
  const sql = mode === "create"
    ? "INSERT INTO portfolio_projects (id," + fields.join(",") + ") VALUES (" + values.map((_,i) => "$"+(i+1)).join(",") + ")"
    : "UPDATE portfolio_projects SET " + fields.map((f,i) => f+"=$"+(i+2)).join(",") + ",updated_at=now() WHERE id=$1";
  if (mode === "edit" && !project.updatedAt) throw new Error("Reload this project before editing.");
  const result = await db().query<Project>(sql + (mode === "edit" ? " AND updated_at=$"+(values.length+1)+"::timestamptz" : "") + " RETURNING "+columns, mode === "edit" ? [...values,project.updatedAt] : values);
  if (result.rowCount !== 1) throw new Error("Project has changed. Reload the page before saving.");
  return {...result.rows[0],deploymentUrL:result.rows[0].deploymentUrL||undefined};
}

export async function deletePortfolioProject(id: number) {
  const result = await db().query("DELETE FROM portfolio_projects WHERE id=$1", [id]);
  if (result.rowCount !== 1) throw new Error("Project no longer exists.");
}
