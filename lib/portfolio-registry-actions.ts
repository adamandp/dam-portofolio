"use server";
import { getAdminSession } from "./portfolio-auth";
import { validProjectId } from "./portfolio-project-validation";
import { getRegistry, saveGroup, removeGroup, saveDependency } from "./portfolio-registry";
import { revalidatePath } from "next/cache";
import type { ProjectGroup, ProjectDependency } from "./portfolio-registry-types";

async function authorized() { return (await getAdminSession()).status === "active"; }
async function updated() { revalidatePath("/admin-dashboard/registry"); return {data:await getRegistry()}; }
export async function saveGroupAction(input:unknown) {
  if(!await authorized()) return {error:"Your session has expired."};
  if(!input || typeof input!=="object") return {error:"Invalid group."};
  const g=input as Partial<ProjectGroup>;
  if((g.id!==undefined && !validProjectId(g.id)) || typeof g.name!=="string" || !g.name.trim() || g.name.length>200 || typeof g.description!=="string" || g.description.length>2000 || (g.type!=="product" && g.type!=="shared") || !Array.isArray(g.projectIds) || g.projectIds.length>500 || !g.projectIds.every(validProjectId)) return {error:"Invalid group information."};
  try {await saveGroup({id:g.id,name:g.name.trim(),description:g.description.trim(),type:g.type,projectIds:[...new Set(g.projectIds)]});return await updated();}
  catch {return {error:"Unable to save group. Check the name and project membership."};}
}
export async function deleteGroupAction(id:unknown) {
  if(!await authorized()) return {error:"Your session has expired."};
  if(!validProjectId(id)) return {error:"Invalid group."};
  try {await removeGroup(id);return await updated();}catch{return {error:"Unable to delete group."};}
}
export async function dependencyAction(input:unknown,remove=false) {
  if(!await authorized()) return {error:"Your session has expired."};
  if(!input || typeof input!=="object" || typeof remove!=="boolean") return {error:"Invalid dependency."};
  const e=input as Partial<ProjectDependency>;
  if(!validProjectId(e.sourceProjectId) || !validProjectId(e.targetProjectId) || e.sourceProjectId===e.targetProjectId || typeof e.description!=="string" || e.description.length>1000) return {error:"Select two different projects."};
  try {await saveDependency({sourceProjectId:e.sourceProjectId,targetProjectId:e.targetProjectId,description:e.description.trim()},remove);return await updated();}catch{return {error:"Unable to update dependency."};}
}
