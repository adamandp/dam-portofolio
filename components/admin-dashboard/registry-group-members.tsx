"use client";

import { ArrowUpRight, ChevronRight, Database, Globe, HardDrive, Layers, Server, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { registrySections, infrastructureKind, registryMemberUrl, type MemberRole } from "@/lib/portfolio-registry-presentation";
import type { ProjectGroup } from "@/lib/portfolio-registry-types";
import type { Project } from "./project-model";

export function RegistryGroupMembers({group, members, onSelect}: {group: ProjectGroup; members: Project[]; onSelect: (id: number) => void}) {
  const sections = registrySections(group, members);

  function row(project: Project, role: MemberRole) {
    const kind = infrastructureKind(project.title);
    const Icon = role === "main" ? Globe : kind === "database" ? Database : kind === "storage" ? HardDrive : kind === "cache" ? Zap : kind === "vector" ? Layers : project.category === "frontend" ? Globe : Server;
    const url = registryMemberUrl(group, project, role);
    const primary = role === "main";
    return <div key={project.id} className={"min-w-0 overflow-hidden " + (primary ? "rounded-lg border bg-background" : "border-b last:border-b-0")}>
      <button type="button" onClick={() => onSelect(project.id)} className={"flex w-full min-w-0 items-center gap-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " + (primary ? "px-3 py-3" : "px-1 py-2.5")}>
        <span className={"grid shrink-0 place-items-center rounded-md " + (primary ? "size-10 bg-muted" : "size-8 bg-muted/60 text-muted-foreground")}><Icon className={primary ? "size-5" : "size-4"}/></span>
        <span className="min-w-0 flex-1">
          <span className={"block break-words [overflow-wrap:anywhere] " + (primary ? "text-sm font-semibold" : "text-sm font-medium")}>{project.title}</span>
          <span className="mt-1 block truncate text-xs text-muted-foreground">{project.shortDesc || "No description provided."}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2"><Badge variant="outline" className="capitalize">{role === "infrastructure" ? "Infrastructure" : project.category}</Badge><ChevronRight className="size-4 text-muted-foreground" aria-hidden="true"/></span>
      </button>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className={"flex min-w-0 items-start justify-between gap-2 text-xs text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " + (primary ? "border-t px-3 py-2.5" : "pb-2.5 pl-12 pr-1")} aria-label={"Open " + project.title + " in a new tab"}>
        <span className="min-w-0 break-all font-mono">{url}</span><ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden="true"/>
      </a>}
    </div>;
  }

  const heading = (label: string, count?: number) => <div className="mb-1.5 flex items-center justify-between gap-2"><h3 className="text-xs font-medium text-muted-foreground">{label}</h3>{count !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{count}</span>}</div>;

  return <div className="grid min-w-0 gap-4">
    {sections.main && <section>{heading("Main application")}{row(sections.main, "main")}</section>}
    {sections.additionalApplications.length > 0 && <section>{heading("Additional applications", sections.additionalApplications.length)}<div className="rounded-lg border px-2.5">{sections.additionalApplications.map(project => row(project, "service"))}</div></section>}
    {sections.backendServices.length > 0 && <section>{heading("Backend services", sections.backendServices.length)}<div className="rounded-lg border px-2.5">{sections.backendServices.map(project => row(project, "service"))}</div></section>}
    {sections.infrastructure.length > 0 && <section>{heading("Infrastructure & dependencies", sections.infrastructure.length)}<div className="rounded-lg border px-2.5">{sections.infrastructure.map(project => row(project, "infrastructure"))}</div></section>}
    {!members.length && <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">No projects in this group.</p>}
  </div>;
}
