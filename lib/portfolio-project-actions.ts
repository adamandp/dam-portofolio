"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/portfolio-auth";
import { deletePortfolioProject, persistPortfolioProject } from "@/lib/portfolio-projects";
import { validatePortfolioProject, validProjectId } from "@/lib/portfolio-project-validation";

export async function saveProjectAction(input: unknown, mode: "create" | "edit") {
  if ((await getAdminSession()).status !== "active") return { error: "Your session has expired. Please sign in again." };
  if (mode !== "create" && mode !== "edit") return { error: "Invalid project operation." };
  let project;
  try { project = validatePortfolioProject(input); }
  catch (error) { return { error: error instanceof Error ? error.message : "Invalid project." }; }
  try {
    const data = await persistPortfolioProject(project, mode);
    revalidatePath("/");
    revalidatePath("/admin-dashboard");
    return { data };
  } catch { return { error: "The project could not be saved. Please try again." }; }
}

export async function deleteProjectAction(id: unknown) {
  if ((await getAdminSession()).status !== "active") return { error: "Your session has expired. Please sign in again." };
  if (!validProjectId(id)) return { error: "Invalid project ID." };
  try {
    await deletePortfolioProject(id);
    revalidatePath("/");
    revalidatePath("/admin-dashboard");
    return { success: true };
  } catch { return { error: "The project could not be deleted. Please try again." }; }
}
