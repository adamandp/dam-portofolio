"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Boxes, Code2, Copy, Download, FolderKanban, Network, Plus, Search, Trash2, Pencil, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminLogoutButton } from "./admin-session";
import { AdminMobileNavigation } from "./admin-navigation";
import { RegistryMap } from "./registry-map";
import { RegistryGroupMembers } from "./registry-group-members";
import { saveGroupAction, deleteGroupAction, dependencyAction } from "@/lib/portfolio-registry-actions";
import { saveProjectAction } from "@/lib/portfolio-project-actions";
import type { Project } from "./project-model";
import type { Registry, ProjectGroup, ProjectDependency } from "@/lib/portfolio-registry-types";

type Draft = Omit<ProjectGroup,"id"> & { id?:number };
const emptyGroup=():Draft=>({name:"",description:"",type:"product",baseUrl:"",projectIds:[],projectPaths:{}});
const emptyEdge=():ProjectDependency=>({sourceProjectId:0,targetProjectId:0,description:""});
const selectClass="h-10 w-full min-w-0 rounded-lg border bg-background px-3 text-sm";
export function ProjectRegistry({projects,initialRegistry}:{projects:Project[];initialRegistry:Registry}){
  const [registry,setRegistry]=useState(initialRegistry);
  const [projectOverrides,setProjectOverrides]=useState<Record<number,Project>>({});
  const [view,setView]=useState<"groups"|"map"|"ungrouped">("groups");
  const [draft,setDraft]=useState<Draft|null>(null);
  const [original,setOriginal]=useState("");
  const [discard,setDiscard]=useState(false);
  const [deleting,setDeleting]=useState<ProjectGroup|null>(null);
  const [selected,setSelected]=useState<number|null>(null);
  const [edge,setEdge]=useState<ProjectDependency|null>(null);
  const [edgeEditing,setEdgeEditing]=useState(false);
  const [edgeOriginal,setEdgeOriginal]=useState("");
  const [edgeDiscard,setEdgeDiscard]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [search,setSearch]=useState("");
  const [memberSearch,setMemberSearch]=useState("");
  const [accessEditing,setAccessEditing]=useState(false);
  const [accessDraft,setAccessDraft]=useState({baseUrl:"",basePath:""});
  const [projectEditing,setProjectEditing]=useState(false);
  const [projectDraft,setProjectDraft]=useState({title:"",shortDesc:""});
  const [projectSaving,setProjectSaving]=useState(false);
  const [projectError,setProjectError]=useState("");
  const [projectDiscard,setProjectDiscard]=useState(false);
  const allProjects=projects.map(p=>projectOverrides[p.id]??p);
  const byId=new Map(allProjects.map(p=>[p.id,p]));
  // Keep the main Application entry first; retain the existing order for every other project.
  function orderedGroupProjects(group: ProjectGroup) {
    const isMainApplication = (project: Project) =>
      project.title.normalize("NFKC").trim().toLocaleLowerCase() === "dam portfolio — application" ||
      project.title.normalize("NFKC").trim().toLocaleLowerCase().endsWith(" application");

    return group.projectIds
      .flatMap(id => byId.has(id) ? [byId.get(id)!] : [])
      .sort((a, b) => Number(isMainApplication(b)) - Number(isMainApplication(a)));
  }
  const owner=new Map(registry.groups.flatMap(g=>g.projectIds.map(id=>[id,g] as const)));
  const ungrouped=allProjects.filter(p=>!owner.has(p.id));
  const visibleGroups=registry.groups.filter(g=>[g.name,g.description,g.baseUrl,...Object.values(g.projectPaths??{}),...g.projectIds.flatMap(id=>[byId.get(id)?.title??"",byId.get(id)?.deploymentUrL??""])].join(" ").toLowerCase().includes(search.toLowerCase()));
  const current=selected===null?undefined:byId.get(selected);
  function openProject(id:number){const project=byId.get(id);if(!project)return;setProjectDraft({title:project.title,shortDesc:project.shortDesc});setProjectEditing(false);setProjectError("");setProjectDiscard(false);setAccessEditing(false);setSelected(id);}
  function closeProjectDetails(){if(projectSaving)return;const changed=!!current&&(projectDraft.title!==current.title||projectDraft.shortDesc!==current.shortDesc);if(projectEditing&&changed){setProjectDiscard(true);return;}setSelected(null);setProjectEditing(false);setAccessEditing(false);}
  function cancelProjectEditing(){if(projectSaving)return;const changed=!!current&&(projectDraft.title!==current.title||projectDraft.shortDesc!==current.shortDesc);if(changed)setProjectDiscard(true);else setProjectEditing(false);}
  function editGroup(g?:ProjectGroup){
    const value=g?{...g,baseUrl:g.baseUrl??"",projectIds:[...g.projectIds],projectPaths:{...(g.projectPaths??{})}}:emptyGroup();
    setDraft(value);setOriginal(JSON.stringify(value));setError("");setMemberSearch("");
  }
  function closeGroup(){if(busy)return;if(JSON.stringify(draft)!==original)setDiscard(true);else setDraft(null);}
  function openEdge(){const value=emptyEdge();setEdge(value);setEdgeOriginal(JSON.stringify(value));setEdgeEditing(false);setError("");}
  function closeEdge(){if(busy)return;if(JSON.stringify(edge)!==edgeOriginal)setEdgeDiscard(true);else setEdge(null);}
  async function mutate(run:()=>Promise<{data?:Registry;error?:string}>,done:()=>void,message:string){
    if(busy)return;setBusy(true);setError("");
    try{const result=await run();if(!result.data)throw new Error(result.error||"Unable to save changes.");setRegistry(result.data);done();setNotice(message);}
    catch(e){setError(e instanceof Error?e.message:"Unable to save changes.");}
    finally{setBusy(false);}
  }
  function exportData(group?:ProjectGroup){
    const groups=group?[group]:registry.groups;
    const ids=new Set(groups.flatMap(g=>g.projectIds));
    const dependencies=registry.dependencies.filter(e=>!group||ids.has(e.sourceProjectId)||ids.has(e.targetProjectId));
    const externalIds=new Set(dependencies.flatMap(e=>[e.sourceProjectId,e.targetProjectId]).filter(id=>!ids.has(id)));
    return {schemaVersion:1,exportedAt:new Date().toISOString(),groups:groups.map(g=>({...g,projects:orderedGroupProjects(g)})),dependencies,externalProjects:group?allProjects.filter(p=>externalIds.has(p.id)):[],ungroupedProjects:group?[]:ungrouped};
  }
  async function copy(group?:ProjectGroup){try{await navigator.clipboard.writeText(JSON.stringify(exportData(group),null,2));setNotice("JSON copied to clipboard.");}catch{setNotice("Clipboard unavailable. Use Download JSON.");}}
  function download(group?:ProjectGroup){const url=URL.createObjectURL(new Blob([JSON.stringify(exportData(group),null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=(group?group.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"):"dam-project-registry")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("JSON export downloaded.");}
  const memberRow = (p: Project) => (
    <button key={p.id} type="button" onClick={() => openProject(p.id)}
      className="grid w-full min-w-0 max-w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-lg border p-3 text-left hover:bg-muted/50 sm:gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted"><Code2 className="size-4" /></span>
      <span className="min-w-0 overflow-hidden">
        <span className="block truncate text-sm font-medium" title={p.title}>{p.title}</span>
        <span className="block truncate text-xs text-muted-foreground" title={p.shortDesc}>{p.shortDesc}</span>
      </span>
      <span className="flex min-w-0 shrink-0 items-center gap-2">
        <Badge variant="outline" className="hidden capitalize sm:inline-flex">{p.category}</Badge>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
      </span>
    </button>
  );
  return <>
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur"><div className="flex min-w-0 items-center gap-2"><AdminMobileNavigation/><span className="truncate text-sm font-semibold">Project Registry</span></div><div className="flex items-center gap-2"><Button nativeButton={false} variant="outline" size="sm" render={<Link href="/" target="_blank"/>}>View portfolio<ArrowUpRight/></Button><AdminLogoutButton/></div></header>
    <main className="mx-auto flex w-full min-w-0 max-w-[1440px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-1 text-xs text-muted-foreground">Portfolio / Registry</p><h1 className="text-3xl font-semibold tracking-tight">Project Registry</h1><p className="mt-1 text-sm text-muted-foreground">Group existing projects into products and shared services.</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>void copy()}><Copy/>Copy JSON</Button><Button variant="outline" onClick={()=>download()}><Download/>Extract JSON</Button><Button onClick={()=>editGroup()}><Plus/>New group</Button></div></div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[{label:"Products",value:registry.groups.filter(g=>g.type==="product").length,Icon:Boxes},{label:"Shared groups",value:registry.groups.filter(g=>g.type==="shared").length,Icon:Network},{label:"Grouped projects",value:owner.size,Icon:FolderKanban},{label:"Ungrouped",value:ungrouped.length,Icon:Code2}].map(({label,value,Icon})=><div key={label} className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">{label}<Icon className="size-4"/></div><p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p></div>)}</div>
      {notice&&<p role="status" className="rounded-lg border bg-muted/40 p-3 text-sm">{notice}</p>}
      {error&&!draft&&!edge&&!deleting&&<p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">{(["groups","map","ungrouped"] as const).map(v=><Button key={v} variant={view===v?"outline":"ghost"} size="sm" onClick={()=>setView(v)}>{v==="groups"?"Grouped view":v==="map"?"Graph view":"Ungrouped projects"}</Button>)}</div><Button variant="outline" size="sm" onClick={openEdge} disabled={allProjects.length<2}><Plus/>Dependency</Button></div>
      {view==="map"?<RegistryMap projects={allProjects} registry={registry} onSelect={openProject}/>:view==="ungrouped"?<section className="grid min-w-0 grid-cols-1 gap-2"><h2 className="font-semibold">Ungrouped projects</h2>{ungrouped.map(memberRow)}{!ungrouped.length&&<p className="rounded-lg border p-6 text-sm text-muted-foreground">All projects are grouped.</p>}</section>:<>
        <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input className="pl-9" aria-label="Search groups" placeholder="Search product groups..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">{visibleGroups.map(g=><section key={g.id} className="min-w-0 max-w-full rounded-xl border bg-card p-4"><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="min-w-0 break-all font-semibold">{g.name}</h2><Badge variant="outline">{g.type==="shared"?"Shared":"Product"}</Badge></div><p className="mt-1 break-words text-xs text-muted-foreground">{g.projectIds.length} projects{g.description?" · "+g.description:""}</p></div><div className="flex flex-wrap gap-1"><Button variant="ghost" size="sm" onClick={()=>void copy(g)} aria-label={"Copy "+g.name+" JSON"}><Copy/></Button><Button variant="ghost" size="sm" onClick={()=>download(g)} aria-label={"Download "+g.name+" JSON"}><Download/></Button><Button variant="outline" size="sm" onClick={()=>editGroup(g)}>Edit</Button><Button variant="ghost" size="icon-sm" onClick={()=>{setDeleting(g);setError("");}} aria-label={"Delete "+g.name}><Trash2/></Button></div></div><RegistryGroupMembers group={g} members={orderedGroupProjects(g)} onSelect={openProject}/><Button variant="ghost" className="mt-3" onClick={()=>editGroup(g)}><Plus/>Add existing project</Button></section>)}</div>
        {!visibleGroups.length&&<div className="rounded-xl border border-dashed p-10 text-center"><Network className="mx-auto mb-3 size-8 text-muted-foreground"/><p className="font-medium">{search?"No matching groups":"No product groups yet"}</p><p className="mt-1 text-sm text-muted-foreground">Create a group and select projects from your existing library.</p><Button className="mt-4" onClick={()=>editGroup()}><Plus/>New group</Button></div>}
      </>}
      <section className="rounded-xl border bg-card p-4"><h2 className="font-semibold">Project dependencies</h2><p className="mt-1 text-xs text-muted-foreground">Source project depends on target project. Connections appear in the graph.</p><div className="mt-4 grid min-w-0 grid-cols-1 gap-2">{registry.dependencies.map(e=><div key={e.sourceProjectId+":"+e.targetProjectId} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border p-3 sm:gap-3"><div className="min-w-0 flex-1 text-sm"><div className="break-words [overflow-wrap:anywhere]">{byId.get(e.sourceProjectId)?.title} → {byId.get(e.targetProjectId)?.title}</div><div className="break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">{e.description}</div></div><Button variant="ghost" size="sm" onClick={()=>{setEdge({...e});setEdgeOriginal(JSON.stringify(e));setEdgeEditing(true);setError("");}}>Edit</Button><Button variant="ghost" size="icon-sm" disabled={busy} aria-label="Remove dependency" onClick={()=>void mutate(()=>dependencyAction(e,true),()=>{},"Dependency removed.")}><Trash2/></Button></div>)}{!registry.dependencies.length&&<p className="text-sm text-muted-foreground">No dependencies registered.</p>}</div></section>
    </main>
    {draft&&<Dialog open onOpenChange={open=>{if(!open)closeGroup();}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{draft.id?"Edit group":"New product group"}</DialogTitle><DialogDescription>Select existing projects. Each project belongs to at most one group.</DialogDescription></DialogHeader><form className="grid gap-4" onSubmit={e=>{e.preventDefault();void mutate(()=>saveGroupAction(draft),()=>setDraft(null),"Group saved.");}}>
      <label className="grid gap-1 text-sm">Group name<Input required maxLength={200} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
      <label className="grid gap-1 text-sm">Type<select className={selectClass} value={draft.type} onChange={e=>setDraft({...draft,type:e.target.value==="shared"?"shared":"product"})}><option value="product">Product</option><option value="shared">Shared services</option></select></label>
      <label className="grid gap-1 text-sm">Description<textarea className="min-h-16 rounded-lg border bg-background p-3 text-sm" maxLength={2000} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
      <section className="grid gap-2 rounded-lg border p-3"><div><p className="text-sm font-medium">Application access</p><p className="text-xs text-muted-foreground">Set one parent URL. Each frontend project can have its own base path.</p></div><label className="grid gap-1 text-sm">Base URL<Input type="url" placeholder="https://jobsresearch.adamandp.com" value={draft.baseUrl} onChange={e=>setDraft({...draft,baseUrl:e.target.value})}/></label></section>
      <div className="grid gap-2"><span className="text-sm font-medium">Projects · {draft.projectIds.length} selected</span><Input placeholder="Search existing projects..." value={memberSearch} onChange={e=>setMemberSearch(e.target.value)} aria-label="Search existing projects"/><div className="max-h-60 overflow-y-auto rounded-lg border p-2">{allProjects.filter(p=>p.title.toLowerCase().includes(memberSearch.toLowerCase())).map(p=>{const other=owner.get(p.id);const disabled=!!other&&other.id!==draft.id;const checked=draft.projectIds.includes(p.id);return <div key={p.id} className={"rounded-md p-2 text-sm "+(disabled?"opacity-50":"hover:bg-muted")}><label className="flex items-start gap-3"><input type="checkbox" className="mt-1 accent-primary" disabled={disabled} checked={checked} onChange={e=>setDraft({...draft,projectIds:e.target.checked?[...draft.projectIds,p.id]:draft.projectIds.filter(id=>id!==p.id),projectPaths:e.target.checked?draft.projectPaths:{...draft.projectPaths,[String(p.id)]:""}})}/><span>{p.title}<span className="block text-xs text-muted-foreground">{disabled?"In "+other?.name:p.category}</span></span></label>{checked&&p.category==="frontend"&&<label className="ml-7 mt-2 grid gap-1 text-xs text-muted-foreground">Base path<input className="h-9 w-full rounded-md border bg-background px-3 font-mono text-sm text-foreground" placeholder="/accounts-dashboard (empty = /)" value={draft.projectPaths[String(p.id)]??""} onChange={e=>setDraft({...draft,projectPaths:{...draft.projectPaths,[String(p.id)]:e.target.value}})}/></label>}</div>})}</div></div>
      {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={closeGroup}>Cancel</Button><Button type="submit" disabled={busy||!draft.name.trim()}>{busy?"Saving…":"Save group"}</Button></DialogFooter>
    </form></DialogContent></Dialog>}
    {discard&&<Dialog open onOpenChange={setDiscard} disablePointerDismissal><DialogContent><DialogHeader><DialogTitle>Discard unsaved changes?</DialogTitle><DialogDescription>Your group changes will not be saved.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={()=>setDiscard(false)}>Keep editing</Button><Button variant="destructive" onClick={()=>{setDraft(null);setDiscard(false);}}>Discard</Button></DialogFooter></DialogContent></Dialog>}
    {deleting&&<Dialog open onOpenChange={open=>{if(!open&&!busy)setDeleting(null);}} disablePointerDismissal><DialogContent><DialogHeader><DialogTitle>Delete {deleting.name}?</DialogTitle><DialogDescription>Only the group is removed. Projects remain in the library and become ungrouped.</DialogDescription></DialogHeader>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<DialogFooter><Button variant="outline" disabled={busy} onClick={()=>setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={()=>void mutate(()=>deleteGroupAction(deleting.id),()=>setDeleting(null),"Group deleted.")}>Delete group</Button></DialogFooter></DialogContent></Dialog>}
    {edge&&<Dialog open onOpenChange={open=>{if(!open)closeEdge();}}><DialogContent><DialogHeader><DialogTitle>Project dependency</DialogTitle><DialogDescription>Register an actual connection between two existing projects.</DialogDescription></DialogHeader><form className="grid gap-3" onSubmit={e=>{e.preventDefault();void mutate(()=>dependencyAction(edge),()=>setEdge(null),"Dependency saved.");}}>{(["sourceProjectId","targetProjectId"] as const).map(key=><label key={key} className="grid gap-1 text-sm">{key==="sourceProjectId"?"Source project":"Depends on"}<select required disabled={edgeEditing} className={selectClass} value={edge[key]||""} onChange={e=>setEdge({...edge,[key]:Number(e.target.value)})}><option value="">Select project</option>{allProjects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>)}<label className="grid gap-1 text-sm">Description<Input maxLength={1000} value={edge.description} onChange={e=>setEdge({...edge,description:e.target.value})}/></label>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={closeEdge}>Cancel</Button><Button type="submit" disabled={busy||!edge.sourceProjectId||!edge.targetProjectId||edge.sourceProjectId===edge.targetProjectId}>Save dependency</Button></DialogFooter></form></DialogContent></Dialog>}
    {edgeDiscard&&<Dialog open onOpenChange={setEdgeDiscard} disablePointerDismissal><DialogContent><DialogHeader><DialogTitle>Discard unsaved changes?</DialogTitle><DialogDescription>Your dependency changes will not be saved.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={()=>setEdgeDiscard(false)}>Keep editing</Button><Button variant="destructive" onClick={()=>{setEdge(null);setEdgeDiscard(false);}}>Discard</Button></DialogFooter></DialogContent></Dialog>}
    {projectDiscard&&<Dialog open onOpenChange={setProjectDiscard} disablePointerDismissal><DialogContent><DialogHeader><DialogTitle>Discard unsaved changes?</DialogTitle><DialogDescription>Your project title and description changes will not be saved.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={()=>setProjectDiscard(false)}>Keep editing</Button><Button variant="destructive" onClick={()=>{setProjectDiscard(false);setProjectEditing(false);setSelected(null);setAccessEditing(false);}}>Discard changes</Button></DialogFooter></DialogContent></Dialog>}
    {current&&(()=>{
      const group=owner.get(current.id);
      const baseUrl=group?.baseUrl??"";
      const basePath=group?.projectPaths?.[String(current.id)]??"";
      const accessUrl=baseUrl?baseUrl.replace(/\/$/,"")+(basePath?(basePath.startsWith("/")?basePath:"/"+basePath):""):"";
      return <Dialog open onOpenChange={open=>{if(!open)closeProjectDetails();}}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{current.title}</DialogTitle><DialogDescription>{current.shortDesc}</DialogDescription></DialogHeader><div className="grid gap-4 text-sm">
        <section className="grid gap-3 rounded-lg border p-3"><div className="flex items-center justify-between gap-3"><div className="flex min-w-0 flex-wrap items-center gap-2"><Badge variant="outline" className="capitalize">{current.category}</Badge>{group&&<span className="text-xs text-muted-foreground">{group.name}</span>}</div><Button type="button" size="sm" variant="outline" onClick={()=>{if(projectEditing){cancelProjectEditing();return;}setProjectDraft({title:current.title,shortDesc:current.shortDesc});setProjectEditing(true);setProjectError("");}}><Pencil/>{projectEditing?"Cancel":"Edit details"}</Button></div>
          {projectEditing?<form className="grid gap-3" onSubmit={async e=>{e.preventDefault();if(projectSaving)return;setProjectSaving(true);setProjectError("");try{const result=await saveProjectAction({...current,title:projectDraft.title.trim(),shortDesc:projectDraft.shortDesc.trim()},"edit");if(!result.data)throw new Error(result.error||"Unable to save project details.");setProjectOverrides(previous=>({...previous,[current.id]:result.data!}));setProjectDraft({title:result.data.title,shortDesc:result.data.shortDesc});setProjectEditing(false);setNotice("Project details updated.");}catch(err){setProjectError(err instanceof Error?err.message:"Unable to save project details.");}finally{setProjectSaving(false);}}}>
            <label className="grid gap-1 text-sm font-medium">Project title<Input required maxLength={200} value={projectDraft.title} onChange={e=>setProjectDraft(v=>({...v,title:e.target.value}))}/></label>
            <label className="grid gap-1 text-sm font-medium">Short description<textarea required rows={3} maxLength={2000} className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm" value={projectDraft.shortDesc} onChange={e=>setProjectDraft(v=>({...v,shortDesc:e.target.value}))}/></label>
            {projectError&&<p role="alert" className="text-sm text-destructive">{projectError}</p>}
            <div className="flex justify-end"><Button type="submit" size="sm" disabled={projectSaving||!projectDraft.title.trim()||!projectDraft.shortDesc.trim()}>{projectSaving?"Saving…":"Save details"}</Button></div>
          </form>:null}
        </section>
        <section className="rounded-lg border p-3"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">Application access</p><p className="mt-0.5 text-xs text-muted-foreground">Parent URL and route for this project.</p></div>{group&&<Button size="sm" variant="outline" onClick={()=>{setAccessDraft({baseUrl:group.baseUrl??"",basePath:group.projectPaths?.[String(current.id)]??""});setAccessEditing(v=>!v);setError("");}}><Pencil/> {accessEditing?"Cancel":"Edit"}</Button>}</div>
          {accessEditing&&group?<form className="mt-3 grid gap-3" onSubmit={e=>{e.preventDefault();const paths={...(group.projectPaths??{}),[String(current.id)]:accessDraft.basePath};void mutate(()=>saveGroupAction({...group,baseUrl:accessDraft.baseUrl,projectPaths:paths}),()=>setAccessEditing(false),"Application access updated.");}}>
            <label className="grid gap-1 text-sm">Base URL<input type="url" required className="h-10 w-full rounded-md border bg-background px-3" placeholder="https://jobsresearch.adamandp.com" value={accessDraft.baseUrl} onChange={e=>setAccessDraft(v=>({...v,baseUrl:e.target.value}))}/></label>
            <label className="grid gap-1 text-sm">Base path<input className="h-10 w-full rounded-md border bg-background px-3 font-mono" placeholder="/accounts-dashboard (empty = /)" value={accessDraft.basePath} onChange={e=>setAccessDraft(v=>({...v,basePath:e.target.value}))}/></label>
            <p className="break-all rounded-md bg-muted px-3 py-2 font-mono text-xs">Preview: {accessDraft.baseUrl.replace(/\/$/,"")}{accessDraft.basePath?(accessDraft.basePath.startsWith("/")?accessDraft.basePath:"/"+accessDraft.basePath):"/"}</p>
            {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end"><Button type="submit" size="sm" disabled={busy}>{busy?"Saving…":"Save access"}</Button></div>
          </form>:<div className="mt-3 grid gap-2">{group?<><div><span className="text-xs text-muted-foreground">Base URL</span><p className="break-all font-mono">{baseUrl||"Not configured"}</p></div><div><span className="text-xs text-muted-foreground">Base path</span><p className="break-all font-mono">{basePath||"/ (root)"}</p></div>{accessUrl&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted px-3 py-2"><a href={accessUrl} target="_blank" rel="noreferrer" className="min-w-0 break-all font-mono text-xs underline">{accessUrl}</a><Button nativeButton={false} size="icon-sm" variant="ghost" render={<a href={accessUrl} target="_blank" rel="noreferrer" aria-label="Open application URL"/>}><ExternalLink/></Button></div>}</>:<p className="text-muted-foreground">This project is not assigned to a registry group yet. Add it to a group to configure its parent URL and path.</p>}</div>}
        </section>
        {[{name:"Repository",url:current.sourceCodeUrl},{name:"Deployment",url:current.deploymentUrL}].map(x=><div key={x.name}><span className="text-muted-foreground">{x.name}</span>{x.url?<a className="block break-all underline" href={x.url} target="_blank" rel="noreferrer">{x.url}</a>:<p>—</p>}</div>)}
      </div><DialogFooter><Button variant="outline" onClick={closeProjectDetails}>Close</Button><Button nativeButton={false} render={<Link href="/admin-dashboard"/>}>Project Overview</Button></DialogFooter></DialogContent></Dialog>;
    })()}
  </>;
}
