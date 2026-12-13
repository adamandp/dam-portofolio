"use client";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Project } from "./project-model";
import type { Registry, ProjectGroup } from "@/lib/portfolio-registry-types";

type Point = { x: number; y: number };
type GraphNode = { x: number; y: number; project: Project };
const NODE_WIDTH = 238;
const NODE_HEIGHT = 58;

// Round orthogonal corners without changing the straight routing corridors.
function roundedPath(points: Point[], radius = 8) {
  const clean = points.filter((p, i) => !i || p.x !== points[i - 1].x || p.y !== points[i - 1].y);
  if (!clean.length) return "";
  let path = `M${clean[0].x} ${clean[0].y}`;
  for (let i = 1; i < clean.length - 1; i++) {
    const a = clean[i - 1], b = clean[i], c = clean[i + 1];
    const ab = Math.hypot(b.x - a.x, b.y - a.y);
    const bc = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, ab / 2, bc / 2);
    const before = { x: b.x + (a.x - b.x) * r / ab, y: b.y + (a.y - b.y) * r / ab };
    const after = { x: b.x + (c.x - b.x) * r / bc, y: b.y + (c.y - b.y) * r / bc };
    path += ` L${before.x} ${before.y} Q${b.x} ${b.y} ${after.x} ${after.y}`;
  }
  const end = clean[clean.length - 1];
  return path + ` L${end.x} ${end.y}`;
}

function routeEdge(a: GraphNode, b: GraphNode, lane: number, nodes: GraphNode[]): Point[] {
  const ax = a.x + NODE_WIDTH / 2, bx = b.x + NODE_WIDTH / 2;
  // Direct side-to-side connection when no node occupies the gap.
  if (a.y === b.y && !nodes.some(n => n.y === a.y && n.x > Math.min(a.x,b.x) && n.x < Math.max(a.x,b.x))) {
    const right = b.x > a.x;
    return [{ x: right ? a.x + NODE_WIDTH : a.x, y: a.y + NODE_HEIGHT / 2 },
      { x: right ? b.x : b.x + NODE_WIDTH, y: b.y + NODE_HEIGHT / 2 }];
  }
  // Same-row non-adjacent nodes use the empty corridor below the row.
  if (a.y === b.y) {
    const y = a.y + NODE_HEIGHT + 8 + (lane % 3) * 3;
    return [{x:ax,y:a.y+NODE_HEIGHT},{x:ax,y},{x:bx,y},{x:bx,y:b.y+NODE_HEIGHT}];
  }
  // For different rows, use the free outer gutter and horizontal row gaps.
  // The route never traverses another node's rectangle.
  const down = b.y > a.y;
  const ay = down ? a.y + NODE_HEIGHT : a.y;
  const by = down ? b.y : b.y + NODE_HEIGHT;
  const offset = 8 + (lane % 3) * 3;
  const startY = ay + (down ? offset : -offset);
  const endY = by + (down ? -offset : offset);
  const useLeft = ax + bx < 820;
  const gutterX = useLeft ? 20 - (lane % 4) * 4 : 800 + (lane % 4) * 4;
  return [{x:ax,y:ay},{x:ax,y:startY},{x:gutterX,y:startY},{x:gutterX,y:endY},{x:bx,y:endY},{x:bx,y:by}];
}

export function RegistryMap({projects,registry,onSelect}:{projects:Project[];registry:Registry;onSelect:(id:number)=>void}) {
  const [zoom,setZoom]=useState(1);
  const marker=useId();
  const [focused,setFocused]=useState<number|null>(null);
  const grouped=new Set(registry.groups.flatMap(g=>g.projectIds));
  const groups:ProjectGroup[]=[...registry.groups,{id:0,name:"Ungrouped projects",description:"",type:"product" as const,baseUrl:"",projectPaths:{},projectIds:projects.filter(p=>!grouped.has(p.id)).map(p=>p.id)}].filter(g=>g.id!==0||g.projectIds.length);
  const byId=new Map(projects.map(p=>[p.id,p]));
  let nextY=18;
  const nodes=new Map<number,GraphNode>();
  const regions=groups.map(g=>{
    const members=g.projectIds.flatMap(id=>byId.has(id)?[byId.get(id)!]:[]);
    const y=nextY;
    const height=58+Math.max(1,Math.ceil(members.length/3))*82;
    nextY+=height+22;
    members.forEach((project,i)=>nodes.set(project.id,{project,x:36+(i%3)*258,y:y+46+Math.floor(i/3)*82}));
    return {g,y,height,members};
  });
  const height=Math.max(160,nextY);
  const graphNodes=[...nodes.values()];
  const label=(title:string)=>title.length>31?title.slice(0,29)+"…":title;
  return <div className="overflow-hidden rounded-xl border bg-card">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3"><span className="text-xs text-muted-foreground">Click a project for details · arrows show registered dependencies</span><div className="flex items-center gap-1"><Button variant="outline" size="sm" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.65,z-.15))}>−</Button><Button variant="ghost" size="sm" onClick={()=>setZoom(1)}>{Math.round(zoom*100)}%</Button><Button variant="outline" size="sm" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(2,z+.15))}>+</Button></div></div>
    <div className="max-h-[72vh] overflow-auto p-3">
      <svg role="group" aria-label="Project ecosystem map" viewBox={`0 0 820 ${height}`} style={{width:`${820*zoom}px`,minWidth:0,maxWidth:"none"}} className="block">
        <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="context-stroke" className="fill-muted-foreground"/></marker><marker id={marker+"-active"} markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" className="fill-pink-500"/></marker></defs>
        {regions.map(({g,y,height,members})=><g key={g.id}>
          <rect x="12" y={y} width="796" height={height} rx="12" className={g.type==="shared"?"fill-violet-500/5 stroke-violet-500/60":"fill-muted/25 stroke-border"} strokeDasharray={g.id===0?"6 5":undefined}/>
          <text x="30" y={y+26} fontSize="14" fontWeight="600" className="fill-foreground">{g.name}</text><text x="790" y={y+26} textAnchor="end" fontSize="11" className="fill-muted-foreground">{members.length} projects · {g.type}</text>
        </g>)}
        {registry.dependencies.map((e,i)=>{
          const a=nodes.get(e.sourceProjectId),b=nodes.get(e.targetProjectId);
          if(!a||!b)return null;
          const active=focused===a.project.id||focused===b.project.id;
          const d=roundedPath(routeEdge(a,b,i,graphNodes));
          return <g key={e.sourceProjectId+":"+e.targetProjectId}>
            <path d={d} fill="none" className={active?"stroke-pink-500":"stroke-muted-foreground/65"} strokeWidth={active?2:1.5} strokeLinecap="round" strokeLinejoin="round" opacity={focused!==null && !active ? 0.25 : 1} markerEnd={`url(#${marker}${active?"-active":""})`}/>
            <path d={d} fill="none" stroke="transparent" strokeWidth="12" pointerEvents="stroke"><title>{a.project.title} → {b.project.title}{e.description?": "+e.description:""}</title></path>
          </g>;
        })}
        {[...nodes.values()].map(({x,y,project:p})=><g key={p.id} role="button" tabIndex={0} aria-label={p.title} onMouseEnter={()=>setFocused(p.id)} onMouseLeave={()=>setFocused(null)} onFocus={()=>setFocused(p.id)} onBlur={()=>setFocused(null)} onClick={()=>onSelect(p.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(p.id);}}} className="cursor-pointer focus:outline-none [&:focus>rect]:stroke-primary [&:hover>rect]:stroke-primary">
          <rect x={x} y={y} width="238" height="58" rx="8" className="fill-card stroke-border" strokeWidth="1.5"/>
          <circle cx={x+15} cy={y+17} r="4" className={p.category==="frontend"?"fill-pink-500":"fill-sky-500"}/>
          <text x={x+26} y={y+21} fontSize="12" fontWeight="600" className="fill-foreground">{label(p.title)}</text>
          <text x={x+14} y={y+42} fontSize="11" className="fill-muted-foreground">{p.category} · {label(p.tech.slice(0,2).join(", "))}</text><title>{p.title}</title>
        </g>)}
      </svg>
      {!projects.length&&<p className="p-5 text-center text-sm text-muted-foreground">No projects registered yet.</p>}
    </div>
  </div>;
}
