import type { Metadata } from "next";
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
export const metadata:Metadata={alternates:{canonical:siteUrl}};

export default async function Home() {
  const projects = await listPortfolioProjects(true);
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
        <ProjectSection projects={projects} />
        <ContactSection />
      </div>
      <Footer />
    </div>
  );
}
