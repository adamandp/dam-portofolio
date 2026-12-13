import type { PROJECTS_INTERFACE } from "@/utils/static-data";

export type Project = PROJECTS_INTERFACE;
export type Filter = "all" | Project["category"];
export type Editor = { mode: "create" } | { mode: "edit"; project: Project };

export function getImageSrc(path: string) {
  if (/^https?:\/\//i.test(path) || path.startsWith("data:image/") || path.startsWith("blob:")) return path;
  return path.startsWith("/") ? path : "/" + path;
}

export function parseTechnologies(value: string) {
  return value.split(/[,\n]+/).map((item) => item.trim()).filter(Boolean);
}

export function createProjectDraft(project?: Project) {
  return {
    isPublic: project?.isPublic ?? false,
    title: project?.title ?? "",
    category: project?.category ?? "frontend" as Project["category"],
    shortDesc: project?.shortDesc ?? "",
    fullDesc: project?.fullDesc ?? "",
    challenges: project?.challenges ?? "",
    techText: project?.tech.join(", ") ?? "",
    images: project?.images ?? [],
    sourceCodeUrl: project?.sourceCodeUrl ?? "",
    deploymentUrl: project?.deploymentUrL ?? "",
    showSourceCodeUrl: project?.showSourceCodeUrl ?? true,
    showDeploymentUrl: project?.showDeploymentUrl ?? true,
    color: project?.color ?? "bg-pink-400",
    darkColor: project?.darkColor ?? "dark:bg-pink-500",
    textColor: project?.textColor ?? "text-black",
    darkTextColor: project?.darkTextColor ?? "dark:text-black",
  };
}

export type ProjectDraft = ReturnType<typeof createProjectDraft>;

export function hasDraftChanges(initial: ProjectDraft, draft: ProjectDraft) {
  return (Object.keys(initial) as (keyof ProjectDraft)[]).some((key) => {
    if (key === "images") {
      return initial.images.length !== draft.images.length ||
        initial.images.some((image, index) => image !== draft.images[index]);
    }
    return initial[key] !== draft[key];
  });
}

export function toProject(draft: ProjectDraft, id: Project["id"]): Project {
  return {
    id,
    isPublic: draft.isPublic,
    title: draft.title.trim(),
    category: draft.category,
    shortDesc: draft.shortDesc.trim(),
    fullDesc: draft.fullDesc.trim(),
    challenges: draft.challenges.trim(),
    tech: parseTechnologies(draft.techText),
    images: draft.images,
    sourceCodeUrl: draft.sourceCodeUrl.trim(),
    deploymentUrL: draft.deploymentUrl.trim() || undefined,
    showSourceCodeUrl: draft.showSourceCodeUrl,
    showDeploymentUrl: draft.showDeploymentUrl,
    color: draft.color.trim() || "bg-pink-400",
    darkColor: draft.darkColor.trim() || "dark:bg-pink-500",
    textColor: draft.textColor.trim() || "text-black",
    darkTextColor: draft.darkTextColor.trim() || "dark:text-black",
  };
}
