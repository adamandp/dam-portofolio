import type { Metadata } from "next";
import { cache } from "react";
import Image from "next/image";
import { canOptimizePortfolioImage } from "@/lib/portfolio-image";
import Link from "next/link";
import { notFound,permanentRedirect } from "next/navigation";
import { listPortfolioProjects } from "@/lib/portfolio-projects";
import { jsonLd,projectPath,siteUrl } from "@/lib/seo";
export const dynamic="force-dynamic";
export const preferredRegion="sin1";
type Props={params:Promise<{slug:string}>};
const findProject=cache(async (slug:string)=>{
 const id=Number(slug.split("-")[0]);
 if(!Number.isSafeInteger(id)||id<=0) return undefined;
 return (await listPortfolioProjects(true)).find(p=>p.id===id);
});
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const p=await findProject(slug);
 if(!p)return {title:"Project not found",robots:{index:false,follow:false}};
 const url=siteUrl+projectPath(p);
 const images=p.images.slice(0,1);
 return {title:p.title,description:p.shortDesc,alternates:{canonical:url},openGraph:{title:p.title,description:p.shortDesc,url,type:"article",images},twitter:{card:"summary_large_image",title:p.title,description:p.shortDesc,images}};
}
export default async function Page({params}:Props){
 const {slug}=await params;const p=await findProject(slug);if(!p)notFound();
 if(projectPath(p)!=="/projects/"+slug)permanentRedirect(projectPath(p));
 return <main className="mx-auto max-w-5xl px-5 py-12">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({"@context":"https://schema.org","@type":"SoftwareApplication",name:p.title,description:p.shortDesc,url:siteUrl+projectPath(p),image:p.images,creator:{"@id":siteUrl+"/#person"},applicationCategory:"DeveloperApplication"})}}/>
  <Link href="/#projects" className="text-sm font-semibold underline">← All projects</Link>
  <article className="mt-8 space-y-8"><header><p className="text-sm uppercase text-muted-foreground">{p.category} · Portfolio</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{p.title}</h1><p className="mt-4 text-lg">{p.shortDesc}</p><p className="mt-2 text-sm text-muted-foreground">By <Link href="/" className="underline">Adam Ananda Putra</Link></p></header>
  <div className="flex flex-wrap gap-3">{p.showDeploymentUrl!==false&&p.deploymentUrL&&<a className="rounded-lg border px-4 py-2 font-medium" href={p.deploymentUrL} target="_blank" rel="noopener noreferrer">Live demo</a>}{p.showSourceCodeUrl!==false&&p.sourceCodeUrl&&<a className="rounded-lg border px-4 py-2 font-medium" href={p.sourceCodeUrl} target="_blank" rel="noopener noreferrer">Source code</a>}</div>
  <section><h2 className="mb-3 text-2xl font-bold">About the project</h2><p className="whitespace-pre-line leading-relaxed">{p.fullDesc||p.shortDesc}</p></section>
  <section><h2 className="mb-3 text-2xl font-bold">Technology stack</h2><ul className="flex flex-wrap gap-2">{p.tech.map((t,i)=><li key={i} className="rounded-md border px-3 py-1 text-sm">{t}</li>)}</ul></section>
  {p.challenges&&<section><h2 className="mb-3 text-2xl font-bold">Engineering challenges</h2><p className="whitespace-pre-line leading-relaxed">{p.challenges}</p></section>}
  {p.images.length>0&&<section><h2 className="mb-3 text-2xl font-bold">Project screenshots</h2><div className="grid gap-4 sm:grid-cols-2">{p.images.map((src,i)=><div key={i} className="relative aspect-video overflow-hidden rounded-lg border bg-muted"><Image src={src} fill unoptimized={!canOptimizePortfolioImage(src)} alt={p.title+" screenshot "+(i+1)} sizes="(max-width:640px) 100vw, 50vw" className="object-contain"/></div>)}</div></section>}
  </article></main>;
}
