import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import { PROJECTS } from "../utils/static-data.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const pool = new Pool({ connectionString, max: 1 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(92348076)");
  await client.query(await readFile(new URL("../db/001-portfolio-projects.sql", import.meta.url), "utf8"));
  const result = await client.query("SELECT 1 FROM portfolio_migrations WHERE version = $1", ["001-portfolio-projects"]);
  if (!result.rowCount) {
    for (const project of PROJECTS) {
      await client.query("INSERT INTO portfolio_projects (id, payload) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING", [project.id, JSON.stringify(project)]);
    }
    await client.query("INSERT INTO portfolio_migrations (version) VALUES ($1)", ["001-portfolio-projects"]);
  }
  const registry = await client.query("SELECT 1 FROM portfolio_migrations WHERE version = $1", ["002-relational-registry"]);
  if (!registry.rowCount) {
    await client.query(await readFile(new URL("../db/002-relational-registry.sql", import.meta.url), "utf8"));
    await client.query("INSERT INTO portfolio_migrations (version) VALUES ($1)", ["002-relational-registry"]);
  }
  const links = await client.query("SELECT 1 FROM portfolio_migrations WHERE version = $1", ["003-project-link-visibility"]);
  if (!links.rowCount) {
    await client.query(await readFile(new URL("../db/003-project-link-visibility.sql", import.meta.url), "utf8"));
    await client.query("INSERT INTO portfolio_migrations (version) VALUES ($1)", ["003-project-link-visibility"]);
  }
  const groupUrls = await client.query("SELECT 1 FROM portfolio_migrations WHERE version = $1", ["004-project-group-base-url-path"]);
  if (!groupUrls.rowCount) {
    await client.query(await readFile(new URL("../db/004-project-group-base-url-path.sql", import.meta.url), "utf8"));
    await client.query("INSERT INTO portfolio_migrations (version) VALUES ($1)", ["004-project-group-base-url-path"]);
  }
  const count = await client.query("SELECT count(*)::int AS total FROM portfolio_projects");
  await client.query("COMMIT");
  console.log("Portfolio migration complete; project count:", count.rows[0].total);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
