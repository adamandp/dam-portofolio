export type ProjectGroup = {
  id: number;
  name: string;
  description: string;
  type: "product" | "shared";
  baseUrl: string;
  projectIds: number[];
  projectPaths: Record<string, string>;
};
export type ProjectDependency = { sourceProjectId: number; targetProjectId: number; description: string };
export type Registry = { groups: ProjectGroup[]; dependencies: ProjectDependency[] };
