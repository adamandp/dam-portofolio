import type { PROJECTS_INTERFACE as Project } from "@/utils/static-data";

function boundedText(value: unknown, max: number, required = false): string {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new Error("Invalid project field.");
  }
  return value.trim();
}

function webUrl(value: unknown): string {
  const raw = boundedText(value, 2048);
  if (!raw) return "";
  const url = new URL(raw);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) throw new Error("Invalid website URL.");
  return raw;
}

function imagePath(value: unknown): string {
  const raw = boundedText(value, 2048, true);
  const url = new URL(raw);
  const endpoint = process.env.PORTFOLIO_STORAGE_ENDPOINT;
  const bucket = process.env.PORTFOLIO_STORAGE_BUCKET;
  const publicOrigin = process.env.PORTFOLIO_PLAYGROUND === "1" && process.env.PORTFOLIO_PUBLIC_STORAGE_ORIGIN === "https://playground.adamandp.com"
    ? "https://playground.adamandp.com" : endpoint && new URL(endpoint).origin;
  if (!endpoint || !bucket || url.origin !== publicOrigin || !url.pathname.startsWith("/" + bucket + "/projects/") || url.username || url.password || url.search || url.hash) {
    throw new Error("Invalid project image URL.");
  }
  return raw;
}

export function validProjectId(id: unknown): id is number {
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0;
}

export function validatePortfolioProject(input: unknown): Project {
  if (!input || typeof input !== "object") throw new Error("Invalid project.");
  const p = input as Record<string, unknown>;
  if (!validProjectId(p.id) || (p.category !== "frontend" && p.category !== "backend")) throw new Error("Invalid project identity.");
  if (!Array.isArray(p.tech) || p.tech.length > 50 || !Array.isArray(p.images) || p.images.length > 60) throw new Error("Invalid project list fields.");
  return {
    updatedAt: typeof p.updatedAt === "string" && Number.isFinite(Date.parse(p.updatedAt)) ? p.updatedAt : undefined,
    isPublic: p.isPublic === true,
    id: p.id, category: p.category, title: boundedText(p.title, 200, true),
    shortDesc: boundedText(p.shortDesc, 1000, true), fullDesc: boundedText(p.fullDesc, 20000),
    challenges: boundedText(p.challenges, 20000), tech: p.tech.map((v) => boundedText(v, 120, true)),
    images: p.images.map(imagePath), sourceCodeUrl: webUrl(p.sourceCodeUrl),
    deploymentUrL: p.deploymentUrL ? webUrl(p.deploymentUrL) : undefined,
    showSourceCodeUrl: p.showSourceCodeUrl !== false,
    showDeploymentUrl: p.showDeploymentUrl !== false,
    color: boundedText(p.color, 100, true), darkColor: boundedText(p.darkColor, 100, true),
    textColor: boundedText(p.textColor, 100, true), darkTextColor: boundedText(p.darkTextColor, 100, true),
  };
}
