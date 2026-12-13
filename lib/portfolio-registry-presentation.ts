import type { ProjectGroup } from "./portfolio-registry-types";

type Member = { id: number; title: string; category: "frontend" | "backend"; deploymentUrL?: string };
export type InfrastructureKind = "database" | "storage" | "cache" | "vector" | "other";
export type MemberRole = "main" | "service" | "infrastructure";

const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");

export function infrastructureKind(title: string): InfrastructureKind | null {
  const name = normalize(title);
  // Match resource names, not technologies used by an application.
  if (/^(postgresql|postgres|mysql|mariadb|mongodb|neon|supabase database|database)\b/.test(name)) return "database";
  if (/^(object storage|s3|rustfs|minio|blob storage)\b/.test(name)) return "storage";
  if (/^(redis|valkey|memcached|cache)\b/.test(name)) return "cache";
  if (/^(milvus|zilliz|qdrant|weaviate|pinecone|vector database|vector store)\b/.test(name)) return "vector";
  if (/^(message queue|rabbitmq|kafka|infrastructure|monitoring|grafana|loki|tempo|mimir)\b/.test(name)) return "other";
  return null;
}

export function registrySections<T extends Member>(group: Pick<ProjectGroup, "name" | "type">, members: T[]) {
  const infrastructure = members.filter(p => infrastructureKind(p.title) !== null);
  const applications = members.filter(p => infrastructureKind(p.title) === null);
  const frontends = applications.filter(p => p.category === "frontend");
  const groupName = normalize(group.name);
  const mainCandidates = frontends.filter(p => {
    const title = normalize(p.title);
    return title === groupName || /(?:\s[—–-]\s|\s)(application|main application|web|main dashboard)$/.test(title);
  }).filter(p => !/\b(accounts?|admin|internal)\s+(dashboard|application|frontend)\b/i.test(p.title));
  const fallback = frontends.filter(p => !/\b(accounts?|admin|internal)\s+(dashboard|application)\b/i.test(p.title));
  const main = group.type === "product"
    ? mainCandidates.find(p => normalize(p.title) === groupName || /\sapplication$/i.test(p.title))
      ?? mainCandidates[0] ?? (fallback.length === 1 ? fallback[0] : undefined)
    : undefined;
  const remaining = applications.filter(p => p.id !== main?.id);
  return {
    main,
    additionalApplications: remaining.filter(p => p.category === "frontend"),
    backendServices: remaining.filter(p => p.category === "backend"),
    infrastructure,
  };
}

function safeUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    if (["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password) return value;
  } catch { /* Unconfigured or invalid URL. */ }
  return undefined;
}

export function registryMemberUrl(group: Pick<ProjectGroup, "baseUrl" | "projectPaths">, member: Member, role: MemberRole) {
  if (role === "infrastructure") return undefined;
  const base = safeUrl(group.baseUrl);
  const path = group.projectPaths?.[String(member.id)] ?? "";
  // An empty child path means no route was configured, except for the primary app.
  if (base && (role === "main" || path.startsWith("/") && !path.startsWith("//"))) {
    return safeUrl(base.replace(/\/$/, "") + (path || ""));
  }
  return safeUrl(member.deploymentUrL);
}
