"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownUp, ArrowLeft, ArrowRight, ArrowUpRight, Code2, FolderKanban, Globe, Image as ImageIcon, Monitor, Plus, Search, Server, Trash2 } from "lucide-react";
import { saveProjectAction, deleteProjectAction } from "@/lib/portfolio-project-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { getImageSrc, type Editor, type Filter, type Project } from "./project-model";
import { ProjectEditor } from "./project-editor";
import { AdminLogoutButton } from "./admin-session";
import { AdminMobileNavigation } from "./admin-navigation";
import { useImagePreviews } from "./use-image-previews";

const filters = [
  { value: "all", label: "All projects" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
] as const;

export default function AdminDashboard({ initialProjects }: { initialProjects: Project[] }) {
  const isMobile = useIsMobile();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const { createPreview, getImageName, persistImages } = useImagePreviews(projects, editor !== null);
  const [remove, setRemove] = useState<Project | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [ascending, setAscending] = useState<boolean | null>(null);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [imagePreview, setImagePreview] = useState<{ project: Project; index: number } | null>(null);

  const filtered = projects.filter((project) =>
    (filter === "all" || project.category === filter) &&
    [project.title, project.shortDesc, ...project.tech].join(" ").toLowerCase().includes(search.toLowerCase())
  );
  const visible = ascending === null ? filtered : [...filtered].sort((a, b) => (ascending ? 1 : -1) * a.title.localeCompare(b.title));
  const frontend = projects.filter((project) => project.category === "frontend").length;
  const backend = projects.length - frontend;
  const live = projects.filter((project) => project.deploymentUrL).length;
  const previewImages = imagePreview?.project.images ?? [];
  const activeImage = imagePreview ? previewImages[imagePreview.index] : undefined;

  async function save(project: Project) {
    if (!editor) return;
    const mode = editor.mode;
    const images = await persistImages(project.images);
    const result = await saveProjectAction({ ...project, images }, mode);
    if (!result.data) throw new Error(result.error);
    const saved = result.data;
    setProjects((previous) => mode === "edit" ? previous.map((item) => item.id === saved.id ? saved : item) : [...previous, saved]);
    setEditor(null);
    setNotice(mode === "edit" ? "Project updated." : "Project created.");
  }

  async function deleteProject() {
    if (!remove || deleting) return;
    setDeleting(true);
    try {
      const result = await deleteProjectAction(remove.id);
      if (!result.success) throw new Error(result.error);
      setProjects((previous) => previous.filter((project) => project.id !== remove.id));
      setRemove(null);
      setDeleteConfirmation("");
      setNotice("Project deleted.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to delete project.");
      setRemove(null);
    } finally { setDeleting(false); }
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur">
        <div className="flex min-w-0 items-center gap-2"><AdminMobileNavigation/><Link href="/admin-dashboard" className="flex min-w-0 items-center gap-3">
          <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:flex lg:hidden"><Code2 className="size-5" /></span>
          <span className="grid min-w-0 text-left text-sm leading-tight"><span className="truncate font-semibold">Dam Portfolio</span><span className="truncate text-xs text-muted-foreground">Project management</span></span>
        </Link></div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge variant="outline" className="hidden sm:inline-flex">Live</Badge>
          <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/" target="_blank" />}><span className="hidden sm:inline">View portfolio</span><span className="sr-only sm:hidden">View portfolio</span><ArrowUpRight /></Button>
          <AdminLogoutButton />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">Portfolio / Projects</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Projects</h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage all projects and their public portfolio visibility.</p>
          </div>
          <Button size="lg" onClick={() => setEditor({ mode: "create" })}><Plus /> Add project</Button>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {([
            { label: "Total projects", value: projects.length, icon: FolderKanban },
            { label: "Frontend", value: frontend, icon: Monitor },
            { label: "Backend", value: backend, icon: Server },
            { label: "Live demos", value: live, icon: Globe },
          ]).map(({ label, value, icon: Icon }) => (
            <Card key={label} className="gap-2">
              <CardHeader className="flex flex-row items-center justify-between gap-2"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle><Icon className="size-4 text-muted-foreground" /></CardHeader>
              <CardContent><div className="text-2xl font-semibold tabular-nums tracking-tight">{value}</div></CardContent>
            </Card>
          ))}
        </div>

        <Card className="gap-0 py-0">
          <div className="flex flex-col gap-3 border-b p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><h2 className="font-semibold">Project library</h2><p className="text-xs text-muted-foreground">Select a project row to open its configuration.</p></div>
              <span className="text-xs text-muted-foreground">{visible.length} of {projects.length} projects</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:max-w-xs"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search projects" placeholder="Search projects..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" /></div>
              <div className="flex gap-1 rounded-lg bg-muted p-1">
                {filters.map(({ value, label }) => <Button key={value} variant={filter === value ? "outline" : "ghost"} size="sm" onClick={() => setFilter(value)}>{value === "all" ? "All" : label}</Button>)}
              </div>
            </div>
            {notice && <p role="status" className="rounded-md bg-muted px-3 py-2 text-xs">{notice}</p>}
          </div>

          <Table>
            <TableHeader><TableRow><TableHead className="pl-4"><Button variant="ghost" size="sm" className="-ml-2" onClick={() => setAscending(ascending === null ? true : !ascending)}>Project <ArrowDownUp /></Button></TableHead><TableHead>Category</TableHead><TableHead className="hidden lg:table-cell">Stack</TableHead><TableHead className="hidden md:table-cell">Gallery</TableHead><TableHead className="hidden md:table-cell">Demo</TableHead><TableHead className="pr-4 text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {visible.map((project) => (
                <TableRow
                  key={project.id}
                  tabIndex={0}
                  aria-label={"Open " + project.title + " project settings"}
                  className="cursor-pointer focus-visible:bg-muted/70"
                  onClick={() => setEditor({ mode: "edit", project })}
                  onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setEditor({ mode: "edit", project }); } }}
                >
                  <TableCell className="min-w-0 py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <button type="button" disabled={project.images.length === 0} onClick={(event) => { event.stopPropagation(); setImagePreview({ project, index: 0 }); }} aria-label={"View images for " + project.title} className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted transition-opacity hover:opacity-80 disabled:cursor-default">
                        {project.images[0] ? <Image src={getImageSrc(project.images[0])} alt={project.title + " cover"} fill unoptimized sizes="56px" className="object-cover" /> : <ImageIcon className="size-5 text-muted-foreground" />}
                      </button>
                      <div className="min-w-0">
                        <div className="max-w-[150px] truncate font-medium sm:max-w-[260px]">{project.title}</div>
                        <div className="hidden max-w-[260px] truncate text-xs text-muted-foreground sm:block">{project.shortDesc}</div>
                        <button type="button" disabled={project.images.length === 0} onClick={(event) => { event.stopPropagation(); setImagePreview({ project, index: 0 }); }} className="mt-1 text-xs text-muted-foreground hover:text-foreground disabled:cursor-default">{project.images.length} {project.images.length === 1 ? "image" : "images"} · View gallery</button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={project.category === "frontend" ? "secondary" : "outline"} className="capitalize">{project.category}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell"><div className="flex gap-1">{project.tech.slice(0, 2).map((tech, index) => <Badge key={index} variant="outline">{tech}</Badge>)}{project.tech.length > 2 && <span className="text-xs text-muted-foreground">+{project.tech.length - 2}</span>}</div></TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{project.images.length} images</TableCell>
                  <TableCell className="hidden md:table-cell">{project.deploymentUrL ? <Badge variant="secondary">Available</Badge> : <span className="text-xs text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="pr-4">
                    <div className="flex justify-end">
                      <Button size="icon-sm" variant="ghost" aria-label={"Delete " + project.title} onClick={(event) => { event.stopPropagation(); setDeleteConfirmation(""); setRemove(project); }}><Trash2 className="text-muted-foreground" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {visible.length === 0 && <TableRow><TableCell colSpan={6} className="py-14 text-center text-muted-foreground">No projects found.</TableCell></TableRow>}
            </TableBody>
          </Table>
          <div className="border-t p-4 text-xs text-muted-foreground">Showing {visible.length} projects. Changes are saved to the live portfolio.</div>
        </Card>
      </main>

      {editor && <ProjectEditor key={editor.mode === "edit" ? String(editor.project.id) : "new"} editor={editor} isMobile={isMobile} onClose={() => setEditor(null)} onSave={save} createPreview={createPreview} getImageName={getImageName} />}

      {remove && (
        <Dialog open onOpenChange={(open) => { if (!open) { setRemove(null); setDeleteConfirmation(""); } }} disablePointerDismissal>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete project?</DialogTitle>
              <DialogDescription>This permanently removes <strong>{remove.title}</strong> from the live portfolio. Type the project name below to confirm.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2"><Label htmlFor="confirm-project-delete">Type {remove.title} to confirm</Label><Input id="confirm-project-delete" autoComplete="off" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} placeholder={remove.title} /></div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setRemove(null); setDeleteConfirmation(""); }}>Cancel</Button>
              <Button variant="destructive" disabled={deleting || deleteConfirmation.trim() !== remove.title} onClick={deleteProject}>{deleting ? "Deleting…" : "Delete project"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {imagePreview && activeImage && (
        <Dialog open onOpenChange={(open) => { if (!open) setImagePreview(null); }}>
          <DialogContent className="max-h-[94dvh] w-[calc(100%-1rem)] overflow-y-auto p-3 sm:max-w-5xl sm:p-5">
            <DialogHeader className="px-1">
              <DialogTitle>{imagePreview.project.title}</DialogTitle>
              <DialogDescription>Project gallery · {imagePreview.index + 1} of {previewImages.length}</DialogDescription>
            </DialogHeader>
            <div className="relative flex min-h-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
              <div className="relative aspect-video w-full">
                <Image src={getImageSrc(activeImage)} alt={imagePreview.project.title + " screenshot " + (imagePreview.index + 1)} fill unoptimized sizes="(max-width: 1024px) 100vw, 900px" className="object-contain" />
              </div>
              {previewImages.length > 1 && (
                <>
                  <Button type="button" size="icon" variant="secondary" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full shadow" aria-label="Previous image" onClick={() => setImagePreview((current) => current ? { ...current, index: (current.index - 1 + previewImages.length) % previewImages.length } : current)}><ArrowLeft /></Button>
                  <Button type="button" size="icon" variant="secondary" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full shadow" aria-label="Next image" onClick={() => setImagePreview((current) => current ? { ...current, index: (current.index + 1) % previewImages.length } : current)}><ArrowRight /></Button>
                </>
              )}
            </div>
            {previewImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {previewImages.map((path, index) => (
                  <button type="button" key={path + index} aria-label={"Show image " + (index + 1)} aria-pressed={index === imagePreview.index} onClick={() => setImagePreview((current) => current ? { ...current, index } : current)} className={"relative h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 bg-muted sm:h-20 sm:w-32 " + (index === imagePreview.index ? "border-primary" : "border-transparent opacity-65 hover:opacity-100")}>
                    <Image src={getImageSrc(path)} alt="" fill unoptimized sizes="128px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
