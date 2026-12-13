"use client";

import type { PROJECTS_INTERFACE } from "@/utils/static-data";
import { ArrowRight, Briefcase, Monitor, Server } from "lucide-react";
import Image from "next/image";
import { canOptimizePortfolioImage } from "@/lib/portfolio-image";
import { useEffect, useState } from "react";
import { lazy, Suspense } from "react";
const ProjectModal = lazy(() => import("./project-modal"));

interface ProjectContainerProps {
  projects: PROJECTS_INTERFACE[];
  setSelectedProject: (project: PROJECTS_INTERFACE) => void;
}

const PROJECT_GROUPS = [
  {
    category: "frontend",
    title: "Frontend",
    description: "Web and mobile experiences, from storefronts to interactive dashboards.",
    icon: Monitor,
    accent: "bg-pink-300 text-black",
  },
  {
    category: "backend",
    title: "Backend",
    description: "APIs, data pipelines, and the systems behind the experience.",
    icon: Server,
    accent: "bg-zinc-200 text-black dark:bg-zinc-700 dark:text-white",
  },
] as const;

function ProjectCard({
  project,
  onSelect,
}: {
  project: PROJECTS_INTERFACE;
  onSelect: (project: PROJECTS_INTERFACE) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden border-[3px] border-black bg-white text-left shadow-[5px_5px_0_0_#000] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[7px_7px_0_0_#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-500 dark:border-white dark:bg-zinc-800 dark:shadow-[5px_5px_0_0_#fff] dark:hover:shadow-[7px_7px_0_0_#fff]"
    >
      <div className="relative aspect-video w-full overflow-hidden border-b-[3px] border-black bg-zinc-100 dark:border-white dark:bg-zinc-950">
        {project.images.length > 0 ? (
          <Image
            src={/^https:\/\//i.test(project.images[0]) || project.images[0].startsWith("/") ? project.images[0] : "/" + project.images[0]}
            alt={project.title}
            fill
            unoptimized={!canOptimizePortfolioImage(project.images[0])}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain transition-transform duration-300 group-hover:scale-[1.025]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Briefcase size={48} className="opacity-30" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h4 className="text-xl font-black leading-tight tracking-tight uppercase group-hover:text-pink-600 dark:group-hover:text-pink-400">
          {project.title}
        </h4>
        <p className="mt-3 mb-5 flex-1 text-sm font-medium leading-relaxed text-zinc-700 dark:text-zinc-300">
          {project.shortDesc}
        </p>
        <div className="mb-5 flex flex-wrap gap-1.5">
          {project.tech.slice(0, 3).map((tech) => (
            <span key={tech} className="border border-black bg-zinc-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide dark:border-zinc-500 dark:bg-zinc-700">
              {tech}
            </span>
          ))}
          {project.tech.length > 3 && (
            <span className="border border-black bg-zinc-100 px-2 py-1 text-[10px] font-bold dark:border-zinc-500 dark:bg-zinc-700">
              +{project.tech.length - 3}
            </span>
          )}
        </div>
        <span className="flex items-center justify-between gap-2 border-t border-zinc-300 pt-3 text-xs font-black uppercase tracking-wide dark:border-zinc-600">
          View project <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}

function ProjectContainer({ projects: allProjects, setSelectedProject }: ProjectContainerProps) {
  return (
    <section
      id="projects"
      className="overflow-hidden border-y-4 border-black bg-[#FDFBF7] py-12 dark:border-white dark:bg-zinc-900 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <h2 className="mb-6 flex flex-col text-5xl font-black uppercase tracking-tight text-black dark:text-white md:text-7xl">
          <span>Proof of</span>
          <span className="text-[#ff3366]">Execution.</span>
        </h2>
        <nav aria-label="Project categories" className="mb-10 flex flex-wrap gap-3 lg:mb-14">
          {PROJECT_GROUPS.map(({ category, title }) => (
            <a key={category} href={"#projects-" + category} className="flex items-center gap-2 border-2 border-black bg-white px-3 py-2 text-xs font-black uppercase tracking-wide transition-colors hover:bg-pink-300 hover:text-black dark:border-white dark:bg-zinc-800 dark:hover:bg-pink-300 sm:text-sm">
              {title}
              <span className="opacity-60">{String(allProjects.filter((project) => project.category === category).length).padStart(2, "0")}</span>
              <ArrowRight size={14} />
            </a>
          ))}
        </nav>
        <div className="space-y-14 lg:space-y-20">
          {PROJECT_GROUPS.map(({ category, title, description, icon: Icon, accent }, index) => {
            const projects = allProjects.filter((project) => project.category === category);
            return (
              <section key={category} id={"projects-" + category} aria-labelledby={"heading-" + category} className="scroll-mt-28">
                <header className="mb-7 border-b-[3px] border-black pb-5 dark:border-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={"flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black dark:border-white " + accent}>
                        <Icon size={23} aria-hidden="true" />
                      </span>
                      <h3 id={"heading-" + category} className="text-3xl font-black uppercase tracking-tight sm:text-4xl">{title}</h3>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-zinc-600 dark:text-zinc-400">0{index + 1} / {String(projects.length).padStart(2, "0")} PROJECTS</span>
                  </div>
                  <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">{description}</p>
                </header>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {projects.map((project) => (
                    <div key={project.id} className="min-w-0"><ProjectCard project={project} onSelect={setSelectedProject} /></div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function ProjectSection({ projects }: { projects: PROJECTS_INTERFACE[] }) {
  const [selectedProject, setSelectedProject] =
    useState<PROJECTS_INTERFACE | null>(null);

  useEffect(() => {
    if (selectedProject) {
      // Mencegah background page ikut ke-scroll saat Modal terbuka
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedProject]);

  return (
    <>
      <ProjectContainer projects={projects} setSelectedProject={setSelectedProject} />
      {selectedProject && <Suspense fallback={<div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/60 text-white">Loading project… <button type="button" onClick={()=>setSelectedProject(null)} className="rounded border px-4 py-2">Cancel</button></div>}><ProjectModal key={selectedProject.id}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
      /></Suspense>}
    </>
  );
}
