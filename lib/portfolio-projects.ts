import "server-only";
import { Pool } from "pg";
import type { PROJECTS_INTERFACE as Project } from "@/utils/static-data";

let pool: Pool | undefined;

function db() {
  if (!process.env.DATABASE_URL) throw new Error("Portfolio database is not configured.");
  return pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 10000, idleTimeoutMillis: 10000, statement_timeout: 10000 });
}

export async function listPortfolioProjects(): Promise<Project[]> {
  const { rows } = await db().query<{ payload: Project }>("SELECT payload FROM portfolio_projects ORDER BY position, id");
  return rows.map(({ payload }) => payload);
}

export async function persistPortfolioProject(project: Project, mode: "create" | "edit"): Promise<Project> {
  const result = mode === "create"
    ? await db().query("INSERT INTO portfolio_projects (id, payload) VALUES ($1, $2::jsonb)", [project.id, JSON.stringify(project)])
    : await db().query("UPDATE portfolio_projects SET payload=$2::jsonb, updated_at=now() WHERE id=$1", [project.id, JSON.stringify(project)]);
  if (result.rowCount !== 1) throw new Error("Project no longer exists.");
  return project;
}

export async function deletePortfolioProject(id: number) {
  const result = await db().query("DELETE FROM portfolio_projects WHERE id=$1", [id]);
  if (result.rowCount !== 1) throw new Error("Project no longer exists.");
}
