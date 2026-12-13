import type { Metadata } from "next";
import { Suspense } from "react";
import { jsonLd,personName,siteUrl,siteDescription } from "@/lib/seo";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import AboutSection from "@/components/about-section";
import SkillSection from "@/components/skill-section";
import ProjectSection from "@/components/project-section";
import ContactSection from "@/components/contact-section";
import MarqueeSection from "@/components/marquee-section";

import { listPortfolioProjects } from "@/lib/portfolio-projects";

export const dynamic = "force-dynamic";
export const preferredRegion = "sin1";
export const metadata:Metadata={alternates:{canonical:siteUrl}};

async function PublicProjects() {
  const projects = await listPortfolioProjects(true);
  return <ProjectSection projects={projects} />;
}

function ProjectsFallback() {
  return <section id="projects" aria-busy="true" className="border-y-4 border-black bg-[#FDFBF7] py-12 dark:border-white dark:bg-zinc-900 lg:py-24"><div className="mx-auto max-w-7xl px-5 sm:px-6"><h2 className="mb-6 text-5xl font-black uppercase tracking-tight md:text-7xl">Proof of <span className="text-[#ff3366]">Execution.</span></h2><p role="status" className="text-sm font-medium">Loading projects…</p><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">{[0,1,2].map(i=><div key={i} className="aspect-video border-2 border-black bg-zinc-100 dark:border-white dark:bg-zinc-800" />)}</div></div></section>;
}

export default function Home() {
  return (
    <div
      className={`bg-[#FDFBF7] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-lime-400 selection:text-black transition-colors duration-300`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({"@context":"https://schema.org","@graph":[{"@type":"ProfilePage","@id":siteUrl+"/#profile",url:siteUrl,mainEntity:{"@id":siteUrl+"/#person"}},{"@type":"Person","@id":siteUrl+"/#person",name:personName,alternateName:"adamandp",url:siteUrl,jobTitle:"Fullstack Developer",description:siteDescription,image:siteUrl+"/assets/dam.jpeg",sameAs:["https://github.com/adamandp"]},{"@type":"WebSite","@id":siteUrl+"/#website",url:siteUrl,name:"adamandp",publisher:{"@id":siteUrl+"/#person"}}]})}} />
      <Navbar />
      <div>
        <HeroSection />
        <MarqueeSection />
        <AboutSection />
        <SkillSection />
        <Suspense fallback={<ProjectsFallback />}><PublicProjects /></Suspense>
        <ContactSection />
      </div>
      <Footer />
    </div>
  );
}
