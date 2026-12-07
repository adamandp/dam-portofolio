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

export default async function Home() {
  const projects = await listPortfolioProjects();
  return (
    <div
      className={`bg-[#FDFBF7] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-lime-400 selection:text-black transition-colors duration-300`}
    >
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
