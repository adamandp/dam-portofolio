export type ProjectGroup = { id: number; name: string; description: string; type: "product" | "shared"; projectIds: number[] };
export type ProjectDependency = { sourceProjectId: number; targetProjectId: number; description: string };
export type Registry = { groups: ProjectGroup[]; dependencies: ProjectDependency[] };
