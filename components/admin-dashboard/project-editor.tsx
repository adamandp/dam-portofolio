"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SheetContent } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InlineEditableCard } from "./inline-editable-card";
import { ImageGalleryEditor } from "./image-gallery-editor";
import { createProjectDraft, hasDraftChanges, parseTechnologies, toProject, type Editor, type Project, type ProjectDraft } from "./project-model";

function EditorSeparator() {
  return <div role="separator" className="my-6 h-px w-full bg-border sm:my-7" />;
}

export function ProjectEditor({
  editor,
  isMobile,
  onClose,
  onSave,
  createPreview,
  getImageName,
}: {
  editor: Editor;
  isMobile: boolean;
  onClose: () => void;
  onSave: (project: Project) => Promise<void>;
  createPreview: (file: File) => string;
  getImageName: (path: string) => string;
}) {
  const project = editor.mode === "edit" ? editor.project : undefined;
  const [initialDraft] = useState(() => createProjectDraft(project));
  const [draft, setDraft] = useState(initialDraft);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const { title, category, shortDesc, fullDesc, challenges, techText, images, sourceCodeUrl, deploymentUrl, color, darkColor, textColor, darkTextColor } = draft;
  const hasChanges = hasDraftChanges(initialDraft, draft);
  const isCreate = editor.mode === "create";

  function updateField<K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  function requestClose() {
    if (saving) return;
    if (hasChanges) setConfirmDiscard(true);
    else onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveError("");
    try { await onSave({...toProject(draft, project?.id ?? Date.now()), updatedAt:project?.updatedAt}); }
    catch (error) { setSaveError(error instanceof Error ? error.message : "Unable to save project."); }
    finally { setSaving(false); }
  }

  const EditorContent = isMobile ? SheetContent : DialogContent;

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) requestClose(); }}>
        <EditorContent
          {...(isMobile ? { side: "bottom" as const } : {})}
          showCloseButton={false}
          initialFocus={false}
          className={isMobile
            ? "!grid data-[side=bottom]:h-[92dvh] max-h-[calc(100dvh-env(safe-area-inset-top))] w-full grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden rounded-t-2xl border-t p-0 outline-none"
            : "grid h-[90dvh] max-h-[90dvh] w-[calc(100%-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-3xl"}
        >
          <DialogHeader className="relative min-w-0 gap-2 border-b bg-popover px-5 pb-4 pt-4 pr-14 sm:px-7 sm:py-5 sm:pr-16">
            {isMobile && <div aria-hidden="true" className="mx-auto mb-1 h-1 w-9 rounded-full bg-muted-foreground/30" />}
            <Button type="button" variant="ghost" size="icon-lg" className="absolute right-3 top-3 size-10 sm:right-4 sm:top-4" aria-label="Close project editor" onClick={requestClose}><X /></Button>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="h-auto rounded-md px-3 py-1.5 text-xs leading-4">{project ? "Edit project" : "New project"}</Badge>
              {hasChanges && <Badge variant="secondary" className="h-auto rounded-md px-3 py-1.5 text-xs leading-4">Unsaved changes</Badge>}
            </div>
            <DialogTitle className="pt-1 text-lg">{project ? project.title : "Add a project"}</DialogTitle>
            <DialogDescription>{project ? "Select any information field to edit its content." : "Fill in the project details below."}</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto] overflow-hidden">
            <div data-project-editor-body className="block min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6" style={{ WebkitOverflowScrolling: "touch" }}>
            <section className="flex shrink-0 flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold">Project identity</h3>
                <p className="mt-1 text-xs text-muted-foreground">Name the project and choose where it belongs in your portfolio.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_190px]">
                <div className="grid gap-2">
                  <Label htmlFor="project-title">Project name</Label>
                  <Input id="project-title" value={title} onChange={(event) => updateField("title", event.target.value)} required placeholder="e.g. Creamy Cream" className="h-10 px-3 text-base md:text-sm" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="project-category">Category</Label>
                  <Select modal={false} value={category} onValueChange={(value) => { if (value === "frontend" || value === "backend") updateField("category", value); }}>
                    <SelectTrigger id="project-category" className="h-10 w-full px-3 py-1 data-[size=default]:h-10 text-base md:text-sm">
                      <SelectValue>{category === "frontend" ? "Frontend" : "Backend"}</SelectValue>
                    </SelectTrigger>
                    <SelectContent
                      positionMethod="fixed"
                      alignItemWithTrigger={false}
                      className="motion-reduce:animate-none max-md:animate-none! max-md:transition-none!"
                      finalFocus={(interaction) => interaction !== "touch"}
                    >
                      <SelectItem value="frontend" className="min-h-10 text-base md:text-sm">Frontend</SelectItem>
                      <SelectItem value="backend" className="min-h-10 text-base md:text-sm">Backend</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>

            <EditorSeparator />
            <section className="flex shrink-0 flex-col gap-3">
              <h3 className="text-sm font-semibold">Portfolio visibility</h3>
              <div className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4">
                <div><Label htmlFor="project-visibility">Show in portfolio</Label><p className="mt-1 text-xs text-muted-foreground">{draft.isPublic ? "Visible on the public portfolio." : "Only visible in the admin dashboard and registry."}</p></div>
                <button id="project-visibility" type="button" role="switch" aria-checked={draft.isPublic} aria-label="Show in portfolio" onClick={() => updateField("isPublic", !draft.isPublic)} className={"relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring " + (draft.isPublic ? "bg-primary" : "bg-muted-foreground/35")}><span className={"absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform " + (draft.isPublic ? "translate-x-[22px] left-0" : "translate-x-0.5 left-0")} /></button>
              </div>
            </section>
            <EditorSeparator />

            <section className="flex shrink-0 flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold">Project information</h3>
                <p className="mt-1 text-xs text-muted-foreground">Describe what the project does, the engineering work behind it, and the tools used.</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <InlineEditableCard label="Short description" value={shortDesc} onSave={(value) => updateField("shortDesc", value)} placeholder="A concise summary shown on the project card." rows={2} maxLines={2} forceEditing={isCreate} />
                </div>
                <div>
                  <InlineEditableCard label="Full description" value={fullDesc} onSave={(value) => updateField("fullDesc", value)} placeholder="Explain the product, its main features, and how it works." rows={5} maxLines={6} forceEditing={isCreate} />
                </div>
                <div>
                  <InlineEditableCard label="Engineering challenges" value={challenges} onSave={(value) => updateField("challenges", value)} placeholder="Describe the technical challenges and how you approached them." rows={5} maxLines={6} forceEditing={isCreate} />
                </div>
                <div>
                  <InlineEditableCard
                    forceEditing={isCreate}
                    maxLines={3}
                    label="Technology stack"
                    value={techText}
                    onSave={(value) => updateField("techText", value)}
                    placeholder="Next.js, TypeScript, PostgreSQL"
                    rows={2}
                    hint="Separate technologies with commas or new lines."
                    display={
                      <span className="flex w-full min-w-0 flex-wrap items-center gap-1.5">
                        {parseTechnologies(techText).map((item, index) => <Badge key={item + index} variant="secondary" className="h-auto max-w-full whitespace-normal break-words px-2.5 py-1 font-normal leading-4">{item}</Badge>)}
                        {!techText.trim() && <span className="text-sm text-muted-foreground">Add technologies used in this project.</span>}
                      </span>
                    }
                  />
                </div>
              </div>
            </section>

            <EditorSeparator />

            <ImageGalleryEditor images={images} onChange={(value) => updateField("images", value)} createPreview={createPreview} getImageName={getImageName} />

            <EditorSeparator />

            <section className="flex shrink-0 flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold">Project links</h3>
                <p className="mt-1 text-xs text-muted-foreground">Add the repository and live version visitors can open.</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-border/80 bg-card p-4">
                  <InlineEditableCard className="!h-auto !rounded-none !border-0 !bg-transparent !p-0 !shadow-none hover:!bg-transparent" maxLines={2} label="Source code URL" value={sourceCodeUrl} onSave={(value) => updateField("sourceCodeUrl", value)} placeholder="https://github.com/..." multiline={false} forceEditing={isCreate} />
                  <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
                    <div className="min-w-0"><Label htmlFor="project-show-source-url" className="cursor-pointer text-xs font-medium">Show on portfolio</Label><p className="mt-0.5 text-xs text-muted-foreground">Source code link</p></div>
                    <button id="project-show-source-url" type="button" role="switch" aria-checked={draft.showSourceCodeUrl} aria-label="Show source code URL on portfolio" onClick={() => updateField("showSourceCodeUrl", !draft.showSourceCodeUrl)} className={"relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 " + (draft.showSourceCodeUrl ? "bg-primary" : "bg-muted-foreground/35")}><span className={"absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform " + (draft.showSourceCodeUrl ? "translate-x-5" : "translate-x-0")} /></button>
                  </div>
                </div>
                <div className="min-w-0 rounded-xl border border-border/80 bg-card p-4">
                  <InlineEditableCard className="!h-auto !rounded-none !border-0 !bg-transparent !p-0 !shadow-none hover:!bg-transparent" maxLines={2} label="Live demo URL" value={deploymentUrl} onSave={(value) => updateField("deploymentUrl", value)} placeholder="https://..." multiline={false} forceEditing={isCreate} />
                  <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
                    <div className="min-w-0"><Label htmlFor="project-show-deployment-url" className="cursor-pointer text-xs font-medium">Show on portfolio</Label><p className="mt-0.5 text-xs text-muted-foreground">Live demo link</p></div>
                    <button id="project-show-deployment-url" type="button" role="switch" aria-checked={draft.showDeploymentUrl} aria-label="Show live demo URL on portfolio" onClick={() => updateField("showDeploymentUrl", !draft.showDeploymentUrl)} className={"relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 " + (draft.showDeploymentUrl ? "bg-primary" : "bg-muted-foreground/35")}><span className={"absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform " + (draft.showDeploymentUrl ? "translate-x-5" : "translate-x-0")} /></button>
                  </div>
                </div>
              </div>
            </section>

            <EditorSeparator />

            <section className="flex shrink-0 flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold">Appearance</h3>
                <p className="mt-1 text-xs text-muted-foreground">Control the project detail header colors for light and dark themes.</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                {([
                  { id: "project-color", label: "Background", value: color, key: "color" as const },
                  { id: "project-dark-color", label: "Dark background", value: darkColor, key: "darkColor" as const },
                  { id: "project-text-color", label: "Text", value: textColor, key: "textColor" as const },
                  { id: "project-dark-text-color", label: "Dark text", value: darkTextColor, key: "darkTextColor" as const },
                ]).map((item) => (
                  <div key={item.id} className="grid gap-1.5">
                    <Label htmlFor={item.id} className="text-xs">{item.label}</Label>
                    <Input id={item.id} value={item.value} onChange={(event) => updateField(item.key, event.target.value)} className="h-10 text-base md:text-sm" />
                  </div>
                ))}
                </div>
              </div>
            </section>

            </div>
            <div className="grid min-w-0 grid-cols-2 items-center gap-3 border-t bg-popover px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:flex md:justify-end md:px-7 md:py-4">
              {saveError && <p role="alert" className="col-span-2 text-sm text-destructive">{saveError}</p>}
              <Button type="button" disabled={saving} variant="outline" className="h-11 w-full min-w-0 md:h-9 md:w-auto" onClick={requestClose}>Cancel</Button>
              <Button type="submit" className="h-11 w-full min-w-0 md:h-9 md:w-auto" disabled={saving || !title.trim() || !shortDesc.trim()}>{saving ? "Saving…" : project ? "Save changes" : "Create project"}</Button>
            </div>
          </form>
        </EditorContent>
      </Dialog>

      <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard} disablePointerDismissal>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Discard unsaved changes?</DialogTitle>
            <DialogDescription>You changed this project. Leave the editor without saving those changes?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmDiscard(false)}>Keep editing</Button>
            <Button type="button" variant="destructive" onClick={() => { setConfirmDiscard(false); onClose(); }}>Discard changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
